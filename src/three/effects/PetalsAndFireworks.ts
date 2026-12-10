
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

const BURST_COLORS = [
  0xffcb47,
  0xff5484,
  0xff9e3d,
  0xffe699,
];

const SPARKS_PER_BURST = 72;
const MAX_DELTA = 0.05;

export class PetalsAndFireworks {
  public readonly group = new THREE.Group();

  private readonly petalMesh: THREE.InstancedMesh;
  private readonly petals: PetalState[] = [];

  private petalIntensity = 0.35;
  private activeTheme: PetalTheme = 'mixed';

  private readonly fireworkBursts: FireworkBurst[] = [];
  private readonly fireworkPoints: THREE.Points[] = [];

  private fireworksEnabled = false;
  private nextBurstTimer = 0.4;

  private disposed = false;

  constructor(petalCount = 150) {
    // Petals
    const petalGeo = new THREE.PlaneGeometry(0.14, 0.19);

    const petalMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.7,
      side: THREE.DoubleSide,
    });

    this.petalMesh = new THREE.InstancedMesh(
      petalGeo,
      petalMat,
      petalCount
    );

    this.petalMesh.frustumCulled = false;
    this.petalMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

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

    // Fireworks
    for (let b = 0; b < BURST_COLORS.length; b++) {
      const positions = new Float32Array(
        SPARKS_PER_BURST * 3
      );

      const directions = new Float32Array(
        SPARKS_PER_BURST * 3
      );

      for (let s = 0; s < SPARKS_PER_BURST; s++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const speed = 2.8 + Math.random() * 3.8;

        const index = s * 3;

        directions[index] =
          Math.sin(phi) * Math.cos(theta) * speed;

        directions[index + 1] =
          Math.cos(phi) * speed;

        directions[index + 2] =
          Math.sin(phi) * Math.sin(theta) * speed;
      }

      const geo = new THREE.BufferGeometry();

      const positionAttribute = new THREE.BufferAttribute(
        positions,
        3
      );

      positionAttribute.setUsage(THREE.DynamicDrawUsage);

      geo.setAttribute('position', positionAttribute);

      const mat = new THREE.PointsMaterial({
        color: BURST_COLORS[b],
        size: 0.24,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });

      const points = new THREE.Points(geo, mat);

      points.frustumCulled = false;
      points.visible = false;

      this.group.add(points);
      this.fireworkPoints.push(points);

      this.fireworkBursts.push({
        center: new THREE.Vector3(0, 12, -22),
        age: 0,
        duration: 2.1,
        active: false,
        directions,
      });
    }
  }

  private applyPetalPalette(theme: PetalTheme): void {
    const palette = PALETTES[theme];

    for (let i = 0; i < this.petals.length; i++) {
      this.petalMesh.setColorAt(
        i,
        palette[i % palette.length]
      );
    }

    if (this.petalMesh.instanceColor) {
      this.petalMesh.instanceColor.needsUpdate = true;
    }
  }

  public setMood(
    petalIntensity: number,
    fireworksEnabled: boolean,
    theme: PetalTheme = 'mixed'
  ): void {
    if (this.disposed) return;

    this.petalIntensity = THREE.MathUtils.clamp(
      petalIntensity,
      0,
      1
    );

    this.fireworksEnabled = fireworksEnabled;

    if (theme !== this.activeTheme) {
      this.activeTheme = theme;
      this.applyPetalPalette(theme);
    }

    if (!fireworksEnabled) {
      this.nextBurstTimer = 0.4;

      for (let i = 0; i < this.fireworkBursts.length; i++) {
        const burst = this.fireworkBursts[i];
        const points = this.fireworkPoints[i];
        const material = points.material as THREE.PointsMaterial;

        burst.active = false;
        burst.age = 0;

        points.visible = false;
        material.opacity = 0;
      }
    }
  }

  public update(delta: number, elapsed: number): void {
    if (this.disposed) return;

    const dt = Math.min(Math.max(delta, 0), MAX_DELTA);

    // Update petals only when enabled.
    if (this.petalIntensity > 0) {
      const activeCount = Math.floor(
        this.petals.length * this.petalIntensity
      );

      for (let i = 0; i < activeCount; i++) {
        const p = this.petals[i];

        p.x += (
          p.vx + Math.sin(elapsed * 1.4 + i) * 0.22
        ) * dt;

        p.y += p.vy * dt;

        p.z += (
          p.vz + Math.cos(elapsed * 1.1 + i) * 0.18
        ) * dt;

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

      // Hide unused instances.
      for (
        let i = activeCount;
        i < this.petals.length;
        i++
      ) {
        _dummy.position.set(0, -20, 0);
        _dummy.scale.setScalar(0.001);
        _dummy.updateMatrix();

        this.petalMesh.setMatrixAt(i, _dummy.matrix);
      }

      this.petalMesh.instanceMatrix.needsUpdate = true;
    }

    // No fireworks calculations when disabled.
    if (!this.fireworksEnabled) return;

    // Schedule the next firework burst.
    this.nextBurstTimer -= dt;

    if (this.nextBurstTimer <= 0) {
      const idleIndex = this.fireworkBursts.findIndex(
        (burst) => !burst.active
      );

      if (idleIndex !== -1) {
        const burst = this.fireworkBursts[idleIndex];

        burst.active = true;
        burst.age = 0;

        burst.center.set(
          (Math.random() - 0.5) * 16,
          10.5 + Math.random() * 4.5,
          -21 - Math.random() * 6
        );

        const points = this.fireworkPoints[idleIndex];

        points.visible = true;
      }

      this.nextBurstTimer = 0.75 + Math.random() * 0.8;
    }

    // Update active fireworks.
    for (let b = 0; b < this.fireworkBursts.length; b++) {
      const burst = this.fireworkBursts[b];

      if (!burst.active) continue;

      const points = this.fireworkPoints[b];
      const material = points.material as THREE.PointsMaterial;

      burst.age += dt;

      if (burst.age >= burst.duration) {
        burst.active = false;
        points.visible = false;
        material.opacity = 0;
        continue;
      }

      const progress = burst.age / burst.duration;

      const drag = Math.max(
        0.25,
        1 - progress * 0.55
      );

      const gravityDrop =
        0.5 * 2.2 * burst.age * burst.age;

      const positions = (
        points.geometry.getAttribute('position') as THREE.BufferAttribute
      ).array as Float32Array;

      const directions = burst.directions;

      for (let s = 0; s < SPARKS_PER_BURST; s++) {
        const index = s * 3;

        positions[index] =
          burst.center.x +
          directions[index] * burst.age * drag;

        positions[index + 1] =
          burst.center.y +
          directions[index + 1] * burst.age * drag -
          gravityDrop;

        positions[index + 2] =
          burst.center.z +
          directions[index + 2] * burst.age * drag;
      }

      const positionAttribute = points.geometry.getAttribute(
        'position'
      ) as THREE.BufferAttribute;

      positionAttribute.needsUpdate = true;

      material.opacity =
        progress < 0.2
          ? progress / 0.2
          : Math.max(0, 1 - (progress - 0.2) / 0.8);
    }
  }

  public dispose(): void {
    if (this.disposed) return;

    this.disposed = true;

    this.petalMesh.geometry.dispose();

    (this.petalMesh.material as THREE.Material).dispose();

    for (const points of this.fireworkPoints) {
      points.geometry.dispose();

      (points.material as THREE.Material).dispose();
    }

    this.group.clear();

    this.petals.length = 0;
    this.fireworkBursts.length = 0;
    this.fireworkPoints.length = 0;
  }
}
