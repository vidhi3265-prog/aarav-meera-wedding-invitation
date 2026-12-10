import * as THREE from 'three';
import type { WeddingMaterials } from '../materials';

export interface EntranceArchResult {
  group: THREE.Group;
  flameMeshes: THREE.Mesh[];
  leftDoorPivot: THREE.Group;
  rightDoorPivot: THREE.Group;
}

function createMarigoldSwag(
  start: THREE.Vector3,
  mid: THREE.Vector3,
  end: THREE.Vector3,
  mats: WeddingMaterials,
  count = 13
): THREE.Group {
  const swag = new THREE.Group();
  const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
  const sphereGeo = new THREE.SphereGeometry(0.11, 10, 10);
  const leafGeo = new THREE.ConeGeometry(0.06, 0.18, 5);

  for (let i = 0; i <= count; i++) {
    const t = i / count;
    const pt = curve.getPoint(t);
    const flower = new THREE.Mesh(
      sphereGeo,
      i % 2 === 0 ? mats.marigoldOrange : mats.marigoldYellow
    );
    flower.position.copy(pt);
    swag.add(flower);

    if (i % 2 === 1) {
      const leaf = new THREE.Mesh(leafGeo, mats.mangoLeaf);
      leaf.position.set(pt.x, pt.y - 0.13, pt.z);
      leaf.rotation.z = Math.PI;
      swag.add(leaf);
    }
  }
  return swag;
}

function buildModernDoorLeaf(
  width: number,
  height: number,
  hingeSide: 'left' | 'right',
  walnutMat: THREE.Material,
  flutedRibMat: THREE.Material,
  frostedGlassMat: THREE.Material,
  goldMat: THREE.Material
): THREE.Group {
  const leaf = new THREE.Group();
  const dir = hingeSide === 'left' ? 1 : -1;
  const centerX = dir * (width / 2);

  // Outer sleek champagne-gold perimeter frame
  const stileGeo = new THREE.BoxGeometry(0.08, height, 0.11);
  const railGeo = new THREE.BoxGeometry(width, 0.08, 0.11);

  const outerStile = new THREE.Mesh(stileGeo, goldMat);
  outerStile.position.set(dir * 0.04, height / 2, 0);
  outerStile.castShadow = true;
  leaf.add(outerStile);

  const innerStile = new THREE.Mesh(stileGeo, goldMat);
  innerStile.position.set(dir * (width - 0.04), height / 2, 0);
  innerStile.castShadow = true;
  leaf.add(innerStile);

  const bottomRail = new THREE.Mesh(railGeo, goldMat);
  bottomRail.position.set(centerX, 0.04, 0);
  leaf.add(bottomRail);

  const topRail = new THREE.Mesh(railGeo, goldMat);
  topRail.position.set(centerX, height - 0.04, 0);
  leaf.add(topRail);

  // Lower modern walnut panel with vertical fluted wood slats
  const kickHeight = 1.08;
  const lowerBack = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.14, kickHeight, 0.07),
    walnutMat
  );
  lowerBack.position.set(centerX, 0.08 + kickHeight / 2, 0);
  lowerBack.castShadow = true;
  lowerBack.receiveShadow = true;
  leaf.add(lowerBack);

  const ribCount = 11;
  const ribGeo = new THREE.BoxGeometry(0.075, kickHeight - 0.06, 0.115);
  for (let i = 0; i < ribCount; i++) {
    const t = (i + 0.5) / ribCount;
    const rx = dir * (0.14 + t * (width - 0.28));
    const rib = new THREE.Mesh(ribGeo, flutedRibMat);
    rib.position.set(rx, 0.08 + kickHeight / 2, 0);
    rib.castShadow = true;
    leaf.add(rib);
  }

  // Horizontal brushed-gold mid divider rail
  const midRail = new THREE.Mesh(new THREE.BoxGeometry(width - 0.06, 0.07, 0.115), goldMat);
  midRail.position.set(centerX, 0.08 + kickHeight + 0.035, 0);
  leaf.add(midRail);

  // Upper fluted wood side band + architectural frosted glass pane
  const glassHeight = height - kickHeight - 0.22;
  const glassY = 0.08 + kickHeight + 0.07 + glassHeight / 2;

  const sideFluteWidth = 0.52;
  const sideWood = new THREE.Mesh(
    new THREE.BoxGeometry(sideFluteWidth, glassHeight, 0.07),
    walnutMat
  );
  sideWood.position.set(dir * (0.08 + sideFluteWidth / 2), glassY, 0);
  leaf.add(sideWood);

  const tallRibGeo = new THREE.BoxGeometry(0.065, glassHeight - 0.04, 0.11);
  for (let i = 0; i < 4; i++) {
    const rx = dir * (0.15 + i * 0.125);
    const rib = new THREE.Mesh(tallRibGeo, flutedRibMat);
    rib.position.set(rx, glassY, 0);
    leaf.add(rib);
  }

  const glassWidth = width - sideFluteWidth - 0.22;
  const glassCenterX = dir * (0.08 + sideFluteWidth + 0.04 + glassWidth / 2);

  const glassPane = new THREE.Mesh(
    new THREE.BoxGeometry(glassWidth, glassHeight - 0.06, 0.03),
    frostedGlassMat
  );
  glassPane.position.set(glassCenterX, glassY, 0);
  leaf.add(glassPane);

  // Minimalist gold geometric grid mullions over the frosted glass
  const vMullion = new THREE.Mesh(
    new THREE.BoxGeometry(0.035, glassHeight - 0.04, 0.06),
    goldMat
  );
  vMullion.position.set(glassCenterX, glassY, 0);
  leaf.add(vMullion);

  [0.25, 0.5, 0.75].forEach((frac) => {
    const hMullion = new THREE.Mesh(
      new THREE.BoxGeometry(glassWidth, 0.03, 0.06),
      goldMat
    );
    hMullion.position.set(
      glassCenterX,
      glassY - glassHeight / 2 + glassHeight * frac,
      0
    );
    leaf.add(hMullion);
  });

  // Elongated modern brushed-gold cylindrical door pull handles (front & back)
  const handleX = dir * (width - 0.24);
  const handleGeo = new THREE.CylinderGeometry(0.028, 0.028, 1.05, 12);
  const standoffGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.09, 8);

  [-0.095, 0.095].forEach((hz) => {
    const bar = new THREE.Mesh(handleGeo, goldMat);
    bar.position.set(handleX, 1.38, hz);
    leaf.add(bar);

    [0.98, 1.78].forEach((sy) => {
      const standoff = new THREE.Mesh(standoffGeo, goldMat);
      standoff.rotation.x = Math.PI / 2;
      standoff.position.set(handleX, sy, hz * 0.55);
      leaf.add(standoff);
    });
  });

  return leaf;
}

export function buildEntranceArch(mats: WeddingMaterials): EntranceArchResult {
  const group = new THREE.Group();
  const flameMeshes: THREE.Mesh[] = [];

  // Stepped sandstone plinth bases for left & right gate towers
  const plinthGeo = new THREE.BoxGeometry(2.1, 0.45, 2.1);
  const towerGeo = new THREE.BoxGeometry(1.55, 5.2, 1.55);
  const capitalGeo = new THREE.BoxGeometry(1.9, 0.35, 1.9);

  [-3.2, 3.2].forEach((x) => {
    const plinth = new THREE.Mesh(plinthGeo, mats.carvedStone);
    plinth.position.set(x, 0.225, 0);
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    group.add(plinth);

    const tower = new THREE.Mesh(towerGeo, mats.sandstone);
    tower.position.set(x, 3.05, 0);
    tower.castShadow = true;
    tower.receiveShadow = true;
    group.add(tower);

    const inset = new THREE.Mesh(new THREE.BoxGeometry(0.85, 3.1, 0.14), mats.carvedStone);
    inset.position.set(x, 2.9, 0.76);
    group.add(inset);

    const goldTrim = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.12, 1.66), mats.goldBrass);
    goldTrim.position.set(x, 5.45, 0);
    group.add(goldTrim);

    const capital = new THREE.Mesh(capitalGeo, mats.carvedStone);
    capital.position.set(x, 5.8, 0);
    capital.castShadow = true;
    group.add(capital);

    // Chhatri cupola atop each gate tower
    const chhatriPillarsGeo = new THREE.CylinderGeometry(0.08, 0.1, 1.15, 10);
    [
      [-0.55, -0.55],
      [0.55, -0.55],
      [-0.55, 0.55],
      [0.55, 0.55],
    ].forEach(([px, pz]) => {
      const col = new THREE.Mesh(chhatriPillarsGeo, mats.sandstone);
      col.position.set(x + px, 6.52, pz);
      col.castShadow = true;
      group.add(col);
    });

    const domePoints = [
      new THREE.Vector2(0.0, 0),
      new THREE.Vector2(0.95, 0.05),
      new THREE.Vector2(0.85, 0.45),
      new THREE.Vector2(0.45, 0.85),
      new THREE.Vector2(0.06, 1.08),
      new THREE.Vector2(0.0, 1.12),
    ];
    const domeGeo = new THREE.LatheGeometry(domePoints, 20);
    const dome = new THREE.Mesh(domeGeo, mats.carvedStone);
    dome.position.set(x, 7.08, 0);
    dome.castShadow = true;
    group.add(dome);

    const kalash = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.42, 12), mats.goldBrass);
    kalash.position.set(x, 8.38, 0);
    group.add(kalash);
  });

  // Central sculpted arch span (leaves clean rectangular portal below y = 3.45 for the modern double doors)
  const archShape = new THREE.Shape();
  archShape.moveTo(-2.45, 3.45);
  archShape.lineTo(-2.45, 5.85);
  archShape.lineTo(2.45, 5.85);
  archShape.lineTo(2.45, 3.45);
  archShape.bezierCurveTo(2.45, 4.55, 1.2, 4.75, 0, 5.3);
  archShape.bezierCurveTo(-1.2, 4.75, -2.45, 4.55, -2.45, 3.45);

  const archGeo = new THREE.ExtrudeGeometry(archShape, {
    depth: 1.0,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.06,
    bevelSegments: 2,
  });
  archGeo.translate(0, 0, -0.5);
  const archMesh = new THREE.Mesh(archGeo, mats.sandstone);
  archMesh.castShadow = true;
  archMesh.receiveShadow = true;
  group.add(archMesh);

  // Ornamental cornice beam & crest above arch
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.36, 1.32), mats.carvedStone);
  lintel.position.set(0, 6.02, 0);
  lintel.castShadow = true;
  group.add(lintel);

  const centerFinial = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), mats.goldBrass);
  centerFinial.position.set(0, 6.42, 0);
  group.add(centerFinial);
  const centerSpire = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.55, 12), mats.goldBrass);
  centerSpire.position.set(0, 6.82, 0);
  group.add(centerSpire);

  // Modern architectural door portal surround (sleek dark walnut & brushed gold transom)
  const walnutMat = new THREE.MeshStandardMaterial({
    color: 0x3b2218,
    roughness: 0.42,
    metalness: 0.08,
  });
  const flutedRibMat = new THREE.MeshStandardMaterial({
    color: 0x563222,
    roughness: 0.36,
    metalness: 0.1,
  });
  const frostedGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffecd2,
    roughness: 0.24,
    metalness: 0.08,
    transparent: true,
    opacity: 0.54,
    clearcoat: 0.85,
    clearcoatRoughness: 0.12,
    emissive: 0x3d2412,
    emissiveIntensity: 0.32,
  });

  const portalHeader = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.18, 0.32), mats.goldBrass);
  portalHeader.position.set(0, 3.44, 0.06);
  group.add(portalHeader);

  // Sleek threshold plate on the ground
  const threshold = new THREE.Mesh(new THREE.BoxGeometry(4.85, 0.04, 0.42), mats.goldBrass);
  threshold.position.set(0, 0.02, 0.06);
  group.add(threshold);

  // Left & Right Hinged Modern Fluted Wood & Gold-Trimmed Glass Doors
  const leftDoorPivot = new THREE.Group();
  leftDoorPivot.position.set(-2.36, 0.04, 0.06);
  leftDoorPivot.add(
    buildModernDoorLeaf(2.35, 3.31, 'left', walnutMat, flutedRibMat, frostedGlassMat, mats.goldBrass)
  );
  group.add(leftDoorPivot);

  const rightDoorPivot = new THREE.Group();
  rightDoorPivot.position.set(2.36, 0.04, 0.06);
  rightDoorPivot.add(
    buildModernDoorLeaf(2.35, 3.31, 'right', walnutMat, flutedRibMat, frostedGlassMat, mats.goldBrass)
  );
  group.add(rightDoorPivot);

  // Warm interior spill light behind the frosted glass doors
  const doorWarmGlow = new THREE.PointLight(0xffb454, 3.2, 9, 1.6);
  doorWarmGlow.position.set(0, 2.2, -1.2);
  group.add(doorWarmGlow);

  // Marigold & mango-leaf toran garlands across the upper archway
  group.add(
    createMarigoldSwag(
      new THREE.Vector3(-2.35, 4.8, 0.58),
      new THREE.Vector3(0, 3.95, 0.66),
      new THREE.Vector3(2.35, 4.8, 0.58),
      mats,
      19
    )
  );
  group.add(
    createMarigoldSwag(
      new THREE.Vector3(-2.35, 5.55, 0.58),
      new THREE.Vector3(-1.1, 4.95, 0.62),
      new THREE.Vector3(0, 5.45, 0.62),
      mats,
      11
    )
  );
  group.add(
    createMarigoldSwag(
      new THREE.Vector3(0, 5.45, 0.62),
      new THREE.Vector3(1.1, 4.95, 0.62),
      new THREE.Vector3(2.35, 5.55, 0.58),
      mats,
      11
    )
  );

  // Welcoming brass diya pedestals flanking the gate
  const pedestalGeo = new THREE.CylinderGeometry(0.26, 0.36, 0.9, 12);
  const bowlGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.32, 0.04),
      new THREE.Vector2(0.42, 0.18),
      new THREE.Vector2(0.36, 0.2),
      new THREE.Vector2(0.15, 0.08),
      new THREE.Vector2(0, 0.08),
    ],
    16
  );
  const flameGeo = new THREE.ConeGeometry(0.08, 0.24, 10);

  [-2.2, 2.2].forEach((x) => {
    const stand = new THREE.Mesh(pedestalGeo, mats.carvedStone);
    stand.position.set(x, 0.45, 1.65);
    stand.castShadow = true;
    group.add(stand);

    const bowl = new THREE.Mesh(bowlGeo, mats.goldBrass);
    bowl.position.set(x, 0.9, 1.65);
    group.add(bowl);

    const flame = new THREE.Mesh(flameGeo, mats.flameEmissive);
    flame.position.set(x, 1.15, 1.65);
    group.add(flame);
    flameMeshes.push(flame);

    const diyaLight = new THREE.PointLight(0xffa938, 2.6, 8, 1.8);
    diyaLight.position.set(x, 1.35, 1.65);
    group.add(diyaLight);
  });

  return { group, flameMeshes, leftDoorPivot, rightDoorPivot };
}
