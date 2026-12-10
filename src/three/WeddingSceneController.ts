import * as THREE from 'three';
import gsap from 'gsap';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { SceneStage } from '../data/weddingData';
import { createWeddingMaterials, type WeddingMaterials } from './materials';
import { buildEntranceArch } from './builders/buildEntranceArch';
import { buildMandap } from './builders/buildMandap';
import { buildCourtyard } from './builders/buildCourtyard';
import { buildStageSeating } from './builders/buildStageSeating';
import {
  applyRitualStyle,
  buildBrideRig,
  buildGroomRig,
  updateCharacterPose,
  type CharacterPoseMode,
  type CharacterRig,
  type RitualStyle,
} from './builders/buildCharacters';
import { PetalsAndFireworks, type PetalTheme } from './effects/PetalsAndFireworks';

const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _mid = new THREE.Vector3();
const _dir = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);

const _targetSky = new THREE.Color(0x120e24);
const _targetHemiSky = new THREE.Color(0x585ea8);
const _targetRim = new THREE.Color(0x8878e6);
const _targetDrape = new THREE.Color(0x7b122b);
const _targetCarpet = new THREE.Color(0x7b122b);
const _targetBackdropGlow = new THREE.Color(0xffb84d);
const _targetFloral = new THREE.Color(0xf47a1f);
const _targetAccentL = new THREE.Color(0xffb84d);
const _targetAccentR = new THREE.Color(0xffb84d);
const _targetStageTint = new THREE.Color(0xffffff);
const _targetStageEmissive = new THREE.Color(0x2a0f28);
const _targetRunner = new THREE.Color(0xffffff);
const _targetGarlandA = new THREE.Color(0xf47a1f);
const _targetGarlandB = new THREE.Color(0xf9be28);
const _targetFairy = new THREE.Color(0xffe49e);
const _targetBulbA = new THREE.Color(0xffb703);
const _targetBulbB = new THREE.Color(0xff4d88);
const _targetPalaceGlow = new THREE.Color(0xffb84d);
const _targetSpot0 = new THREE.Color(0xffaa33);
const _targetSpot1 = new THREE.Color(0xff3b8d);
const _targetSpot2 = new THREE.Color(0x7b5cff);

function detectSoftwareWebGL(): boolean {
  const probeCanvas = document.createElement('canvas');
  const gl = probeCanvas.getContext('webgl2');
  if (!gl) return true;
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
  const gpu = String(gl.getParameter(param) || '');
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
}

interface StageChoreography {
  camEnd: [number, number, number];
  targetEnd: [number, number, number];
  groomPos: [number, number, number];
  bridePos: [number, number, number];
  groomRotY: number;
  brideRotY: number;
  pose: CharacterPoseMode;
  ritual: RitualStyle;
  petals: number;
  petalTheme: PetalTheme;
  fireworks: boolean;
  doorsOpen: boolean;
  seating: 'none' | 'mehendi' | 'haldi';
  walkFirst?: boolean;
}

const STAGE_CHOREOGRAPHY: Record<SceneStage, StageChoreography> = {
  doors: {
    camEnd: [0, 2.25, 22.0],
    targetEnd: [0, 1.85, 15.6],
    groomPos: [-0.72, 0, 7.8],
    bridePos: [0.72, 0, 7.8],
    groomRotY: 0,
    brideRotY: 0,
    pose: 'idle',
    ritual: 'mehendi',
    petals: 0.25,
    petalTheme: 'mixed',
    fireworks: false,
    doorsOpen: false,
    seating: 'none',
  },
  mehendi: {
    camEnd: [0.25, 2.55, 7.3],
    targetEnd: [0, 1.1, 1.5],
    groomPos: [-0.82, 0.28, 1.52],
    bridePos: [0.45, 0.62, 1.52],
    groomRotY: 0.35,
    brideRotY: -0.1,
    pose: 'seatedMehendi',
    ritual: 'mehendi',
    petals: 0.6,
    petalTheme: 'mehendi',
    fireworks: false,
    doorsOpen: true,
    seating: 'mehendi',
    walkFirst: true,
  },
  haldi: {
    camEnd: [0.0, 2.65, 7.4],
    targetEnd: [0, 1.15, 1.5],
    groomPos: [-0.95, 0.62, 1.52],
    bridePos: [0.95, 0.62, 1.52],
    groomRotY: 0.14,
    brideRotY: -0.14,
    pose: 'seatedHaldi',
    ritual: 'haldi',
    petals: 0.95,
    petalTheme: 'haldi',
    fireworks: false,
    doorsOpen: true,
    seating: 'haldi',
    walkFirst: true,
  },
  garba: {
    camEnd: [5.4, 3.45, 8.2],
    targetEnd: [0, 1.25, 1.5],
    groomPos: [-1.05, 0.28, 1.5],
    bridePos: [1.05, 0.28, 1.5],
    groomRotY: 0.5,
    brideRotY: -0.5,
    pose: 'garba',
    ritual: 'garba',
    petals: 0.85,
    petalTheme: 'mixed',
    fireworks: false,
    doorsOpen: true,
    seating: 'none',
    walkFirst: true,
  },
  varmala: {
    camEnd: [0.25, 2.15, -0.7],
    targetEnd: [0, 1.35, -5.2],
    groomPos: [-0.95, 0, -5.2],
    bridePos: [0.95, 0, -5.2],
    groomRotY: Math.PI / 2,
    brideRotY: -Math.PI / 2,
    pose: 'varmala',
    ritual: 'varmala',
    petals: 0.95,
    petalTheme: 'rose',
    fireworks: false,
    doorsOpen: true,
    seating: 'none',
    walkFirst: true,
  },
  vivah: {
    camEnd: [4.3, 3.35, -4.4],
    targetEnd: [0, 1.55, -10.8],
    groomPos: [-1.45, 0.74, -10.65],
    bridePos: [0.0, 0.74, -12.1],
    groomRotY: 0,
    brideRotY: 0,
    pose: 'saatphere',
    ritual: 'saatphere',
    petals: 0.7,
    petalTheme: 'rose',
    fireworks: true,
    doorsOpen: true,
    seating: 'none',
    walkFirst: false,
  },
  welcome: {
    camEnd: [0, 2.2, 10.6],
    targetEnd: [0, 1.32, 1.8],
    groomPos: [-0.66, 0, 6.2],
    bridePos: [0.66, 0, 6.2],
    groomRotY: 0,
    brideRotY: 0,
    pose: 'namaste',
    ritual: 'welcome',
    petals: 0.65,
    petalTheme: 'mixed',
    fireworks: false,
    doorsOpen: true,
    seating: 'none',
  },
};

interface StageTheme {
  sky: number;
  hemiSky: number;
  rim: number;
  drape: number;
  carpet: number;
  backdropGlow: number;
  floral: number;
  accentLeft: number;
  accentRight: number;
  stageTint: number;
  stageEmissive: number;
  runnerTint: number;
  garlandA: number;
  garlandB: number;
  fairyGlow: number;
  bulbA: number;
  bulbB: number;
  palaceGlow: number;
  spots: [number, number, number];
}

const STAGE_THEMES: Record<SceneStage, StageTheme> = {
  doors: {
    sky: 0x120e24,
    hemiSky: 0x585ea8,
    rim: 0x8878e6,
    drape: 0x7b122b,
    carpet: 0x7b122b,
    backdropGlow: 0xffb84d,
    floral: 0xf47a1f,
    accentLeft: 0xffb84d,
    accentRight: 0xffb84d,
    stageTint: 0xffffff,
    stageEmissive: 0x2a0f28,
    runnerTint: 0xffffff,
    garlandA: 0xf47a1f,
    garlandB: 0xf9be28,
    fairyGlow: 0xffe49e,
    bulbA: 0xffb703,
    bulbB: 0xff4d88,
    palaceGlow: 0xffb84d,
    spots: [0xffaa33, 0xff3b8d, 0x7b5cff],
  },
  welcome: {
    sky: 0x141029,
    hemiSky: 0x676ec2,
    rim: 0x9988f0,
    drape: 0x821430,
    carpet: 0x7b122b,
    backdropGlow: 0xffc663,
    floral: 0xf47a1f,
    accentLeft: 0xffbe55,
    accentRight: 0xffbe55,
    stageTint: 0xffe8d6,
    stageEmissive: 0x331126,
    runnerTint: 0xffffff,
    garlandA: 0xf47a1f,
    garlandB: 0xf9be28,
    fairyGlow: 0xffe6a6,
    bulbA: 0xffc94d,
    bulbB: 0xff598f,
    palaceGlow: 0xffc45c,
    spots: [0xffbe4d, 0xff4f8b, 0x886bff],
  },
  mehendi: {
    sky: 0x0c241d,
    hemiSky: 0x45b88f,
    rim: 0x64e0b0,
    drape: 0x157548,
    carpet: 0x105c38,
    backdropGlow: 0x52eb9c,
    floral: 0x7de05e,
    accentLeft: 0x42e894,
    accentRight: 0xc8f564,
    stageTint: 0xbaffd9,
    stageEmissive: 0x0d4528,
    runnerTint: 0x59c487,
    garlandA: 0xf2f7df,
    garlandB: 0x6ad65c,
    fairyGlow: 0xc2ffcf,
    bulbA: 0x4ae895,
    bulbB: 0xe6f285,
    palaceGlow: 0x4ae396,
    spots: [0x4de89a, 0xcdf564, 0x38d6b4],
  },
  haldi: {
    sky: 0x2e1e0a,
    hemiSky: 0xe6a83c,
    rim: 0xffd166,
    drape: 0xe08207,
    carpet: 0xc26906,
    backdropGlow: 0xffde54,
    floral: 0xffe84d,
    accentLeft: 0xffce3d,
    accentRight: 0xffa01e,
    stageTint: 0xffe999,
    stageEmissive: 0x523104,
    runnerTint: 0xf7b74a,
    garlandA: 0xff9b14,
    garlandB: 0xffe845,
    fairyGlow: 0xffe885,
    bulbA: 0xffd538,
    bulbB: 0xff8c19,
    palaceGlow: 0xffd447,
    spots: [0xffd23f, 0xff9924, 0xfff08a],
  },
  garba: {
    sky: 0x1c0b33,
    hemiSky: 0x994be0,
    rim: 0xff52a8,
    drape: 0xa11768,
    carpet: 0x63115c,
    backdropGlow: 0xff4aa6,
    floral: 0xff63b8,
    accentLeft: 0xff3d9e,
    accentRight: 0x29deed,
    stageTint: 0xf7c2ff,
    stageEmissive: 0x450d47,
    runnerTint: 0xd966b8,
    garlandA: 0xff3b9a,
    garlandB: 0x38d9e8,
    fairyGlow: 0xffb3eb,
    bulbA: 0xff3b9a,
    bulbB: 0x2ee6f2,
    palaceGlow: 0xff4fa8,
    spots: [0xff3b9a, 0x2ee6f2, 0xffc83b],
  },
  varmala: {
    sky: 0x290b1a,
    hemiSky: 0xc44b78,
    rim: 0xff7091,
    drape: 0xa61234,
    carpet: 0x7d0d27,
    backdropGlow: 0xff7393,
    floral: 0xff3366,
    accentLeft: 0xff547d,
    accentRight: 0xffae6b,
    stageTint: 0xffccd9,
    stageEmissive: 0x470b20,
    runnerTint: 0xff94ab,
    garlandA: 0xe62253,
    garlandB: 0xffd6e0,
    fairyGlow: 0xffc7d6,
    bulbA: 0xff4275,
    bulbB: 0xffd199,
    palaceGlow: 0xff698b,
    spots: [0xff4d7e, 0xffb878, 0xff85b3],
  },
  vivah: {
    sky: 0x0b081c,
    hemiSky: 0x665ec2,
    rim: 0xffb84d,
    drape: 0x8f0f25,
    carpet: 0x750c1f,
    backdropGlow: 0xffaf38,
    floral: 0xf9be28,
    accentLeft: 0xffa12e,
    accentRight: 0xffd459,
    stageTint: 0xffe5bd,
    stageEmissive: 0x3b121b,
    runnerTint: 0xffd699,
    garlandA: 0xf47a1f,
    garlandB: 0xf9be28,
    fairyGlow: 0xffe49e,
    bulbA: 0xffc43d,
    bulbB: 0xff4567,
    palaceGlow: 0xffb540,
    spots: [0xffba42, 0xff526e, 0x997aff],
  },
};

export class WeddingSceneController {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private materials: WeddingMaterials;
  private groom: CharacterRig;
  private bride: CharacterRig;
  private coupleGroup = new THREE.Group();
  private gathbandhanSash: THREE.Mesh;
  private effects: PetalsAndFireworks;

  private leftDoorPivot: THREE.Group;
  private rightDoorPivot: THREE.Group;
  private mehendiDiwan: THREE.Group;
  private haldiLotusChairs: THREE.Group;

  private flameMeshes: THREE.Mesh[] = [];
  private havanFlames: THREE.Mesh[] = [];
  private havanLight: THREE.PointLight;
  private hemiLight: THREE.HemisphereLight;
  private rimLight: THREE.DirectionalLight;
  private courtyard: ReturnType<typeof buildCourtyard>;
  private mandap: ReturnType<typeof buildMandap>;
  private danceSpotlights: THREE.SpotLight[] = [];
  private danceRingLights: THREE.Mesh[] = [];
  private starField: THREE.Points;

  private isSoftwareGl: boolean;
  private clock = new THREE.Clock();
  private frameId = 0;
  private disposed = false;

  private currentStage: SceneStage = 'doors';
  private activePose: CharacterPoseMode = 'idle';
  private walkOverrideUntil = 0;
  private walkTimeline: gsap.core.Timeline | null = null;
  private activeTweens: gsap.core.Tween[] = [];
  private doorTweens: gsap.core.Tween[] = [];
  private onContextLostCb?: (lost: boolean) => void;

  constructor(container: HTMLElement, onContextLost?: (lost: boolean) => void) {
    this.container = container;
    this.onContextLostCb = onContextLost;
    this.isSoftwareGl = detectSoftwareWebGL();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
      stencil: false,
      depth: true,
    });

    this.renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, this.isSoftwareGl ? 1 : 1.5)
    );

    this.renderer.setSize(width, height);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    container.appendChild(this.renderer.domElement);

    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.addEventListener('webglcontextrestored', this.handleContextRestored);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x120e24);
    this.scene.fog = new THREE.FogExp2(0x120e24, 0.0175);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.2, 160);
    this.camera.position.set(...STAGE_CHOREOGRAPHY.doors.camEnd);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.06;
    this.controls.maxPolarAngle = Math.PI * 0.485;
    this.controls.minDistance = 3.0;
    this.controls.maxDistance = 34;
    this.controls.target.set(...STAGE_CHOREOGRAPHY.doors.targetEnd);
    this.controls.addEventListener('start', this.cancelCameraTweens);

    this.hemiLight = new THREE.HemisphereLight(0x585ea8, 0x3b221e, 0.92);
    this.scene.add(this.hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffcb80, 1.85);
    keyLight.position.set(14, 22, 16);
    keyLight.castShadow = !this.isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 65;
    const d = 20;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    this.scene.add(keyLight);

    this.rimLight = new THREE.DirectionalLight(0x8878e6, 0.65);
    this.rimLight.position.set(-14, 10, -22);
    this.scene.add(this.rimLight);

    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.materials = createWeddingMaterials(maxAniso);

    this.courtyard = buildCourtyard(this.materials);
    this.scene.add(this.courtyard.group);
    this.flameMeshes.push(...this.courtyard.flameMeshes);
    this.danceSpotlights = this.courtyard.danceSpotlights;
    this.danceRingLights = this.courtyard.danceRingLights;
    this.starField = this.courtyard.starField;

    const entrance = buildEntranceArch(this.materials);
    entrance.group.position.set(0, 0, 15.6);
    this.scene.add(entrance.group);
    this.flameMeshes.push(...entrance.flameMeshes);
    this.leftDoorPivot = entrance.leftDoorPivot;
    this.rightDoorPivot = entrance.rightDoorPivot;

    this.mandap = buildMandap(this.materials);
    this.mandap.group.position.set(0, 0, -11.0);
    this.scene.add(this.mandap.group);
    this.flameMeshes.push(...this.mandap.flameMeshes);
    this.havanFlames = this.mandap.havanFlames;
    this.havanLight = this.mandap.havanLight;

    // Center-Stage Seating Props (Mehendi Diwan & Haldi Twin Lotus Chairs on Rangoli Stage)
    const seating = buildStageSeating(this.materials);
    seating.mehendiDiwan.position.set(0, 0.28, 1.5);
    seating.haldiLotusChairs.position.set(0, 0.28, 1.5);
    this.mehendiDiwan = seating.mehendiDiwan;
    this.haldiLotusChairs = seating.haldiLotusChairs;
    this.scene.add(this.mehendiDiwan, this.haldiLotusChairs);

    this.groom = buildGroomRig();
    this.bride = buildBrideRig();
    this.groom.root.position.set(...STAGE_CHOREOGRAPHY.doors.groomPos);
    this.bride.root.position.set(...STAGE_CHOREOGRAPHY.doors.bridePos);
    this.coupleGroup.add(this.groom.root, this.bride.root);
    this.scene.add(this.coupleGroup);

    this.gathbandhanSash = new THREE.Mesh(
      new THREE.CylinderGeometry(0.028, 0.028, 1, 8),
      this.materials.goldBrass
    );
    this.gathbandhanSash.visible = false;
    this.scene.add(this.gathbandhanSash);

    this.effects = new PetalsAndFireworks(150);
    this.scene.add(this.effects.group);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    window.addEventListener('resize', this.handleResize);
    this.goToStage('doors', true);
    this.tick();
  }

  private handleContextLost = (e: Event): void => {
    e.preventDefault();
    this.onContextLostCb?.(true);
  };

  private handleContextRestored = (): void => {
    this.onContextLostCb?.(false);
  };

  private handleResize = (): void => {
    if (this.disposed) return;
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  private cancelCameraTweens = (): void => {
    this.activeTweens.forEach((tw) => tw.kill());
    this.activeTweens = [];
  };

  private animateModernDoors(open: boolean, immediate = false): void {
    this.doorTweens.forEach((tw) => tw.kill());
    this.doorTweens = [];

    const targetAngle = open ? Math.PI * 0.58 : 0;
    if (immediate) {
      this.leftDoorPivot.rotation.y = -targetAngle;
      this.rightDoorPivot.rotation.y = targetAngle;
      return;
    }

    this.doorTweens.push(
      gsap.to(this.leftDoorPivot.rotation, {
        y: -targetAngle,
        duration: 1.55,
        ease: 'power2.inOut',
      }),
      gsap.to(this.rightDoorPivot.rotation, {
        y: targetAngle,
        duration: 1.55,
        ease: 'power2.inOut',
      })
    );
  }

  private updateStageSeating(seating: 'none' | 'mehendi' | 'haldi'): void {
    gsap.killTweensOf(this.mehendiDiwan.scale);
    gsap.killTweensOf(this.haldiLotusChairs.scale);

    if (seating === 'mehendi') {
      this.haldiLotusChairs.visible = false;
      this.mehendiDiwan.visible = true;
      this.mehendiDiwan.scale.set(0.01, 0.01, 0.01);
      gsap.to(this.mehendiDiwan.scale, {
        x: 1,
        y: 1,
        z: 1,
        duration: 0.9,
        ease: 'back.out(1.2)',
      });
    } else if (seating === 'haldi') {
      this.mehendiDiwan.visible = false;
      this.haldiLotusChairs.visible = true;
      this.haldiLotusChairs.scale.set(0.01, 0.01, 0.01);
      gsap.to(this.haldiLotusChairs.scale, {
        x: 1,
        y: 1,
        z: 1,
        duration: 0.9,
        ease: 'back.out(1.2)',
      });
    } else {
      this.mehendiDiwan.visible = false;
      this.haldiLotusChairs.visible = false;
    }
  }

  public goToStage(stage: SceneStage, immediate = false): void {
    this.currentStage = stage;
    const kf = STAGE_CHOREOGRAPHY[stage];
    const theme = STAGE_THEMES[stage];

    _targetSky.setHex(theme.sky);
    _targetHemiSky.setHex(theme.hemiSky);
    _targetRim.setHex(theme.rim);
    _targetDrape.setHex(theme.drape);
    _targetCarpet.setHex(theme.carpet);
    _targetBackdropGlow.setHex(theme.backdropGlow);
    _targetFloral.setHex(theme.floral);
    _targetAccentL.setHex(theme.accentLeft);
    _targetAccentR.setHex(theme.accentRight);
    _targetStageTint.setHex(theme.stageTint);
    _targetStageEmissive.setHex(theme.stageEmissive);
    _targetRunner.setHex(theme.runnerTint);
    _targetGarlandA.setHex(theme.garlandA);
    _targetGarlandB.setHex(theme.garlandB);
    _targetFairy.setHex(theme.fairyGlow);
    _targetBulbA.setHex(theme.bulbA);
    _targetBulbB.setHex(theme.bulbB);
    _targetPalaceGlow.setHex(theme.palaceGlow);
    _targetSpot0.setHex(theme.spots[0]);
    _targetSpot1.setHex(theme.spots[1]);
    _targetSpot2.setHex(theme.spots[2]);

    this.effects.setMood(kf.petals, kf.fireworks, kf.petalTheme);
    applyRitualStyle(this.bride, this.groom, kf.ritual);
    this.gathbandhanSash.visible = stage === 'vivah';
    this.cancelCameraTweens();

    if (this.walkTimeline) {
      this.walkTimeline.kill();
      this.walkTimeline = null;
    }
    gsap.killTweensOf(this.groom.root.position);
    gsap.killTweensOf(this.bride.root.position);
    gsap.killTweensOf(this.groom.root.rotation);
    gsap.killTweensOf(this.bride.root.rotation);

    this.animateModernDoors(kf.doorsOpen, immediate);
    this.updateStageSeating(kf.seating);

    if (immediate) {
      if (this.scene.background instanceof THREE.Color) {
        this.scene.background.copy(_targetSky);
      }
      if (this.scene.fog) {
        this.scene.fog.color.copy(_targetSky);
      }
      this.hemiLight.color.copy(_targetHemiSky);
      this.rimLight.color.copy(_targetRim);
      this.mandap.drapeMat.color.copy(_targetDrape);
      this.mandap.carpetMat.color.copy(_targetCarpet);
      this.mandap.backdropGlowMat.emissive.copy(_targetBackdropGlow);
      this.mandap.floralAccentMat.color.copy(_targetFloral);
      this.mandap.mandapGlow.color.copy(_targetBackdropGlow);
      this.mandap.mandapAccentLights[0]?.color.copy(_targetAccentL);
      this.mandap.mandapAccentLights[1]?.color.copy(_targetAccentR);
      this.materials.rangoliFloor.color.copy(_targetStageTint);
      this.materials.rangoliFloor.emissive.copy(_targetStageEmissive);
      this.materials.carpetCrimson.color.copy(_targetRunner);
      this.materials.marigoldOrange.color.copy(_targetGarlandA);
      this.materials.marigoldYellow.color.copy(_targetGarlandB);
      this.materials.fairyGlow.color.copy(_targetFairy);
      this.courtyard.ringBulbMatA.color.copy(_targetBulbA);
      this.courtyard.ringBulbMatB.color.copy(_targetBulbB);
      this.courtyard.palaceArchGlowMat.emissive.copy(_targetPalaceGlow);
      this.danceSpotlights[0]?.color.copy(_targetSpot0);
      this.danceSpotlights[1]?.color.copy(_targetSpot1);
      this.danceSpotlights[2]?.color.copy(_targetSpot2);

      this.camera.position.set(...kf.camEnd);
      this.controls.target.set(...kf.targetEnd);
      this.groom.root.position.set(...kf.groomPos);
      this.bride.root.position.set(...kf.bridePos);
      this.groom.root.rotation.y = kf.groomRotY;
      this.bride.root.rotation.y = kf.brideRotY;
      this.activePose = kf.pose;
      this.walkOverrideUntil = 0;
      return;
    }

    // Smooth camera & target glide
    const camDuration = stage === 'welcome' ? 2.1 : 2.0;
    const camTw = gsap.to(this.camera.position, {
      x: kf.camEnd[0],
      y: kf.camEnd[1],
      z: kf.camEnd[2],
      duration: camDuration,
      delay: stage === 'welcome' ? 0.35 : 0,
      ease: 'power2.inOut',
    });
    const targetTw = gsap.to(this.controls.target, {
      x: kf.targetEnd[0],
      y: kf.targetEnd[1],
      z: kf.targetEnd[2],
      duration: camDuration,
      delay: stage === 'welcome' ? 0.35 : 0,
      ease: 'power2.inOut',
    });
    this.activeTweens.push(camTw, targetTw);

    // For Mehendi & Haldi: couple walks together side-by-side to center stage first, then sits down cleanly!
    if (kf.walkFirst && (stage === 'mehendi' || stage === 'haldi')) {
      // Position couple together slightly down the carpet runner so walking-together arrival is always clear
      const startZ = 6.2;
      this.groom.root.position.set(-0.65, 0, startZ);
      this.bride.root.position.set(0.65, 0, startZ);
      this.groom.root.rotation.y = Math.PI;
      this.bride.root.rotation.y = Math.PI;

      this.walkOverrideUntil = this.clock.getElapsedTime() + 1.55;
      this.activePose = kf.pose;

      const tl = gsap.timeline();
      // Step 1: Walk together up onto the center stage edge
      tl.to([this.groom.root.position, this.bride.root.position], {
        z: 2.35,
        y: 0.28,
        duration: 1.35,
        ease: 'power1.inOut',
      });
      // Step 2: Step into exact seat coordinates & turn forward to sit
      tl.to(
        this.groom.root.position,
        {
          x: kf.groomPos[0],
          y: kf.groomPos[1],
          z: kf.groomPos[2],
          duration: 0.45,
          ease: 'power2.out',
        },
        'seat'
      );
      tl.to(
        this.bride.root.position,
        {
          x: kf.bridePos[0],
          y: kf.bridePos[1],
          z: kf.bridePos[2],
          duration: 0.45,
          ease: 'power2.out',
        },
        'seat'
      );
      tl.to(
        this.groom.root.rotation,
        {
          y: kf.groomRotY,
          duration: 0.45,
          ease: 'power2.out',
        },
        'seat'
      );
      tl.to(
        this.bride.root.rotation,
        {
          y: kf.brideRotY,
          duration: 0.45,
          ease: 'power2.out',
        },
        'seat'
      );
      this.walkTimeline = tl;
      return;
    }

    // Standard smooth walk to target stage for Garba / Varmala / Vivah
    const dist = this.groom.root.position.distanceTo(_vecA.set(...kf.groomPos));
    if (kf.walkFirst && dist > 0.8) {
      this.walkOverrideUntil = this.clock.getElapsedTime() + 1.4;
    } else {
      this.walkOverrideUntil = 0;
    }

    gsap.to(this.groom.root.position, {
      x: kf.groomPos[0],
      y: kf.groomPos[1],
      z: kf.groomPos[2],
      duration: 1.45,
      ease: 'power2.inOut',
    });
    gsap.to(this.bride.root.position, {
      x: kf.bridePos[0],
      y: kf.bridePos[1],
      z: kf.bridePos[2],
      duration: 1.45,
      ease: 'power2.inOut',
    });
    gsap.to(this.groom.root.rotation, {
      y: kf.groomRotY,
      duration: 1.1,
      ease: 'power2.out',
    });
    gsap.to(this.bride.root.rotation, {
      y: kf.brideRotY,
      duration: 1.1,
      ease: 'power2.out',
    });

    this.activePose = kf.pose;
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
    if (!sync) {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private tick = (): void => {
    if (this.disposed) return;

    const delta = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.getElapsedTime();

    const poseToPlay: CharacterPoseMode =
      elapsed < this.walkOverrideUntil ? 'walk' : this.activePose;

    updateCharacterPose(this.groom, poseToPlay, elapsed, delta, false, 0);
    updateCharacterPose(this.bride, poseToPlay, elapsed, delta, true, 0.35);

    if (this.currentStage === 'garba' && poseToPlay === 'garba') {
      const garbaAngle = elapsed * 0.95;
      const radius = 1.25;
      const gx = Math.cos(garbaAngle) * radius;
      const gz = 1.5 + Math.sin(garbaAngle) * radius;
      const bx = Math.cos(garbaAngle + Math.PI) * radius;
      const bz = 1.5 + Math.sin(garbaAngle + Math.PI) * radius;

      this.groom.root.position.x = THREE.MathUtils.damp(this.groom.root.position.x, gx, 6, delta);
      this.groom.root.position.z = THREE.MathUtils.damp(this.groom.root.position.z, gz, 6, delta);
      this.bride.root.position.x = THREE.MathUtils.damp(this.bride.root.position.x, bx, 6, delta);
      this.bride.root.position.z = THREE.MathUtils.damp(this.bride.root.position.z, bz, 6, delta);

      this.groom.root.rotation.y = Math.atan2(bx - gx, bz - gz);
      this.bride.root.rotation.y = Math.atan2(gx - bx, gz - bz);
    }

    if (this.currentStage === 'vivah') {
      const fireCenterZ = -10.65;
      const pheraRadius = 1.52;
      const speed = 0.62;
      const groomAngle = elapsed * speed;
      const brideAngle = groomAngle - 0.62;

      const gx = Math.cos(groomAngle) * pheraRadius;
      const gz = fireCenterZ + Math.sin(groomAngle) * pheraRadius;
      const bx = Math.cos(brideAngle) * pheraRadius;
      const bz = fireCenterZ + Math.sin(brideAngle) * pheraRadius;

      this.groom.root.position.x = THREE.MathUtils.damp(this.groom.root.position.x, gx, 6, delta);
      this.groom.root.position.z = THREE.MathUtils.damp(this.groom.root.position.z, gz, 6, delta);
      this.bride.root.position.x = THREE.MathUtils.damp(this.bride.root.position.x, bx, 6, delta);
      this.bride.root.position.z = THREE.MathUtils.damp(this.bride.root.position.z, bz, 6, delta);

      this.groom.root.rotation.y = Math.atan2(-Math.sin(groomAngle), Math.cos(groomAngle));
      this.bride.root.rotation.y = Math.atan2(-Math.sin(brideAngle), Math.cos(brideAngle));
    }

    if (this.gathbandhanSash.visible) {
      _vecA.set(
        this.groom.root.position.x,
        this.groom.root.position.y + 0.92,
        this.groom.root.position.z
      );
      _vecB.set(
        this.bride.root.position.x,
        this.bride.root.position.y + 0.92,
        this.bride.root.position.z
      );
      _mid.copy(_vecA).add(_vecB).multiplyScalar(0.5);
      _mid.y -= 0.12;
      _dir.copy(_vecB).sub(_vecA);
      const len = Math.max(0.1, _dir.length());
      this.gathbandhanSash.position.copy(_mid);
      this.gathbandhanSash.scale.set(1, len, 1);
      if (len > 0.001) {
        this.gathbandhanSash.quaternion.setFromUnitVectors(_up, _dir.normalize());
      }
    }

    for (let i = 0; i < this.flameMeshes.length; i++) {
      const f = this.flameMeshes[i];
      const s = 0.88 + Math.sin(elapsed * 9.5 + i * 1.7) * 0.16;
      f.scale.set(1, s, 1);
    }
    for (let i = 0; i < this.havanFlames.length; i++) {
      const hf = this.havanFlames[i];
      const s = 0.85 + Math.sin(elapsed * 11 + i * 2.1) * 0.25;
      hf.scale.set(1, s, 1);
    }
    this.havanLight.intensity = 4.8 + Math.sin(elapsed * 10) * 0.9;

    const spotActiveBoost = this.currentStage === 'garba' ? 1.65 : 0.7;
    for (let i = 0; i < this.danceSpotlights.length; i++) {
      const sp = this.danceSpotlights[i];
      sp.intensity = 22 * spotActiveBoost;
      const a = elapsed * (i % 2 === 0 ? 0.95 : -0.8) + i * 2.1;
      sp.target.position.set(Math.cos(a) * 1.8, 0.5, 1.5 + Math.sin(a) * 1.8);
    }
    for (let i = 0; i < this.danceRingLights.length; i++) {
      const bulb = this.danceRingLights[i];
      const pulse = 0.75 + Math.sin(elapsed * 6 + i * 0.6) * 0.35;
      bulb.scale.setScalar(pulse);
    }

    const colorAlpha = Math.min(1, delta * 3.2);
    if (this.scene.background instanceof THREE.Color) {
      this.scene.background.lerp(_targetSky, colorAlpha);
    }
    if (this.scene.fog) {
      this.scene.fog.color.lerp(_targetSky, colorAlpha);
    }
    this.hemiLight.color.lerp(_targetHemiSky, colorAlpha);
    this.rimLight.color.lerp(_targetRim, colorAlpha);
    this.mandap.drapeMat.color.lerp(_targetDrape, colorAlpha);
    this.mandap.carpetMat.color.lerp(_targetCarpet, colorAlpha);
    this.mandap.backdropGlowMat.emissive.lerp(_targetBackdropGlow, colorAlpha);
    this.mandap.floralAccentMat.color.lerp(_targetFloral, colorAlpha);
    this.mandap.mandapGlow.color.lerp(_targetBackdropGlow, colorAlpha);
    this.mandap.mandapAccentLights[0]?.color.lerp(_targetAccentL, colorAlpha);
    this.mandap.mandapAccentLights[1]?.color.lerp(_targetAccentR, colorAlpha);

    this.materials.rangoliFloor.color.lerp(_targetStageTint, colorAlpha);
    this.materials.rangoliFloor.emissive.lerp(_targetStageEmissive, colorAlpha);
    this.materials.carpetCrimson.color.lerp(_targetRunner, colorAlpha);
    this.materials.marigoldOrange.color.lerp(_targetGarlandA, colorAlpha);
    this.materials.marigoldYellow.color.lerp(_targetGarlandB, colorAlpha);
    this.materials.fairyGlow.color.lerp(_targetFairy, colorAlpha);
    this.courtyard.ringBulbMatA.color.lerp(_targetBulbA, colorAlpha);
    this.courtyard.ringBulbMatB.color.lerp(_targetBulbB, colorAlpha);
    this.courtyard.palaceArchGlowMat.emissive.lerp(_targetPalaceGlow, colorAlpha);
    this.danceSpotlights[0]?.color.lerp(_targetSpot0, colorAlpha);
    this.danceSpotlights[1]?.color.lerp(_targetSpot1, colorAlpha);
    this.danceSpotlights[2]?.color.lerp(_targetSpot2, colorAlpha);

    this.starField.rotation.y = elapsed * 0.008;
    this.effects.update(delta, elapsed);
    this.controls.update();
    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
    window.removeEventListener('resize', this.handleResize);
    this.controls.removeEventListener('start', this.cancelCameraTweens);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.removeEventListener('webglcontextrestored', this.handleContextRestored);

    this.cancelCameraTweens();
    this.doorTweens.forEach((tw) => tw.kill());
    if (this.walkTimeline) this.walkTimeline.kill();
    gsap.killTweensOf(this.groom.root.position);
    gsap.killTweensOf(this.bride.root.position);
    gsap.killTweensOf(this.groom.root.rotation);
    gsap.killTweensOf(this.bride.root.rotation);

    this.gathbandhanSash.geometry.dispose();
    this.courtyard.disposeMaterials();
    this.mandap.disposeMaterials();
    this.controls.dispose();
    this.effects.dispose();
    this.materials.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
