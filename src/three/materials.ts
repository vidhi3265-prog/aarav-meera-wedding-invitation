import * as THREE from 'three';

export interface WeddingMaterials {
  sandstone: THREE.MeshStandardMaterial;
  carvedStone: THREE.MeshStandardMaterial;
  courtyardFloor: THREE.MeshStandardMaterial;
  carpetCrimson: THREE.MeshPhysicalMaterial;
  rangoliFloor: THREE.MeshStandardMaterial;
  goldBrass: THREE.MeshPhysicalMaterial;
  marigoldOrange: THREE.MeshStandardMaterial;
  marigoldYellow: THREE.MeshStandardMaterial;
  mangoLeaf: THREE.MeshStandardMaterial;
  rosePetal: THREE.MeshStandardMaterial;
  flameEmissive: THREE.MeshBasicMaterial;
  fairyGlow: THREE.MeshBasicMaterial;
  foliageDark: THREE.MeshStandardMaterial;
  treeBark: THREE.MeshStandardMaterial;
  waterPool: THREE.MeshPhysicalMaterial;
  dispose: () => void;
}

function createCourtyardTileTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#362635';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle heritage sandstone courtyard pavers
  const tile = 64;
  for (let y = 0; y < 512; y += tile) {
    for (let x = 0; x < 512; x += tile) {
      const shade = ((x / tile + y / tile) % 2 === 0 ? 1 : -1) * 6;
      const r = 64 + shade + Math.floor(Math.random() * 6);
      const g = 44 + shade + Math.floor(Math.random() * 5);
      const b = 56 + shade + Math.floor(Math.random() * 6);
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.fillRect(x + 2, y + 2, tile - 4, tile - 4);
    }
  }

  ctx.strokeStyle = 'rgba(230, 168, 50, 0.14)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i <= 512; i += tile) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createRangoliTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;
  const cx = 512;
  const cy = 512;

  // Deep royal plum & crimson base
  const grad = ctx.createRadialGradient(cx, cy, 40, cx, cy, 500);
  grad.addColorStop(0, '#5a1328');
  grad.addColorStop(0.55, '#3b102c');
  grad.addColorStop(0.88, '#261435');
  grad.addColorStop(1, '#e6a832');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 1024);

  // Outer gold ring
  ctx.strokeStyle = '#f2b844';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(cx, cy, 480, 0, Math.PI * 2);
  ctx.stroke();

  // Mandala lotus petals
  const petalLayers = [
    { count: 24, rInner: 300, rOuter: 440, color: '#f27d24' },
    { count: 16, rInner: 185, rOuter: 310, color: '#d8315b' },
    { count: 12, rInner: 85, rOuter: 195, color: '#f4c542' },
  ];

  for (const layer of petalLayers) {
    for (let i = 0; i < layer.count; i++) {
      const a = (i / layer.count) * Math.PI * 2;
      const half = (Math.PI / layer.count) * 0.85;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(layer.rInner, 0);
      ctx.quadraticCurveTo(
        (layer.rInner + layer.rOuter) * 0.55,
        Math.sin(half) * layer.rOuter * 0.55,
        layer.rOuter,
        0
      );
      ctx.quadraticCurveTo(
        (layer.rInner + layer.rOuter) * 0.55,
        -Math.sin(half) * layer.rOuter * 0.55,
        layer.rInner,
        0
      );
      ctx.fillStyle = layer.color;
      ctx.fill();
      ctx.strokeStyle = '#ffe599';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    }
  }

  // Center jewel medallion
  ctx.fillStyle = '#ffe18c';
  ctx.beginPath();
  ctx.arc(cx, cy, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8e1633';
  ctx.beginPath();
  ctx.arc(cx, cy, 38, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createCarpetTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#7b1128';
  ctx.fillRect(0, 0, 256, 512);

  // Gold side borders
  ctx.fillStyle = '#e6a832';
  ctx.fillRect(10, 0, 12, 512);
  ctx.fillRect(234, 0, 12, 512);

  // Subtle woven diamond motifs down the center
  ctx.strokeStyle = 'rgba(246, 200, 95, 0.35)';
  ctx.lineWidth = 2;
  for (let y = 32; y < 512; y += 64) {
    ctx.beginPath();
    ctx.moveTo(128, y - 18);
    ctx.lineTo(154, y);
    ctx.lineTo(128, y + 18);
    ctx.lineTo(102, y);
    ctx.closePath();
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 6);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createWeddingMaterials(maxAnisotropy: number): WeddingMaterials {
  const floorTex = createCourtyardTileTexture(maxAnisotropy);
  const rangoliTex = createRangoliTexture(maxAnisotropy);
  const carpetTex = createCarpetTexture(maxAnisotropy);

  const sandstone = new THREE.MeshStandardMaterial({
    color: 0xc88d67,
    roughness: 0.78,
    metalness: 0.05,
  });

  const carvedStone = new THREE.MeshStandardMaterial({
    color: 0x9b513d,
    roughness: 0.65,
    metalness: 0.08,
  });

  const courtyardFloor = new THREE.MeshStandardMaterial({
    map: floorTex,
    roughness: 0.52,
    metalness: 0.12,
  });

  const carpetCrimson = new THREE.MeshPhysicalMaterial({
    map: carpetTex,
    roughness: 0.75,
    metalness: 0.02,
    sheen: 0.7,
    sheenRoughness: 0.5,
    sheenColor: new THREE.Color(0xffb86b),
  });

  const rangoliFloor = new THREE.MeshStandardMaterial({
    map: rangoliTex,
    roughness: 0.32,
    metalness: 0.18,
    emissive: 0x2a0f28,
    emissiveIntensity: 0.26,
  });

  const goldBrass = new THREE.MeshPhysicalMaterial({
    color: 0xe6ac38,
    metalness: 0.92,
    roughness: 0.22,
    anisotropy: 0.65,
    clearcoat: 0.4,
  });

  const marigoldOrange = new THREE.MeshStandardMaterial({
    color: 0xf47a1f,
    roughness: 0.84,
    metalness: 0.0,
    emissive: 0x331100,
    emissiveIntensity: 0.25,
  });

  const marigoldYellow = new THREE.MeshStandardMaterial({
    color: 0xf9be28,
    roughness: 0.82,
    metalness: 0.0,
    emissive: 0x332000,
    emissiveIntensity: 0.25,
  });

  const mangoLeaf = new THREE.MeshStandardMaterial({
    color: 0x2d6a36,
    roughness: 0.65,
    metalness: 0.05,
  });

  const rosePetal = new THREE.MeshStandardMaterial({
    color: 0xd92659,
    roughness: 0.72,
    metalness: 0.0,
  });

  const flameEmissive = new THREE.MeshBasicMaterial({
    color: 0xffc145,
  });

  const fairyGlow = new THREE.MeshBasicMaterial({
    color: 0xffe49e,
  });

  const foliageDark = new THREE.MeshStandardMaterial({
    color: 0x1e4a2b,
    roughness: 0.88,
    metalness: 0.0,
  });

  const treeBark = new THREE.MeshStandardMaterial({
    color: 0x4c3224,
    roughness: 0.92,
    metalness: 0.0,
  });

  const waterPool = new THREE.MeshPhysicalMaterial({
    color: 0x162642,
    roughness: 0.08,
    metalness: 0.25,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
  });

  const allTextures = [floorTex, rangoliTex, carpetTex];
  const allMaterials = [
    sandstone,
    carvedStone,
    courtyardFloor,
    carpetCrimson,
    rangoliFloor,
    goldBrass,
    marigoldOrange,
    marigoldYellow,
    mangoLeaf,
    rosePetal,
    flameEmissive,
    fairyGlow,
    foliageDark,
    treeBark,
    waterPool,
  ];

  return {
    sandstone,
    carvedStone,
    courtyardFloor,
    carpetCrimson,
    rangoliFloor,
    goldBrass,
    marigoldOrange,
    marigoldYellow,
    mangoLeaf,
    rosePetal,
    flameEmissive,
    fairyGlow,
    foliageDark,
    treeBark,
    waterPool,
    dispose: () => {
      allTextures.forEach((t) => t.dispose());
      allMaterials.forEach((m) => m.dispose());
    },
  };
}
