import * as THREE from 'three';
import type { WeddingMaterials } from '../materials';

export interface MandapResult {
  group: THREE.Group;
  flameMeshes: THREE.Mesh[];
  havanFlames: THREE.Mesh[];
  havanLight: THREE.PointLight;
  mandapGlow: THREE.PointLight;
  mandapAccentLights: THREE.PointLight[];
  drapeMat: THREE.MeshPhysicalMaterial;
  carpetMat: THREE.MeshStandardMaterial;
  backdropGlowMat: THREE.MeshStandardMaterial;
  floralAccentMat: THREE.MeshStandardMaterial;
  disposeMaterials: () => void;
}

export function buildMandap(mats: WeddingMaterials): MandapResult {
  const group = new THREE.Group();
  const flameMeshes: THREE.Mesh[] = [];
  const havanFlames: THREE.Mesh[] = [];
  const mandapAccentLights: THREE.PointLight[] = [];

  // Dedicated ceremony-themeable Mandap materials
  const drapeMat = new THREE.MeshPhysicalMaterial({
    color: 0x7b122b,
    roughness: 0.52,
    metalness: 0.08,
    sheen: 0.8,
    sheenColor: new THREE.Color(0xffd07a),
  });

  const carpetMat = new THREE.MeshStandardMaterial({
    color: 0x7b122b,
    roughness: 0.72,
    metalness: 0.05,
  });

  const backdropGlowMat = new THREE.MeshStandardMaterial({
    color: 0x3b152a,
    emissive: 0xffb84d,
    emissiveIntensity: 0.55,
    roughness: 0.35,
    metalness: 0.2,
  });

  const floralAccentMat = new THREE.MeshStandardMaterial({
    color: 0xf47a1f,
    roughness: 0.78,
    emissive: 0x441a00,
    emissiveIntensity: 0.25,
  });

  // Two-tier carved sandstone & silk velvet mandap platform (bottom flush at y=0)
  const lowerStep = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.34, 7.6), mats.carvedStone);
  lowerStep.position.y = 0.17;
  lowerStep.receiveShadow = true;
  lowerStep.castShadow = true;
  group.add(lowerStep);

  const upperDeck = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.36, 6.6), mats.sandstone);
  upperDeck.position.y = 0.52;
  upperDeck.receiveShadow = true;
  upperDeck.castShadow = true;
  group.add(upperDeck);

  // Silk carpet inlay on top of the mandap floor (offset by +0.02 to prevent z-fighting)
  const deckCarpet = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.04, 5.8), carpetMat);
  deckCarpet.position.y = 0.72;
  deckCarpet.receiveShadow = true;
  group.add(deckCarpet);

  // Front entry stairs (facing +Z toward dance floor)
  const stepFront = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.24, 0.9), mats.carvedStone);
  stepFront.position.set(0, 0.12, 4.15);
  stepFront.receiveShadow = true;
  group.add(stepFront);

  // Sculpted Royal Backdrop Arch & Pleated Curtains at the rear of the Mandap (z = -2.44)
  const backdropPanel = new THREE.Mesh(new THREE.BoxGeometry(4.5, 3.25, 0.14), backdropGlowMat);
  backdropPanel.position.set(0, 2.38, -2.54);
  group.add(backdropPanel);

  // Gold lotus arch ring inset in the backdrop
  const backdropRingOuter = new THREE.Mesh(
    new THREE.TorusGeometry(1.18, 0.065, 10, 32),
    mats.goldBrass
  );
  backdropRingOuter.position.set(0, 2.55, -2.44);
  group.add(backdropRingOuter);

  const backdropRingInner = new THREE.Mesh(
    new THREE.TorusGeometry(0.84, 0.04, 8, 28),
    mats.goldBrass
  );
  backdropRingInner.position.set(0, 2.55, -2.43);
  group.add(backdropRingInner);

  // Pleated fabric curtain wings flanking the Mandap backdrop
  [-1.85, -1.38, 1.38, 1.85].forEach((cx, idx) => {
    const curtain = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.28, 3.45, 12),
      drapeMat
    );
    curtain.position.set(cx, 2.42, -2.4 + (idx % 2) * 0.06);
    curtain.castShadow = true;
    group.add(curtain);
  });

  // Four ornate turned LatheGeometry pillars at corners
  const pillarProfile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.36, 0),
    new THREE.Vector2(0.36, 0.25),
    new THREE.Vector2(0.24, 0.42),
    new THREE.Vector2(0.2, 2.9),
    new THREE.Vector2(0.28, 3.15),
    new THREE.Vector2(0.38, 3.45),
    new THREE.Vector2(0, 3.45),
  ];
  const pillarGeo = new THREE.LatheGeometry(pillarProfile, 16);
  const ringGeo = new THREE.TorusGeometry(0.25, 0.045, 8, 16);

  const corners: [number, number][] = [
    [-2.5, -2.5],
    [2.5, -2.5],
    [-2.5, 2.5],
    [2.5, 2.5],
  ];

  corners.forEach(([cx, cz]) => {
    const pillar = new THREE.Mesh(pillarGeo, mats.sandstone);
    pillar.position.set(cx, 0.7, cz);
    pillar.castShadow = true;
    pillar.receiveShadow = true;
    group.add(pillar);

    // Draped fabric sash ribbon spiraling cleanly down each pillar
    const pillarSash = new THREE.Mesh(
      new THREE.CylinderGeometry(0.23, 0.25, 2.25, 12, 1, true),
      drapeMat
    );
    pillarSash.position.set(cx, 2.32, cz);
    group.add(pillarSash);

    // Gold brass collars
    [1.1, 2.4, 3.75].forEach((ry) => {
      const collar = new THREE.Mesh(ringGeo, mats.goldBrass);
      collar.position.set(cx, ry, cz);
      collar.rotation.x = Math.PI / 2;
      group.add(collar);
    });

    // Hanging floral garlands spiraled gently around each pillar (alternating themeable floral accent)
    for (let i = 0; i < 12; i++) {
      const angle = i * 0.85;
      const bead = new THREE.Mesh(
        new THREE.SphereGeometry(0.095, 8, 8),
        i % 2 === 0 ? floralAccentMat : mats.marigoldYellow
      );
      bead.position.set(
        cx + Math.cos(angle) * 0.28,
        1.25 + i * 0.2,
        cz + Math.sin(angle) * 0.28
      );
      group.add(bead);
    }

    // Corner brass diya lamps at base of front pillars
    if (cz > 0) {
      const lampStand = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.2, 0.55, 10),
        mats.goldBrass
      );
      lampStand.position.set(cx * 1.18, 0.98, cz * 1.18);
      group.add(lampStand);

      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.2, 8), mats.flameEmissive);
      flame.position.set(cx * 1.18, 1.34, cz * 1.18);
      group.add(flame);
      flameMeshes.push(flame);
    }
  });

  // Carved arch beams & hanging floral swags on all 4 spans
  const beamGeo = new THREE.BoxGeometry(5.5, 0.34, 0.34);
  const sphereGeo = new THREE.SphereGeometry(0.11, 8, 8);
  const roseGeo = new THREE.SphereGeometry(0.09, 8, 8);

  const spans: { pos: [number, number, number]; rotY: number }[] = [
    { pos: [0, 4.3, 2.5], rotY: 0 },
    { pos: [0, 4.3, -2.5], rotY: 0 },
    { pos: [-2.5, 4.3, 0], rotY: Math.PI / 2 },
    { pos: [2.5, 4.3, 0], rotY: Math.PI / 2 },
  ];

  spans.forEach(({ pos, rotY }) => {
    const spanGroup = new THREE.Group();
    spanGroup.position.set(...pos);
    spanGroup.rotation.y = rotY;

    const beam = new THREE.Mesh(beamGeo, mats.carvedStone);
    beam.castShadow = true;
    spanGroup.add(beam);

    // Draped themed fabric valence
    const drape = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.28, 0.42), drapeMat);
    drape.position.y = -0.2;
    spanGroup.add(drape);

    // Floral swag curve
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-2.3, -0.25, 0),
      new THREE.Vector3(0, -1.05, 0),
      new THREE.Vector3(2.3, -0.25, 0)
    );
    for (let i = 0; i <= 16; i++) {
      const pt = curve.getPoint(i / 16);
      const fl = new THREE.Mesh(
        sphereGeo,
        i % 2 === 0 ? floralAccentMat : mats.marigoldYellow
      );
      fl.position.copy(pt);
      spanGroup.add(fl);

      // Vertical hanging tassel strings every 4th flower
      if (i % 4 === 2) {
        for (let k = 1; k <= 3; k++) {
          const drop = new THREE.Mesh(
            roseGeo,
            k === 3 ? floralAccentMat : mats.marigoldYellow
          );
          drop.position.set(pt.x, pt.y - k * 0.18, pt.z);
          spanGroup.add(drop);
        }
      }
    }

    group.add(spanGroup);
  });

  // Grand tiered royal lotus dome roof
  const roofBase = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.32, 5.8), mats.carvedStone);
  roofBase.position.y = 4.6;
  roofBase.castShadow = true;
  group.add(roofBase);

  const domePoints = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(2.75, 0),
    new THREE.Vector2(2.55, 0.55),
    new THREE.Vector2(1.85, 1.25),
    new THREE.Vector2(0.85, 1.75),
    new THREE.Vector2(0.15, 2.0),
    new THREE.Vector2(0, 2.05),
  ];
  const dome = new THREE.Mesh(new THREE.LatheGeometry(domePoints, 24), mats.carvedStone);
  dome.position.y = 4.76;
  dome.castShadow = true;
  group.add(dome);

  const domeGoldRing = new THREE.Mesh(new THREE.TorusGeometry(2.72, 0.08, 10, 28), mats.goldBrass);
  domeGoldRing.position.y = 4.78;
  domeGoldRing.rotation.x = Math.PI / 2;
  group.add(domeGoldRing);

  const kalashBase = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 12), mats.goldBrass);
  kalashBase.position.y = 6.95;
  group.add(kalashBase);

  const kalashTip = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.6, 12), mats.goldBrass);
  kalashTip.position.y = 7.35;
  group.add(kalashTip);

  // Sacred Havan Kund (brick fire pit at center of mandap)
  const kundOuter = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.28, 1.15), mats.carvedStone);
  kundOuter.position.set(0, 0.86, 0.35);
  group.add(kundOuter);

  const kundInner = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.14, 0.82), mats.goldBrass);
  kundInner.position.set(0, 0.96, 0.35);
  group.add(kundInner);

  const emberMat = new THREE.MeshBasicMaterial({ color: 0xff5a1f });
  const embers = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 0.08, 10), emberMat);
  embers.position.set(0, 1.02, 0.35);
  group.add(embers);

  // Clustered animated Havan flames
  [
    [0, 1.24, 0.35, 0.16, 0.44],
    [-0.12, 1.18, 0.42, 0.11, 0.3],
    [0.13, 1.18, 0.28, 0.11, 0.32],
  ].forEach(([fx, fy, fz, fr, fh]) => {
    const f = new THREE.Mesh(new THREE.ConeGeometry(fr, fh, 10), mats.flameEmissive);
    f.position.set(fx, fy, fz);
    group.add(f);
    havanFlames.push(f);
  });

  const havanLight = new THREE.PointLight(0xff8e2b, 5.5, 11, 1.6);
  havanLight.position.set(0, 1.75, 0.35);
  group.add(havanLight);

  // Warm overhead chandelier light inside the mandap
  const mandapGlow = new THREE.PointLight(0xffcf70, 4.4, 15, 1.4);
  mandapGlow.position.set(0, 3.85, 0);
  group.add(mandapGlow);

  // Left and right backdrop accent uplights for per-function Mandap color atmosphere
  [-1.9, 1.9].forEach((lx) => {
    const accentLight = new THREE.PointLight(0xffb84d, 4.2, 13, 1.5);
    accentLight.position.set(lx, 2.25, -1.75);
    group.add(accentLight);
    mandapAccentLights.push(accentLight);
  });

  return {
    group,
    flameMeshes,
    havanFlames,
    havanLight,
    mandapGlow,
    mandapAccentLights,
    drapeMat,
    carpetMat,
    backdropGlowMat,
    floralAccentMat,
    disposeMaterials: () => {
      drapeMat.dispose();
      carpetMat.dispose();
      backdropGlowMat.dispose();
      floralAccentMat.dispose();
      emberMat.dispose();
    },
  };
}
