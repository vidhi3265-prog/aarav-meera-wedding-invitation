import * as THREE from 'three';

const _dummy = new THREE.Object3D();

export type PetalTheme = 'mixed' | 'mehendi' | 'haldi' | 'rose';

interface PetalState {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  rx: number;
  ry: number;
  rz: number;
  spin: number;
}

interface FireworkBurst {
  center: THREE.Vector3;
  age: number;
  duration: number;
  active: boolean;
  directions: Float32Array;
  color: THREE.Color;
}

const PALETTES: Record<PetalTheme, THREE.Color[]> = {
  mixed: [
    new THREE.Color(0xf47a1f),
    new THREE.Color(0xf9be28),
    new THREE.Color(0xd92659),
    new THREE.Color(0xff9bb3),
  ],
  mehendi: [
    new THREE.Color(0x4caf50),
    new THREE.Color(0x81c784),
    new THREE.Color(0xf9be28),
    new THREE.Color(0xf47a1f),
  ],
  haldi: [
    new THREE.Color(0xffd60a),
    new THREE.Color(0xffbe0b),
    new THREE.Color(0xfb8500),
    new THREE.Color(0xffe66d),
  ],
  rose: [
    new THREE.Color(0xd92659),
    new THREE.Color(0xff4d79),
    new THREE.Color(0xff9bb3),
    new THREE.Color(0xf9be28),
  ],
};

export class PetalsAndFireworks {
  public readonly group = new THREE.Group();
  private petalMesh: THREE.InstancedMesh;
  private petals: PetalState[] = [];
  private petalIntensity = 0.35;
  private activeTheme: PetalTheme = 'mixed';

  private fireworkBursts: FireworkBurst[] = [];
  private fireworkPoints: THREE.Points[] = [];
  private fireworksEnabled = false;
  private nextBurstTimer = 0.4;

  constructor(petalCount = 150) {
    const petalGeo = new THREE.PlaneGeometry(0.14, 0.19);
    const petalMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.7,
      side: THREE.DoubleSide,
    });
    this.petalMesh = new THREE.InstancedMesh(petalGeo, petalMat, petalCount);
    this.petalMesh.frustumCulled = false;

    for (let i = 0; i < petalCount; i++) {
      this.petals.push({
        x: (Math.random() - 0.5) * 18,
        y: 0.6 + Math.random() * 8.5,
        z: -14 + Math.random() * 28,
        vx: (Math.random() - 0.5) * 0.35,
        vy: -(0.45 + Math.random() * 0.55),
        vz: (Math.random() - 0.5) * 0.35,
        rx: Math.random() * Math.PI,
        ry: Math.random() * Math.PI,
        rz: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 2.4,
      });
    }
    this.applyPetalPalette('mixed');
    this.group.add(this.petalMesh);

    const burstColors = [0xffcb47, 0xff5484, 0xff9e3d, 0xffe699];
    const sparksPerBurst = 72;

    for (let b = 0; b < 4; b++) {
      const positions = new Float32Array(sparksPerBurst * 3);
      const directions = new Float32Array(sparksPerBurst * 3);

      for (let s = 0; s < sparksPerBurst; s++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const speed = 2.8 + Math.random() * 3.8;
        directions[s * 3] = Math.sin(phi) * Math.cos(theta) * speed;
        directions[s * 3 + 1] = Math.cos(phi) * speed;
        directions[s * 3 + 2] = Math.sin(phi) * Math.sin(theta) * speed;
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const mat = new THREE.PointsMaterial({
        color: burstColors[b],
        size: 0.24,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const pts = new THREE.Points(geo, mat);
      pts.frustumCulled = false;
      this.group.add(pts);

      this.fireworkPoints.push(pts);
      this.fireworkBursts.push({
        center: new THREE.Vector3(0, 12, -22),
        age: 0,
        duration: 2.1,
        active: false,
        directions,
        color: new THREE.Color(burstColors[b]),
      });
    }
  }

  private applyPetalPalette(theme: PetalTheme): void {
    const palette = PALETTES[theme];
    for (let i = 0; i < this.petals.length; i++) {
      this.petalMesh.setColorAt(i, palette[i % palette.length]);
    }
    if (this.petalMesh.instanceColor) {
      this.petalMesh.instanceColor.needsUpdate = true;
    }
  }

  public setMood(petalIntensity: number, fireworksEnabled: boolean, theme: PetalTheme = 'mixed'): void {
    this.petalIntensity = petalIntensity;
    this.fireworksEnabled = fireworksEnabled;
    if (theme !== this.activeTheme) {
      this.activeTheme = theme;
      this.applyPetalPalette(theme);
    }
  }

  public update(delta: number, elapsed: number): void {
    const dt = Math.min(delta, 0.05);

    const activeCount = Math.floor(this.petals.length * this.petalIntensity);
    for (let i = 0; i < this.petals.length; i++) {
      const p = this.petals[i];
      if (i >= activeCount) {
        _dummy.position.set(0, -20, 0);
        _dummy.scale.setScalar(0.001);
        _dummy.updateMatrix();
        this.petalMesh.setMatrixAt(i, _dummy.matrix);
        continue;
      }

      p.x += (p.vx + Math.sin(elapsed * 1.4 + i) * 0.22) * dt;
      p.y += p.vy * dt;
      p.z += (p.vz + Math.cos(elapsed * 1.1 + i) * 0.18) * dt;
      p.rx += p.spin * dt;
      p.ry += p.spin * 0.8 * dt;

      if (p.y < 0.15) {
        p.y = 7.5 + Math.random() * 2.5;
        p.x = (Math.random() - 0.5) * 14;
        p.z = -12 + Math.random() * 22;
      }

      _dummy.position.set(p.x, p.y, p.z);
      _dummy.rotation.set(p.rx, p.ry, p.rz);
      _dummy.scale.setScalar(1);
      _dummy.updateMatrix();
      this.petalMesh.setMatrixAt(i, _dummy.matrix);
    }
    this.petalMesh.instanceMatrix.needsUpdate = true;

    if (this.fireworksEnabled) {
      this.nextBurstTimer -= dt;
      if (this.nextBurstTimer <= 0) {
        const idle = this.fireworkBursts.find((b) => !b.active);
        if (idle) {
          idle.active = true;
          idle.age = 0;
          idle.center.set(
            (Math.random() - 0.5) * 16,
            10.5 + Math.random() * 4.5,
            -21 - Math.random() * 6
          );
        }
        this.nextBurstTimer = 0.75 + Math.random() * 0.8;
      }
    }

    for (let b = 0; b < this.fireworkBursts.length; b++) {
      const burst = this.fireworkBursts[b];
      const pts = this.fireworkPoints[b];
      const mat = pts.material as THREE.PointsMaterial;

      if (!burst.active) {
        mat.opacity = 0;
        continue;
      }

      burst.age += dt;
      if (burst.age >= burst.duration) {
        burst.active = false;
        mat.opacity = 0;
        continue;
      }

      const progress = burst.age / burst.duration;
      const posAttr = pts.geometry.getAttribute('position') as THREE.BufferAttribute;
      const count = posAttr.count;
      const drag = Math.max(0.25, 1 - progress * 0.55);
      const gravityDrop = 0.5 * 2.2 * burst.age * burst.age;

      for (let s = 0; s < count; s++) {
        const dx = burst.directions[s * 3];
        const dy = burst.directions[s * 3 + 1];
        const dz = burst.directions[s * 3 + 2];
        posAttr.setXYZ(
          s,
          burst.center.x + dx * burst.age * drag,
          burst.center.y + dy * burst.age * drag - gravityDrop,
          burst.center.z + dz * burst.age * drag
        );
      }
      posAttr.needsUpdate = true;
      mat.opacity = progress < 0.2 ? progress / 0.2 : Math.max(0, 1 - (progress - 0.2) / 0.8);
    }
  }

  public dispose(): void {
    this.petalMesh.geometry.dispose();
    (this.petalMesh.material as THREE.Material).dispose();
    this.fireworkPoints.forEach((pts) => {
      pts.geometry.dispose();
      (pts.material as THREE.Material).dispose();
    });
  }
}
