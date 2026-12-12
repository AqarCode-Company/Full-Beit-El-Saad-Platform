import * as THREE from 'three';

export interface ProceduralTextureBundle {
  glassBumpMap: THREE.CanvasTexture;
  causticMap: THREE.CanvasTexture;
  beamAlphaMap: THREE.CanvasTexture;
  plasterMap: THREE.CanvasTexture;
  scaleReticleMap: THREE.CanvasTexture;
  rulerLabelMap: THREE.CanvasTexture;
  updateRulerLabel: (ceilingCm: number, dropCm: number, clearanceCm: number, isAr: boolean) => void;
  dispose: () => void;
}

export function createProceduralTextureBundle(maxAnisotropy: number): ProceduralTextureBundle {
  // 1. Hand-blown rippled glass bump map (linear space)
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 256;
  bumpCanvas.height = 256;
  const bCtx = bumpCanvas.getContext('2d');
  if (bCtx) {
    const img = bCtx.createImageData(256, 256);
    for (let y = 0; y < 256; y++) {
      for (let x = 0; x < 256; x++) {
        const u = (x / 256) * Math.PI * 2;
        const v = (y / 256) * Math.PI * 2;
        const verticalRipple = Math.sin(u * 18 + Math.sin(v * 3) * 0.45) * 0.5 + 0.5;
        const horizontalWave = Math.sin(v * 10 + Math.cos(u * 4) * 0.35) * 0.5 + 0.5;
        const combined = Math.round((verticalRipple * 0.68 + horizontalWave * 0.32) * 255);
        const idx = (y * 256 + x) * 4;
        img.data[idx] = combined;
        img.data[idx + 1] = combined;
        img.data[idx + 2] = combined;
        img.data[idx + 3] = 255;
      }
    }
    bCtx.putImageData(img, 0, 0);
    bCtx.fillStyle = 'rgba(255,255,255,0.45)';
    for (let i = 0; i < 42; i++) {
      const bx = ((i * 73) % 244) + 6;
      const by = ((i * 137) % 244) + 6;
      const br = (i % 3) + 1.1;
      bCtx.beginPath();
      bCtx.arc(bx, by, br, 0, Math.PI * 2);
      bCtx.fill();
    }
  }
  const glassBumpMap = new THREE.CanvasTexture(bumpCanvas);
  glassBumpMap.wrapS = THREE.RepeatWrapping;
  glassBumpMap.wrapT = THREE.RepeatWrapping;
  glassBumpMap.repeat.set(2, 1);
  glassBumpMap.anisotropy = maxAnisotropy;

  // 2. Hand-blown glass caustic floor/wall light projection (SRGB)
  const causticCanvas = document.createElement('canvas');
  causticCanvas.width = 512;
  causticCanvas.height = 512;
  const cCtx = causticCanvas.getContext('2d');
  if (cCtx) {
    cCtx.clearRect(0, 0, 512, 512);
    const cx = 256;
    const cy = 256;

    const baseGrad = cCtx.createRadialGradient(cx, cy, 8, cx, cy, 248);
    baseGrad.addColorStop(0, 'rgba(255, 244, 214, 0.92)');
    baseGrad.addColorStop(0.28, 'rgba(255, 224, 168, 0.56)');
    baseGrad.addColorStop(0.62, 'rgba(255, 198, 128, 0.22)');
    baseGrad.addColorStop(1, 'rgba(255, 190, 110, 0)');
    cCtx.fillStyle = baseGrad;
    cCtx.fillRect(0, 0, 512, 512);

    cCtx.save();
    cCtx.translate(cx, cy);
    for (let ring = 0; ring < 5; ring++) {
      const baseR = 46 + ring * 38;
      cCtx.beginPath();
      for (let a = 0; a <= 72; a++) {
        const theta = (a / 72) * Math.PI * 2;
        const wobble =
          Math.sin(theta * (6 + ring * 2) + ring) * (4 + ring * 1.6) +
          Math.cos(theta * 11 - ring * 0.7) * 3.5;
        const r = baseR + wobble;
        const px = Math.cos(theta) * r;
        const py = Math.sin(theta) * r;
        if (a === 0) cCtx.moveTo(px, py);
        else cCtx.lineTo(px, py);
      }
      cCtx.closePath();
      cCtx.strokeStyle = `rgba(255, 236, 194, ${Math.max(0.08, 0.34 - ring * 0.055)})`;
      cCtx.lineWidth = 4.5 - ring * 0.6;
      cCtx.stroke();
    }

    for (let ray = 0; ray < 18; ray++) {
      const angle = (ray / 18) * Math.PI * 2 + (ray % 2) * 0.08;
      const dist = 76 + (ray % 3) * 34;
      const rx = Math.cos(angle) * dist;
      const ry = Math.sin(angle) * dist;
      const spot = cCtx.createRadialGradient(rx, ry, 2, rx, ry, 28);
      spot.addColorStop(0, 'rgba(255, 245, 215, 0.38)');
      spot.addColorStop(1, 'rgba(255, 230, 180, 0)');
      cCtx.fillStyle = spot;
      cCtx.beginPath();
      cCtx.arc(rx, ry, 28, 0, Math.PI * 2);
      cCtx.fill();
    }
    cCtx.restore();
  }
  const causticMap = new THREE.CanvasTexture(causticCanvas);
  causticMap.colorSpace = THREE.SRGBColorSpace;
  causticMap.anisotropy = maxAnisotropy;

  // 3. Soft vertical light beam alpha map
  const beamCanvas = document.createElement('canvas');
  beamCanvas.width = 64;
  beamCanvas.height = 256;
  const bmCtx = beamCanvas.getContext('2d');
  if (bmCtx) {
    const grad = bmCtx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, 'rgba(255, 236, 198, 0.38)');
    grad.addColorStop(0.38, 'rgba(255, 224, 175, 0.16)');
    grad.addColorStop(0.86, 'rgba(255, 214, 155, 0.03)');
    grad.addColorStop(1, 'rgba(255, 214, 155, 0)');
    bmCtx.fillStyle = grad;
    bmCtx.fillRect(0, 0, 64, 256);
  }
  const beamAlphaMap = new THREE.CanvasTexture(beamCanvas);
  beamAlphaMap.colorSpace = THREE.SRGBColorSpace;

  // 4. Cairo warm limestone / lime-washed plaster grain (SRGB)
  const plasterCanvas = document.createElement('canvas');
  plasterCanvas.width = 512;
  plasterCanvas.height = 512;
  const pCtx = plasterCanvas.getContext('2d');
  if (pCtx) {
    pCtx.fillStyle = '#EAE2D3';
    pCtx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 1600; i++) {
      const px = (i * 199) % 512;
      const py = (i * 337) % 512;
      const rad = (i % 7) + 2;
      const tone = i % 2 === 0 ? 'rgba(218, 206, 186, 0.22)' : 'rgba(252, 248, 240, 0.24)';
      pCtx.fillStyle = tone;
      pCtx.beginPath();
      pCtx.arc(px, py, rad, 0, Math.PI * 2);
      pCtx.fill();
    }
  }
  const plasterMap = new THREE.CanvasTexture(plasterCanvas);
  plasterMap.colorSpace = THREE.SRGBColorSpace;
  plasterMap.wrapS = THREE.RepeatWrapping;
  plasterMap.wrapT = THREE.RepeatWrapping;
  plasterMap.repeat.set(3, 2);
  plasterMap.anisotropy = maxAnisotropy;

  // 5. Metric architectural floor scale reticle
  const reticleCanvas = document.createElement('canvas');
  reticleCanvas.width = 512;
  reticleCanvas.height = 512;
  const rCtx = reticleCanvas.getContext('2d');
  if (rCtx) {
    rCtx.clearRect(0, 0, 512, 512);
    const center = 256;

    rCtx.strokeStyle = 'rgba(212, 140, 70, 0.62)';
    rCtx.lineWidth = 2;
    [76, 148, 224].forEach((radius, idx) => {
      rCtx.beginPath();
      if (idx === 1) rCtx.setLineDash([7, 7]);
      else rCtx.setLineDash([]);
      rCtx.arc(center, center, radius, 0, Math.PI * 2);
      rCtx.stroke();
    });

    rCtx.setLineDash([]);
    rCtx.strokeStyle = 'rgba(212, 140, 70, 0.35)';
    rCtx.lineWidth = 1.5;
    rCtx.beginPath();
    rCtx.moveTo(center - 235, center);
    rCtx.lineTo(center + 235, center);
    rCtx.moveTo(center, center - 235);
    rCtx.lineTo(center, center + 235);
    rCtx.stroke();

    rCtx.fillStyle = 'rgba(245, 239, 230, 0.92)';
    rCtx.font = '600 16px ui-monospace, SFMono-Regular, Menlo, monospace';
    rCtx.textAlign = 'center';
    rCtx.fillText('0.6m', center + 76, center - 8);
    rCtx.fillText('1.2m', center + 148, center - 8);
    rCtx.fillText('1.8m', center + 218, center - 8);
  }
  const scaleReticleMap = new THREE.CanvasTexture(reticleCanvas);
  scaleReticleMap.colorSpace = THREE.SRGBColorSpace;
  scaleReticleMap.anisotropy = maxAnisotropy;

  // 6. Dynamic 3D Vertical Ceiling Calibration Badge CanvasTexture
  const rulerCanvas = document.createElement('canvas');
  rulerCanvas.width = 384;
  rulerCanvas.height = 192;
  const rulerCtx = rulerCanvas.getContext('2d');
  const rulerLabelMap = new THREE.CanvasTexture(rulerCanvas);
  rulerLabelMap.colorSpace = THREE.SRGBColorSpace;
  rulerLabelMap.anisotropy = maxAnisotropy;

  const updateRulerLabel = (
    ceilingCm: number,
    dropCm: number,
    clearanceCm: number,
    isAr: boolean,
  ) => {
    if (!rulerCtx) return;
    rulerCtx.clearRect(0, 0, 384, 192);

    // Rounded architectural card
    rulerCtx.fillStyle = 'rgba(22, 18, 15, 0.9)';
    rulerCtx.strokeStyle = 'rgba(212, 140, 70, 0.85)';
    rulerCtx.lineWidth = 3;
    rulerCtx.beginPath();
    rulerCtx.roundRect(10, 10, 364, 172, 20);
    rulerCtx.fill();
    rulerCtx.stroke();

    rulerCtx.fillStyle = '#D48C46';
    rulerCtx.font = '600 24px ui-monospace, SFMono-Regular, Menlo, monospace';
    rulerCtx.textAlign = 'left';
    rulerCtx.fillText(
      isAr ? `السقف ${(ceilingCm / 100).toFixed(2)}م` : `CEIL ${(ceilingCm / 100).toFixed(2)}m`,
      30,
      54,
    );

    rulerCtx.fillStyle = '#F5EFE6';
    rulerCtx.font = '600 22px ui-monospace, SFMono-Regular, Menlo, monospace';
    rulerCtx.fillText(
      isAr ? `الهبوط ${dropCm} سم` : `DROP ${dropCm} cm`,
      30,
      104,
    );

    rulerCtx.fillStyle = clearanceCm < 150 ? '#F2A365' : '#8BE0D4';
    rulerCtx.fillText(
      isAr ? `الخلوص ${clearanceCm} سم` : `CLEAR ${clearanceCm} cm`,
      30,
      152,
    );

    rulerLabelMap.needsUpdate = true;
  };
  updateRulerLabel(300, 110, 190, false);

  return {
    glassBumpMap,
    causticMap,
    beamAlphaMap,
    plasterMap,
    scaleReticleMap,
    rulerLabelMap,
    updateRulerLabel,
    dispose: () => {
      glassBumpMap.dispose();
      causticMap.dispose();
      beamAlphaMap.dispose();
      plasterMap.dispose();
      scaleReticleMap.dispose();
      rulerLabelMap.dispose();
    },
  };
}
