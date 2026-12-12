import * as THREE from 'three';
import {
  getArDefaultsForProduct,
  resolveFinishPalette,
  type ProductArDefaults,
} from './arSupport';
import type { ProceduralTextureBundle } from './proceduralTextures';
import type { Product } from '../../types/commerce';

const UP_AXIS = new THREE.Vector3(0, 1, 0);

interface StrandLink {
  mesh: THREE.Mesh;
  canopyAnchor: THREE.Vector3;
  podAnchorLocal: THREE.Vector3;
  socketTopOffsetLocal: number;
}

export interface BuiltLuminaire {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  suspensionGroup: THREE.Group;
  canopyGroup: THREE.Group;
  lightConeMesh: THREE.Mesh;
  causticPlane: THREE.Mesh;
  wallCausticPlane: THREE.Mesh;
  spotLight: THREE.SpotLight;
  spotTarget: THREE.Object3D;
  pointLight: THREE.PointLight;
  defaults: ProductArDefaults;
  getFixtureCenterWorldY: (diameterCm: number, dropCm: number, ceilingCm: number) => number;
  updateConfig: (params: {
    diameterCm: number;
    dropCm: number;
    ceilingCm: number;
    dimmerPct: number;
    kelvinHex: number;
    finishName: string;
    showLightProjection: boolean;
    surfaceHeightM: number;
    cameraPassThrough: boolean;
    causticMultiplier: number;
    envIntensity: number;
    arOffset: { x: number; y: number; z: number };
  }) => void;
  dispose: () => void;
}

function makeTeardropLathe(radiusMax: number, height: number, radialSegs = 28): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.001, height * 0.5),
    new THREE.Vector2(radiusMax * 0.22, height * 0.44),
    new THREE.Vector2(radiusMax * 0.45, height * 0.26),
    new THREE.Vector2(radiusMax * 0.88, height * 0.04),
    new THREE.Vector2(radiusMax, -height * 0.16),
    new THREE.Vector2(radiusMax * 0.86, -height * 0.36),
    new THREE.Vector2(radiusMax * 0.48, -height * 0.48),
    new THREE.Vector2(radiusMax * 0.34, -height * 0.5),
  ];
  return new THREE.LatheGeometry(pts, radialSegs);
}

function makeGlobularShadeLathe(radiusMax: number, height: number, radialSegs = 28): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(radiusMax * 0.26, height * 0.5),
    new THREE.Vector2(radiusMax * 0.34, height * 0.42),
    new THREE.Vector2(radiusMax * 0.82, height * 0.22),
    new THREE.Vector2(radiusMax, -height * 0.02),
    new THREE.Vector2(radiusMax * 0.9, -height * 0.28),
    new THREE.Vector2(radiusMax * 0.62, -height * 0.45),
    new THREE.Vector2(radiusMax * 0.52, -height * 0.5),
  ];
  return new THREE.LatheGeometry(pts, radialSegs);
}

function makeFlutedShadeLathe(radiusMax: number, height: number, radialSegs = 24): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(radiusMax * 0.55, height * 0.5),
    new THREE.Vector2(radiusMax * 0.72, height * 0.38),
    new THREE.Vector2(radiusMax * 0.92, height * 0.15),
    new THREE.Vector2(radiusMax, -height * 0.1),
    new THREE.Vector2(radiusMax * 0.88, -height * 0.38),
    new THREE.Vector2(radiusMax * 0.64, -height * 0.5),
  ];
  return new THREE.LatheGeometry(pts, radialSegs);
}

export function buildProceduralLuminaire(
  product: Product,
  textures: ProceduralTextureBundle,
  isSoftwareGl: boolean,
): BuiltLuminaire {
  const defaults = getArDefaultsForProduct(product);
  const root = new THREE.Group();
  const canopyGroup = new THREE.Group();
  const suspensionGroup = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(canopyGroup, suspensionGroup, bodyGroup);

  const initialPalette = resolveFinishPalette(product.finishes[0] || '');

  const brassMat = new THREE.MeshStandardMaterial({
    color: initialPalette.brassHex,
    metalness: 0.9,
    roughness: initialPalette.brassRoughness,
    envMapIntensity: 1.0,
  });

  const cordMat = new THREE.MeshStandardMaterial({
    color: 0xb7a68d,
    metalness: 0.05,
    roughness: 0.88,
  });

  const makeGlassMaterial = (hex: number) => {
    if (isSoftwareGl) {
      return new THREE.MeshPhysicalMaterial({
        color: hex,
        transparent: true,
        opacity: 0.54,
        roughness: 0.16,
        metalness: 0.04,
        clearcoat: 0.85,
        clearcoatRoughness: 0.12,
        bumpMap: textures.glassBumpMap,
        bumpScale: 0.014,
        emissive: new THREE.Color(initialPalette.emissiveTintHex),
        emissiveIntensity: 0.45,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
    }
    return new THREE.MeshPhysicalMaterial({
      color: hex,
      roughness: 0.14,
      metalness: 0,
      transmission: 0.72,
      thickness: 0.28,
      ior: 1.48,
      attenuationColor: new THREE.Color(hex),
      attenuationDistance: 0.7,
      bumpMap: textures.glassBumpMap,
      bumpScale: 0.016,
      clearcoat: 0.65,
      clearcoatRoughness: 0.1,
      envMapIntensity: 1.15,
      emissive: new THREE.Color(initialPalette.emissiveTintHex),
      emissiveIntensity: 0.4,
      side: THREE.DoubleSide,
    });
  };

  const glassPrimaryMat = makeGlassMaterial(initialPalette.glassPrimaryHex);
  const glassSecondaryMat = makeGlassMaterial(initialPalette.glassSecondaryHex);

  const filamentMat = new THREE.MeshStandardMaterial({
    color: 0xfff3d8,
    emissive: new THREE.Color(0xffc778),
    emissiveIntensity: 3.0,
    roughness: 0.2,
    metalness: 0.0,
  });

  const geometriesToDispose: THREE.BufferGeometry[] = [];
  const materialsToDispose: THREE.Material[] = [
    brassMat,
    cordMat,
    glassPrimaryMat,
    glassSecondaryMat,
    filamentMat,
  ];
  const registerGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometriesToDispose.push(g);
    return g;
  };

  // Ceiling canopy (hidden automatically on wall-mounted sconces)
  const canopyWidthM =
    defaults.archetype === 'cascade' ? 0.34 : defaults.archetype === 'pendant_trio' ? 0.26 : 0.14;
  const canopyOuterGeo = registerGeo(
    new THREE.CylinderGeometry(canopyWidthM * 0.5, canopyWidthM * 0.55, 0.032, 32),
  );
  const canopyRimGeo = registerGeo(new THREE.TorusGeometry(canopyWidthM * 0.52, 0.008, 12, 32));
  const canopyMesh = new THREE.Mesh(canopyOuterGeo, brassMat);
  canopyMesh.position.y = -0.016;
  canopyMesh.castShadow = !isSoftwareGl;
  const canopyRim = new THREE.Mesh(canopyRimGeo, brassMat);
  canopyRim.rotation.x = Math.PI / 2;
  canopyRim.position.y = -0.032;
  canopyGroup.add(canopyMesh, canopyRim);

  if (defaults.archetype === 'sconce') {
    canopyGroup.visible = false;
  }

  const strandLinks: StrandLink[] = [];

  if (defaults.archetype === 'chandelier') {
    const rodGeo = registerGeo(new THREE.CylinderGeometry(0.01, 0.01, 1, 14));
    const rodMesh = new THREE.Mesh(rodGeo, brassMat);
    suspensionGroup.add(rodMesh);
    strandLinks.push({
      mesh: rodMesh,
      canopyAnchor: new THREE.Vector3(0, -0.025, 0),
      podAnchorLocal: new THREE.Vector3(0, 0.28, 0),
      socketTopOffsetLocal: 0,
    });

    const spirePts = [
      new THREE.Vector2(0.012, 0.3),
      new THREE.Vector2(0.032, 0.24),
      new THREE.Vector2(0.016, 0.16),
      new THREE.Vector2(0.048, 0.05),
      new THREE.Vector2(0.056, -0.02),
      new THREE.Vector2(0.022, -0.14),
      new THREE.Vector2(0.038, -0.22),
      new THREE.Vector2(0.01, -0.28),
    ];
    const spireGeo = registerGeo(new THREE.LatheGeometry(spirePts, 24));
    const spireMesh = new THREE.Mesh(spireGeo, brassMat);
    spireMesh.castShadow = !isSoftwareGl;
    bodyGroup.add(spireMesh);

    const finialGeo = registerGeo(makeTeardropLathe(0.058, 0.18, 22));
    const finialMesh = new THREE.Mesh(finialGeo, glassSecondaryMat);
    finialMesh.position.y = -0.37;
    bodyGroup.add(finialMesh);

    const armCount = 6;
    const armRadius = defaults.defaultDiameterCm / 200;
    const bobecheGeo = registerGeo(new THREE.CylinderGeometry(0.046, 0.022, 0.022, 20));
    const candleSleeveGeo = registerGeo(new THREE.CylinderGeometry(0.012, 0.014, 0.085, 14));
    const shadeGeo = registerGeo(makeTeardropLathe(0.085, 0.21, 26));
    const filamentGeo = registerGeo(new THREE.SphereGeometry(0.024, 14, 14));

    for (let i = 0; i < armCount; i++) {
      const angle = (i / armCount) * Math.PI * 2;
      const armCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(Math.cos(angle) * 0.03, -0.04, Math.sin(angle) * 0.03),
        new THREE.Vector3(
          Math.cos(angle) * (armRadius * 0.45),
          -0.14,
          Math.sin(angle) * (armRadius * 0.45),
        ),
        new THREE.Vector3(
          Math.cos(angle) * (armRadius * 0.85),
          -0.08,
          Math.sin(angle) * (armRadius * 0.85),
        ),
        new THREE.Vector3(Math.cos(angle) * armRadius, 0.03, Math.sin(angle) * armRadius),
      ]);
      const armGeo = registerGeo(new THREE.TubeGeometry(armCurve, 22, 0.0085, 10, false));
      const armMesh = new THREE.Mesh(armGeo, brassMat);
      armMesh.castShadow = !isSoftwareGl;
      bodyGroup.add(armMesh);

      const holderX = Math.cos(angle) * armRadius;
      const holderZ = Math.sin(angle) * armRadius;

      const bobeche = new THREE.Mesh(bobecheGeo, brassMat);
      bobeche.position.set(holderX, 0.04, holderZ);
      bodyGroup.add(bobeche);

      // Internal brass candle stem supporting the filament cleanly
      const candleSleeve = new THREE.Mesh(candleSleeveGeo, brassMat);
      candleSleeve.position.set(holderX, 0.082, holderZ);
      bodyGroup.add(candleSleeve);

      const shade = new THREE.Mesh(shadeGeo, i % 2 === 0 ? glassPrimaryMat : glassSecondaryMat);
      shade.position.set(holderX, 0.145, holderZ);
      shade.rotation.z = Math.PI;
      shade.castShadow = !isSoftwareGl;
      bodyGroup.add(shade);

      const filament = new THREE.Mesh(filamentGeo, filamentMat);
      filament.position.set(holderX, 0.14, holderZ);
      bodyGroup.add(filament);
    }
  } else if (defaults.archetype === 'pendant_trio') {
    const offsets: Array<{ x: number; z: number; dropOffset: number; scale: number }> = [
      { x: -0.22, z: 0.09, dropOffset: 0.0, scale: 1.04 },
      { x: 0.21, z: 0.11, dropOffset: -0.13, scale: 0.92 },
      { x: 0.02, z: -0.2, dropOffset: 0.1, scale: 0.96 },
    ];
    const cordGeo = registerGeo(new THREE.CylinderGeometry(0.0042, 0.0042, 1, 10));
    const socketGeo = registerGeo(new THREE.CylinderGeometry(0.024, 0.032, 0.055, 20));
    const shadeGeo = registerGeo(makeGlobularShadeLathe(0.125, 0.29, 28));
    const filamentGeo = registerGeo(new THREE.CapsuleGeometry(0.018, 0.036, 8, 12));

    offsets.forEach((p, idx) => {
      const cord = new THREE.Mesh(cordGeo, cordMat);
      suspensionGroup.add(cord);
      strandLinks.push({
        mesh: cord,
        canopyAnchor: new THREE.Vector3(p.x * 0.28, -0.028, p.z * 0.28),
        podAnchorLocal: new THREE.Vector3(p.x, p.dropOffset, p.z),
        socketTopOffsetLocal: 0.18 * p.scale,
      });

      const pod = new THREE.Group();
      pod.position.set(p.x, p.dropOffset, p.z);
      pod.scale.setScalar(p.scale);

      const socket = new THREE.Mesh(socketGeo, brassMat);
      socket.position.y = 0.155;
      pod.add(socket);

      const shade = new THREE.Mesh(shadeGeo, idx % 2 === 0 ? glassPrimaryMat : glassSecondaryMat);
      shade.castShadow = !isSoftwareGl;
      pod.add(shade);

      const filament = new THREE.Mesh(filamentGeo, filamentMat);
      filament.position.y = 0.02;
      pod.add(filament);

      bodyGroup.add(pod);
    });
  } else if (defaults.archetype === 'cascade') {
    const orbCount = 11;
    const cordGeo = registerGeo(new THREE.CylinderGeometry(0.0032, 0.0032, 1, 8));
    const socketGeo = registerGeo(new THREE.CylinderGeometry(0.016, 0.02, 0.04, 14));
    const orbGeoA = registerGeo(makeTeardropLathe(0.095, 0.24, 22));
    const orbGeoB = registerGeo(makeGlobularShadeLathe(0.105, 0.22, 22));
    const filamentGeo = registerGeo(new THREE.SphereGeometry(0.02, 12, 12));

    const goldenAngle = 2.3999632;
    for (let i = 0; i < orbCount; i++) {
      const t = i / (orbCount - 1);
      const radius = 0.14 + Math.sqrt(t) * 0.56;
      const angle = i * goldenAngle;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const yOffset = 0.52 - t * 1.1;
      const scaleVar = 0.85 + ((i * 37) % 30) / 100;

      const cord = new THREE.Mesh(cordGeo, brassMat);
      suspensionGroup.add(cord);
      strandLinks.push({
        mesh: cord,
        canopyAnchor: new THREE.Vector3(Math.cos(angle) * (0.04 + t * 0.09), -0.028, Math.sin(angle) * (0.04 + t * 0.09)),
        podAnchorLocal: new THREE.Vector3(x, yOffset, z),
        socketTopOffsetLocal: 0.142 * scaleVar,
      });

      const pod = new THREE.Group();
      pod.position.set(x, yOffset, z);
      pod.scale.setScalar(scaleVar);

      const socket = new THREE.Mesh(socketGeo, brassMat);
      socket.position.y = 0.125;
      pod.add(socket);

      const orb = new THREE.Mesh(
        i % 2 === 0 ? orbGeoA : orbGeoB,
        i % 3 === 0 ? glassSecondaryMat : glassPrimaryMat,
      );
      orb.castShadow = !isSoftwareGl;
      pod.add(orb);

      const filament = new THREE.Mesh(filamentGeo, filamentMat);
      filament.position.y = 0.01;
      pod.add(filament);

      bodyGroup.add(pod);
    }
  } else if (defaults.archetype === 'sconce') {
    // Wall sconce: hammered oval brass backplate mounted flush against architectural back wall
    const backplateGeo = registerGeo(new THREE.CylinderGeometry(0.115, 0.115, 0.02, 28));
    const backplate = new THREE.Mesh(backplateGeo, brassMat);
    backplate.rotation.x = Math.PI / 2;
    backplate.scale.set(0.82, 1, 1.32);
    backplate.position.set(0, -0.04, -0.09);
    bodyGroup.add(backplate);

    const armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.06, -0.08),
      new THREE.Vector3(0, -0.05, 0.02),
      new THREE.Vector3(0, 0.03, 0.065),
    ]);
    const armGeo = registerGeo(new THREE.TubeGeometry(armCurve, 16, 0.0085, 10, false));
    bodyGroup.add(new THREE.Mesh(armGeo, brassMat));

    const socket = new THREE.Mesh(
      registerGeo(new THREE.CylinderGeometry(0.024, 0.028, 0.04, 16)),
      brassMat,
    );
    socket.position.set(0, 0.02, 0.065);
    bodyGroup.add(socket);

    const shadeGeo = registerGeo(makeFlutedShadeLathe(0.092, 0.3, 24));
    const shade = new THREE.Mesh(shadeGeo, glassPrimaryMat);
    shade.position.set(0, 0.1, 0.065);
    shade.castShadow = !isSoftwareGl;
    bodyGroup.add(shade);

    const filament = new THREE.Mesh(
      registerGeo(new THREE.CapsuleGeometry(0.018, 0.04, 8, 12)),
      filamentMat,
    );
    filament.position.set(0, 0.095, 0.065);
    bodyGroup.add(filament);
  } else {
    // Al-Muizz Octagonal Brass & Seeded Glass Lantern
    const chainGeo = registerGeo(new THREE.CylinderGeometry(0.006, 0.006, 1, 10));
    const chain = new THREE.Mesh(chainGeo, brassMat);
    suspensionGroup.add(chain);
    strandLinks.push({
      mesh: chain,
      canopyAnchor: new THREE.Vector3(0, -0.025, 0),
      podAnchorLocal: new THREE.Vector3(0, 0.23, 0),
      socketTopOffsetLocal: 0,
    });

    const capGeo = registerGeo(new THREE.CylinderGeometry(0.03, 0.14, 0.11, 8));
    const cap = new THREE.Mesh(capGeo, brassMat);
    cap.position.y = 0.18;
    bodyGroup.add(cap);

    const baseRimGeo = registerGeo(new THREE.CylinderGeometry(0.14, 0.1, 0.04, 8));
    const baseRim = new THREE.Mesh(baseRimGeo, brassMat);
    baseRim.position.y = -0.17;
    bodyGroup.add(baseRim);

    const strutGeo = registerGeo(new THREE.CylinderGeometry(0.006, 0.006, 0.32, 8));
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const strut = new THREE.Mesh(strutGeo, brassMat);
      strut.position.set(Math.cos(a) * 0.125, 0, Math.sin(a) * 0.125);
      bodyGroup.add(strut);
    }

    const innerGlassGeo = registerGeo(makeGlobularShadeLathe(0.105, 0.27, 20));
    const innerGlass = new THREE.Mesh(innerGlassGeo, glassPrimaryMat);
    innerGlass.castShadow = !isSoftwareGl;
    bodyGroup.add(innerGlass);

    const filament = new THREE.Mesh(
      registerGeo(new THREE.SphereGeometry(0.025, 14, 14)),
      filamentMat,
    );
    bodyGroup.add(filament);
  }

  // --- Dynamic Room Light Projection Rig ---
  const spotTarget = new THREE.Object3D();
  root.add(spotTarget);

  const spotLight = new THREE.SpotLight(0xffd296, 8.5, 9.5, Math.PI / 3.1, 0.72, 1.4);
  spotLight.castShadow = !isSoftwareGl;
  if (!isSoftwareGl) {
    spotLight.shadow.mapSize.width = 1024;
    spotLight.shadow.mapSize.height = 1024;
    spotLight.shadow.bias = -0.0004;
    spotLight.shadow.normalBias = 0.02;
  }
  spotLight.target = spotTarget;
  root.add(spotLight);

  const pointLight = new THREE.PointLight(0xffd296, 4.2, 6.8, 1.5);
  root.add(pointLight);

  const coneGeo = registerGeo(new THREE.CylinderGeometry(0.28, 1.35, 1, 32, 1, true));
  const coneMat = new THREE.MeshBasicMaterial({
    color: 0xffd296,
    alphaMap: textures.beamAlphaMap,
    transparent: true,
    opacity: 0.34,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  materialsToDispose.push(coneMat);
  const lightConeMesh = new THREE.Mesh(coneGeo, coneMat);
  lightConeMesh.renderOrder = 3;
  root.add(lightConeMesh);

  const causticGeo = registerGeo(new THREE.PlaneGeometry(1, 1));
  const causticMat = new THREE.MeshBasicMaterial({
    map: textures.causticMap,
    color: 0xffd296,
    transparent: true,
    opacity: 0.78,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  materialsToDispose.push(causticMat);
  const causticPlane = new THREE.Mesh(causticGeo, causticMat);
  causticPlane.rotation.x = -Math.PI / 2;
  causticPlane.renderOrder = 4;
  root.add(causticPlane);

  const wallCausticMat = new THREE.MeshBasicMaterial({
    map: textures.causticMap,
    color: 0xffd296,
    transparent: true,
    opacity: 0.42,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  materialsToDispose.push(wallCausticMat);
  const wallCausticPlane = new THREE.Mesh(causticGeo, wallCausticMat);
  wallCausticPlane.renderOrder = 4;
  root.add(wallCausticPlane);

  const dirVec = new THREE.Vector3();
  const targetPoint = new THREE.Vector3();

  const getFixtureCenterWorldY: BuiltLuminaire['getFixtureCenterWorldY'] = (
    diameterCm,
    dropCm,
    ceilingCm,
  ) => {
    const ceilingM = ceilingCm / 100;
    const dropM = dropCm / 100;
    const scaleFactor = Math.max(0.45, diameterCm / defaults.defaultDiameterCm);
    const fixtureHalfHeightM = (defaults.baseFixtureHeightCm / 200) * scaleFactor;
    const localCenterY = Math.min(-0.18, -(dropM - fixtureHalfHeightM));
    return Math.max(0.55, ceilingM + localCenterY);
  };

  const updateConfig: BuiltLuminaire['updateConfig'] = ({
    diameterCm,
    dropCm,
    ceilingCm,
    dimmerPct,
    kelvinHex,
    finishName,
    showLightProjection,
    surfaceHeightM,
    cameraPassThrough,
    causticMultiplier,
    envIntensity,
    arOffset,
  }) => {
    const ceilingM = ceilingCm / 100;
    const dropM = dropCm / 100;
    const scaleFactor = Math.max(0.45, diameterCm / defaults.defaultDiameterCm);
    const dimmer = THREE.MathUtils.clamp(dimmerPct / 100, 0, 1);
    const palette = resolveFinishPalette(finishName);
    const isSconce = defaults.archetype === 'sconce';

    // Mount root at ceiling (or shifted via live AR calibration offset in camera mode)
    const offsetX = cameraPassThrough ? arOffset.x : 0;
    const offsetY = cameraPassThrough ? arOffset.y : 0;
    const offsetZ = cameraPassThrough ? arOffset.z : isSconce ? -1.99 : 0;
    root.position.set(offsetX, ceilingM + offsetY, offsetZ);

    bodyGroup.scale.setScalar(scaleFactor);

    const fixtureHalfHeightM = (defaults.baseFixtureHeightCm / 200) * scaleFactor;
    const bodyCenterLocalY = Math.min(-0.18, -(dropM - fixtureHalfHeightM));
    bodyGroup.position.y = bodyCenterLocalY;

    // Connect every suspension cord/rod strictly from canopy anchor -> scaled socket top!
    strandLinks.forEach((link) => {
      targetPoint.set(
        link.podAnchorLocal.x * scaleFactor,
        bodyCenterLocalY + (link.podAnchorLocal.y + link.socketTopOffsetLocal) * scaleFactor,
        link.podAnchorLocal.z * scaleFactor,
      );
      dirVec.subVectors(targetPoint, link.canopyAnchor);
      const len = Math.max(0.05, dirVec.length());
      link.mesh.scale.set(1, len, 1);
      link.mesh.position.copy(link.canopyAnchor).addScaledVector(dirVec, 0.5);
      dirVec.normalize();
      link.mesh.quaternion.setFromUnitVectors(UP_AXIS, dirVec);
    });

    // Update brass & glass finishes + ambiance envMapIntensity
    brassMat.color.setHex(palette.brassHex);
    brassMat.roughness = palette.brassRoughness;
    brassMat.envMapIntensity = 0.75 + envIntensity * 0.55;

    glassPrimaryMat.color.setHex(palette.glassPrimaryHex);
    glassSecondaryMat.color.setHex(palette.glassSecondaryHex);
    glassPrimaryMat.envMapIntensity = 0.7 + envIntensity * 0.65;
    glassSecondaryMat.envMapIntensity = 0.7 + envIntensity * 0.65;
    if (!isSoftwareGl) {
      glassPrimaryMat.attenuationColor.setHex(palette.glassPrimaryHex);
      glassSecondaryMat.attenuationColor.setHex(palette.glassSecondaryHex);
    }

    const glassGlowColor = new THREE.Color(kelvinHex).lerp(
      new THREE.Color(palette.emissiveTintHex),
      0.32,
    );
    glassPrimaryMat.emissive.copy(glassGlowColor);
    glassSecondaryMat.emissive.copy(glassGlowColor);
    glassPrimaryMat.emissiveIntensity = 0.06 + dimmer * 0.76;
    glassSecondaryMat.emissiveIntensity = 0.06 + dimmer * 0.76;

    filamentMat.emissive.setHex(kelvinHex);
    filamentMat.emissiveIntensity = 0.15 + dimmer * 4.5;

    // Real-time SpotLight & PointLight rig
    const bodyBottomLocalY = bodyCenterLocalY - fixtureHalfHeightM * 0.85;
    const floorLocalY = surfaceHeightM - (ceilingM + offsetY) + 0.012;
    const throwDistance = Math.max(0.42, bodyBottomLocalY - floorLocalY);

    spotLight.position.set(0, bodyCenterLocalY, isSconce ? 0.065 : 0);
    spotTarget.position.set(0, floorLocalY, isSconce ? 0.065 : 0);
    spotLight.color.setHex(kelvinHex);
    spotLight.intensity = dimmer * (cameraPassThrough ? 4.8 : 13.5 * Math.max(0.7, causticMultiplier * 0.85));
    spotLight.angle = THREE.MathUtils.clamp(0.42 + scaleFactor * 0.16, 0.35, 1.05);

    pointLight.position.set(0, bodyCenterLocalY, isSconce ? 0.065 : 0);
    pointLight.color.copy(glassGlowColor);
    pointLight.intensity = dimmer * (cameraPassThrough ? 3.2 : 6.0);

    const spreadDiameter = Math.max(
      1.1,
      (diameterCm / 100) * 1.45 + throwDistance * 0.68,
    );

    lightConeMesh.visible = showLightProjection && !isSconce && dimmer > 0.04;
    lightConeMesh.position.set(0, (bodyBottomLocalY + floorLocalY) / 2, 0);
    const coneTopRatio = Math.max(0.22, (diameterCm / 100) * 0.42) / 0.28;
    const coneBottomRatio = (spreadDiameter * 0.52) / 1.35;
    lightConeMesh.scale.set(
      (coneTopRatio + coneBottomRatio) * 0.46,
      throwDistance,
      (coneTopRatio + coneBottomRatio) * 0.46,
    );
    coneMat.color.copy(glassGlowColor);
    coneMat.opacity = Math.min(
      0.65,
      dimmer * (cameraPassThrough ? 0.28 : 0.32 * causticMultiplier),
    );

    causticPlane.visible = showLightProjection && !isSconce && dimmer > 0.03;
    causticPlane.position.set(0, floorLocalY, 0);
    causticPlane.scale.set(spreadDiameter, spreadDiameter, 1);
    causticMat.color.copy(glassGlowColor);
    causticMat.opacity = Math.min(
      0.95,
      dimmer * (cameraPassThrough ? 0.48 : 0.78 * causticMultiplier),
    );

    // Wall caustic projection (centered behind fixture or hugging sconce backplate!)
    wallCausticPlane.visible = showLightProjection && !cameraPassThrough && dimmer > 0.04;
    const wallScaleX = isSconce ? Math.max(1.2, (diameterCm / 100) * 3.4) : Math.max(1.8, (diameterCm / 100) * 2.2 + 0.9);
    const wallScaleY = isSconce ? wallScaleX * 1.65 : wallScaleX;
    wallCausticPlane.position.set(0, bodyCenterLocalY, isSconce ? -0.075 : -2.06);
    wallCausticPlane.scale.set(wallScaleX, wallScaleY, 1);
    wallCausticMat.color.copy(glassGlowColor);
    wallCausticMat.opacity = Math.min(0.82, dimmer * 0.44 * causticMultiplier);
  };

  const dispose = () => {
    geometriesToDispose.forEach((g) => g.dispose());
    materialsToDispose.forEach((m) => m.dispose());
  };

  return {
    root,
    bodyGroup,
    suspensionGroup,
    canopyGroup,
    lightConeMesh,
    causticPlane,
    wallCausticPlane,
    spotLight,
    spotTarget,
    pointLight,
    defaults,
    getFixtureCenterWorldY,
    updateConfig,
    dispose,
  };
}
