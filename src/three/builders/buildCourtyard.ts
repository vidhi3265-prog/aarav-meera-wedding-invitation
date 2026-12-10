import * as THREE from 'three';
import type { WeddingMaterials } from '../materials';

export interface CourtyardResult {
  group: THREE.Group;
  flameMeshes: THREE.Mesh[];
  danceSpotlights: THREE.SpotLight[];
  danceRingLights: THREE.Mesh[];
  ringBulbMatA: THREE.MeshBasicMaterial;
  ringBulbMatB: THREE.MeshBasicMaterial;
  palaceArchGlowMat: THREE.MeshStandardMaterial;
  starField: THREE.Points;
  disposeMaterials: () => void;
}

export function buildCourtyard(mats: WeddingMaterials): CourtyardResult {
  const group = new THREE.Group();
  const flameMeshes: THREE.Mesh[] = [];
  const danceSpotlights: THREE.SpotLight[] = [];
  const danceRingLights: THREE.Mesh[] = [];

  // Main extended sandstone courtyard ground
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(110, 110), mats.courtyardFloor);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = 0;
  ground.receiveShadow = true;
  group.add(ground);

  // Ceremonial crimson carpet runner leading from Entrance (z=+15) -> Dance Stage (z=+2) -> Mandap (z=-11)
  const runnerFront = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.03, 12.5), mats.carpetCrimson);
  runnerFront.position.set(0, 0.015, 10.6);
  runnerFront.receiveShadow = true;
  group.add(runnerFront);

  const runnerBack = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.03, 6.5), mats.carpetCrimson);
  runnerBack.position.set(0, 0.015, -5.0);
  runnerBack.receiveShadow = true;
  group.add(runnerBack);

  // Circular Rangoli Sangeet Dance Floor centered at (0, 0, 1.5)
  const stageBase = new THREE.Mesh(
    new THREE.CylinderGeometry(4.45, 4.75, 0.24, 48),
    mats.carvedStone
  );
  stageBase.position.set(0, 0.12, 1.5);
  stageBase.receiveShadow = true;
  stageBase.castShadow = true;
  group.add(stageBase);

  const rangoliTop = new THREE.Mesh(
    new THREE.CylinderGeometry(4.25, 4.25, 0.04, 48),
    mats.rangoliFloor
  );
  rangoliTop.position.set(0, 0.26, 1.5);
  rangoliTop.receiveShadow = true;
  group.add(rangoliTop);

  // Perimeter glowing light bulbs around the circular dance stage (shared alternating materials)
  const bulbGeo = new THREE.SphereGeometry(0.09, 10, 10);
  const ringBulbMatA = new THREE.MeshBasicMaterial({ color: 0xffb703 });
  const ringBulbMatB = new THREE.MeshBasicMaterial({ color: 0xff4d88 });
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const bulb = new THREE.Mesh(bulbGeo, i % 2 === 0 ? ringBulbMatA : ringBulbMatB);
    bulb.position.set(Math.cos(a) * 4.35, 0.29, 1.5 + Math.sin(a) * 4.35);
    group.add(bulb);
    danceRingLights.push(bulb);
  }

  // Dynamic colorful SpotLights illuminating the dance floor
  const spotColors = [0xffaa33, 0xff3b8d, 0x7b5cff];
  spotColors.forEach((col, idx) => {
    const angle = (idx / spotColors.length) * Math.PI * 2;
    const spot = new THREE.SpotLight(col, 24, 22, Math.PI / 5, 0.65, 1.4);
    spot.position.set(Math.cos(angle) * 5.2, 6.8, 1.5 + Math.sin(angle) * 5.2);
    spot.target.position.set(0, 0.6, 1.5);
    group.add(spot.target);
    group.add(spot);
    danceSpotlights.push(spot);
  });

  // Flanking reflecting lotus pools with floating brass diyas
  const poolBorderGeo = new THREE.BoxGeometry(3.6, 0.28, 8.8);
  const waterGeo = new THREE.PlaneGeometry(3.0, 8.2);
  const floatingDishGeo = new THREE.CylinderGeometry(0.15, 0.1, 0.07, 10);
  const floatingFlameGeo = new THREE.ConeGeometry(0.055, 0.16, 8);

  [-6.8, 6.8].forEach((px) => {
    const border = new THREE.Mesh(poolBorderGeo, mats.carvedStone);
    border.position.set(px, 0.14, 1.5);
    border.receiveShadow = true;
    group.add(border);

    const water = new THREE.Mesh(waterGeo, mats.waterPool);
    water.rotation.x = -Math.PI / 2;
    water.position.set(px, 0.29, 1.5);
    group.add(water);

    for (let k = -3; k <= 3; k += 2) {
      const dish = new THREE.Mesh(floatingDishGeo, mats.goldBrass);
      dish.position.set(px + (k % 4 === 1 ? 0.55 : -0.45), 0.31, 1.5 + k);
      group.add(dish);

      const flame = new THREE.Mesh(floatingFlameGeo, mats.flameEmissive);
      flame.position.set(dish.position.x, 0.42, dish.position.z);
      group.add(flame);
      flameMeshes.push(flame);
    }

    const poolGlow = new THREE.PointLight(0xffa947, 2.2, 8, 1.8);
    poolGlow.position.set(px, 0.9, 1.5);
    group.add(poolGlow);
  });

  // Pathway brass diya line leading guests along the runner
  const pathDishGeo = new THREE.CylinderGeometry(0.14, 0.18, 0.1, 10);
  const pathFlameGeo = new THREE.ConeGeometry(0.05, 0.16, 8);
  for (let z = 14; z >= -7; z -= 2.6) {
    if (z > -2.5 && z < 5.6) continue; // Skip around circular dance stage
    [-1.65, 1.65].forEach((x) => {
      const dish = new THREE.Mesh(pathDishGeo, mats.goldBrass);
      dish.position.set(x, 0.05, z);
      group.add(dish);

      const flame = new THREE.Mesh(pathFlameGeo, mats.flameEmissive);
      flame.position.set(x, 0.18, z);
      group.add(flame);
      flameMeshes.push(flame);
    });
  }

  // Heritage garden parapet walls with palace silhouette pavilions along outer perimeter
  const wallMat = mats.sandstone;
  [-13.5, 13.5].forEach((wx) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.7, 2.2, 34), wallMat);
    wall.position.set(wx, 1.1, 1);
    wall.receiveShadow = true;
    wall.castShadow = true;
    group.add(wall);

    // Decorative sandstone pillars & lanterns along the courtyard walls
    for (let wz = -14; wz <= 16; wz += 6) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(1.05, 2.8, 1.05), mats.carvedStone);
      post.position.set(wx, 1.4, wz);
      post.castShadow = true;
      group.add(post);

      const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 10), mats.fairyGlow);
      lantern.position.set(wx, 3.05, wz);
      group.add(lantern);
    }
  });

  // Back palace facade wall behind Mandap (z = -18.5) with illuminated scalloped arch panels
  const backPalace = new THREE.Mesh(new THREE.BoxGeometry(30, 6.2, 1.5), mats.carvedStone);
  backPalace.position.set(0, 3.1, -18.5);
  backPalace.receiveShadow = true;
  group.add(backPalace);

  const palaceArchGlowMat = new THREE.MeshStandardMaterial({
    color: 0x3b1a2e,
    emissive: 0xffb84d,
    emissiveIntensity: 0.65,
    roughness: 0.4,
  });

  [-5.2, 0, 5.2].forEach((ax) => {
    const archPanel = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.6, 0.14), palaceArchGlowMat);
    archPanel.position.set(ax, 2.7, -17.7);
    group.add(archPanel);

    const archFrame = new THREE.Mesh(
      new THREE.TorusGeometry(1.15, 0.08, 8, 22, Math.PI),
      mats.goldBrass
    );
    archFrame.position.set(ax, 3.45, -17.6);
    group.add(archFrame);
  });

  [-9, 0, 9].forEach((dx) => {
    const turret = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.4, 7.6, 12), mats.sandstone);
    turret.position.set(dx, 3.8, -18.3);
    group.add(turret);

    const turretDome = new THREE.Mesh(
      new THREE.SphereGeometry(1.45, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2),
      mats.carvedStone
    );
    turretDome.position.set(dx, 7.6, -18.3);
    group.add(turretDome);

    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.7, 10), mats.goldBrass);
    spire.position.set(dx, 9.35, -18.3);
    group.add(spire);
  });

  // Overhead crisscross fairy-light canopy strings across the twilight sky
  const fairyPoints: THREE.Vector3[] = [];
  for (let z = -12; z <= 14; z += 5.2) {
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-13.2, 5.4, z),
      new THREE.Vector3(0, 4.35, z),
      new THREE.Vector3(13.2, 5.4, z)
    );
    for (let i = 1; i < 18; i++) {
      fairyPoints.push(curve.getPoint(i / 18));
    }
  }

  const fairyGeo = new THREE.SphereGeometry(0.065, 6, 6);
  const fairyInstanced = new THREE.InstancedMesh(fairyGeo, mats.fairyGlow, fairyPoints.length);
  const dummy = new THREE.Object3D();
  fairyPoints.forEach((pt, idx) => {
    dummy.position.copy(pt);
    dummy.updateMatrix();
    fairyInstanced.setMatrixAt(idx, dummy.matrix);
  });
  fairyInstanced.instanceMatrix.needsUpdate = true;
  fairyInstanced.computeBoundingSphere();
  group.add(fairyInstanced);

  // Instanced foliage garden trees surrounding the outer perimeter (zero boxed void)
  const treePositions: [number, number, number][] = [];
  for (let z = -16; z <= 22; z += 5.5) {
    treePositions.push([-17.5, 0, z], [17.5, 0, z]);
  }
  for (let x = -15; x <= 15; x += 6) {
    treePositions.push([x, 0, -23.5]);
  }

  const trunkGeo = new THREE.CylinderGeometry(0.24, 0.38, 2.8, 8);
  const canopyGeo = new THREE.ConeGeometry(1.75, 4.4, 9);
  const trunks = new THREE.InstancedMesh(trunkGeo, mats.treeBark, treePositions.length);
  const canopies = new THREE.InstancedMesh(canopyGeo, mats.foliageDark, treePositions.length);

  treePositions.forEach(([tx, ty, tz], idx) => {
    const scale = 0.88 + ((idx * 37) % 30) / 100;
    dummy.position.set(tx, ty + 1.4 * scale, tz);
    dummy.scale.setScalar(scale);
    dummy.updateMatrix();
    trunks.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(tx, ty + 4.0 * scale, tz);
    dummy.scale.set(scale, scale * 1.15, scale);
    dummy.updateMatrix();
    canopies.setMatrixAt(idx, dummy.matrix);
  });
  trunks.instanceMatrix.needsUpdate = true;
  canopies.instanceMatrix.needsUpdate = true;
  trunks.computeBoundingSphere();
  canopies.computeBoundingSphere();
  group.add(trunks, canopies);

  // Twilight starfield dome
  const starCount = 420;
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.44;
    const r = 68;
    starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPositions[i * 3 + 1] = Math.abs(r * Math.cos(phi)) + 6;
    starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0xfff1c9,
    size: 0.32,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.85,
  });
  const starField = new THREE.Points(starGeo, starMat);
  group.add(starField);

  return {
    group,
    flameMeshes,
    danceSpotlights,
    danceRingLights,
    ringBulbMatA,
    ringBulbMatB,
    palaceArchGlowMat,
    starField,
    disposeMaterials: () => {
      ringBulbMatA.dispose();
      ringBulbMatB.dispose();
      palaceArchGlowMat.dispose();
      starMat.dispose();
    },
  };
}
