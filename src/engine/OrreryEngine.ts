import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  buildOrbitCurvePoints,
  computeKeplerState,
  STAR_SYSTEMS,
  type CelestialBodyData,
  type OrbitalState,
  type StarSystemData,
} from '../data/systems';
import { disposeOrreryFrame, buildOrreryFrame } from './orreryFrame';
import { getPlanetTextures, getRingTexture } from './proceduralTextures';
import {
  ATMOSPHERE_FRAGMENT_SHADER,
  ATMOSPHERE_VERTEX_SHADER,
  CORONA_FRAGMENT_SHADER,
  CORONA_VERTEX_SHADER,
  NEBULA_FRAGMENT_SHADER,
  NEBULA_VERTEX_SHADER,
  STAR_FRAGMENT_SHADER,
  STAR_VERTEX_SHADER,
} from './shaders';

export interface BodyTelemetry {
  id: string;
  trueAnomalyDeg: number;
  meanAnomalyDeg: number;
  radiusAU: number;
  velocityKmS: number;
}

export interface EngineTelemetrySnapshot {
  elapsedDays: number;
  bodies: Record<string, BodyTelemetry>;
}

export interface OrreryCallbacks {
  onSelectBody: (id: string | null) => void;
  onTelemetry: (snapshot: EngineTelemetrySnapshot) => void;
  onWebGLContextLost?: (lost: boolean) => void;
}

export interface OrrerySettings {
  playing: boolean;
  reverse: boolean;
  /** Time scale multiplier (0.1 to 500) */
  timeScale: number;
  showOrbits: boolean;
  showLabels: boolean;
  showHabZone: boolean;
  showFrame: boolean;
  showKeplerSweep: boolean;
}

interface MoonNode {
  data: { orbitRadius: number; orbitalPeriodDays: number; inclinationDeg: number; initialAngleDeg: number };
  pivot: THREE.Group;
  mesh: THREE.Mesh;
}

interface PlanetNode {
  data: CelestialBodyData;
  root: THREE.Group;
  tiltGroup: THREE.Group;
  spinMesh: THREE.Mesh;
  cloudMesh?: THREE.Mesh;
  axisSpindleGroup: THREE.Group;
  orbitLine: THREE.Line;
  orbitMat: THREE.LineBasicMaterial;
  pickMesh: THREE.Mesh;
  moons: MoonNode[];
  state: OrbitalState;
}

// Pre-allocated scratch math objects (zero GC in render loop)
const _vec3A = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _vec3Proj = new THREE.Vector3();
const _camGoalOffset = new THREE.Vector3();
const _currOffset = new THREE.Vector3();
const _dummyObj = new THREE.Object3D();
const _colorTmp = new THREE.Color();
const _mouse = new THREE.Vector2();
const _origin = new THREE.Vector3(0, 0, 0);

function detectSoftwareGl(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

function buildRadialRingGeometry(innerR: number, outerR: number, segments = 96): THREE.RingGeometry {
  const geo = new THREE.RingGeometry(innerR, outerR, segments, 1);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const dist = Math.sqrt(x * x + y * y);
    const u = (dist - innerR) / Math.max(0.0001, outerR - innerR);
    uv.setXY(i, u, 0.5);
  }
  geo.rotateX(-Math.PI / 2);
  return geo;
}

function hashSeedFromString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h % 99991) + 7;
}

export class OrreryEngine {
  private container: HTMLElement;
  private callbacks: OrreryCallbacks;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private raycaster: THREE.Raycaster;
  private isSoftwareGl: boolean;
  private maxAnisotropy: number;

  private pmremEnvTex: THREE.Texture | null = null;
  private starLight: THREE.PointLight;
  private nebulaMesh: THREE.Mesh;
  private nebulaMat: THREE.ShaderMaterial;
  private backgroundStars: THREE.Points;

  private systemGroup: THREE.Group | null = null;
  private orreryFrameGroup: THREE.Group | null = null;
  private habZoneGroup: THREE.Group | null = null;
  private keplerSweepGroup: THREE.Group | null = null;
  private radiusVectorLine: THREE.Line | null = null;
  private sweepBodyId: string | null = null;
  private starShaderMat: THREE.ShaderMaterial | null = null;
  private starPickMesh: THREE.Mesh | null = null;
  private starGroup: THREE.Group | null = null;
  private asteroidBelt: THREE.InstancedMesh | null = null;
  private planetNodes: PlanetNode[] = [];
  private pickTargets: THREE.Object3D[] = [];

  private currentSystem: StarSystemData = STAR_SYSTEMS[0];
  private settings: OrrerySettings = {
    playing: true,
    reverse: false,
    timeScale: 1,
    showOrbits: true,
    showLabels: true,
    showHabZone: true,
    showFrame: true,
    showKeplerSweep: false,
  };

  private elapsedDays = 0;
  private simRealTime = 0;
  private focusedId: string | null = null;
  private hoveredId: string | null = null;

  // Camera transition state
  private transitionActive = false;
  private hasInitialFramed = false;
  private lastTrackedPos = new THREE.Vector3();
  private trackingActive = false;

  // DOM labels updated directly without React re-renders
  private labelElements = new Map<string, HTMLElement>();

  // Loop & timing
  private frameId = 0;
  private disposed = false;
  private lastTimestamp = 0;
  private lastTelemetryEmit = 0;
  private lastHoverRaycast = 0;
  private pointerDownPos = { x: 0, y: 0 };

  // Bound event listeners
  private handleResizeBound: () => void;
  private handlePointerDownBound: (e: PointerEvent) => void;
  private handlePointerMoveBound: (e: PointerEvent) => void;
  private handlePointerUpBound: (e: PointerEvent) => void;
  private handleContextLostBound: (e: Event) => void;
  private handleContextRestoredBound: () => void;

  constructor(container: HTMLElement, callbacks: OrreryCallbacks) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareGl();

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x05070d);
    this.scene.fog = new THREE.FogExp2(0x05070d, 0.0022);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    this.camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 1400);
    this.camera.position.set(0, 34, 56);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.maxAnisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());

    container.appendChild(this.renderer.domElement);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';

    // Studio RoomEnvironment reflection map for metallic brass frame & ocean glints
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const envScene = new RoomEnvironment();
    this.pmremEnvTex = pmrem.fromScene(envScene, 0.04).texture;
    this.scene.environment = this.pmremEnvTex;
    this.scene.environmentIntensity = 0.65;
    pmrem.dispose();

    // Lighting rig: warm star PointLight + cool Hemisphere fill + subtle warm rim light
    this.starLight = new THREE.PointLight(0xffeed2, 3.2, 0, 0.0);
    this.starLight.position.set(0, 0, 0);
    this.scene.add(this.starLight);

    const hemi = new THREE.HemisphereLight(0x6389c7, 0x161b29, 0.62);
    this.scene.add(hemi);

    const rimLight = new THREE.DirectionalLight(0xffdfb0, 0.55);
    rimLight.position.set(-45, 58, -42);
    rimLight.castShadow = !this.isSoftwareGl;
    if (rimLight.castShadow) {
      rimLight.shadow.mapSize.set(1024, 1024);
      rimLight.shadow.camera.left = -45;
      rimLight.shadow.camera.right = 45;
      rimLight.shadow.camera.top = 45;
      rimLight.shadow.camera.bottom = -45;
      rimLight.shadow.bias = -0.0005;
      rimLight.shadow.normalBias = 0.02;
    }
    this.scene.add(rimLight);

    // Galactic nebula backdrop dome
    this.nebulaMat = new THREE.ShaderMaterial({
      vertexShader: NEBULA_VERTEX_SHADER,
      fragmentShader: NEBULA_FRAGMENT_SHADER,
      uniforms: {
        uTintA: { value: new THREE.Color(0x28497a) },
        uTintB: { value: new THREE.Color(0x614c38) },
      },
      side: THREE.BackSide,
      depthWrite: false,
    });
    const nebulaGeo = new THREE.SphereGeometry(520, 32, 24);
    this.nebulaMesh = new THREE.Mesh(nebulaGeo, this.nebulaMat);
    this.scene.add(this.nebulaMesh);

    // Spectral-colored background starfield
    this.backgroundStars = this.buildStarfield(4200);
    this.scene.add(this.backgroundStars);

    // OrbitControls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.065;
    this.controls.enablePan = true;
    this.controls.minDistance = 1.6;
    this.controls.maxDistance = 180;
    this.controls.rotateSpeed = 0.65;
    this.controls.zoomSpeed = 0.85;
    this.controls.addEventListener('start', () => {
      // Surrender camera fly-in immediately when user interacts
      this.transitionActive = false;
    });

    // Raycaster locked to picking layer 1
    this.raycaster = new THREE.Raycaster();
    this.raycaster.layers.set(1);

    // Event bindings
    this.handleResizeBound = () => this.onResize();
    this.handlePointerDownBound = (e) => this.onPointerDown(e);
    this.handlePointerMoveBound = (e) => this.onPointerMove(e);
    this.handlePointerUpBound = (e) => this.onPointerUp(e);
    this.handleContextLostBound = (e) => {
      e.preventDefault();
      this.callbacks.onWebGLContextLost?.(true);
    };
    this.handleContextRestoredBound = () => {
      this.callbacks.onWebGLContextLost?.(false);
    };

    window.addEventListener('resize', this.handleResizeBound);
    const canvas = this.renderer.domElement;
    canvas.addEventListener('pointerdown', this.handlePointerDownBound);
    canvas.addEventListener('pointermove', this.handlePointerMoveBound);
    canvas.addEventListener('pointerup', this.handlePointerUpBound);
    canvas.addEventListener('webglcontextlost', this.handleContextLostBound);
    canvas.addEventListener('webglcontextrestored', this.handleContextRestoredBound);

    // Load default system
    this.loadSystem(STAR_SYSTEMS[0], true);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    // Start loop
    this.lastTimestamp = performance.now();
    this.tick(this.lastTimestamp);
  }

  private buildStarfield(count: number): THREE.Points {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const palette = [
      new THREE.Color(0x9bb8ff), // O/B blue-white
      new THREE.Color(0xcad8ff), // A white-blue
      new THREE.Color(0xf8f7ff), // F white
      new THREE.Color(0xfff1d6), // G yellow-white
      new THREE.Color(0xffd2a1), // K amber
      new THREE.Color(0xffad82), // M soft orange
    ];

    let seed = 4242;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    for (let i = 0; i < count; i++) {
      // Cluster 45% gently toward the galactic plane
      const inBand = rand() < 0.45;
      const theta = rand() * Math.PI * 2;
      const y = inBand ? (rand() - 0.5) * 0.34 : (rand() * 2 - 1);
      const rPlane = Math.sqrt(Math.max(0, 1 - y * y));
      const dist = 240 + rand() * 220;

      // Tilt galactic plane to match nebula dome
      const px = rPlane * Math.cos(theta) * dist;
      const py0 = y * dist;
      const pz0 = rPlane * Math.sin(theta) * dist;
      positions[i * 3] = px;
      positions[i * 3 + 1] = py0 * 0.88 - pz0 * 0.47;
      positions[i * 3 + 2] = py0 * 0.47 + pz0 * 0.88;

      const c = palette[Math.floor(rand() * palette.length)];
      const brightness = 0.45 + Math.pow(rand(), 2) * 0.55;
      colors[i * 3] = c.r * brightness;
      colors[i * 3 + 1] = c.g * brightness;
      colors[i * 3 + 2] = c.b * brightness;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const mat = new THREE.PointsMaterial({
      size: 1.25,
      sizeAttenuation: true,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    });
    const pts = new THREE.Points(geo, mat);
    pts.frustumCulled = false;
    return pts;
  }

  public loadSystem(system: StarSystemData, instantCamera = false): void {
    this.disposeCurrentSystem();
    this.currentSystem = system;
    this.elapsedDays = 0;
    this.focusedId = null;
    this.trackingActive = false;

    // Retint light & nebula subtly to match spectral temperature
    this.starLight.color.set(system.star.lightHex);
    this.starLight.intensity = system.star.spectralType.startsWith('M') ? 2.9 : 3.25;
    if (system.star.spectralType.startsWith('M')) {
      this.nebulaMat.uniforms.uTintA.value.set(0x3a2a47);
      this.nebulaMat.uniforms.uTintB.value.set(0x6e3a2b);
    } else if (system.id === 'cancri55') {
      this.nebulaMat.uniforms.uTintA.value.set(0x2d4363);
      this.nebulaMat.uniforms.uTintB.value.set(0x70492b);
    } else {
      this.nebulaMat.uniforms.uTintA.value.set(0x28497a);
      this.nebulaMat.uniforms.uTintB.value.set(0x614c38);
    }

    const group = new THREE.Group();
    group.name = `system_${system.id}`;
    this.systemGroup = group;
    this.scene.add(group);

    // 1. Armillary mechanical brass orrery frame
    this.orreryFrameGroup = buildOrreryFrame(system.frameRadius, this.maxAnisotropy);
    this.orreryFrameGroup.visible = this.settings.showFrame;
    group.add(this.orreryFrameGroup);

    // 2. Habitable zone annulus
    const habGroup = new THREE.Group();
    const [hzIn, hzOut] = system.habZoneScene;
    const hzGeo = new THREE.RingGeometry(hzIn, hzOut, 128, 1);
    hzGeo.rotateX(-Math.PI / 2);
    const hzMat = new THREE.MeshBasicMaterial({
      color: 0x2dd4bf,
      transparent: true,
      opacity: 0.085,
      side: THREE.DoubleSide,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const hzFill = new THREE.Mesh(hzGeo, hzMat);
    hzFill.position.y = -0.06;
    habGroup.add(hzFill);

    // Inner & outer crisp boundary rings for Habitable Zone
    [hzIn, hzOut].forEach((r) => {
      const bGeo = new THREE.RingGeometry(r - 0.045, r + 0.045, 128);
      bGeo.rotateX(-Math.PI / 2);
      const bMat = new THREE.MeshBasicMaterial({
        color: 0x5eead4,
        transparent: true,
        opacity: 0.28,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const bMesh = new THREE.Mesh(bGeo, bMat);
      bMesh.position.y = -0.05;
      habGroup.add(bMesh);
    });
    habGroup.visible = this.settings.showHabZone;
    this.habZoneGroup = habGroup;
    group.add(habGroup);

    // 3. Composite Host Star (photosphere + inner chromosphere + corona + prominence arcs)
    this.buildHostStar(system, group);

    // 4. Optional Asteroid / Debris Belt (InstancedMesh with scale + color variation)
    if (system.asteroidBelt) {
      this.asteroidBelt = this.buildAsteroidBelt(system.asteroidBelt);
      group.add(this.asteroidBelt);
    } else {
      this.asteroidBelt = null;
    }

    // 5. Composite Planets, Rings, Atmospheres, Moons, and Keplerian Orbit Rails
    this.planetNodes = [];
    system.bodies.forEach((body) => {
      const node = this.buildPlanetNode(body, group);
      this.planetNodes.push(node);
      this.pickTargets.push(node.pickMesh);
    });

    // Place everything cleanly at epoch
    this.updateOrbits(0);
    if (this.settings.showKeplerSweep) {
      this.buildKeplerSweep();
    }

    // Position camera for system overview
    const elevRad = THREE.MathUtils.degToRad(system.overviewElevationDeg);
    const d = system.overviewDistance;
    _camGoalOffset.set(
      d * 0.24 * Math.cos(elevRad),
      d * Math.sin(elevRad),
      d * 0.97 * Math.cos(elevRad),
    );

    if (instantCamera || !this.hasInitialFramed) {
      this.camera.position.copy(_camGoalOffset);
      this.controls.target.set(0, 0, 0);
      this.controls.update();
      this.transitionActive = false;
      this.hasInitialFramed = true;
    } else {
      this.transitionActive = true;
    }

    this.emitTelemetry(true);
  }

  private buildHostStar(system: StarSystemData, parent: THREE.Group): void {
    const s = system.star;
    const starGroup = new THREE.Group();
    starGroup.name = `star_${s.id}`;
    this.starGroup = starGroup;

    // Animated photosphere
    const coreGeo = new THREE.SphereGeometry(s.visualRadius, 64, 48);
    this.starShaderMat = new THREE.ShaderMaterial({
      vertexShader: STAR_VERTEX_SHADER,
      fragmentShader: STAR_FRAGMENT_SHADER,
      uniforms: {
        uTime: { value: 0 },
        uColorCore: { value: new THREE.Color(s.colorCoreHex) },
        uColorEdge: { value: new THREE.Color(s.colorEdgeHex) },
        uColorCorona: { value: new THREE.Color(s.colorCoronaHex) },
      },
    });
    const coreMesh = new THREE.Mesh(coreGeo, this.starShaderMat);
    starGroup.add(coreMesh);

    // Inner tight corona shell
    const c1Geo = new THREE.SphereGeometry(s.visualRadius * 1.18, 40, 32);
    const c1Mat = new THREE.ShaderMaterial({
      vertexShader: CORONA_VERTEX_SHADER,
      fragmentShader: CORONA_FRAGMENT_SHADER,
      uniforms: {
        uColor: { value: new THREE.Color(s.colorCoronaHex) },
        uIntensity: { value: 0.72 },
        uPower: { value: 2.2 },
      },
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      depthWrite: false,
    });
    starGroup.add(new THREE.Mesh(c1Geo, c1Mat));

    // Wide outer atmospheric corona glow
    const c2Geo = new THREE.SphereGeometry(s.visualRadius * 1.85, 36, 28);
    const c2Mat = new THREE.ShaderMaterial({
      vertexShader: CORONA_VERTEX_SHADER,
      fragmentShader: CORONA_FRAGMENT_SHADER,
      uniforms: {
        uColor: { value: new THREE.Color(s.colorCoronaHex) },
        uIntensity: { value: 0.34 },
        uPower: { value: 3.4 },
      },
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      depthWrite: false,
    });
    starGroup.add(new THREE.Mesh(c2Geo, c2Mat));

    // Magnetic solar prominence loops (TubeGeometry accent parts)
    const promMat = new THREE.MeshBasicMaterial({
      color: s.colorCoronaHex,
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const loopCount = 3;
    for (let i = 0; i < loopCount; i++) {
      const a = (i / loopCount) * Math.PI * 2 + 0.4;
      const lat = (i % 2 === 0 ? 1 : -1) * 0.25;
      const r = s.visualRadius * 0.98;
      const p0 = new THREE.Vector3(Math.cos(a) * r, Math.sin(lat) * r, Math.sin(a) * r);
      const p3 = new THREE.Vector3(Math.cos(a + 0.42) * r, Math.sin(lat + 0.14) * r, Math.sin(a + 0.42) * r);
      const midR = s.visualRadius * (1.28 + (i % 2) * 0.1);
      const p1 = new THREE.Vector3(Math.cos(a + 0.12) * midR, Math.sin(lat + 0.16) * midR, Math.sin(a + 0.12) * midR);
      const p2 = new THREE.Vector3(Math.cos(a + 0.3) * midR, Math.sin(lat + 0.08) * midR, Math.sin(a + 0.3) * midR);
      const curve = new THREE.CatmullRomCurve3([p0, p1, p2, p3]);
      const tubeGeo = new THREE.TubeGeometry(curve, 24, 0.055, 6, false);
      starGroup.add(new THREE.Mesh(tubeGeo, promMat));
    }

    // Layer-1 invisible picking proxy
    const pickGeo = new THREE.SphereGeometry(s.visualRadius * 1.15, 16, 12);
    const pickMat = new THREE.MeshBasicMaterial({ visible: false });
    const pickMesh = new THREE.Mesh(pickGeo, pickMat);
    pickMesh.layers.set(1);
    pickMesh.userData.bodyId = s.id;
    starGroup.add(pickMesh);
    this.starPickMesh = pickMesh;
    this.pickTargets.push(pickMesh);

    parent.add(starGroup);
  }

  private buildAsteroidBelt(cfg: {
    innerRadius: number;
    outerRadius: number;
    count: number;
    tintHex: string;
  }): THREE.InstancedMesh {
    const geo = new THREE.IcosahedronGeometry(0.11, 0);
    const mat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.9,
      metalness: 0.14,
    });
    const inst = new THREE.InstancedMesh(geo, mat, cfg.count);
    inst.name = 'asteroid_belt';

    const baseTint = new THREE.Color(cfg.tintHex);
    let seed = 9187;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    for (let i = 0; i < cfg.count; i++) {
      const a = rand() * Math.PI * 2;
      const radialT = (rand() + rand()) * 0.5; // slight Gaussian concentration in center
      const r = cfg.innerRadius + radialT * (cfg.outerRadius - cfg.innerRadius);
      const y = (rand() - 0.5) * 0.95;

      _dummyObj.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
      _dummyObj.rotation.set(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI);
      const sc = 0.45 + Math.pow(rand(), 2) * 1.65;
      _dummyObj.scale.set(sc * (0.8 + rand() * 0.45), sc * (0.65 + rand() * 0.45), sc * (0.8 + rand() * 0.45));
      _dummyObj.updateMatrix();
      inst.setMatrixAt(i, _dummyObj.matrix);

      const shade = 0.65 + rand() * 0.55;
      _colorTmp.copy(baseTint).multiplyScalar(shade);
      inst.setColorAt(i, _colorTmp);
    }

    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    inst.computeBoundingSphere();
    return inst;
  }

  private buildPlanetNode(body: CelestialBodyData, parent: THREE.Group): PlanetNode {
    const root = new THREE.Group();
    root.name = `planet_${body.id}`;

    const tiltGroup = new THREE.Group();
    tiltGroup.rotation.z = THREE.MathUtils.degToRad(body.axialTiltDeg);
    root.add(tiltGroup);

    const seed = hashSeedFromString(body.id);
    const texBundle = getPlanetTextures(
      body.textureKind,
      seed,
      this.maxAnisotropy,
      body.hasClouds,
      body.hasEmissiveNight,
    );

    // 1. Primary planetary surface sphere
    const sphereGeo = new THREE.SphereGeometry(body.visualRadius, 48, 36);
    const mat = new THREE.MeshStandardMaterial({
      map: texBundle.colorMap,
      bumpMap: texBundle.bumpMap,
      bumpScale: body.textureKind === 'jupiter' || body.textureKind === 'saturn' ? 0.008 : 0.032,
      roughnessMap: texBundle.roughnessMap,
      roughness: 1.0,
      metalness: 0.05,
    });

    if (texBundle.emissiveMap) {
      mat.emissiveMap = texBundle.emissiveMap;
      mat.emissive = new THREE.Color(body.hasEmissiveNight === 'lava' ? 0xff7020 : 0xffc670);
      mat.emissiveIntensity = body.hasEmissiveNight === 'lava' ? 1.45 : 0.65;
    }

    const spinMesh = new THREE.Mesh(sphereGeo, mat);
    spinMesh.castShadow = !this.isSoftwareGl;
    spinMesh.receiveShadow = !this.isSoftwareGl;
    tiltGroup.add(spinMesh);

    // 2. Cloud deck layer
    let cloudMesh: THREE.Mesh | undefined;
    if (body.hasClouds && texBundle.cloudMap) {
      const cGeo = new THREE.SphereGeometry(body.visualRadius * 1.018, 40, 28);
      const cMat = new THREE.MeshStandardMaterial({
        map: texBundle.cloudMap,
        transparent: true,
        opacity: body.cloudOpacity ?? 0.55,
        roughness: 0.9,
        metalness: 0.0,
        depthWrite: false,
      });
      cloudMesh = new THREE.Mesh(cGeo, cMat);
      tiltGroup.add(cloudMesh);
    }

    // 3. Rayleigh/Mie Fresnel atmosphere shell
    if (body.atmosphereHex) {
      const aGeo = new THREE.SphereGeometry(body.visualRadius * 1.09, 36, 26);
      const aMat = new THREE.ShaderMaterial({
        vertexShader: ATMOSPHERE_VERTEX_SHADER,
        fragmentShader: ATMOSPHERE_FRAGMENT_SHADER,
        uniforms: {
          uColor: { value: new THREE.Color(body.atmosphereHex) },
          uIntensity: { value: body.hasEmissiveNight === 'lava' ? 0.92 : 0.68 },
          uLightPos: { value: _origin },
        },
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      tiltGroup.add(new THREE.Mesh(aGeo, aMat));
    }

    // 4. Subtle brass polar axis spindle pins (visible in Orrery Frame mode)
    const axisSpindleGroup = new THREE.Group();
    const pinLen = body.visualRadius * 0.42;
    const pinGeo = new THREE.CylinderGeometry(
      body.visualRadius * 0.022,
      body.visualRadius * 0.032,
      pinLen,
      10,
    );
    const pinMat = new THREE.MeshStandardMaterial({
      color: 0xc9a05b,
      metalness: 0.92,
      roughness: 0.28,
    });
    const northPin = new THREE.Mesh(pinGeo, pinMat);
    northPin.position.y = body.visualRadius + pinLen * 0.48;
    const southPin = new THREE.Mesh(pinGeo, pinMat);
    southPin.position.y = -(body.visualRadius + pinLen * 0.48);
    southPin.rotation.z = Math.PI;
    axisSpindleGroup.add(northPin, southPin);
    axisSpindleGroup.visible = this.settings.showFrame;
    tiltGroup.add(axisSpindleGroup);

    // 5. Planetary Ring System (radial UV alpha texture with Cassini division)
    if (body.ring) {
      const rGeo = buildRadialRingGeometry(
        body.visualRadius * body.ring.innerScale,
        body.visualRadius * body.ring.outerScale,
        96,
      );
      const rTex = getRingTexture(body.ring.palette, this.maxAnisotropy);
      const rMat = new THREE.MeshStandardMaterial({
        map: rTex,
        transparent: true,
        opacity: body.ring.opacity,
        roughness: 0.78,
        metalness: 0.08,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const rMesh = new THREE.Mesh(rGeo, rMat);
      rMesh.receiveShadow = !this.isSoftwareGl;
      tiltGroup.add(rMesh);
    }

    // 6. Orbiting Moons with miniature orbital rails
    const moons: MoonNode[] = [];
    if (body.moons) {
      body.moons.forEach((mData) => {
        const pivot = new THREE.Group();
        pivot.rotation.x = THREE.MathUtils.degToRad(mData.inclinationDeg);

        const mOrbitPts = new Float32Array(65 * 3);
        for (let i = 0; i <= 64; i++) {
          const a = (i / 64) * Math.PI * 2;
          mOrbitPts[i * 3] = Math.cos(a) * mData.orbitRadius;
          mOrbitPts[i * 3 + 1] = 0;
          mOrbitPts[i * 3 + 2] = Math.sin(a) * mData.orbitRadius;
        }
        const moGeo = new THREE.BufferGeometry();
        moGeo.setAttribute('position', new THREE.BufferAttribute(mOrbitPts, 3));
        const moMat = new THREE.LineBasicMaterial({
          color: 0x94a3b8,
          transparent: true,
          opacity: 0.22,
          depthWrite: false,
        });
        pivot.add(new THREE.Line(moGeo, moMat));

        const mGeo = new THREE.SphereGeometry(mData.visualRadius, 20, 16);
        const mMat = new THREE.MeshStandardMaterial({
          color: mData.colorHex,
          roughness: mData.roughness,
          metalness: 0.05,
        });
        const mMesh = new THREE.Mesh(mGeo, mMat);
        pivot.add(mMesh);

        root.add(pivot);
        moons.push({ data: mData, pivot, mesh: mMesh });
      });
    }

    // 7. Layer-1 invisible picking proxy (slightly larger than visual sphere for easy clicking)
    const pickR = Math.max(body.visualRadius * 1.45, 0.88);
    const pickGeo = new THREE.SphereGeometry(pickR, 14, 10);
    const pickMat = new THREE.MeshBasicMaterial({ visible: false });
    const pickMesh = new THREE.Mesh(pickGeo, pickMat);
    pickMesh.layers.set(1);
    pickMesh.userData.bodyId = body.id;
    root.add(pickMesh);

    parent.add(root);

    // 8. Closed Keplerian elliptical orbital rail
    const orbitPts = buildOrbitCurvePoints(body, 160);
    const orbitGeo = new THREE.BufferGeometry();
    orbitGeo.setAttribute('position', new THREE.BufferAttribute(orbitPts, 3));
    const orbitMat = new THREE.LineBasicMaterial({
      color: body.inHabitableZone ? 0x5eead4 : body.colorHex,
      transparent: true,
      opacity: body.inHabitableZone ? 0.5 : 0.34,
      depthWrite: false,
    });
    const orbitLine = new THREE.Line(orbitGeo, orbitMat);
    orbitLine.visible = this.settings.showOrbits;
    parent.add(orbitLine);

    return {
      data: body,
      root,
      tiltGroup,
      spinMesh,
      cloudMesh,
      axisSpindleGroup,
      orbitLine,
      orbitMat,
      pickMesh,
      moons,
      state: {
        x: 0,
        y: 0,
        z: 0,
        trueAnomalyRad: 0,
        radiusAU: body.semiMajorAxisAU,
        velocityKmS: 0,
        meanAnomalyRad: 0,
      },
    };
  }

  private updateOrbits(dtReal: number): void {
    const sys = this.currentSystem;
    for (let i = 0; i < this.planetNodes.length; i++) {
      const node = this.planetNodes[i];
      computeKeplerState(node.data, sys.hostMassSolar, this.elapsedDays, node.state);
      node.root.position.set(node.state.x, node.state.y, node.state.z);

      // Gentle sidereal axial rotation
      const rotSpeed =
        node.data.rotationPeriodHours === 0
          ? 0.08
          : THREE.MathUtils.clamp(24 / node.data.rotationPeriodHours, -1.6, 1.6) * 0.42;
      if (this.settings.playing) {
        const dir = this.settings.reverse ? -1 : 1;
        node.spinMesh.rotation.y += rotSpeed * dir * dtReal * Math.min(2.8, Math.sqrt(this.settings.timeScale));
        if (node.cloudMesh) {
          node.cloudMesh.rotation.y += rotSpeed * 1.18 * dir * dtReal * Math.min(2.8, Math.sqrt(this.settings.timeScale));
        }
      }

      // Moons orbit around parent planet
      for (let m = 0; m < node.moons.length; m++) {
        const mn = node.moons[m];
        const angle =
          THREE.MathUtils.degToRad(mn.data.initialAngleDeg) +
          (this.elapsedDays / mn.data.orbitalPeriodDays) * Math.PI * 2;
        mn.mesh.position.set(Math.cos(angle) * mn.data.orbitRadius, 0, Math.sin(angle) * mn.data.orbitRadius);
        mn.mesh.rotation.y = -angle;
      }

      // Highlight active/hovered orbital rail
      const isFocused = this.focusedId === node.data.id;
      const isHovered = this.hoveredId === node.data.id;
      const targetOpacity = isFocused
        ? 0.92
        : isHovered
          ? 0.72
          : node.data.inHabitableZone
            ? 0.48
            : 0.3;
      node.orbitMat.opacity = THREE.MathUtils.damp(node.orbitMat.opacity, targetOpacity, 10, dtReal || 0.016);
    }

    if (this.asteroidBelt && this.settings.playing) {
      const dir = this.settings.reverse ? -1 : 1;
      this.asteroidBelt.rotation.y += dir * dtReal * 0.012 * Math.min(4, Math.sqrt(this.settings.timeScale));
    }

    // Update live radius vector line from star (0,0,0) to swept planet
    if (this.radiusVectorLine && this.sweepBodyId && this.settings.showKeplerSweep) {
      const targetNode = this.planetNodes.find((n) => n.data.id === this.sweepBodyId);
      if (targetNode) {
        const attr = this.radiusVectorLine.geometry.attributes.position as THREE.BufferAttribute;
        attr.setXYZ(0, 0, 0, 0);
        attr.setXYZ(1, targetNode.root.position.x, targetNode.root.position.y, targetNode.root.position.z);
        attr.needsUpdate = true;
      }
    }
  }

  private pickSweepTargetId(): string | null {
    if (this.focusedId && this.planetNodes.some((n) => n.data.id === this.focusedId)) {
      return this.focusedId;
    }
    // Default to the planet with highest orbital eccentricity in the current system
    let best: CelestialBodyData | null = null;
    for (const b of this.currentSystem.bodies) {
      if (!best || b.eccentricity > best.eccentricity) best = b;
    }
    return best?.id ?? null;
  }

  private disposeKeplerSweep(): void {
    if (!this.keplerSweepGroup) return;
    if (this.systemGroup) this.systemGroup.remove(this.keplerSweepGroup);
    this.keplerSweepGroup.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.Line || obj instanceof THREE.LineSegments) {
        obj.geometry.dispose();
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => m.dispose());
      }
    });
    this.keplerSweepGroup = null;
    this.radiusVectorLine = null;
    this.sweepBodyId = null;
  }

  private buildKeplerSweep(): void {
    this.disposeKeplerSweep();
    if (!this.settings.showKeplerSweep || !this.systemGroup) return;

    const targetId = this.pickSweepTargetId();
    if (!targetId) return;
    const node = this.planetNodes.find((n) => n.data.id === targetId);
    if (!node) return;

    const body = node.data;
    this.sweepBodyId = body.id;

    const sweepGroup = new THREE.Group();
    sweepGroup.name = 'kepler_equal_area_sweep';

    const tmpState: OrbitalState = {
      x: 0,
      y: 0,
      z: 0,
      trueAnomalyRad: 0,
      radiusAU: 0,
      velocityKmS: 0,
      meanAnomalyRad: 0,
    };

    const buildWedge = (centerFraction: number, halfSpanFraction: number, colorHex: number) => {
      const steps = 20;
      const verts = new Float32Array((steps + 2) * 3);
      verts[0] = 0;
      verts[1] = 0.03;
      verts[2] = 0;

      const tCenter =
        ((centerFraction * body.orbitalPeriodDays) -
          (body.meanAnomalyEpochDeg / 360) * body.orbitalPeriodDays);
      const tHalf = halfSpanFraction * body.orbitalPeriodDays;

      const borderPts: number[] = [];
      for (let i = 0; i <= steps; i++) {
        const frac = i / steps;
        const tDays = tCenter - tHalf + frac * tHalf * 2;
        computeKeplerState(body, this.currentSystem.hostMassSolar, tDays, tmpState);
        verts[(i + 1) * 3] = tmpState.x;
        verts[(i + 1) * 3 + 1] = tmpState.y + 0.03;
        verts[(i + 1) * 3 + 2] = tmpState.z;
        borderPts.push(tmpState.x, tmpState.y + 0.04, tmpState.z);
      }

      const indices: number[] = [];
      for (let i = 1; i <= steps; i++) {
        indices.push(0, i, i + 1);
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
      geo.setIndex(indices);
      geo.computeVertexNormals();

      const mat = new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.28,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      sweepGroup.add(new THREE.Mesh(geo, mat));

      // Crisp radial boundary outline around the wedge
      const rimPts = [
        0, 0.04, 0,
        borderPts[0], borderPts[1], borderPts[2],
        ...borderPts,
        0, 0.04, 0,
      ];
      const rimGeo = new THREE.BufferGeometry();
      rimGeo.setAttribute('position', new THREE.Float32BufferAttribute(rimPts, 3));
      const rimMat = new THREE.LineBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      });
      sweepGroup.add(new THREE.Line(rimGeo, rimMat));

      // Marker diamond at exact periapsis (centerFraction=0) or apoapsis (0.5)
      computeKeplerState(body, this.currentSystem.hostMassSolar, tCenter, tmpState);
      const markerGeo = new THREE.OctahedronGeometry(0.28, 0);
      const markerMat = new THREE.MeshBasicMaterial({ color: colorHex });
      const marker = new THREE.Mesh(markerGeo, markerMat);
      marker.position.set(tmpState.x, tmpState.y + 0.08, tmpState.z);
      sweepGroup.add(marker);
    };

    // Equal time interval (1/12th of orbital period centered at periapsis & apoapsis)
    const halfSpan = 1 / 24;
    buildWedge(0.0, halfSpan, 0xf59e0b); // Amber periapsis (fast, wide, short)
    buildWedge(0.5, halfSpan, 0x2dd4bf); // Teal apoapsis (slow, narrow, long)

    // Live radius vector line connecting host star to planet
    const rvGeo = new THREE.BufferGeometry();
    rvGeo.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(
        [0, 0, 0, node.root.position.x, node.root.position.y, node.root.position.z],
        3,
      ),
    );
    const rvMat = new THREE.LineBasicMaterial({
      color: 0xfde68a,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    });
    this.radiusVectorLine = new THREE.Line(rvGeo, rvMat);
    sweepGroup.add(this.radiusVectorLine);

    this.keplerSweepGroup = sweepGroup;
    this.systemGroup.add(sweepGroup);
  }

  private getTargetWorldPos(id: string | null, out: THREE.Vector3): THREE.Vector3 {
    if (!id || id === this.currentSystem.star.id) {
      return out.set(0, 0, 0);
    }
    const found = this.planetNodes.find((n) => n.data.id === id);
    if (!found) return out.set(0, 0, 0);
    return out.copy(found.root.position);
  }

  private computeIdealOffset(id: string | null, out: THREE.Vector3): THREE.Vector3 {
    if (!id) {
      const elevRad = THREE.MathUtils.degToRad(this.currentSystem.overviewElevationDeg);
      const d = this.currentSystem.overviewDistance;
      return out.set(d * 0.24 * Math.cos(elevRad), d * Math.sin(elevRad), d * 0.97 * Math.cos(elevRad));
    }
    if (id === this.currentSystem.star.id) {
      const d = this.currentSystem.star.visualRadius * 4.4;
      return out.set(d * 0.55, d * 0.38, d * 0.85);
    }
    const found = this.planetNodes.find((n) => n.data.id === id);
    if (!found) return out.set(0, 20, 40);

    const ringFactor = found.data.ring ? found.data.ring.outerScale * 1.1 : 1.0;
    const dist = Math.max(found.data.visualRadius * Math.max(4.6, ringFactor * 3.1), 2.8);

    // Angle camera toward the sunlit terminator side so planets look dramatically sculpted
    _vec3B.copy(found.root.position).normalize();
    if (_vec3B.lengthSq() < 0.001) _vec3B.set(1, 0, 0);
    // Offset slightly perpendicular & above the Sun→Planet vector
    return out.set(-_vec3B.x * dist * 0.72 + _vec3B.z * dist * 0.62, dist * 0.42, -_vec3B.z * dist * 0.72 - _vec3B.x * dist * 0.62);
  }

  public focusBody(id: string | null): void {
    this.focusedId = id;
    this.transitionActive = true;
    this.computeIdealOffset(id, _camGoalOffset);
    if (id) {
      this.getTargetWorldPos(id, this.lastTrackedPos);
      this.trackingActive = true;
    } else {
      this.trackingActive = false;
    }
    if (this.settings.showKeplerSweep) {
      this.buildKeplerSweep();
    }
    this.emitTelemetry(true);
  }

  public resetEpoch(): void {
    this.elapsedDays = 0;
    this.updateOrbits(0);
    this.emitTelemetry(true);
  }

  public updateSettings(partial: Partial<OrrerySettings>): void {
    const sweepChanged =
      partial.showKeplerSweep !== undefined &&
      partial.showKeplerSweep !== this.settings.showKeplerSweep;
    Object.assign(this.settings, partial);
    if (this.orreryFrameGroup) this.orreryFrameGroup.visible = this.settings.showFrame;
    if (this.habZoneGroup) this.habZoneGroup.visible = this.settings.showHabZone;
    this.planetNodes.forEach((n) => {
      n.orbitLine.visible = this.settings.showOrbits;
      n.axisSpindleGroup.visible = this.settings.showFrame;
    });
    if (sweepChanged) {
      this.buildKeplerSweep();
    }
  }

  public registerLabelElement(id: string, el: HTMLElement | null): void {
    if (el) this.labelElements.set(id, el);
    else this.labelElements.delete(id);
  }

  private updateProjectedLabels(): void {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    if (w === 0 || h === 0) return;

    const show = this.settings.showLabels;

    // Host star label
    const starEl = this.labelElements.get(this.currentSystem.star.id);
    if (starEl) {
      if (!show) {
        starEl.style.opacity = '0';
        starEl.style.pointerEvents = 'none';
      } else {
        _vec3Proj.set(0, this.currentSystem.star.visualRadius * 1.18, 0).project(this.camera);
        const visible = _vec3Proj.z >= -1 && _vec3Proj.z <= 1;
        if (visible) {
          const sx = (_vec3Proj.x * 0.5 + 0.5) * w;
          const sy = (-_vec3Proj.y * 0.5 + 0.5) * h;
          starEl.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`;
          starEl.style.opacity = this.focusedId === this.currentSystem.star.id ? '1' : '0.86';
          starEl.style.pointerEvents = 'auto';
        } else {
          starEl.style.opacity = '0';
          starEl.style.pointerEvents = 'none';
        }
      }
    }

    // Planet labels
    for (let i = 0; i < this.planetNodes.length; i++) {
      const node = this.planetNodes[i];
      const el = this.labelElements.get(node.data.id);
      if (!el) continue;
      if (!show) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
        continue;
      }
      _vec3Proj
        .set(
          node.root.position.x,
          node.root.position.y + node.data.visualRadius + 0.45,
          node.root.position.z,
        )
        .project(this.camera);
      const inView =
        _vec3Proj.z >= -1 &&
        _vec3Proj.z <= 1 &&
        Math.abs(_vec3Proj.x) <= 1.05 &&
        Math.abs(_vec3Proj.y) <= 1.05;
      if (inView) {
        const sx = (_vec3Proj.x * 0.5 + 0.5) * w;
        const sy = (-_vec3Proj.y * 0.5 + 0.5) * h;
        el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`;
        const isFocused = this.focusedId === node.data.id;
        el.style.opacity = isFocused ? '1' : this.hoveredId === node.data.id ? '1' : '0.78';
        el.style.pointerEvents = 'auto';
      } else {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
      }
    }
  }

  private emitTelemetry(force = false): void {
    const now = performance.now();
    if (!force && now - this.lastTelemetryEmit < 100) return;
    this.lastTelemetryEmit = now;

    const bodies: Record<string, BodyTelemetry> = {};
    for (let i = 0; i < this.planetNodes.length; i++) {
      const n = this.planetNodes[i];
      bodies[n.data.id] = {
        id: n.data.id,
        trueAnomalyDeg: THREE.MathUtils.radToDeg(n.state.trueAnomalyRad),
        meanAnomalyDeg: THREE.MathUtils.radToDeg(n.state.meanAnomalyRad),
        radiusAU: n.state.radiusAU,
        velocityKmS: n.state.velocityKmS,
      };
    }

    this.callbacks.onTelemetry({
      elapsedDays: this.elapsedDays,
      bodies,
    });
  }

  private scheduleNextFrame(): void {
    if (this.disposed) return;
    if (this.isSoftwareGl) {
      const gl = this.renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush?.();
      const poll = () => {
        if (this.disposed) return;
        const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (status === gl.UNSIGNALED) {
          this.frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          this.frameId = window.setTimeout(() => this.tick(performance.now()), 80);
        }
      };
      this.frameId = window.setTimeout(poll, 5);
    } else {
      this.frameId = requestAnimationFrame((ts) => this.tick(ts));
    }
  }

  private tick(timestamp: number): void {
    if (this.disposed) return;

    const rawDt = Math.min(0.1, Math.max(0.001, (timestamp - this.lastTimestamp) / 1000));
    this.lastTimestamp = timestamp;
    this.simRealTime += rawDt;

    if (this.settings.playing) {
      const dir = this.settings.reverse ? -1 : 1;
      this.elapsedDays += rawDt * this.currentSystem.baseDaysPerSecond * this.settings.timeScale * dir;
    }

    // Animate host star plasma shader
    if (this.starShaderMat) {
      this.starShaderMat.uniforms.uTime.value = this.simRealTime;
    }

    // Update Keplerian orbital positions & axial spins
    this.updateOrbits(rawDt);

    // Damped camera target tracking & smooth focus transition
    this.getTargetWorldPos(this.focusedId, _vec3A);
    if (this.trackingActive && this.focusedId && !this.transitionActive) {
      // Carry camera by planet's frame displacement so manual orbiting around a moving world stays effortless
      _currOffset.subVectors(_vec3A, this.lastTrackedPos);
      this.camera.position.add(_currOffset);
      this.controls.target.add(_currOffset);
      this.lastTrackedPos.copy(_vec3A);
    }

    if (this.transitionActive) {
      const k = 1 - Math.exp(-4.8 * rawDt);
      this.controls.target.lerp(_vec3A, k);
      _currOffset.copy(_vec3A).add(_camGoalOffset);
      this.camera.position.lerp(_currOffset, k);
      this.lastTrackedPos.copy(_vec3A);

      if (
        this.camera.position.distanceTo(_currOffset) < 0.08 &&
        this.controls.target.distanceTo(_vec3A) < 0.06
      ) {
        this.transitionActive = false;
      }
    } else {
      const kt = 1 - Math.exp(-8.5 * rawDt);
      if (!this.focusedId) {
        // Leave user free to pan in overview mode
      } else {
        this.controls.target.lerp(_vec3A, kt);
      }
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);
    this.updateProjectedLabels();
    this.emitTelemetry(false);
    this.scheduleNextFrame();
  }

  private onResize(): void {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  }

  private updateMouse(e: PointerEvent): void {
    const rect = this.renderer.domElement.getBoundingClientRect();
    _mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    _mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  private onPointerDown(e: PointerEvent): void {
    this.pointerDownPos.x = e.clientX;
    this.pointerDownPos.y = e.clientY;
  }

  private onPointerMove(e: PointerEvent): void {
    const now = performance.now();
    if (now - this.lastHoverRaycast < 45) return;
    this.lastHoverRaycast = now;

    this.updateMouse(e);
    this.raycaster.setFromCamera(_mouse, this.camera);
    const hits = this.raycaster.intersectObjects(this.pickTargets, false);
    if (hits.length > 0) {
      const id = String(hits[0].object.userData.bodyId || '');
      this.hoveredId = id || null;
      this.renderer.domElement.style.cursor = 'pointer';
    } else {
      this.hoveredId = null;
      this.renderer.domElement.style.cursor = 'grab';
    }
  }

  private onPointerUp(e: PointerEvent): void {
    const dx = e.clientX - this.pointerDownPos.x;
    const dy = e.clientY - this.pointerDownPos.y;
    if (Math.hypot(dx, dy) > 6) return; // ignore drag gestures

    this.updateMouse(e);
    this.raycaster.setFromCamera(_mouse, this.camera);
    const hits = this.raycaster.intersectObjects(this.pickTargets, false);
    if (hits.length > 0) {
      const id = String(hits[0].object.userData.bodyId || '');
      if (id) {
        this.focusBody(id);
        this.callbacks.onSelectBody(id);
      }
    }
  }

  private disposeCurrentSystem(): void {
    if (!this.systemGroup) return;
    this.disposeKeplerSweep();

    if (this.orreryFrameGroup) {
      this.systemGroup.remove(this.orreryFrameGroup);
      disposeOrreryFrame(this.orreryFrameGroup);
      this.orreryFrameGroup = null;
    }

    this.systemGroup.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.Line || obj instanceof THREE.LineSegments) {
        obj.geometry.dispose();
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => m.dispose());
      }
    });

    this.scene.remove(this.systemGroup);
    this.systemGroup = null;
    this.starGroup = null;
    this.starShaderMat = null;
    this.starPickMesh = null;
    this.habZoneGroup = null;
    this.asteroidBelt = null;
    this.planetNodes = [];
    this.pickTargets = [];
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);

    window.removeEventListener('resize', this.handleResizeBound);
    const canvas = this.renderer.domElement;
    canvas.removeEventListener('pointerdown', this.handlePointerDownBound);
    canvas.removeEventListener('pointermove', this.handlePointerMoveBound);
    canvas.removeEventListener('pointerup', this.handlePointerUpBound);
    canvas.removeEventListener('webglcontextlost', this.handleContextLostBound);
    canvas.removeEventListener('webglcontextrestored', this.handleContextRestoredBound);

    this.disposeCurrentSystem();
    this.nebulaMesh.geometry.dispose();
    this.nebulaMat.dispose();
    this.backgroundStars.geometry.dispose();
    (this.backgroundStars.material as THREE.Material).dispose();
    this.pmremEnvTex?.dispose();
    this.controls.dispose();
    this.renderer.dispose();
    if (canvas.parentElement === this.container) {
      this.container.removeChild(canvas);
    }
  }
}
