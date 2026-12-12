import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  ChevronDown,
  ChevronUp,
  Download,
  Eye,
  Lightbulb,
  Maximize2,
  Moon,
  Palette,
  RotateCcw,
  Ruler,
  ShoppingBag,
  Sparkles,
  Sun,
  Sunrise,
  Sunset,
  VideoOff,
  X,
} from 'lucide-react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { useStore } from '../context/StoreContext';
import {
  CEILING_HEIGHT_PRESETS,
  getArDefaultsForProduct,
  getSuggestedRoomNote,
  KELVIN_PRESETS,
  ROOM_AMBIANCE_PRESETS,
  type ArRoomPreset,
  type RoomAmbiancePreset,
} from './ar/arSupport';
import { buildProceduralLuminaire, type BuiltLuminaire } from './ar/luminaireBuilder';
import { createProceduralTextureBundle } from './ar/proceduralTextures';
import { buildArchitecturalRoom, type BuiltRoomEnvironment } from './ar/roomBuilder';
import { ResilientImage } from './ResilientImage';
import { Button } from './ui/Button';
import { RangeSlider } from './ui/RangeSlider';

type ControlTab = 'scale' | 'light' | 'finish' | 'camera';
type CameraPreset = 'room' | 'elevation' | 'underneath';

function probeSoftwareWebGL(): { supported: boolean; isSoftware: boolean } {
  try {
    const testCanvas = document.createElement('canvas');
    const gl =
      (testCanvas.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (testCanvas.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) return { supported: false, isSoftware: true };
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = debugInfo
      ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || '')
      : '';
    const isSoftware = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return { supported: true, isSoftware };
  } catch {
    return { supported: false, isSoftware: true };
  }
}

export function ARRoomViewerModal() {
  const {
    arViewerProduct,
    setArViewerProduct,
    locale,
    formatMoney,
    addToCart,
    navigate,
    setBespokePrefill,
    showToast,
  } = useStore();
  const isAr = locale === 'ar';

  const product = arViewerProduct;
  const defaults = useMemo(
    () => (product ? getArDefaultsForProduct(product) : null),
    [product],
  );

  const [diameterCm, setDiameterCm] = useState(80);
  const [dropCm, setDropCm] = useState(110);
  const [ceilingCm, setCeilingCm] = useState(300);
  const [dimmerPct, setDimmerPct] = useState(88);
  const [kelvin, setKelvin] = useState<2200 | 2700 | 3000>(2700);
  const [ambiance, setAmbiance] = useState<RoomAmbiancePreset>('evening');
  const [selectedFinish, setSelectedFinish] = useState('');
  const [roomPreset, setRoomPreset] = useState<ArRoomPreset>('dining');
  const [showScaleGrid, setShowScaleGrid] = useState(true);
  const [showLightProjection, setShowLightProjection] = useState(true);
  const [autoRotate, setAutoRotate] = useState(false);

  // Live AR pass-through alignment offsets (cm / m)
  const [arOffsetXCm, setArOffsetXCm] = useState(0);
  const [arOffsetYCm, setArOffsetYCm] = useState(0);
  const [arDepthM, setArDepthM] = useState(2.35);

  const [activeTab, setActiveTab] = useState<ControlTab>('scale');
  const [controlsCollapsed, setControlsCollapsed] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraBusy, setCameraBusy] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [isSoftwareRenderer, setIsSoftwareRenderer] = useState(false);

  const canvasMountRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  // Keep latest live parameters accessible inside imperative Three.js handlers
  const liveParamsRef = useRef({
    diameterCm: 80,
    dropCm: 110,
    ceilingCm: 300,
    cameraActive: false,
    arOffsetXCm: 0,
    arOffsetYCm: 0,
    arDepthM: 2.35,
  });

  liveParamsRef.current = {
    diameterCm,
    dropCm,
    ceilingCm,
    cameraActive,
    arOffsetXCm,
    arOffsetYCm,
    arDepthM,
  };

  const sceneHandleRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    renderer: THREE.WebGLRenderer;
    controls: OrbitControls;
    hemiLight: THREE.HemisphereLight;
    keyFill: THREE.DirectionalLight;
    luminaire: BuiltLuminaire;
    room: BuiltRoomEnvironment;
    applyCameraPreset: (preset: CameraPreset) => void;
    syncCameraTargetToFixture: () => void;
    requestRender: () => void;
    isSoftwareGl: boolean;
    prevTargetY: number;
  } | null>(null);

  // Sync initial defaults cleanly when switching inspected luminaire
  useEffect(() => {
    if (!product || !defaults) return;
    setDiameterCm(defaults.defaultDiameterCm);
    setDropCm(defaults.defaultDropCm);
    setCeilingCm(defaults.defaultCeilingCm);
    setDimmerPct(88);
    setKelvin(2700);
    setAmbiance('evening');
    setSelectedFinish(product.finishes[0] || 'Amber & Smoked Olive');
    setRoomPreset(defaults.defaultRoomPreset);
    setShowScaleGrid(true);
    setShowLightProjection(true);
    setArOffsetXCm(0);
    setArOffsetYCm(0);
    setArDepthM(2.35);
    setActiveTab('scale');
    setControlsCollapsed(false);
    setCameraError(null);
    setWebglError(null);
  }, [product, defaults]);

  const stopCameraStream = useCallback(() => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, []);

  const closeModal = useCallback(() => {
    stopCameraStream();
    setArViewerProduct(null);
  }, [setArViewerProduct, stopCameraStream]);

  useEffect(() => {
    if (!product) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [product, closeModal]);

  useEffect(() => {
    return () => {
      stopCameraStream();
    };
  }, [stopCameraStream]);

  // Isolated Three.js WebGL context lifecycle
  useEffect(() => {
    if (!product || !defaults) return;
    const container = canvasMountRef.current;
    if (!container) return;

    const { supported, isSoftware } = probeSoftwareWebGL();
    if (!supported) {
      setWebglError(
        isAr
          ? 'المتصفح الحالي لا يدعم العرض ثلاثي الأبعاد عبر WebGL.'
          : 'WebGL 3D acceleration is unavailable in this browser.',
      );
      return;
    }
    setIsSoftwareRenderer(isSoftware);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftware,
        alpha: true,
        powerPreference: isSoftware ? 'default' : 'high-performance',
      });
    } catch {
      setWebglError(
        isAr ? 'تعذر تشغيل محرك العرض ثلاثي الأبعاد.' : 'Unable to initialize 3D WebGL context.',
      );
      return;
    }

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);
    renderer.setPixelRatio(isSoftware ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = !isSoftware;
    if (!isSoftware) {
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1e1916);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmrem.dispose();

    const isSconce = defaults.archetype === 'sconce';
    const maxAniso = isSoftware ? 1 : Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
    const textures = createProceduralTextureBundle(maxAniso);
    const room = buildArchitecturalRoom(textures, isSoftware);
    const luminaire = buildProceduralLuminaire(product, textures, isSoftware);
    scene.add(room.root, luminaire.root);

    const hemiLight = new THREE.HemisphereLight(0xe6d3bc, 0x2d241e, 0.36);
    scene.add(hemiLight);
    const keyFill = new THREE.DirectionalLight(0xffd7ab, 0.28);
    keyFill.position.set(2.8, 3.6, 2.5);
    scene.add(keyFill);

    const initialCenterY = luminaire.getFixtureCenterWorldY(
      defaults.defaultDiameterCm,
      defaults.defaultDropCm,
      defaults.defaultCeilingCm,
    );
    const initialTargetZ = isSconce ? -1.96 : 0;

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.08, 35);
    camera.position.set(
      isSconce ? 1.15 : 1.75,
      Math.max(1.25, initialCenterY - 0.05),
      isSconce ? -0.35 : 2.55,
    );

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, Math.max(0.75, initialCenterY), initialTargetZ);
    controls.enableDamping = !isSoftware;
    controls.dampingFactor = 0.06;
    controls.minDistance = 0.85;
    controls.maxDistance = 6.5;
    controls.maxPolarAngle = Math.PI * 0.64;
    controls.minPolarAngle = 0.22;
    controls.enablePan = true;
    controls.update();

    let rafId = 0;
    let renderScheduled = false;
    let disposed = false;

    const performRender = () => {
      if (disposed) return;
      renderScheduled = false;
      controls.update();
      renderer.render(scene, camera);
    };

    const requestRender = () => {
      if (disposed || renderScheduled) return;
      renderScheduled = true;
      rafId = window.requestAnimationFrame(performRender);
    };

    const computeActiveTarget = () => {
      const live = liveParamsRef.current;
      const arOffX = live.cameraActive ? live.arOffsetXCm / 100 : 0;
      const arOffY = live.cameraActive ? live.arOffsetYCm / 100 : 0;
      const zCenter = live.cameraActive ? 0 : isSconce ? -1.96 : 0;
      const centerY =
        luminaire.getFixtureCenterWorldY(live.diameterCm, live.dropCm, live.ceilingCm) + arOffY;
      return { x: arOffX, y: Math.max(0.65, centerY), z: zCenter };
    };

    const applyCameraPreset = (preset: CameraPreset) => {
      const target = computeActiveTarget();
      const live = liveParamsRef.current;
      const distScale = Math.max(1.0, live.diameterCm / 100);
      const baseDepth = live.cameraActive ? live.arDepthM : 2.35 * (0.78 + distScale * 0.28);

      if (preset === 'elevation') {
        camera.position.set(target.x, target.y, target.z + baseDepth);
        controls.target.set(target.x, target.y, target.z);
      } else if (preset === 'underneath') {
        camera.position.set(
          target.x + 0.28,
          Math.max(0.45, target.y - 0.95),
          target.z + (isSconce ? 1.15 : 1.25),
        );
        controls.target.set(target.x, target.y + 0.08, target.z);
      } else {
        camera.position.set(
          target.x + (isSconce ? 1.1 : 1.55 * distScale * 0.72),
          Math.max(1.05, target.y - 0.08),
          target.z + baseDepth,
        );
        controls.target.set(target.x, target.y, target.z);
      }
      if (sceneHandleRef.current) {
        sceneHandleRef.current.prevTargetY = controls.target.y;
      }
      controls.update();
      requestRender();
    };

    const syncCameraTargetToFixture = () => {
      if (!sceneHandleRef.current) return;
      const next = computeActiveTarget();
      const deltaY = next.y - sceneHandleRef.current.prevTargetY;
      if (Math.abs(deltaY) > 0.002) {
        controls.target.y = next.y;
        camera.position.y = Math.max(0.4, camera.position.y + deltaY);
        sceneHandleRef.current.prevTargetY = next.y;
      }
      controls.target.x = next.x;
      controls.target.z = next.z;
      controls.update();
    };

    sceneHandleRef.current = {
      scene,
      camera,
      renderer,
      controls,
      hemiLight,
      keyFill,
      luminaire,
      room,
      applyCameraPreset,
      syncCameraTargetToFixture,
      requestRender,
      isSoftwareGl: isSoftware,
      prevTargetY: controls.target.y,
    };

    controls.addEventListener('change', requestRender);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      window.cancelAnimationFrame(rafId);
      setWebglError(
        isAr
          ? 'تم إيقاف سياق العرض ثلاثي الأبعاد مؤقتاً بواسطة النظام.'
          : 'The 3D graphics context was paused by your browser.',
      );
    };
    const onContextRestored = () => {
      setWebglError(null);
      requestRender();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const resizeObserver = new ResizeObserver(() => {
      if (!container || disposed) return;
      const w = Math.max(container.clientWidth, 320);
      const h = Math.max(container.clientHeight, 320);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    });
    resizeObserver.observe(container);

    let animLoopId = 0;
    const tick = () => {
      if (disposed) return;
      if (controls.autoRotate || (!isSoftware && controls.enableDamping)) {
        controls.update();
        renderer.render(scene, camera);
      }
      animLoopId = window.requestAnimationFrame(tick);
    };
    if (!isSoftware) {
      animLoopId = window.requestAnimationFrame(tick);
    }

    requestRender();

    return () => {
      disposed = true;
      sceneHandleRef.current = null;
      window.cancelAnimationFrame(rafId);
      window.cancelAnimationFrame(animLoopId);
      resizeObserver.disconnect();
      controls.removeEventListener('change', requestRender);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      luminaire.dispose();
      room.dispose();
      textures.dispose();
      envTarget.dispose();
      renderer.dispose();
      container.innerHTML = '';
    };
  }, [product, defaults, isAr]);

  // Real-time synchronization of Ceiling Height Calibration, Room Ambiance, AR Offset, & Luminaire State
  useEffect(() => {
    const handle = sceneHandleRef.current;
    if (!handle || !defaults) return;

    const {
      scene,
      renderer,
      controls,
      hemiLight,
      keyFill,
      luminaire,
      room,
      syncCameraTargetToFixture,
      requestRender,
      isSoftwareGl,
    } = handle;

    const kelvinPreset = KELVIN_PRESETS.find((k) => k.kelvin === kelvin) || KELVIN_PRESETS[1];
    const amb = ROOM_AMBIANCE_PRESETS[ambiance];

    if (cameraActive) {
      scene.background = null;
      renderer.setClearColor(0x000000, 0);
      renderer.toneMappingExposure = 1.04;
    } else {
      const bgHex = amb.bgTintHex[roomPreset];
      scene.background = new THREE.Color(bgHex);
      renderer.setClearColor(bgHex, 1);
      renderer.toneMappingExposure = amb.exposure;
    }

    hemiLight.color.setHex(amb.hemiSkyHex);
    hemiLight.groundColor.setHex(amb.hemiGroundHex);
    hemiLight.intensity = cameraActive ? 0.85 : amb.hemiIntensity;

    keyFill.color.setHex(amb.keyFillHex);
    keyFill.intensity = cameraActive ? 0.55 : amb.keyFillIntensity;

    const isWallMounted = defaults.archetype === 'sconce';
    const arOffX = arOffsetXCm / 100;
    const arOffY = arOffsetYCm / 100;

    const { surfaceHeightM } = room.updateRoom({
      preset: roomPreset,
      ambiance,
      ceilingCm,
      dropCm,
      diameterCm,
      showScaleGrid,
      cameraPassThrough: cameraActive,
      isAr,
      arOffsetY: arOffY,
      isWallMounted,
    });

    luminaire.updateConfig({
      diameterCm,
      dropCm,
      ceilingCm,
      dimmerPct,
      kelvinHex: kelvinPreset.hex,
      finishName: selectedFinish,
      showLightProjection,
      surfaceHeightM,
      cameraPassThrough: cameraActive,
      causticMultiplier: amb.causticMultiplier,
      envIntensity: amb.envIntensity,
      arOffset: {
        x: arOffX,
        y: arOffY,
        z: cameraActive ? 2.35 - arDepthM : 0,
      },
    });

    syncCameraTargetToFixture();
    controls.autoRotate = !isSoftwareGl && autoRotate;
    controls.autoRotateSpeed = 1.4;
    requestRender();
  }, [
    defaults,
    diameterCm,
    dropCm,
    ceilingCm,
    dimmerPct,
    kelvin,
    ambiance,
    selectedFinish,
    roomPreset,
    showScaleGrid,
    showLightProjection,
    cameraActive,
    autoRotate,
    arOffsetXCm,
    arOffsetYCm,
    arDepthM,
    isAr,
  ]);

  const handleToggleLiveCamera = async () => {
    if (cameraActive) {
      stopCameraStream();
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError(
        isAr
          ? 'هذا المتصفح أو الجهاز لا يتيح الوصول إلى الكاميرا الخلفية. يمكنك استخدام أوضاع الغرف ثلاثية الأبعاد.'
          : 'Live camera access is unavailable on this browser/device. Use the calibrated 3D Room Presets instead.',
      );
      return;
    }

    setCameraBusy(true);
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });
      mediaStreamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraActive(true);
      sceneHandleRef.current?.applyCameraPreset('elevation');
    } catch {
      setCameraError(
        isAr
          ? 'لم يتم السماح بالوصول للكاميرا. يمكنك المعاينة داخل الغرف المعمارية ثلاثية الأبعاد.'
          : 'Camera permission was declined or no camera was detected. Continue previewing in the 3D Room stage.',
      );
      stopCameraStream();
    } finally {
      setCameraBusy(false);
    }
  };

  const handleSaveSnapshot = () => {
    const handle = sceneHandleRef.current;
    if (!handle || !product) return;
    const { renderer, scene, camera } = handle;
    renderer.render(scene, camera);

    const webglCanvas = renderer.domElement;
    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = webglCanvas.width;
    exportCanvas.height = webglCanvas.height;
    const ctx = exportCanvas.getContext('2d');
    if (!ctx) return;

    if (cameraActive && videoRef.current && videoRef.current.readyState >= 2) {
      const v = videoRef.current;
      const vw = v.videoWidth || exportCanvas.width;
      const vh = v.videoHeight || exportCanvas.height;
      const scale = Math.max(exportCanvas.width / vw, exportCanvas.height / vh);
      const dw = vw * scale;
      const dh = vh * scale;
      ctx.drawImage(
        v,
        (exportCanvas.width - dw) / 2,
        (exportCanvas.height - dh) / 2,
        dw,
        dh,
      );
    }
    ctx.drawImage(webglCanvas, 0, 0);

    const ambLabel = ROOM_AMBIANCE_PRESETS[ambiance].labelEn;
    ctx.fillStyle = 'rgba(20, 17, 15, 0.85)';
    ctx.fillRect(20, exportCanvas.height - 64, 520, 44);
    ctx.fillStyle = '#F5EFE6';
    ctx.font = '600 15px system-ui, -apple-system, sans-serif';
    ctx.fillText(
      `BEIT EL SAAD · Ø${diameterCm}cm · Drop ${dropCm}cm · Ceil ${(ceilingCm / 100).toFixed(2)}m · ${kelvin}K · ${ambLabel}`,
      34,
      exportCanvas.height - 37,
    );

    const link = document.createElement('a');
    link.download = `${product.slug}-ar-room-preview.png`;
    link.href = exportCanvas.toDataURL('image/png');
    link.click();

    showToast(
      isAr ? 'تم حفظ صورة المعاينة بنجاح' : 'Room preview snapshot saved',
      'success',
    );
  };

  if (!product || !defaults) return null;

  const title = isAr ? product.nameAr : product.nameEn;
  const isWallMounted = defaults.archetype === 'sconce';
  const clearanceCm = Math.max(0, ceilingCm - dropCm);
  const surfaceHeightCm =
    cameraActive || roomPreset === 'studio' || isWallMounted
      ? 0
      : roomPreset === 'dining'
        ? 76
        : 42;
  const heightAboveSurfaceCm = Math.max(0, clearanceCm - surfaceHeightCm);

  const handlePrimaryAction = () => {
    if (product.purchaseMode === 'quote_only') {
      setBespokePrefill({
        productType: product.category,
        colorFinish: selectedFinish,
        desiredDimensions: `Dia ${diameterCm} cm × Drop ${dropCm} cm (Ceiling ${ceilingCm} cm)`,
        projectBrief: isAr
          ? `طلب عرض سعر من المعاينة ثلاثية الأبعاد للقطعة ${product.nameAr} بقطر ${diameterCm} سم وهبوط ${dropCm} سم وارتفاع سقف ${ceilingCm} سم وإضاءة ${kelvin}K.`
          : `Bespoke quote from 3D/AR preview for ${product.nameEn}: Diameter ${diameterCm} cm, Drop ${dropCm} cm, Ceiling ${ceilingCm} cm, Light ${kelvin}K, Finish ${selectedFinish}.`,
      });
      closeModal();
      navigate('/bespoke');
      return;
    }

    addToCart({
      productId: product.id,
      sku: product.sku,
      slug: product.slug,
      nameEn: product.nameEn,
      nameAr: product.nameAr,
      finish: `${selectedFinish} (Ø${diameterCm}cm / Drop ${dropCm}cm / Ceil ${ceilingCm}cm)`,
      priceEgp: product.priceEgp,
      quantity: 1,
      imageUrl: product.imageUrl,
      fragilePacking: product.fragilePacking,
      leadTimeDays: product.leadTimeDays,
    });
    closeModal();
  };

  const cycleAmbiance = () => {
    const order: RoomAmbiancePreset[] = ['daylight', 'dusk', 'evening', 'midnight'];
    const idx = order.indexOf(ambiance);
    setAmbiance(order[(idx + 1) % order.length]);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isAr ? `معاينة الغرفة ثلاثية الأبعاد — ${title}` : `3D & AR Room Viewer — ${title}`}
      className="fixed inset-0 z-50 bg-[#14110F] text-[#F5EFE6] select-none overflow-hidden"
    >
      {/* Underlying Live AR Room Camera Feed */}
      <video
        ref={videoRef}
        playsInline
        muted
        autoPlay
        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-200 ${
          cameraActive ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Live AR Ceiling Calibration Alignment Guide (subtle architectural horizon line) */}
      {cameraActive && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[16%] z-10 flex items-center justify-center"
        >
          <div className="w-[72%] max-w-xl border-t border-dashed border-[#D48C46]/65 relative">
            <span className="absolute -top-5 start-0 px-2 py-0.5 rounded bg-[#14110F]/85 text-[10px] font-mono-tabular text-[#D48C46] border border-[#342D27]">
              {isAr
                ? `خط السقف المرجعي · ${(ceilingCm / 100).toFixed(2)}م`
                : `CEILING CALIBRATION LINE · ${(ceilingCm / 100).toFixed(2)}m`}
            </span>
          </div>
        </div>
      )}

      {/* Isolated Three.js WebGL Viewport Container */}
      <div
        ref={canvasMountRef}
        className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing"
      />

      {/* Graceful Static 2D Fallback when WebGL fails or loses context */}
      {webglError && (
        <div className="absolute inset-0 z-10 flex items-center justify-center p-6 bg-[#14110F]">
          <div className="max-w-md w-full rounded-2xl bg-[#1D1815] border border-[#342D27] p-6 space-y-4 text-center">
            <div className="aspect-[4/3] rounded-xl overflow-hidden bg-[#25201C]">
              <ResilientImage
                src={product.imageUrl}
                alt={title}
                className="w-full h-full object-cover"
              />
            </div>
            <p className="text-sm text-[#D48C46] font-medium">{webglError}</p>
            <p className="text-xs text-[#B8AFA4]">
              {isAr
                ? `المواصفات: القطر ${diameterCm} سم · الهبوط ${dropCm} سم · ارتفاع السقف ${ceilingCm} سم`
                : `Configured Scale: Ø ${diameterCm} cm · Drop ${dropCm} cm · Ceiling ${ceilingCm} cm`}
            </p>
            <Button onClick={closeModal} className="w-full">
              {isAr ? 'العودة للقطعة' : 'Return to Product'}
            </Button>
          </div>
        </div>
      )}

      {/* Top Solid Control Header (No backdrop-blur over WebGL) */}
      <header className="absolute top-3 inset-x-3 sm:top-4 sm:inset-x-4 z-20 flex flex-wrap items-center justify-between gap-2.5 pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-3 rounded-2xl bg-[#1D1815]/95 border border-[#342D27] px-3.5 py-2 max-w-full">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.14em] text-[#D48C46]">
              <span>{isAr ? 'معاينة الحجم والإضاءة' : 'AR Scale & Light Studio'}</span>
              {cameraActive && (
                <span className="px-1.5 py-0.5 rounded bg-[#2D5D5C] text-[#FAF7F2]">
                  {isAr ? 'كاميرا AR' : 'LIVE AR'}
                </span>
              )}
            </div>
            <h2 className="text-sm sm:text-base font-medium text-[#F5EFE6] truncate max-w-[200px] sm:max-w-xs">
              {title}
            </h2>
          </div>

          <div className="hidden lg:flex items-center gap-1.5 ps-3 border-s border-[#342D27] text-xs font-mono-tabular text-[#D9CFC2]">
            <span className="px-2 py-1 rounded-lg bg-[#25201C] border border-[#342D27]">
              Ø {diameterCm} cm
            </span>
            <span className="px-2 py-1 rounded-lg bg-[#25201C] border border-[#342D27]">
              {isAr ? 'سقف' : 'Ceil'} {(ceilingCm / 100).toFixed(2)}m
            </span>
            <span className="px-2 py-1 rounded-lg bg-[#25201C] border border-[#342D27]">
              {roomPreset === 'dining' && !cameraActive && !isWallMounted
                ? `${isAr ? 'فوق الطاولة' : 'Above Table'} ${heightAboveSurfaceCm} cm`
                : `${isAr ? 'الخلوص' : 'Clearance'} ${clearanceCm} cm`}
            </span>
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5 rounded-2xl bg-[#1D1815]/95 border border-[#342D27] p-1.5">
          {!cameraActive && (
            <button
              type="button"
              onClick={cycleAmbiance}
              title={isAr ? 'تبديل إضاءة الغرفة' : 'Cycle Room Ambiance'}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs bg-[#25201C] text-[#D48C46] hover:text-[#F5EFE6] border border-[#342D27] transition-colors cursor-pointer"
            >
              {ambiance === 'daylight' ? (
                <Sun className="w-3.5 h-3.5" />
              ) : ambiance === 'dusk' ? (
                <Sunset className="w-3.5 h-3.5" />
              ) : ambiance === 'evening' ? (
                <Sunrise className="w-3.5 h-3.5" />
              ) : (
                <Moon className="w-3.5 h-3.5" />
              )}
              <span className="hidden md:inline">
                {isAr
                  ? ROOM_AMBIANCE_PRESETS[ambiance].labelAr
                  : ROOM_AMBIANCE_PRESETS[ambiance].labelEn}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={() => sceneHandleRef.current?.applyCameraPreset('room')}
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs text-[#D9CFC2] hover:bg-[#25201C] hover:text-[#F5EFE6] transition-colors cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>{isAr ? 'الغرفة' : 'Room'}</span>
          </button>
          <button
            type="button"
            onClick={() => sceneHandleRef.current?.applyCameraPreset('elevation')}
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs text-[#D9CFC2] hover:bg-[#25201C] hover:text-[#F5EFE6] transition-colors cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{isAr ? 'واجهة' : 'Front'}</span>
          </button>
          <button
            type="button"
            onClick={() => sceneHandleRef.current?.applyCameraPreset('underneath')}
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs text-[#D9CFC2] hover:bg-[#25201C] hover:text-[#F5EFE6] transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isAr ? 'أسفل' : 'Below'}</span>
          </button>

          <button
            type="button"
            onClick={handleSaveSnapshot}
            aria-label={isAr ? 'حفظ لقطة' : 'Save preview snapshot'}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs bg-[#25201C] text-[#F5EFE6] hover:text-[#D48C46] border border-[#342D27] transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{isAr ? 'لقطة' : 'Snapshot'}</span>
          </button>

          <button
            type="button"
            onClick={closeModal}
            aria-label={isAr ? 'إغلاق المعاينة' : 'Close 3D viewer'}
            className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-[#25201C] text-[#F5EFE6] hover:bg-[#D48C46] hover:text-[#14110F] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </header>

      {cameraError && (
        <div className="absolute top-20 inset-x-4 mx-auto max-w-md z-20 rounded-xl bg-[#1D1815]/95 border border-[#D48C46]/60 px-4 py-2.5 text-xs text-[#F5EFE6] flex items-center justify-between gap-3">
          <span>{cameraError}</span>
          <button
            type="button"
            onClick={() => setCameraError(null)}
            className="text-[#B8AFA4] hover:text-[#F5EFE6] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Collapsible Bottom Dock */}
      <section className="absolute bottom-3 inset-x-3 sm:bottom-4 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:w-[740px] sm:max-w-[calc(100vw-2rem)] z-20 flex flex-col items-center pointer-events-none">
        <button
          type="button"
          onClick={() => setControlsCollapsed((c) => !c)}
          className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-t-xl rounded-b-lg bg-[#1D1815]/95 border border-[#342D27] text-[11px] font-medium text-[#D9CFC2] hover:text-[#D48C46] transition-colors cursor-pointer"
        >
          {controlsCollapsed ? (
            <>
              <ChevronUp className="w-3.5 h-3.5" />
              <span>{isAr ? 'إظهار أدوات المعايرة والإضاءة' : 'Show Calibration & Controls'}</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5" />
              <span>{isAr ? 'إخفاء اللوحة للمعاينة الكاملة' : 'Hide Controls'}</span>
            </>
          )}
        </button>

        {!controlsCollapsed && (
          <div className="pointer-events-auto w-full max-h-[58vh] overflow-y-auto inner-scroll rounded-2xl bg-[#1D1815]/95 border border-[#342D27] p-3.5 sm:p-4 space-y-3.5 shadow-2xl">
            {/* Compact Tab Selector */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#342D27]">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    {
                      id: 'scale',
                      icon: Ruler,
                      label: isAr ? 'المعايرة والمقاس' : 'Scale & Ceiling',
                    },
                    {
                      id: 'light',
                      icon: Sun,
                      label: isAr ? 'الإضاءة والأجواء' : 'Light & Ambiance',
                    },
                    {
                      id: 'finish',
                      icon: Palette,
                      label: isAr ? 'التشطيب والغرفة' : 'Finish & Room',
                    },
                    {
                      id: 'camera',
                      icon: Camera,
                      label: isAr ? 'كاميرا AR' : 'AR Camera',
                    },
                  ] as const
                ).map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#D48C46] text-[#14110F] font-medium'
                          : 'bg-[#25201C] text-[#D9CFC2] hover:text-[#F5EFE6] border border-[#342D27]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {!isSoftwareRenderer && (
                <button
                  type="button"
                  onClick={() => setAutoRotate((a) => !a)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] border transition-colors cursor-pointer ${
                    autoRotate
                      ? 'bg-[#2D5D5C] border-[#2D5D5C] text-[#FAF7F2]'
                      : 'bg-[#25201C] border-[#342D27] text-[#B8AFA4] hover:text-[#F5EFE6]'
                  }`}
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>{isAr ? 'دوران' : 'Orbit'}</span>
                </button>
              )}
            </div>

            {/* Tab 1: Real-Time Ceiling Height Calibration & Fixture Scale */}
            {activeTab === 'scale' && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] text-[#B8AFA4]">
                    {isAr ? 'معايرة ارتفاع السقف:' : 'Ceiling Calibration:'}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {CEILING_HEIGHT_PRESETS.map((preset) => (
                      <button
                        key={preset.cm}
                        type="button"
                        onClick={() => {
                          setCeilingCm(preset.cm);
                          if (dropCm > preset.cm - 60) {
                            setDropCm(Math.max(defaults.minDropCm, preset.cm - 65));
                          }
                        }}
                        className={`px-2.5 py-1 rounded-lg text-[11px] border transition-colors cursor-pointer ${
                          ceilingCm === preset.cm
                            ? 'bg-[#D48C46] border-[#D48C46] text-[#14110F] font-medium'
                            : 'bg-[#25201C] border-[#342D27] text-[#D9CFC2] hover:text-[#F5EFE6]'
                        }`}
                      >
                        {isAr ? preset.labelAr : preset.labelEn}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] text-[#B8AFA4]">
                      <span>{isAr ? 'قطر الوحدة' : 'Fixture Diameter'}</span>
                      <span className="font-mono-tabular text-[#D48C46]">{diameterCm} cm</span>
                    </div>
                    <RangeSlider
                      min={defaults.minDiameterCm}
                      max={defaults.maxDiameterCm}
                      step={5}
                      value={diameterCm}
                      onChange={setDiameterCm}
                      ariaLabel={isAr ? 'قطر الوحدة بالسنتيمتر' : 'Fixture diameter in cm'}
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] text-[#B8AFA4]">
                      <span>
                        {isWallMounted
                          ? isAr
                            ? 'النزول عن السقف'
                            : 'Mount Below Ceiling'
                          : isAr
                            ? 'طول التعليق'
                            : 'Suspension Drop'}
                      </span>
                      <span className="font-mono-tabular text-[#D48C46]">{dropCm} cm</span>
                    </div>
                    <RangeSlider
                      min={defaults.minDropCm}
                      max={Math.min(defaults.maxDropCm, ceilingCm - 55)}
                      step={5}
                      value={dropCm}
                      onChange={setDropCm}
                      ariaLabel={isAr ? 'طول التعليق' : 'Suspension drop in cm'}
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] text-[#B8AFA4]">
                      <span>{isAr ? 'ارتفاع السقف' : 'Room Ceiling'}</span>
                      <span className="font-mono-tabular text-[#D48C46]">{ceilingCm} cm</span>
                    </div>
                    <RangeSlider
                      min={240}
                      max={480}
                      step={5}
                      value={ceilingCm}
                      onChange={(nextCeiling) => {
                        setCeilingCm(nextCeiling);
                        if (dropCm > nextCeiling - 60) {
                          setDropCm(Math.max(defaults.minDropCm, nextCeiling - 65));
                        }
                      }}
                      ariaLabel={isAr ? 'ارتفاع السقف' : 'Room ceiling height in cm'}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#B8AFA4]">
                  <span>
                    {getSuggestedRoomNote(diameterCm, clearanceCm, ceilingCm, locale, isWallMounted)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowScaleGrid((s) => !s)}
                    className={`px-2.5 py-1 rounded-lg border text-[11px] cursor-pointer ${
                      showScaleGrid
                        ? 'bg-[#25201C] border-[#D48C46] text-[#D48C46]'
                        : 'bg-[#25201C] border-[#342D27] text-[#B8AFA4]'
                    }`}
                  >
                    {showScaleGrid
                      ? isAr
                        ? 'المسطرة والمقياس: مفعل'
                        : '3D Ruler & Grid: On'
                      : isAr
                        ? 'المسطرة والمقياس: مخفي'
                        : '3D Ruler & Grid: Off'}
                  </button>
                </div>
              </div>
            )}

            {/* Tab 2: Room Ambiance Presets & Light Projection */}
            {activeTab === 'light' && (
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <p className="text-[11px] text-[#B8AFA4]">
                    {isAr ? 'إضاءة الجو العام للغرفة' : 'Room Ambiance Lighting'}
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {(Object.keys(ROOM_AMBIANCE_PRESETS) as RoomAmbiancePreset[]).map((key) => {
                      const preset = ROOM_AMBIANCE_PRESETS[key];
                      const active = ambiance === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setAmbiance(key)}
                          className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#D48C46] border-[#D48C46] text-[#14110F] font-medium'
                              : 'bg-[#25201C] border-[#342D27] text-[#D9CFC2] hover:text-[#F5EFE6]'
                          }`}
                        >
                          {key === 'daylight' ? (
                            <Sun className="w-3.5 h-3.5" />
                          ) : key === 'dusk' ? (
                            <Sunset className="w-3.5 h-3.5" />
                          ) : key === 'evening' ? (
                            <Sunrise className="w-3.5 h-3.5" />
                          ) : (
                            <Moon className="w-3.5 h-3.5" />
                          )}
                          <span>{isAr ? preset.labelAr : preset.labelEn}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center pt-1">
                  <div className="sm:col-span-5 space-y-1">
                    <div className="flex justify-between text-[11px] text-[#B8AFA4]">
                      <span>{isAr ? 'شدة إضاءة الوحدة' : 'Fixture Dimmer'}</span>
                      <span className="font-mono-tabular text-[#D48C46]">{dimmerPct}%</span>
                    </div>
                    <RangeSlider
                      min={0}
                      max={100}
                      step={5}
                      value={dimmerPct}
                      onChange={setDimmerPct}
                      ariaLabel={isAr ? 'شدة الإضاءة' : 'Lumen dimmer percentage'}
                    />
                  </div>

                  <div className="sm:col-span-7 flex flex-wrap items-center gap-1.5">
                    {KELVIN_PRESETS.map((preset) => (
                      <button
                        key={preset.kelvin}
                        type="button"
                        onClick={() => setKelvin(preset.kelvin)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] border transition-colors cursor-pointer ${
                          kelvin === preset.kelvin
                            ? 'bg-[#1C1917] border-[#D48C46] text-[#F5EFE6]'
                            : 'bg-[#25201C] border-[#342D27] text-[#B8AFA4] hover:text-[#F5EFE6]'
                        }`}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: preset.cssHex }}
                        />
                        <span>{isAr ? preset.labelAr : preset.labelEn}</span>
                      </button>
                    ))}

                    <button
                      type="button"
                      onClick={() => setShowLightProjection((v) => !v)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] border cursor-pointer ${
                        showLightProjection
                          ? 'bg-[#2D5D5C] border-[#2D5D5C] text-[#FAF7F2]'
                          : 'bg-[#25201C] border-[#342D27] text-[#B8AFA4]'
                      }`}
                    >
                      <Lightbulb className="w-3 h-3" />
                      <span>{isAr ? 'حزمة الضوء' : 'Light Cast'}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 3: Glass & Brass Finishes + Architectural Room Backdrop */}
            {activeTab === 'finish' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <p className="text-[11px] text-[#B8AFA4]">
                    {isAr ? 'تشطيب الزجاج والنحاس' : 'Glass & Brass Finish'}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {product.finishes.map((fin) => (
                      <button
                        key={fin}
                        type="button"
                        onClick={() => setSelectedFinish(fin)}
                        className={`px-2.5 py-1.5 rounded-xl text-[11px] border transition-colors cursor-pointer ${
                          selectedFinish === fin
                            ? 'bg-[#D48C46] border-[#D48C46] text-[#14110F] font-medium'
                            : 'bg-[#25201C] border-[#342D27] text-[#D9CFC2] hover:text-[#F5EFE6]'
                        }`}
                      >
                        {fin}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <p className="text-[11px] text-[#B8AFA4]">
                    {isAr ? 'سياق الغرفة المرجعي' : 'Architectural Room Backdrop'}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        {
                          id: 'dining',
                          label: isAr ? 'غرفة طعام (طاولة ١٨٥ سم)' : 'Dining Table (185cm)',
                        },
                        {
                          id: 'terrace',
                          label: isAr ? 'تراس ساحلي' : 'Coastal Lounge',
                        },
                        {
                          id: 'studio',
                          label: isAr ? 'استوديو + مجسم ١٧٥ سم' : 'Studio + 175cm Figure',
                        },
                      ] as const
                    ).map((rm) => (
                      <button
                        key={rm.id}
                        type="button"
                        onClick={() => {
                          if (cameraActive) stopCameraStream();
                          setRoomPreset(rm.id);
                        }}
                        className={`px-2.5 py-1.5 rounded-xl text-[11px] border transition-colors cursor-pointer ${
                          !cameraActive && roomPreset === rm.id
                            ? 'bg-[#FAF7F2] border-[#FAF7F2] text-[#14110F] font-medium'
                            : 'bg-[#25201C] border-[#342D27] text-[#D9CFC2] hover:text-[#F5EFE6]'
                        }`}
                      >
                        {rm.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Tab 4: Live Camera Pass-Through + Live AR Ceiling Horizon Calibration */}
            {activeTab === 'camera' && (
              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <p className="text-xs font-medium text-[#F5EFE6]">
                      {isAr ? 'المعاينة الحية عبر كاميرا غرفتك' : 'Live Room Camera Pass-Through'}
                    </p>
                    <p className="text-[11px] text-[#B8AFA4]">
                      {isAr
                        ? 'وجّه الكاميرا نحو السقف ثم اضبط محاذاة السقف والعمق لتثبيت الوحدة في الغرفة.'
                        : 'Point at your ceiling, calibrate anchor depth and height below, then capture a snapshot.'}
                    </p>
                  </div>

                  <Button
                    size="sm"
                    disabled={cameraBusy}
                    variant={cameraActive ? 'secondary' : 'primary'}
                    onClick={() => void handleToggleLiveCamera()}
                    className="shrink-0"
                  >
                    {cameraActive ? (
                      <>
                        <VideoOff className="w-3.5 h-3.5" />
                        <span>{isAr ? 'إيقاف الكاميرا' : 'Exit AR Camera'}</span>
                      </>
                    ) : (
                      <>
                        <Camera className="w-3.5 h-3.5" />
                        <span>
                          {cameraBusy
                            ? isAr
                              ? 'جاري التشغيل...'
                              : 'Starting Camera...'
                            : isAr
                              ? 'تفعيل كاميرا الغرفة'
                              : 'Enable Room Camera'}
                        </span>
                      </>
                    )}
                  </Button>
                </div>

                {cameraActive && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[#342D27]">
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] text-[#B8AFA4]">
                        <span>{isAr ? 'محاذاة السقف رأسياً' : 'AR Ceiling Offset'}</span>
                        <span className="font-mono-tabular text-[#D48C46]">{arOffsetYCm} cm</span>
                      </div>
                      <RangeSlider
                        min={-80}
                        max={80}
                        step={5}
                        value={arOffsetYCm}
                        onChange={setArOffsetYCm}
                        ariaLabel={isAr ? 'محاذاة السقف رأسياً' : 'AR ceiling vertical offset'}
                      />
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] text-[#B8AFA4]">
                        <span>{isAr ? 'إزاحة أفقية' : 'Horizontal Shift'}</span>
                        <span className="font-mono-tabular text-[#D48C46]">{arOffsetXCm} cm</span>
                      </div>
                      <RangeSlider
                        min={-80}
                        max={80}
                        step={5}
                        value={arOffsetXCm}
                        onChange={setArOffsetXCm}
                        ariaLabel={isAr ? 'إزاحة أفقية' : 'AR horizontal shift'}
                      />
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] text-[#B8AFA4]">
                        <span>{isAr ? 'عمق المسافة' : 'Room Depth'}</span>
                        <span className="font-mono-tabular text-[#D48C46]">
                          {arDepthM.toFixed(1)} m
                        </span>
                      </div>
                      <RangeSlider
                        min={1.4}
                        max={4.0}
                        step={0.1}
                        value={arDepthM}
                        onChange={setArDepthM}
                        ariaLabel={isAr ? 'عمق الغرفة' : 'AR room depth in meters'}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Bottom Summary + Primary Commerce Action */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-[#342D27]">
              <div className="flex items-center gap-3 text-xs">
                <span className="font-mono-tabular font-semibold text-[#D48C46]">
                  {product.priceEgp > 0
                    ? formatMoney(product.priceEgp)
                    : isAr
                      ? 'تسعير حسب الطلب'
                      : 'Bespoke Project Quote'}
                </span>
                <span className="hidden sm:inline text-[#B8AFA4]">·</span>
                <span className="hidden sm:inline text-[#B8AFA4] truncate max-w-[230px]">
                  {selectedFinish}
                </span>
              </div>

              <Button size="sm" onClick={handlePrimaryAction}>
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>
                  {product.purchaseMode === 'quote_only'
                    ? isAr
                      ? 'اطلب عرض سعر بهذا المقاس'
                      : 'Request Bespoke Quote'
                    : isAr
                      ? 'أضف للحقيبة بهذا المقاس'
                      : 'Add Configured Piece'}
                </span>
              </Button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
