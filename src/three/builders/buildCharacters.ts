import * as THREE from 'three';

export type CharacterPoseMode =
  | 'idle'
  | 'namaste'
  | 'walk'
  | 'seatedMehendi'
  | 'seatedHaldi'
  | 'garba'
  | 'varmala'
  | 'saatphere';

export type RitualStyle = 'welcome' | 'mehendi' | 'haldi' | 'garba' | 'varmala' | 'saatphere';

export interface CharacterRig {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  skirtGroup: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  leftForearm: THREE.Group;
  rightArm: THREE.Group;
  rightForearm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  primaryFabric: THREE.MeshPhysicalMaterial;
  accentFabric: THREE.Material;
  turbanMat?: THREE.MeshStandardMaterial;
  dandiyaLeft: THREE.Group;
  dandiyaRight: THREE.Group;
  varmalaHeld: THREE.Group;
  varmalaWorn: THREE.Group;
  mehendiHands: THREE.Mesh[];
  hennaCone?: THREE.Mesh;
}

function buildDandiyaStick(colorHex: number, goldMat: THREE.Material): THREE.Group {
  const stick = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, 0.46, 8),
    new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.35 })
  );
  body.position.y = -0.18;
  stick.add(body);

  [-0.08, -0.22, -0.35].forEach((by) => {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.035, 8), goldMat);
    band.position.y = by;
    stick.add(band);
  });

  stick.rotation.x = Math.PI / 2;
  stick.visible = false;
  return stick;
}

function buildFloralGarland(radius: number, beadRadius: number): THREE.Group {
  const garland = new THREE.Group();
  const roseMat = new THREE.MeshStandardMaterial({ color: 0xd92659, roughness: 0.7 });
  const marigoldMat = new THREE.MeshStandardMaterial({ color: 0xf9a825, roughness: 0.72 });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xfff3d6, roughness: 0.68 });
  const beadGeo = new THREE.SphereGeometry(beadRadius, 8, 8);

  const count = 18;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const mat = i % 3 === 0 ? roseMat : i % 3 === 1 ? marigoldMat : creamMat;
    const bead = new THREE.Mesh(beadGeo, mat);
    bead.position.set(Math.cos(a) * radius, Math.sin(a) * radius, 0);
    garland.add(bead);
  }
  garland.visible = false;
  return garland;
}

function buildMojariShoe(shoeMat: THREE.Material, goldMat: THREE.Material): THREE.Group {
  const shoe = new THREE.Group();
  const base = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), shoeMat);
  base.scale.set(0.88, 0.52, 1.45);
  shoe.add(base);

  // Traditional upturned curved mojari toe tip
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.085, 8), goldMat);
  tip.position.set(0, 0.028, 0.095);
  tip.rotation.x = 0.48;
  shoe.add(tip);
  return shoe;
}

function createCartoonRoyalFace(
  headGroup: THREE.Group,
  skinMat: THREE.Material,
  hairMat: THREE.Material,
  isBride: boolean,
  goldMat: THREE.Material,
  pearlMat: THREE.Material
): THREE.MeshStandardMaterial | undefined {
  // Soft rounded cartoon head
  const headSphere = new THREE.Mesh(new THREE.SphereGeometry(0.235, 24, 20), skinMat);
  headSphere.scale.set(0.96, 1.02, 0.96);
  headSphere.castShadow = true;
  headGroup.add(headSphere);

  // Subtle rounded ears
  [-0.222, 0.222].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 10), skinMat);
    ear.scale.set(0.55, 0.9, 0.7);
    ear.position.set(ex, -0.01, -0.01);
    headGroup.add(ear);
  });

  // Gentle sculpted nose
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 10), skinMat);
  nose.scale.set(0.85, 0.95, 1.05);
  nose.position.set(0, -0.015, 0.225);
  headGroup.add(nose);

  // Expressive glossy eyes with catchlights & eyebrows
  const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const irisMat = new THREE.MeshBasicMaterial({ color: 0x1a1014 });
  const catchlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const cheekMat = new THREE.MeshBasicMaterial({ color: 0xf48c8c });

  [-0.082, 0.082].forEach((ex) => {
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.041, 12, 12), eyeWhiteMat);
    sclera.scale.set(1.0, 1.12, 0.65);
    sclera.position.set(ex, 0.032, 0.205);
    headGroup.add(sclera);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 10), irisMat);
    iris.position.set(ex, 0.032, 0.226);
    headGroup.add(iris);

    // Glossy catchlight highlight dot
    const sparkle = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 6, 6), catchlightMat);
    sparkle.position.set(ex + 0.008, 0.042, 0.246);
    headGroup.add(sparkle);

    // Expressive eyebrow arch
    const brow = new THREE.Mesh(
      new THREE.TorusGeometry(0.034, 0.007, 6, 10, Math.PI * 0.75),
      hairMat
    );
    brow.position.set(ex, 0.072, 0.206);
    brow.rotation.z = Math.PI * 0.12;
    headGroup.add(brow);

    // Soft rosy cheek blush
    const blush = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), cheekMat);
    blush.scale.set(1.25, 0.68, 0.35);
    blush.position.set(ex * 1.45, -0.042, 0.192);
    headGroup.add(blush);
  });

  // Refined warm smile
  const smile = new THREE.Mesh(
    new THREE.TorusGeometry(0.044, 0.0095, 8, 14, Math.PI),
    new THREE.MeshBasicMaterial({ color: isBride ? 0xb51f43 : 0x8f2938 })
  );
  smile.position.set(0, -0.068, 0.202);
  smile.rotation.z = Math.PI;
  headGroup.add(smile);

  if (isBride) {
    // Sleek parted hair cap & low braided bun
    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.244, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.58),
      hairMat
    );
    hair.rotation.x = -0.24;
    headGroup.add(hair);

    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 12), hairMat);
    bun.position.set(0, 0.05, -0.22);
    headGroup.add(bun);

    // Floral Jasmine Gajra ring around the braided bun
    const budGeo = new THREE.SphereGeometry(0.024, 8, 8);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const bud = new THREE.Mesh(budGeo, pearlMat);
      bud.position.set(Math.cos(a) * 0.115, 0.05 + Math.sin(a) * 0.115, -0.215);
      headGroup.add(bud);
    }

    // Gold Matha-Patti forehead band + Maang Tikka pendant + Bindi + Nath nose ring
    const mathaPatti = new THREE.Mesh(
      new THREE.TorusGeometry(0.21, 0.011, 6, 18, Math.PI * 0.8),
      goldMat
    );
    mathaPatti.position.set(0, 0.145, 0.065);
    mathaPatti.rotation.x = Math.PI * 0.35;
    mathaPatti.rotation.z = Math.PI * 0.1;
    headGroup.add(mathaPatti);

    const tikka = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 10), goldMat);
    tikka.position.set(0, 0.145, 0.205);
    headGroup.add(tikka);

    const bindi = new THREE.Mesh(
      new THREE.SphereGeometry(0.016, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xd91c3e })
    );
    bindi.position.set(0, 0.092, 0.222);
    headGroup.add(bindi);

    // Delicate gold Nath nose ring
    const nath = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.0045, 6, 12), goldMat);
    nath.position.set(-0.032, -0.025, 0.218);
    nath.rotation.y = Math.PI * 0.35;
    headGroup.add(nath);

    // Two-tier gold Jhumka earrings
    [-0.225, 0.225].forEach((jx) => {
      const stud = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), goldMat);
      stud.position.set(jx, -0.02, 0.02);
      const bell = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.072, 10), goldMat);
      bell.position.set(jx, -0.068, 0.02);
      const pearlDrop = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 8), pearlMat);
      pearlDrop.position.set(jx, -0.11, 0.02);
      headGroup.add(stud, bell, pearlDrop);
    });
    return undefined;
  } else {
    // Groom sculpted hair + neat stylized mustache
    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.52),
      hairMat
    );
    hair.rotation.x = -0.2;
    headGroup.add(hair);

    // Neat royal mustache
    [-0.028, 0.028].forEach((mx, idx) => {
      const stache = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.009, 0.035, 4, 8),
        hairMat
      );
      stache.position.set(mx, -0.044, 0.212);
      stache.rotation.z = idx === 0 ? Math.PI * 0.42 : -Math.PI * 0.42;
      headGroup.add(stache);
    });

    // Multi-layered Royal Pagdi (Safa Turban) with jewel Sarpech & curved Kalgi feather
    const turbanMat = new THREE.MeshStandardMaterial({
      color: 0xb81d3b,
      roughness: 0.42,
      metalness: 0.14,
    });
    const turbanWrap1 = new THREE.Mesh(new THREE.TorusGeometry(0.215, 0.075, 12, 24), turbanMat);
    turbanWrap1.position.set(0, 0.13, -0.01);
    turbanWrap1.rotation.x = Math.PI / 2 - 0.16;
    turbanWrap1.castShadow = true;
    headGroup.add(turbanWrap1);

    const turbanWrap2 = new THREE.Mesh(new THREE.TorusGeometry(0.195, 0.058, 10, 22), turbanMat);
    turbanWrap2.position.set(0, 0.19, -0.015);
    turbanWrap2.rotation.x = Math.PI / 2 - 0.08;
    turbanWrap2.rotation.y = 0.2;
    headGroup.add(turbanWrap2);

    const turbanCrown = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 12), turbanMat);
    turbanCrown.position.set(0, 0.19, -0.02);
    turbanCrown.scale.set(1, 0.72, 1);
    headGroup.add(turbanCrown);

    // Gold band trim on turban
    const safaGold = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.014, 8, 22), goldMat);
    safaGold.position.set(0, 0.13, -0.01);
    safaGold.rotation.x = Math.PI / 2 - 0.16;
    headGroup.add(safaGold);

    // Sarpech jewel brooch + ruby stone + fanned Kalgi plume
    const brooch = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 10), goldMat);
    brooch.position.set(0.06, 0.21, 0.215);
    headGroup.add(brooch);

    const ruby = new THREE.Mesh(
      new THREE.SphereGeometry(0.024, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xd91c3e })
    );
    ruby.position.set(0.06, 0.21, 0.252);
    headGroup.add(ruby);

    const kalgiPlume = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.24, 10), goldMat);
    kalgiPlume.position.set(0.09, 0.36, 0.14);
    kalgiPlume.rotation.z = -0.26;
    headGroup.add(kalgiPlume);

    return turbanMat;
  }
}

export function buildBrideRig(): CharacterRig {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const skinMat = new THREE.MeshPhysicalMaterial({
    color: 0xdca078,
    roughness: 0.55,
    sheen: 0.25,
    sheenColor: new THREE.Color(0xffd2b8),
  });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1a1218, roughness: 0.78 });
  const lehengaMat = new THREE.MeshPhysicalMaterial({
    color: 0xc61844,
    roughness: 0.4,
    metalness: 0.1,
    sheen: 0.9,
    sheenColor: new THREE.Color(0xffc05c),
  });
  const goldMat = new THREE.MeshPhysicalMaterial({
    color: 0xf2ba42,
    metalness: 0.92,
    roughness: 0.2,
    clearcoat: 0.35,
  });
  const pearlMat = new THREE.MeshPhysicalMaterial({
    color: 0xfff8ea,
    roughness: 0.25,
    metalness: 0.05,
    clearcoat: 0.6,
  });
  const veilMat = new THREE.MeshPhysicalMaterial({
    color: 0xe8486c,
    roughness: 0.48,
    transparent: true,
    opacity: 0.68,
    sheen: 0.7,
    side: THREE.DoubleSide,
  });
  const hennaMat = new THREE.MeshStandardMaterial({ color: 0x6e2618, roughness: 0.7 });

  // Legs + gold Mojari shoes
  const legGeo = new THREE.CylinderGeometry(0.062, 0.048, 0.6, 10);
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.1, 0.64, 0);
  const lLegMesh = new THREE.Mesh(legGeo, goldMat);
  lLegMesh.position.y = -0.3;
  const lShoe = buildMojariShoe(lehengaMat, goldMat);
  lShoe.position.set(0, -0.58, 0.03);
  leftLeg.add(lLegMesh, lShoe);
  bodyPivot.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.1, 0.64, 0);
  const rLegMesh = new THREE.Mesh(legGeo, goldMat);
  rLegMesh.position.y = -0.3;
  const rShoe = buildMojariShoe(lehengaMat, goldMat);
  rShoe.position.set(0, -0.58, 0.03);
  rightLeg.add(rLegMesh, rShoe);
  bodyPivot.add(rightLeg);

  // Flared Pleated Bridal Lehenga inside skirtGroup
  const skirtGroup = new THREE.Group();
  const skirtPoints = [
    new THREE.Vector2(0.165, 0.78),
    new THREE.Vector2(0.24, 0.62),
    new THREE.Vector2(0.43, 0.3),
    new THREE.Vector2(0.57, 0.06),
  ];
  const skirt = new THREE.Mesh(new THREE.LatheGeometry(skirtPoints, 28), lehengaMat);
  skirt.castShadow = true;
  skirt.receiveShadow = true;
  skirtGroup.add(skirt);

  // 12 vertical gold Zari embroidery pleats radiating down the lehenga
  const pleatGeo = new THREE.CylinderGeometry(0.012, 0.022, 0.74, 6);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const pleat = new THREE.Mesh(pleatGeo, goldMat);
    pleat.position.set(Math.cos(a) * 0.34, 0.42, Math.sin(a) * 0.34);
    pleat.rotation.y = -a;
    pleat.rotation.z = Math.cos(a) * -0.46;
    pleat.rotation.x = Math.sin(a) * 0.46;
    skirtGroup.add(pleat);
  }

  // Double gold embroidered hem borders
  const hemRing = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.028, 8, 28), goldMat);
  hemRing.position.y = 0.07;
  hemRing.rotation.x = Math.PI / 2;
  skirtGroup.add(hemRing);

  const upperHemRing = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.016, 8, 28), goldMat);
  upperHemRing.position.y = 0.21;
  upperHemRing.rotation.x = Math.PI / 2;
  skirtGroup.add(upperHemRing);

  bodyPivot.add(skirtGroup);

  // Waist Kamarbandh belt & embroidered Choli torso
  const waistBelt = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.024, 8, 20), goldMat);
  waistBelt.position.y = 0.78;
  waistBelt.rotation.x = Math.PI / 2;
  bodyPivot.add(waistBelt);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.148, 0.162, 0.42, 18), lehengaMat);
  torso.position.y = 0.99;
  torso.castShadow = true;
  bodyPivot.add(torso);

  // Smooth neck connecting torso to head
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.072, 0.14, 12), skinMat);
  neck.position.y = 1.24;
  bodyPivot.add(neck);

  // Layered Choker + Long Bridal Rani Haar necklace
  const choker = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.018, 8, 16), goldMat);
  choker.position.set(0, 1.21, 0.02);
  choker.rotation.x = Math.PI / 2;
  bodyPivot.add(choker);

  const raniHaar = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.022, 8, 18), pearlMat);
  raniHaar.position.set(0, 1.11, 0.055);
  raniHaar.rotation.x = Math.PI / 2 - 0.42;
  bodyPivot.add(raniHaar);

  // Flowing bridal silk veil draped from hair crown down her back & shoulders
  const crownVeil = new THREE.Mesh(
    new THREE.CylinderGeometry(0.21, 0.44, 1.28, 16, 1, true, Math.PI * 0.58, Math.PI * 0.84),
    veilMat
  );
  crownVeil.position.set(0, 0.94, -0.07);
  bodyPivot.add(crownVeil);

  const varmalaWorn = buildFloralGarland(0.165, 0.036);
  varmalaWorn.position.set(0, 1.07, 0.08);
  varmalaWorn.rotation.x = 0.65;
  bodyPivot.add(varmalaWorn);

  const varmalaHeld = buildFloralGarland(0.22, 0.042);
  varmalaHeld.position.set(0, 1.05, 0.42);
  varmalaHeld.rotation.x = 0.45;
  bodyPivot.add(varmalaHeld);

  const head = new THREE.Group();
  head.position.set(0, 1.44, 0);
  createCartoonRoyalFace(head, skinMat, hairMat, true, goldMat, pearlMat);
  bodyPivot.add(head);

  const mehendiHands: THREE.Mesh[] = [];
  const createArm = (side: -1 | 1) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.21, 1.15, 0);

    const shoulderCap = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 10), lehengaMat);
    shoulder.add(shoulderCap);

    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.044, 0.18, 6, 10), lehengaMat);
    upper.position.y = -0.11;
    shoulder.add(upper);

    const forearm = new THREE.Group();
    forearm.position.y = -0.23;
    const lower = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.17, 6, 10), skinMat);
    lower.position.y = -0.1;

    // Stacked Chooda / Gold bangles along forearm
    [-0.12, -0.145, -0.17].forEach((by, idx) => {
      const bangle = new THREE.Mesh(
        new THREE.TorusGeometry(0.042, 0.009, 6, 12),
        idx === 1 ? lehengaMat : goldMat
      );
      bangle.position.y = by;
      bangle.rotation.x = Math.PI / 2;
      forearm.add(bangle);
    });

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.041, 8, 8), skinMat);
    hand.position.y = -0.21;

    const hennaAccent = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), hennaMat);
    hennaAccent.position.set(0, -0.215, 0.028);
    hennaAccent.visible = false;
    mehendiHands.push(hennaAccent);

    forearm.add(lower, hand, hennaAccent);
    shoulder.add(forearm);
    bodyPivot.add(shoulder);
    return { shoulder, forearm };
  };

  const left = createArm(-1);
  const right = createArm(1);

  const hennaCone = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.12, 8), goldMat);
  hennaCone.position.set(-0.02, -0.22, 0.05);
  hennaCone.rotation.x = Math.PI * 0.65;
  hennaCone.visible = false;
  right.forearm.add(hennaCone);

  const dandiyaLeft = buildDandiyaStick(0xf25c54, goldMat);
  dandiyaLeft.position.set(0, -0.21, 0.02);
  left.forearm.add(dandiyaLeft);

  const dandiyaRight = buildDandiyaStick(0xf9c74f, goldMat);
  dandiyaRight.position.set(0, -0.21, 0.02);
  right.forearm.add(dandiyaRight);

  return {
    root,
    bodyPivot,
    skirtGroup,
    head,
    leftArm: left.shoulder,
    leftForearm: left.forearm,
    rightArm: right.shoulder,
    rightForearm: right.forearm,
    leftLeg,
    rightLeg,
    primaryFabric: lehengaMat,
    accentFabric: veilMat,
    dandiyaLeft,
    dandiyaRight,
    varmalaHeld,
    varmalaWorn,
    mehendiHands,
    hennaCone,
  };
}

export function buildGroomRig(): CharacterRig {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const skinMat = new THREE.MeshPhysicalMaterial({
    color: 0xd79970,
    roughness: 0.56,
    sheen: 0.22,
    sheenColor: new THREE.Color(0xffcca8),
  });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1a1218, roughness: 0.78 });
  const sherwaniMat = new THREE.MeshPhysicalMaterial({
    color: 0xf4ead5,
    roughness: 0.42,
    metalness: 0.08,
    sheen: 0.72,
    sheenColor: new THREE.Color(0xffe099),
  });
  const stoleMat = new THREE.MeshPhysicalMaterial({
    color: 0x9c1634,
    roughness: 0.48,
    sheen: 0.65,
  });
  const goldMat = new THREE.MeshPhysicalMaterial({
    color: 0xf0b840,
    metalness: 0.92,
    roughness: 0.2,
    clearcoat: 0.35,
  });
  const pearlMat = new THREE.MeshPhysicalMaterial({
    color: 0xfff8ea,
    roughness: 0.25,
    clearcoat: 0.6,
  });

  // Legs + curved Mojari shoes
  const legGeo = new THREE.CylinderGeometry(0.068, 0.052, 0.66, 10);
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.11, 0.68, 0);
  const lLegMesh = new THREE.Mesh(legGeo, sherwaniMat);
  lLegMesh.position.y = -0.32;
  const lShoe = buildMojariShoe(goldMat, goldMat);
  lShoe.position.set(0, -0.62, 0.04);
  leftLeg.add(lLegMesh, lShoe);
  bodyPivot.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.11, 0.68, 0);
  const rLegMesh = new THREE.Mesh(legGeo, sherwaniMat);
  rLegMesh.position.y = -0.32;
  const rShoe = buildMojariShoe(goldMat, goldMat);
  rShoe.position.set(0, -0.62, 0.04);
  rightLeg.add(rLegMesh, rShoe);
  bodyPivot.add(rightLeg);

  // Sherwani lower flared coat
  const skirtGroup = new THREE.Group();
  const coatPoints = [
    new THREE.Vector2(0.18, 0.82),
    new THREE.Vector2(0.24, 0.64),
    new THREE.Vector2(0.3, 0.34),
  ];
  const coat = new THREE.Mesh(new THREE.LatheGeometry(coatPoints, 22), sherwaniMat);
  coat.castShadow = true;
  skirtGroup.add(coat);

  const coatTrim = new THREE.Mesh(new THREE.TorusGeometry(0.295, 0.015, 8, 22), goldMat);
  coatTrim.position.y = 0.345;
  coatTrim.rotation.x = Math.PI / 2;
  skirtGroup.add(coatTrim);
  bodyPivot.add(skirtGroup);

  // Bandhgala Sherwani torso + vertical gold button placket + pocket square
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.18, 0.48, 18), sherwaniMat);
  torso.position.y = 1.05;
  torso.castShadow = true;
  bodyPivot.add(torso);

  const buttonGeo = new THREE.SphereGeometry(0.016, 8, 8);
  for (let i = 0; i < 5; i++) {
    const btn = new THREE.Mesh(buttonGeo, goldMat);
    btn.position.set(0, 0.88 + i * 0.09, 0.182);
    bodyPivot.add(btn);
  }

  const pocketSquare = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.045, 0.015), stoleMat);
  pocketSquare.position.set(0.095, 1.13, 0.165);
  pocketSquare.rotation.z = 0.15;
  bodyPivot.add(pocketSquare);

  // Draped crimson velvet & gold stole
  const stole = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.74, 0.38), stoleMat);
  stole.position.set(-0.115, 0.96, 0.02);
  stole.rotation.z = 0.06;
  bodyPivot.add(stole);

  // Neck + High Bandhgala gold collar + Layered Pearl Kantha Mala
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.078, 0.14, 12), skinMat);
  neck.position.y = 1.32;
  bodyPivot.add(neck);

  const goldCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.112, 0.065, 16), goldMat);
  goldCollar.position.y = 1.29;
  bodyPivot.add(goldCollar);

  const pearlMala = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.02, 8, 18), pearlMat);
  pearlMala.position.set(0, 1.17, 0.07);
  pearlMala.rotation.x = Math.PI / 2 - 0.4;
  bodyPivot.add(pearlMala);

  const varmalaWorn = buildFloralGarland(0.18, 0.038);
  varmalaWorn.position.set(0, 1.14, 0.09);
  varmalaWorn.rotation.x = 0.65;
  bodyPivot.add(varmalaWorn);

  const varmalaHeld = buildFloralGarland(0.22, 0.042);
  varmalaHeld.position.set(0, 1.12, 0.44);
  varmalaHeld.rotation.x = 0.45;
  bodyPivot.add(varmalaHeld);

  const head = new THREE.Group();
  head.position.set(0, 1.52, 0);
  const turbanMat = createCartoonRoyalFace(head, skinMat, hairMat, false, goldMat, pearlMat);
  bodyPivot.add(head);

  const createArm = (side: -1 | 1) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.23, 1.22, 0);

    const shoulderCap = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 10), sherwaniMat);
    shoulder.add(shoulderCap);

    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.2, 6, 10), sherwaniMat);
    upper.position.y = -0.12;
    shoulder.add(upper);

    const forearm = new THREE.Group();
    forearm.position.y = -0.25;
    const lower = new THREE.Mesh(new THREE.CapsuleGeometry(0.044, 0.19, 6, 10), sherwaniMat);
    lower.position.y = -0.11;

    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.011, 6, 12), goldMat);
    cuff.position.y = -0.18;
    cuff.rotation.x = Math.PI / 2;

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.046, 8, 8), skinMat);
    hand.position.y = -0.23;
    forearm.add(lower, cuff, hand);
    shoulder.add(forearm);
    bodyPivot.add(shoulder);
    return { shoulder, forearm };
  };

  const left = createArm(-1);
  const right = createArm(1);

  const dandiyaLeft = buildDandiyaStick(0x4cc9f0, goldMat);
  dandiyaLeft.position.set(0, -0.22, 0.02);
  left.forearm.add(dandiyaLeft);

  const dandiyaRight = buildDandiyaStick(0xf72585, goldMat);
  dandiyaRight.position.set(0, -0.22, 0.02);
  right.forearm.add(dandiyaRight);

  return {
    root,
    bodyPivot,
    skirtGroup,
    head,
    leftArm: left.shoulder,
    leftForearm: left.forearm,
    rightArm: right.shoulder,
    rightForearm: right.forearm,
    leftLeg,
    rightLeg,
    primaryFabric: sherwaniMat,
    accentFabric: stoleMat,
    turbanMat,
    dandiyaLeft,
    dandiyaRight,
    varmalaHeld,
    varmalaWorn,
    mehendiHands: [],
  };
}

export function applyRitualStyle(
  bride: CharacterRig,
  groom: CharacterRig,
  ritual: RitualStyle
): void {
  const bAccent = bride.accentFabric as THREE.MeshPhysicalMaterial;
  const gAccent = groom.accentFabric as THREE.MeshPhysicalMaterial;

  const isGarba = ritual === 'garba';
  const isVarmala = ritual === 'varmala';
  const isSaatPhere = ritual === 'saatphere';
  const isMehendi = ritual === 'mehendi';

  bride.dandiyaLeft.visible = isGarba;
  bride.dandiyaRight.visible = isGarba;
  groom.dandiyaLeft.visible = isGarba;
  groom.dandiyaRight.visible = isGarba;

  bride.varmalaHeld.visible = isVarmala;
  groom.varmalaHeld.visible = isVarmala;

  bride.varmalaWorn.visible = isSaatPhere;
  groom.varmalaWorn.visible = isSaatPhere;

  bride.mehendiHands.forEach((m) => {
    m.visible = isMehendi;
  });
  if (bride.hennaCone) {
    bride.hennaCone.visible = isMehendi;
  }

  if (ritual === 'mehendi') {
    bride.primaryFabric.color.setHex(0x1b7a4a);
    bAccent.color.setHex(0x66bb6a);
    groom.primaryFabric.color.setHex(0xd8ede0);
    gAccent.color.setHex(0x14663c);
    groom.turbanMat?.color.setHex(0xd49b24);
  } else if (ritual === 'haldi') {
    bride.primaryFabric.color.setHex(0xf2b705);
    bAccent.color.setHex(0xf77f00);
    groom.primaryFabric.color.setHex(0xfce48a);
    gAccent.color.setHex(0xe67e22);
    groom.turbanMat?.color.setHex(0xf57c00);
  } else if (ritual === 'garba') {
    bride.primaryFabric.color.setHex(0x9d1763);
    bAccent.color.setHex(0x139aa8);
    groom.primaryFabric.color.setHex(0x232d6b);
    gAccent.color.setHex(0xf5821f);
    groom.turbanMat?.color.setHex(0xd62869);
  } else {
    bride.primaryFabric.color.setHex(0xc61844);
    bAccent.color.setHex(0xe8486c);
    groom.primaryFabric.color.setHex(0xf4ead5);
    gAccent.color.setHex(0x9c1634);
    groom.turbanMat?.color.setHex(0xb81d3b);
  }
}

export function updateCharacterPose(
  rig: CharacterRig,
  mode: CharacterPoseMode,
  elapsed: number,
  delta: number,
  isBride: boolean,
  phaseOffset = 0
): void {
  const t = elapsed + phaseOffset;
  const lambda = 9;

  let bodyY = 0;
  let bodyRotZ = 0;
  let headRotX = 0;
  let headRotY = 0;

  let skirtScaleY = 1;
  let skirtPosY = 0;

  let lArmX = 0;
  let lArmZ = 0.14;
  let lForeX = -0.25;
  let lForeZ = 0;

  let rArmX = 0;
  let rArmZ = -0.14;
  let rForeX = -0.25;
  let rForeZ = 0;

  let lLegX = 0;
  let rLegX = 0;

  if (mode === 'idle') {
    bodyY = Math.sin(t * 2.2) * 0.015;
    headRotY = Math.sin(t * 0.9) * 0.08;
  } else if (mode === 'namaste') {
    // Graceful Indian Namaskar greeting: palms joined at heart with gentle bow
    const greetWave = Math.sin(t * 2.1);
    bodyY = greetWave * 0.016;
    headRotX = 0.14 + greetWave * 0.07;
    headRotY = Math.sin(t * 1.05) * 0.05;

    lArmX = -0.56;
    lArmZ = -0.09;
    lForeX = -2.18;
    lForeZ = 0.84;

    rArmX = -0.56;
    rArmZ = 0.09;
    rForeX = -2.18;
    rForeZ = -0.84;
  } else if (mode === 'walk' || mode === 'saatphere') {
    const swing = Math.sin(t * 5.8);
    bodyY = Math.abs(Math.cos(t * 5.8)) * 0.04;
    lLegX = swing * 0.42;
    rLegX = -swing * 0.42;
    lArmX = -swing * 0.28;
    rArmX = swing * 0.28;
    lForeX = -0.35;
    rForeX = -0.35;
    headRotY = Math.sin(t * 1.4) * 0.07;
  } else if (mode === 'seatedMehendi') {
    if (isBride) {
      bodyY = -0.23;
      skirtScaleY = 0.62;
      skirtPosY = 0.28;
      lLegX = -Math.PI * 0.43;
      rLegX = -Math.PI * 0.43;

      headRotX = 0.22;
      headRotY = -0.12 + Math.sin(t * 1.6) * 0.1;

      lArmX = -0.78;
      lArmZ = -0.24;
      lForeX = -0.68;

      rArmX = -0.84 + Math.sin(t * 3.4) * 0.08;
      rArmZ = 0.34 + Math.cos(t * 3.4) * 0.08;
      rForeX = -0.75;
    } else {
      bodyY = Math.sin(t * 2.2) * 0.016;
      headRotY = 0.32 + Math.sin(t * 1.3) * 0.08;
      rArmX = -1.1;
      rArmZ = -0.45 + Math.sin(t * 4.2) * 0.16;
      rForeX = -0.52;
      lArmX = -0.18;
      lForeX = -0.35;
    }
  } else if (mode === 'seatedHaldi') {
    const bounce = t * 4.6;
    bodyY = -0.19 + Math.abs(Math.sin(bounce)) * 0.035;
    bodyRotZ = Math.sin(bounce * 0.5) * 0.05;
    skirtScaleY = 0.62;
    skirtPosY = 0.28;
    lLegX = -Math.PI * 0.44;
    rLegX = -Math.PI * 0.44;

    headRotY = Math.sin(bounce * 0.5) * 0.16;

    rArmX = -1.05 + Math.sin(bounce) * 0.36;
    rArmZ = -0.34;
    rForeX = -0.65 + Math.cos(bounce) * 0.18;

    lArmX = -0.75 - Math.sin(bounce) * 0.24;
    lArmZ = 0.32;
    lForeX = -0.55;
  } else if (mode === 'garba') {
    const beat = t * 6.4;
    bodyY = Math.abs(Math.sin(beat)) * 0.12;
    bodyRotZ = Math.sin(beat * 0.5) * 0.09;
    headRotY = Math.sin(beat * 0.5) * 0.22;

    lArmX = -1.0 + Math.sin(beat) * 0.45;
    lArmZ = 0.48 + Math.cos(beat) * 0.28;
    lForeX = -0.75 + Math.sin(beat * 2) * 0.32;

    rArmX = -1.0 - Math.sin(beat) * 0.45;
    rArmZ = -0.48 - Math.cos(beat) * 0.28;
    rForeX = -0.75 - Math.sin(beat * 2) * 0.32;

    lLegX = Math.sin(beat) * 0.35;
    rLegX = -Math.sin(beat) * 0.35;
  } else if (mode === 'varmala') {
    const lift = (Math.sin(t * 2.2) + 1) * 0.5;
    bodyY = Math.sin(t * 2.2) * 0.025;
    headRotX = 0.06 + lift * 0.08;

    lArmX = -0.75 - lift * 0.55;
    lArmZ = -0.15;
    lForeX = -0.55;

    rArmX = -0.75 - lift * 0.55;
    rArmZ = 0.15;
    rForeX = -0.55;

    rig.varmalaHeld.position.y = THREE.MathUtils.damp(
      rig.varmalaHeld.position.y,
      1.02 + lift * 0.45,
      lambda,
      delta
    );
    rig.varmalaHeld.position.z = THREE.MathUtils.damp(
      rig.varmalaHeld.position.z,
      0.38 + lift * 0.18,
      lambda,
      delta
    );
  }

  rig.bodyPivot.position.y = THREE.MathUtils.damp(rig.bodyPivot.position.y, bodyY, lambda, delta);
  rig.bodyPivot.rotation.z = THREE.MathUtils.damp(rig.bodyPivot.rotation.z, bodyRotZ, lambda, delta);
  rig.skirtGroup.scale.y = THREE.MathUtils.damp(rig.skirtGroup.scale.y, skirtScaleY, lambda, delta);
  rig.skirtGroup.position.y = THREE.MathUtils.damp(rig.skirtGroup.position.y, skirtPosY, lambda, delta);
  rig.head.rotation.x = THREE.MathUtils.damp(rig.head.rotation.x, headRotX, lambda, delta);
  rig.head.rotation.y = THREE.MathUtils.damp(rig.head.rotation.y, headRotY, lambda, delta);

  rig.leftArm.rotation.x = THREE.MathUtils.damp(rig.leftArm.rotation.x, lArmX, lambda, delta);
  rig.leftArm.rotation.z = THREE.MathUtils.damp(rig.leftArm.rotation.z, lArmZ, lambda, delta);
  rig.leftForearm.rotation.x = THREE.MathUtils.damp(rig.leftForearm.rotation.x, lForeX, lambda, delta);
  rig.leftForearm.rotation.z = THREE.MathUtils.damp(rig.leftForearm.rotation.z, lForeZ, lambda, delta);

  rig.rightArm.rotation.x = THREE.MathUtils.damp(rig.rightArm.rotation.x, rArmX, lambda, delta);
  rig.rightArm.rotation.z = THREE.MathUtils.damp(rig.rightArm.rotation.z, rArmZ, lambda, delta);
  rig.rightForearm.rotation.x = THREE.MathUtils.damp(rig.rightForearm.rotation.x, rForeX, lambda, delta);
  rig.rightForearm.rotation.z = THREE.MathUtils.damp(rig.rightForearm.rotation.z, rForeZ, lambda, delta);

  rig.leftLeg.rotation.x = THREE.MathUtils.damp(rig.leftLeg.rotation.x, lLegX, lambda, delta);
  rig.rightLeg.rotation.x = THREE.MathUtils.damp(rig.rightLeg.rotation.x, rLegX, lambda, delta);
}
