import * as THREE from 'three';
import type { WeddingMaterials } from '../materials';

export interface StageSeatingResult {
  mehendiDiwan: THREE.Group;
  haldiLotusChairs: THREE.Group;
}

function buildLotusChair(
  mats: WeddingMaterials,
  cushionMat: THREE.Material,
  petalMat: THREE.Material
): THREE.Group {
  const chair = new THREE.Group();

  // Carved gold & ivory base pedestal (sits flush at y = 0 on stage)
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.5, 0.18, 18),
    mats.goldBrass
  );
  base.position.y = 0.09;
  base.castShadow = true;
  base.receiveShadow = true;
  chair.add(base);

  const seatFrame = new THREE.Mesh(
    new THREE.CylinderGeometry(0.52, 0.44, 0.16, 20),
    mats.carvedStone
  );
  seatFrame.position.y = 0.26;
  seatFrame.castShadow = true;
  chair.add(seatFrame);

  // Plush round lotus seat cushion
  const cushion = new THREE.Mesh(
    new THREE.CylinderGeometry(0.48, 0.48, 0.11, 20),
    cushionMat
  );
  cushion.position.y = 0.39;
  cushion.castShadow = true;
  chair.add(cushion);

  // Sculpted lotus-petal fanned backrest (7 overlapping lotus petals in arc)
  const petalShape = new THREE.Shape();
  petalShape.moveTo(0, 0);
  petalShape.bezierCurveTo(0.16, 0.24, 0.18, 0.62, 0, 0.88);
  petalShape.bezierCurveTo(-0.18, 0.62, -0.16, 0.24, 0, 0);

  const petalGeo = new THREE.ExtrudeGeometry(petalShape, {
    depth: 0.055,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.018,
    bevelSegments: 2,
  });
  petalGeo.translate(0, 0, -0.027);

  for (let i = -3; i <= 3; i++) {
    const angle = i * 0.26;
    const petalPivot = new THREE.Group();
    petalPivot.position.set(Math.sin(angle) * 0.36, 0.34, -0.35 + Math.abs(i) * 0.055);
    petalPivot.rotation.y = -angle * 0.6;
    petalPivot.rotation.z = -angle * 0.55;
    petalPivot.rotation.x = -0.18;

    const petal = new THREE.Mesh(petalGeo, i % 2 === 0 ? petalMat : mats.goldBrass);
    const scaleY = 1.0 - Math.abs(i) * 0.09;
    petal.scale.set(0.95, scaleY, 1);
    petal.castShadow = true;
    petalPivot.add(petal);
    chair.add(petalPivot);
  }

  // Curved side lotus armrests
  [-0.44, 0.44].forEach((ax) => {
    const arm = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.05, 8, 14, Math.PI), mats.goldBrass);
    arm.position.set(ax, 0.44, 0.02);
    arm.rotation.y = Math.PI / 2;
    chair.add(arm);
  });

  return chair;
}

export function buildStageSeating(mats: WeddingMaterials): StageSeatingResult {
  // 1. Mehendi Cushioned Diwan Set (centered on stage for Bride sitting + henna thali)
  const mehendiDiwan = new THREE.Group();

  const emeraldVelvet = new THREE.MeshPhysicalMaterial({
    color: 0x166840,
    roughness: 0.58,
    metalness: 0.04,
    sheen: 0.8,
    sheenColor: new THREE.Color(0x9be5a9),
  });
  const goldSilk = new THREE.MeshPhysicalMaterial({
    color: 0xf4c44e,
    roughness: 0.45,
    metalness: 0.12,
    sheen: 0.7,
  });

  // Diwan wooden & gold base (centered at x = 0.55 for Bride, leaving space for Groom at x = -0.75)
  const diwanGroup = new THREE.Group();
  diwanGroup.position.set(0.45, 0, 0);

  const diwanBase = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.24, 1.05), mats.carvedStone);
  diwanBase.position.y = 0.12;
  diwanBase.castShadow = true;
  diwanBase.receiveShadow = true;
  diwanGroup.add(diwanBase);

  const diwanTrim = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.06, 1.1), mats.goldBrass);
  diwanTrim.position.y = 0.25;
  diwanGroup.add(diwanTrim);

  const seatCushion = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.14, 0.96), emeraldVelvet);
  seatCushion.position.y = 0.34;
  seatCushion.castShadow = true;
  diwanGroup.add(seatCushion);

  // Backrest cushion & decorative side bolsters
  const backCushion = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.44, 0.22), emeraldVelvet);
  backCushion.position.set(0, 0.62, -0.35);
  backCushion.castShadow = true;
  diwanGroup.add(backCushion);

  const bolsterGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.72, 12);
  [-0.58, 0.58].forEach((bx) => {
    const bolster = new THREE.Mesh(bolsterGeo, goldSilk);
    bolster.rotation.x = Math.PI / 2;
    bolster.position.set(bx, 0.48, -0.02);
    bolster.castShadow = true;
    diwanGroup.add(bolster);
  });

  // Front marigold garland accent on diwan
  for (let i = -3; i <= 3; i++) {
    const flower = new THREE.Mesh(
      new THREE.SphereGeometry(0.065, 8, 8),
      i % 2 === 0 ? mats.marigoldOrange : mats.marigoldYellow
    );
    flower.position.set(i * 0.2, 0.22, 0.54);
    diwanGroup.add(flower);
  }

  // Brass Mehendi Thali (henna bowl platter) on small stool beside Bride
  const thaliStand = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.28, 12), mats.goldBrass);
  thaliStand.position.set(-0.92, 0.14, 0.28);
  mehendiDiwan.add(thaliStand);

  const thaliPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.04, 16), mats.goldBrass);
  thaliPlate.position.set(-0.92, 0.3, 0.28);
  mehendiDiwan.add(thaliPlate);

  const hennaBowl = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
    new THREE.MeshStandardMaterial({ color: 0x3f6e27, roughness: 0.7 })
  );
  hennaBowl.position.set(-0.92, 0.32, 0.28);
  mehendiDiwan.add(hennaBowl);

  mehendiDiwan.add(diwanGroup);
  mehendiDiwan.visible = false;

  // 2. Haldi Twin Lotus Chair Set (two lotus chairs side by side + brass Haldi Urli)
  const haldiLotusChairs = new THREE.Group();

  const ivoryCushion = new THREE.MeshPhysicalMaterial({
    color: 0xfff3d1,
    roughness: 0.48,
    sheen: 0.75,
    sheenColor: new THREE.Color(0xffca3a),
  });
  const lotusPetalMat = new THREE.MeshPhysicalMaterial({
    color: 0xf7b801,
    roughness: 0.42,
    metalness: 0.08,
    sheen: 0.8,
  });

  const leftChair = buildLotusChair(mats, ivoryCushion, lotusPetalMat);
  leftChair.position.set(-0.95, 0, 0);
  leftChair.rotation.y = 0.14;
  haldiLotusChairs.add(leftChair);

  const rightChair = buildLotusChair(mats, ivoryCushion, lotusPetalMat);
  rightChair.position.set(0.95, 0, 0);
  rightChair.rotation.y = -0.14;
  haldiLotusChairs.add(rightChair);

  // Ornate Brass Haldi Urli Bowl & Marigold Platter between the twin lotus chairs
  const urliStand = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.24, 12), mats.goldBrass);
  urliStand.position.set(0, 0.12, 0.32);
  haldiLotusChairs.add(urliStand);

  const urliBowl = new THREE.Mesh(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0, 0),
        new THREE.Vector2(0.24, 0.04),
        new THREE.Vector2(0.32, 0.18),
        new THREE.Vector2(0.28, 0.2),
        new THREE.Vector2(0.16, 0.1),
        new THREE.Vector2(0, 0.1),
      ],
      16
    ),
    mats.goldBrass
  );
  urliBowl.position.set(0, 0.23, 0.32);
  haldiLotusChairs.add(urliBowl);

  const turmericPaste = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.22, 0.04, 14),
    new THREE.MeshStandardMaterial({ color: 0xffc300, roughness: 0.45, emissive: 0x332200 })
  );
  turmericPaste.position.set(0, 0.35, 0.32);
  haldiLotusChairs.add(turmericPaste);

  haldiLotusChairs.visible = false;

  return { mehendiDiwan, haldiLotusChairs };
}
