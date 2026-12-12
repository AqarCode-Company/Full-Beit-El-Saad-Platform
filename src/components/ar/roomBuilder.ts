import * as THREE from 'three';
import {
  ROOM_AMBIANCE_PRESETS,
  type ArRoomPreset,
  type RoomAmbiancePreset,
} from './arSupport';
import type { ProceduralTextureBundle } from './proceduralTextures';

export interface BuiltRoomEnvironment {
  root: THREE.Group;
  updateRoom: (params: {
    preset: ArRoomPreset;
    ambiance: RoomAmbiancePreset;
    ceilingCm: number;
    dropCm: number;
    diameterCm: number;
    showScaleGrid: boolean;
    cameraPassThrough: boolean;
    isAr: boolean;
    arOffsetY: number;
    isWallMounted: boolean;
  }) => { surfaceHeightM: number };
  dispose: () => void;
}

export function buildArchitecturalRoom(
  textures: ProceduralTextureBundle,
  isSoftwareGl: boolean,
): BuiltRoomEnvironment {
  const root = new THREE.Group();
  const enclosureGroup = new THREE.Group();
  const furnitureGroup = new THREE.Group();
  const diningFurniture = new THREE.Group();
  const terraceFurniture = new THREE.Group();
  const studioScaleFigure = new THREE.Group();
  const rulerGroup = new THREE.Group();
  root.add(enclosureGroup, furnitureGroup, rulerGroup);
  furnitureGroup.add(diningFurniture, terraceFurniture, studioScaleFigure);

  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const regGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };
  const regMat = <T extends THREE.Material>(m: T): T => {
    mats.push(m);
    return m;
  };

  const wallMat = regMat(
    new THREE.MeshStandardMaterial({
      color: 0xd4c7b4,
      map: textures.plasterMap,
      roughness: 0.9,
      metalness: 0.02,
    }),
  );
  const floorMat = regMat(
    new THREE.MeshStandardMaterial({
      color: 0x3e3228,
      roughness: 0.72,
      metalness: 0.05,
    }),
  );
  const ceilingMat = regMat(
    new THREE.MeshStandardMaterial({
      color: 0xefe9dd,
      roughness: 0.92,
      metalness: 0,
    }),
  );
  const woodMat = regMat(
    new THREE.MeshStandardMaterial({
      color: 0x62452f,
      roughness: 0.56,
      metalness: 0.04,
    }),
  );
  const stoneMat = regMat(
    new THREE.MeshStandardMaterial({
      color: 0xe6dccb,
      roughness: 0.62,
      metalness: 0.02,
    }),
  );
  const brassAccentMat = regMat(
    new THREE.MeshStandardMaterial({
      color: 0xb78b4b,
      roughness: 0.35,
      metalness: 0.85,
    }),
  );
  const humanSilhouetteMat = regMat(
    new THREE.MeshStandardMaterial({
      color: 0x766c62,
      roughness: 0.75,
      metalness: 0.1,
    }),
  );
  const rulerLineMat = regMat(
    new THREE.MeshBasicMaterial({
      color: 0xd48c46,
      transparent: true,
      opacity: 0.82,
    }),
  );
  const clearanceLineMat = regMat(
    new THREE.MeshBasicMaterial({
      color: 0x8be0d4,
      transparent: true,
      opacity: 0.78,
    }),
  );

  // Room shell
  const floorMesh = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(7.6, 6.8)), floorMat);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.receiveShadow = !isSoftwareGl;
  enclosureGroup.add(floorMesh);

  const backWall = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(7.6, 5.2)), wallMat);
  backWall.position.set(0, 2.6, -2.1);
  backWall.receiveShadow = !isSoftwareGl;
  enclosureGroup.add(backWall);

  const leftWall = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(6.8, 5.2)), wallMat);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.position.set(-3.6, 2.6, 1.1);
  leftWall.receiveShadow = !isSoftwareGl;
  enclosureGroup.add(leftWall);

  const ceilingPlane = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(7.6, 6.8)), ceilingMat);
  ceilingPlane.rotation.x = Math.PI / 2;
  ceilingPlane.position.y = 3.0;
  enclosureGroup.add(ceilingPlane);

  // Metric architectural floor reticle & grid
  const reticleMat = regMat(
    new THREE.MeshBasicMaterial({
      map: textures.scaleReticleMap,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );
  const floorReticle = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(2.05, 2.05)), reticleMat);
  floorReticle.rotation.x = -Math.PI / 2;
  floorReticle.position.y = 0.008;
  root.add(floorReticle);

  const gridHelper = new THREE.GridHelper(5.0, 10, 0xd48c46, 0x5c5147);
  gridHelper.position.y = 0.004;
  (gridHelper.material as THREE.Material).transparent = true;
  (gridHelper.material as THREE.Material).opacity = 0.25;
  root.add(gridHelper);

  // --- 3D Vertical Ceiling & Clearance Calibration Gauge ---
  const dropPole = new THREE.Mesh(
    regGeo(new THREE.CylinderGeometry(0.004, 0.004, 1, 8)),
    rulerLineMat,
  );
  const clearancePole = new THREE.Mesh(
    regGeo(new THREE.CylinderGeometry(0.004, 0.004, 1, 8)),
    clearanceLineMat,
  );
  const ceilingTickBar = new THREE.Mesh(
    regGeo(new THREE.BoxGeometry(0.14, 0.008, 0.008)),
    rulerLineMat,
  );
  const dropEndTickBar = new THREE.Mesh(
    regGeo(new THREE.BoxGeometry(0.18, 0.008, 0.008)),
    clearanceLineMat,
  );
  const floorTickBar = new THREE.Mesh(
    regGeo(new THREE.BoxGeometry(0.14, 0.008, 0.008)),
    clearanceLineMat,
  );
  const rulerSpriteMat = new THREE.SpriteMaterial({
    map: textures.rulerLabelMap,
    transparent: true,
    depthTest: false,
  });
  mats.push(rulerSpriteMat);
  const rulerSprite = new THREE.Sprite(rulerSpriteMat);
  rulerSprite.scale.set(0.68, 0.34, 1);
  rulerSprite.renderOrder = 10;

  rulerGroup.add(
    dropPole,
    clearancePole,
    ceilingTickBar,
    dropEndTickBar,
    floorTickBar,
    rulerSprite,
  );

  // --- Preset 1: Dining Table Scene (1.85m × 0.96m × 0.76m high) ---
  const tableTop = new THREE.Mesh(regGeo(new THREE.BoxGeometry(1.85, 0.055, 0.96)), woodMat);
  tableTop.position.y = 0.735;
  tableTop.castShadow = !isSoftwareGl;
  tableTop.receiveShadow = !isSoftwareGl;
  diningFurniture.add(tableTop);

  const legGeo = regGeo(new THREE.CylinderGeometry(0.035, 0.028, 0.72, 16));
  [
    [-0.78, -0.36],
    [0.78, -0.36],
    [-0.78, 0.36],
    [0.78, 0.36],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(legGeo, brassAccentMat);
    leg.position.set(lx, 0.36, lz);
    leg.castShadow = !isSoftwareGl;
    diningFurniture.add(leg);
  });

  const bowl = new THREE.Mesh(
    regGeo(new THREE.CylinderGeometry(0.14, 0.07, 0.07, 20)),
    stoneMat,
  );
  bowl.position.set(0, 0.798, 0);
  bowl.castShadow = !isSoftwareGl;
  diningFurniture.add(bowl);

  // --- Preset 2: Coastal Terrace Coffee Table (1.3m × 0.78m × 0.42m high) ---
  const loungePlinth = new THREE.Mesh(regGeo(new THREE.BoxGeometry(1.3, 0.09, 0.78)), stoneMat);
  loungePlinth.position.y = 0.375;
  loungePlinth.castShadow = !isSoftwareGl;
  loungePlinth.receiveShadow = !isSoftwareGl;
  terraceFurniture.add(loungePlinth);

  const plinthBase = new THREE.Mesh(regGeo(new THREE.BoxGeometry(0.84, 0.33, 0.52)), woodMat);
  plinthBase.position.y = 0.165;
  plinthBase.castShadow = !isSoftwareGl;
  terraceFurniture.add(plinthBase);

  // --- Preset 3: Minimalist Studio 175cm Human Scale Figure ---
  const figureX = -1.28;
  const figureZ = -0.35;
  const torso = new THREE.Mesh(
    regGeo(new THREE.CapsuleGeometry(0.16, 0.58, 8, 16)),
    humanSilhouetteMat,
  );
  torso.position.set(figureX, 1.18, figureZ);
  torso.castShadow = !isSoftwareGl;
  const legs = new THREE.Mesh(
    regGeo(new THREE.CylinderGeometry(0.12, 0.09, 0.85, 14)),
    humanSilhouetteMat,
  );
  legs.position.set(figureX, 0.425, figureZ);
  legs.castShadow = !isSoftwareGl;
  const head = new THREE.Mesh(
    regGeo(new THREE.SphereGeometry(0.105, 16, 16)),
    humanSilhouetteMat,
  );
  head.position.set(figureX, 1.64, figureZ);
  head.castShadow = !isSoftwareGl;
  studioScaleFigure.add(torso, legs, head);

  const updateRoom: BuiltRoomEnvironment['updateRoom'] = ({
    preset,
    ambiance,
    ceilingCm,
    dropCm,
    diameterCm,
    showScaleGrid,
    cameraPassThrough,
    isAr,
    arOffsetY,
    isWallMounted,
  }) => {
    const ceilingM = ceilingCm / 100 + (cameraPassThrough ? arOffsetY : 0);
    const dropM = dropCm / 100;
    const clearanceM = Math.max(0.1, ceilingM - dropM);
    const amb = ROOM_AMBIANCE_PRESETS[ambiance];

    ceilingPlane.position.y = ceilingM;
    backWall.position.y = ceilingM / 2;
    backWall.scale.y = Math.max(1, ceilingM / 5.2);
    leftWall.position.y = ceilingM / 2;
    leftWall.scale.y = Math.max(1, ceilingM / 5.2);

    wallMat.color.setHex(amb.wallTintHex[preset]);
    floorMat.color.setHex(amb.floorTintHex[preset]);
    ceilingMat.color.setHex(amb.wallTintHex[preset]).lerp(new THREE.Color(0xffffff), 0.35);

    enclosureGroup.visible = !cameraPassThrough;
    furnitureGroup.visible = !cameraPassThrough;

    let surfaceHeightM = 0;
    if (!cameraPassThrough) {
      if (preset === 'dining') {
        diningFurniture.visible = true;
        terraceFurniture.visible = false;
        studioScaleFigure.visible = false;
        surfaceHeightM = 0.76;
      } else if (preset === 'terrace') {
        diningFurniture.visible = false;
        terraceFurniture.visible = true;
        studioScaleFigure.visible = false;
        surfaceHeightM = 0.42;
      } else {
        diningFurniture.visible = false;
        terraceFurniture.visible = false;
        studioScaleFigure.visible = true;
        surfaceHeightM = 0.0;
      }
    }

    floorReticle.visible = showScaleGrid && !isWallMounted;
    floorReticle.position.y = surfaceHeightM + 0.008;
    gridHelper.visible = showScaleGrid && !cameraPassThrough;

    // Position 3D Vertical Ceiling Height Calibration Pole neatly beside fixture
    rulerGroup.visible = showScaleGrid;
    if (showScaleGrid) {
      const poleX = Math.max(0.55, diameterCm / 200 + 0.34);
      const poleZ = isWallMounted && !cameraPassThrough ? -1.92 : 0;
      rulerGroup.position.set(poleX, 0, poleZ);

      const dropSpan = Math.max(0.08, ceilingM - clearanceM);
      dropPole.scale.set(1, dropSpan, 1);
      dropPole.position.set(0, clearanceM + dropSpan / 2, 0);

      const clearSpan = Math.max(0.08, clearanceM - surfaceHeightM);
      clearancePole.scale.set(1, clearSpan, 1);
      clearancePole.position.set(0, surfaceHeightM + clearSpan / 2, 0);

      ceilingTickBar.position.set(-0.04, ceilingM, 0);
      dropEndTickBar.position.set(-0.07, clearanceM, 0);
      floorTickBar.position.set(-0.04, surfaceHeightM + 0.01, 0);

      textures.updateRulerLabel(
        ceilingCm,
        dropCm,
        Math.max(0, ceilingCm - dropCm),
        isAr,
      );
      rulerSprite.position.set(0.38, Math.max(surfaceHeightM + 0.45, clearanceM + 0.05), 0);
    }

    return { surfaceHeightM };
  };

  const dispose = () => {
    geos.forEach((g) => g.dispose());
    mats.forEach((m) => m.dispose());
  };

  return { root, updateRoom, dispose };
}
