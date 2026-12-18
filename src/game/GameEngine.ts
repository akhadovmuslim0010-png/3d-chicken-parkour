import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { LevelData, CollectibleDef, HazardDef, CheckpointDef, GameSettings, ChickenSkin, ChickenHat, ChickenCostume, ChickenNeckwear } from '../types';
import { createRealisticChicken, animateChicken, ChickenRig } from './chickenModel';
import { createSkyDome, createCornMesh, createCheckpointMesh, createFinishMesh } from './environment';
import { createPlatformGroup, createHazardGroup } from './modelBuilders';
import { PlayerPhysicsState, updatePhysics } from './physics';
import { sounds } from '../audio/soundEffects';

export interface GameEngineCallbacks {
  onStatsUpdate: (stats: {
    cornCount: number;
    totalCorn: number;
    score: number;
    deaths: number;
    flapsRemaining: number;
    maxFlaps: number;
    timeElapsed: number;
    speed: number;
    isGrounded: boolean;
    isFlapping: boolean;
    isSprinting?: boolean;
  }) => void;
  onVictory: (timeElapsed: number, corns: number, score: number) => void;
  onRespawn: () => void;
}

export class GameEngine {
  private container: HTMLElement;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private animFrameId: number | null = null;

  private currentLevel: LevelData;
  private settings: GameSettings;
  private callbacks: GameEngineCallbacks;

  private chickenRig: ChickenRig | null = null;
  private skyDome: THREE.Mesh | null = null;
  private dirLight: THREE.DirectionalLight | null = null;
  private rimLight: THREE.DirectionalLight | null = null;
  private hemiLight: THREE.HemisphereLight | null = null;
  private envRenderTarget: THREE.WebGLRenderTarget | null = null;

  // Platform & Object meshes in scene
  private platformMeshes: { [id: string]: THREE.Group } = {};
  private collectibleMeshes: { [id: string]: THREE.Group } = {};
  private checkpointMeshes: { [id: string]: THREE.Group } = {};
  private hazardMeshes: { [id: string]: THREE.Group | THREE.Mesh } = {};
  private finishMesh: THREE.Group | null = null;

  // Remote Multiplayer Chickens
  private remoteChickens: Map<
    string,
    {
      rig: ChickenRig;
      nameTag: THREE.Sprite;
      targetPos: THREE.Vector3;
      currentPos: THREE.Vector3;
      targetRotY: number;
      currentRotY: number;
      isFlapping: boolean;
      isGrounded: boolean;
      speed: number;
      name: string;
      skin: ChickenSkin;
      hat: ChickenHat;
      costume: ChickenCostume;
      neckwear: ChickenNeckwear;
    }
  > = new Map();

  // Feather & Sparkle Particle System (pooled geometry & cached materials to avoid GC/shader lag)
  private featherParticles: { mesh: THREE.Mesh; vel: THREE.Vector3; rotSpeed: THREE.Vector3; life: number; maxLife: number }[] = [];
  private particleGroup: THREE.Group;
  private sharedFeatherGeom: THREE.ConeGeometry | null = null;
  private featherMatCache: Map<string, THREE.MeshBasicMaterial> = new Map();

  // Physics & Game state
  private playerPhysics: PlayerPhysicsState;
  private lastCheckpointPos: THREE.Vector3;
  private startTime: number = 0;
  private timeElapsed: number = 0;
  private cornCount: number = 0;
  private totalCornInLevel: number = 0;
  private deaths: number = 0;
  private isLevelComplete: boolean = false;
  public isPaused: boolean = false;
  private pausedStartTime: number = 0;

  // Controls & Camera Orbit
  private inputState = {
    moveForward: 0,
    moveRight: 0,
    jump: false,
    jumpHeld: false,
    flap: false,
    sprint: false,
  };
  private cameraAngleH = 0; // Horizontal orbit angle (radians)
  private cameraAngleV = 0.35; // Vertical orbit angle (radians)
  private cameraDistance = 5.8;
  private targetCameraPos = new THREE.Vector3();
  private targetCameraLookAt = new THREE.Vector3();

  // Mouse Drag & Pointer Lock Tracking
  private isMouseDown = false;
  private mousePrevX = 0;
  private mousePrevY = 0;
  private lastPointerLockExitTime = 0;
  private cleanupListeners: (() => void)[] = [];

  // Clock
  private clock = new THREE.Clock();

  constructor(container: HTMLElement, level: LevelData, settings: GameSettings, callbacks: GameEngineCallbacks) {
    this.container = container;
    this.currentLevel = level;
    this.settings = settings;
    this.callbacks = callbacks;

    // 1. Init Three.js Scene
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(level.fogColor, 0.008);

    // 2. Camera
    const aspect = container.clientWidth / container.clientHeight;
    this.camera = new THREE.PerspectiveCamera(60, aspect, 0.1, 1000);

    // 3. Renderer (with sRGB, ACESFilmic tone mapping, and software WebGL fallback guard)
    this.renderer = new THREE.WebGLRenderer({ antialias: settings.highQuality, powerPreference: 'high-performance' });
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    const gl = this.renderer.getContext();
    const glRenderer = String(gl?.getParameter(gl.RENDERER) || '');
    const isSoftwareGl = /SwiftShader|llvmpipe|Software/i.test(glRenderer);
    this.renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = settings.shadows && !isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.container.appendChild(this.renderer.domElement);

    // 3b. Studio Environment IBL Reflections (crucial for metallic, crystal & gold PBR surfaces)
    try {
      const pmrem = new THREE.PMREMGenerator(this.renderer);
      const roomEnv = new RoomEnvironment();
      this.envRenderTarget = pmrem.fromScene(roomEnv, 0.04);
      this.scene.environment = this.envRenderTarget.texture;
      this.scene.environmentIntensity = 0.72;
      roomEnv.dispose();
      pmrem.dispose();
    } catch {
      // Fallback safely if PMREM isn't supported
    }

    // 4. Particle Group
    this.particleGroup = new THREE.Group();
    this.scene.add(this.particleGroup);

    // 5. Initialize Player Physics State
    this.lastCheckpointPos = new THREE.Vector3(...level.spawnPoint);
    this.playerPhysics = {
      position: new THREE.Vector3(...level.spawnPoint),
      velocity: new THREE.Vector3(0, 0, 0),
      rotationY: 0,
      isGrounded: true,
      isFlapping: false,
      isSprinting: false,
      flapsRemaining: 4,
      maxFlaps: 4,
      lastGroundedTime: 0,
      crumblingStates: {},
      activeSwitches: {},
      activeMovingPlatformId: null,
    };

    // 6. Setup Lighting & World
    this.setupLighting();
    this.loadLevel(level);

    // 7. Event Listeners
    this.setupEventListeners();

    // 8. Start Loop
    this.startTime = performance.now();
    this.clock.start();
    this.loop();
  }

  private setupLighting() {
    this.hemiLight = new THREE.HemisphereLight(this.currentLevel.skyColorTop, this.currentLevel.fogColor, 0.65);
    this.scene.add(this.hemiLight);

    this.dirLight = new THREE.DirectionalLight(this.currentLevel.sunColor, 1.35);
    this.dirLight.position.set(40, 60, 30);
    this.dirLight.castShadow = this.renderer.shadowMap.enabled;
    if (this.renderer.shadowMap.enabled) {
      this.dirLight.shadow.mapSize.width = 2048;
      this.dirLight.shadow.mapSize.height = 2048;
      this.dirLight.shadow.camera.near = 0.5;
      this.dirLight.shadow.camera.far = 200;
      const d = 50;
      this.dirLight.shadow.camera.left = -d;
      this.dirLight.shadow.camera.right = d;
      this.dirLight.shadow.camera.top = d;
      this.dirLight.shadow.camera.bottom = -d;
      this.dirLight.shadow.bias = -0.0004;
      this.dirLight.shadow.normalBias = 0.02;
      this.dirLight.shadow.radius = 2.5;
    }
    this.scene.add(this.dirLight);

    // Cool Rim / Back Fill Light to highlight bevels, springs, and metallic edges
    this.rimLight = new THREE.DirectionalLight('#bae6fd', 0.38);
    this.rimLight.position.set(-35, 25, -40);
    this.scene.add(this.rimLight);

    // Ambient fill
    const ambient = new THREE.AmbientLight(this.currentLevel.ambientColor, 0.35);
    this.scene.add(ambient);
  }

  public loadLevel(level: LevelData) {
    this.currentLevel = level;
    this.isLevelComplete = false;
    this.cornCount = 0;
    this.totalCornInLevel = level.collectibles.length;
    this.startTime = performance.now();
    this.timeElapsed = 0;

    // Clear remote player 3D objects to isolate world/level instances
    this.clearRemotePlayers();

    // Clear old platform & object meshes
    Object.values(this.platformMeshes).forEach((m) => this.scene.remove(m));
    Object.values(this.collectibleMeshes).forEach((m) => this.scene.remove(m));
    Object.values(this.checkpointMeshes).forEach((m) => this.scene.remove(m));
    Object.values(this.hazardMeshes).forEach((m) => this.scene.remove(m));
    if (this.finishMesh) this.scene.remove(this.finishMesh);
    if (this.skyDome) this.scene.remove(this.skyDome);
    if (this.chickenRig) this.scene.remove(this.chickenRig.group);

    this.platformMeshes = {};
    this.collectibleMeshes = {};
    this.checkpointMeshes = {};
    this.hazardMeshes = {};

    // Sky Dome
    this.skyDome = createSkyDome(level.skyColorTop, level.skyColorBottom);
    this.scene.add(this.skyDome);

    // Update Fog and Lighting colors
    if (this.scene.fog) {
      this.scene.fog.color.set(level.fogColor);
    }
    if (this.hemiLight) {
      this.hemiLight.color.set(level.skyColorTop);
      this.hemiLight.groundColor.set(level.fogColor);
    }
    if (this.dirLight) {
      this.dirLight.color.set(level.sunColor);
    }

    // Reset Player position
    this.lastCheckpointPos = new THREE.Vector3(...level.spawnPoint);
    this.playerPhysics.position.copy(this.lastCheckpointPos);
    this.playerPhysics.velocity.set(0, 0, 0);
    this.playerPhysics.rotationY = 0;
    this.playerPhysics.flapsRemaining = 3;
    this.playerPhysics.crumblingStates = {};
    this.playerPhysics.activeSwitches = {};
    this.playerPhysics.activeMovingPlatformId = null;

    // Build Chicken
    this.chickenRig = createRealisticChicken(
      this.settings.skin,
      this.settings.hat || 'none',
      this.settings.costume || 'none',
      this.settings.neckwear || 'none'
    );
    this.chickenRig.group.position.copy(this.playerPhysics.position);
    this.scene.add(this.chickenRig.group);

    // Build Platforms (Multi-part beveled architectural & mechanical 3D blocks)
    for (const plat of level.platforms) {
      const mesh = createPlatformGroup(plat);
      this.scene.add(mesh);
      this.platformMeshes[plat.id] = mesh;
    }

    // Build Collectibles
    for (const c of level.collectibles) {
      c.collected = false;
      const mesh = createCornMesh();
      mesh.position.set(...c.position);
      this.scene.add(mesh);
      this.collectibleMeshes[c.id] = mesh;
    }

    // Build Checkpoints
    for (const cp of level.checkpoints) {
      cp.reached = false;
      const mesh = createCheckpointMesh(false);
      mesh.position.set(...cp.position);
      this.scene.add(mesh);
      this.checkpointMeshes[cp.id] = mesh;
    }

    // Build Hazards (Multi-part mechanical & plasma 3D models)
    for (const haz of level.hazards) {
      const hazGroup = createHazardGroup(haz);
      this.scene.add(hazGroup);
      this.hazardMeshes[haz.id] = hazGroup;
    }

    // Build Finish Portal
    const finishPlatform = level.platforms.find((p) => p.type === 'finish');
    if (finishPlatform) {
      this.finishMesh = createFinishMesh();
      this.finishMesh.position.set(...finishPlatform.position);
      this.scene.add(this.finishMesh);
    }
  }

  // Spawn realistic feather particle burst (zero-allocation cached geometry & material)
  public spawnFeatherBurst(pos: THREE.Vector3, count: number = 10, colorHex: string = '#ffffff') {
    if (!this.sharedFeatherGeom) {
      this.sharedFeatherGeom = new THREE.ConeGeometry(0.08, 0.3, 5);
      this.sharedFeatherGeom.scale(0.3, 1, 0.8);
    }

    let featherMat = this.featherMatCache.get(colorHex);
    if (!featherMat) {
      featherMat = new THREE.MeshBasicMaterial({
        color: colorHex,
        side: THREE.DoubleSide,
      });
      this.featherMatCache.set(colorHex, featherMat);
    }

    // Cap maximum active particles to prevent framerate drops during rapid bounces
    const MAX_PARTICLES = 60;
    while (this.featherParticles.length + count > MAX_PARTICLES && this.featherParticles.length > 0) {
      const oldest = this.featherParticles.shift()!;
      this.particleGroup.remove(oldest.mesh);
    }

    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(this.sharedFeatherGeom, featherMat);
      mesh.position.copy(pos).add(new THREE.Vector3((Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.4));
      mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
      this.particleGroup.add(mesh);

      const vel = new THREE.Vector3(
        (Math.random() - 0.5) * 6,
        Math.random() * 5 + 2,
        (Math.random() - 0.5) * 6
      );

      const rotSpeed = new THREE.Vector3(
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 10
      );

      this.featherParticles.push({
        mesh,
        vel,
        rotSpeed,
        life: 0,
        maxLife: 0.9 + Math.random() * 0.4,
      });
    }
  }

  private respawn() {
    this.deaths += 1;
    this.spawnFeatherBurst(this.playerPhysics.position, 25, '#f87171');
    sounds.playFallDeath();

    // Reset to last reached checkpoint
    this.playerPhysics.position.copy(this.lastCheckpointPos);
    this.playerPhysics.velocity.set(0, 0, 0);
    this.playerPhysics.flapsRemaining = 4;
    this.playerPhysics.activeMovingPlatformId = null;

    // Reset crumbling platforms
    this.playerPhysics.crumblingStates = {};
    for (const plat of this.currentLevel.platforms) {
      if (plat.type === 'crumbling' && this.platformMeshes[plat.id]) {
        this.platformMeshes[plat.id].position.set(...plat.position);
      }
    }

    this.callbacks.onRespawn();
  }

  private setupEventListeners() {
    // Keyboard Controls
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          this.inputState.moveForward = 1;
          break;
        case 'KeyS':
        case 'ArrowDown':
          this.inputState.moveForward = -1;
          break;
        case 'KeyA':
        case 'ArrowLeft':
          this.inputState.moveRight = -1;
          break;
        case 'KeyD':
        case 'ArrowRight':
          this.inputState.moveRight = 1;
          break;
        case 'Space':
          if (!this.inputState.jumpHeld) {
            this.inputState.jump = true;
          }
          this.inputState.jumpHeld = true;
          if (this.playerPhysics.isGrounded) {
            sounds.playJump();
          }
          e.preventDefault();
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
          if (!e.repeat) {
            this.inputState.sprint = !this.inputState.sprint;
          }
          break;
        case 'KeyC':
          // Cluck on demand!
          this.cluck();
          break;
        case 'KeyR':
          this.respawn();
          break;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          if (this.inputState.moveForward === 1) this.inputState.moveForward = 0;
          break;
        case 'KeyS':
        case 'ArrowDown':
          if (this.inputState.moveForward === -1) this.inputState.moveForward = 0;
          break;
        case 'KeyA':
        case 'ArrowLeft':
          if (this.inputState.moveRight === -1) this.inputState.moveRight = 0;
          break;
        case 'KeyD':
        case 'ArrowRight':
          if (this.inputState.moveRight === 1) this.inputState.moveRight = 0;
          break;
        case 'Space':
          this.inputState.jump = false;
          this.inputState.jumpHeld = false;
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
          // Shift toggles sprint mode on/off on each press (no need to hold down)
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    this.cleanupListeners.push(() => window.removeEventListener('keydown', handleKeyDown));
    this.cleanupListeners.push(() => window.removeEventListener('keyup', handleKeyUp));

    // Mouse Controls & Pointer Lock Orbit Camera
    const dom = this.renderer.domElement;

    const handlePointerLockChange = () => {
      if (document.pointerLockElement !== dom) {
        this.lastPointerLockExitTime = performance.now();
      }
    };

    const handlePointerLockError = () => {
      // Gracefully swallow browser pointerlock rate-limit/denial errors
    };

    document.addEventListener('pointerlockchange', handlePointerLockChange);
    document.addEventListener('pointerlockerror', handlePointerLockError);
    this.cleanupListeners.push(() => document.removeEventListener('pointerlockchange', handlePointerLockChange));
    this.cleanupListeners.push(() => document.removeEventListener('pointerlockerror', handlePointerLockError));

    const handleClick = () => {
      if (this.isPaused) return;
      if (document.pointerLockElement !== dom) {
        // Enforce browser cooldown (~1.25s) after exiting pointer lock to prevent DOMException
        const now = performance.now();
        if (now - this.lastPointerLockExitTime >= 1350) {
          try {
            const promise = dom.requestPointerLock?.();
            if (promise && typeof (promise as any).catch === 'function') {
              (promise as any).catch(() => {
                // Silently ignore rejected pointer lock requests
              });
            }
          } catch {
            // Silently ignore synchronous pointer lock exceptions
          }
        }
      }
    };

    dom.addEventListener('click', handleClick);
    this.cleanupListeners.push(() => dom.removeEventListener('click', handleClick));

    const handleMouseDown = (e: MouseEvent) => {
      this.isMouseDown = true;
      this.mousePrevX = e.clientX;
      this.mousePrevY = e.clientY;
    };

    dom.addEventListener('mousedown', handleMouseDown);
    this.cleanupListeners.push(() => dom.removeEventListener('mousedown', handleMouseDown));

    const handleMouseMove = (e: MouseEvent) => {
      const sens = 0.004 * this.settings.cameraSensitivity;

      if (document.pointerLockElement === dom) {
        // Pointer locked direct mouse look (FPS / TPS style)
        this.cameraAngleH -= e.movementX * sens;
        this.cameraAngleV = Math.max(0.05, Math.min(Math.PI / 2.2, this.cameraAngleV + e.movementY * sens));
      } else if (this.isMouseDown) {
        // Drag to rotate
        const dx = e.clientX - this.mousePrevX;
        const dy = e.clientY - this.mousePrevY;
        this.mousePrevX = e.clientX;
        this.mousePrevY = e.clientY;

        this.cameraAngleH -= dx * sens;
        this.cameraAngleV = Math.max(0.05, Math.min(Math.PI / 2.2, this.cameraAngleV + dy * sens));
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    this.cleanupListeners.push(() => window.removeEventListener('mousemove', handleMouseMove));

    const handleMouseUp = () => {
      this.isMouseDown = false;
    };

    window.addEventListener('mouseup', handleMouseUp);
    this.cleanupListeners.push(() => window.removeEventListener('mouseup', handleMouseUp));

    // Mouse wheel zoom
    const handleWheel = (e: WheelEvent) => {
      this.cameraDistance = Math.max(3.2, Math.min(10.0, this.cameraDistance + e.deltaY * 0.005));
      e.preventDefault();
    };

    dom.addEventListener('wheel', handleWheel, { passive: false });
    this.cleanupListeners.push(() => dom.removeEventListener('wheel', handleWheel));

    // Touch support for camera swipe
    let touchStartX = 0;
    let touchStartY = 0;
    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
      }
    };

    dom.addEventListener('touchstart', handleTouchStart);
    this.cleanupListeners.push(() => dom.removeEventListener('touchstart', handleTouchStart));

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        const dx = e.touches[0].clientX - touchStartX;
        const dy = e.touches[0].clientY - touchStartY;
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;

        const sens = 0.006 * this.settings.cameraSensitivity;
        this.cameraAngleH -= dx * sens;
        this.cameraAngleV = Math.max(0.05, Math.min(Math.PI / 2.2, this.cameraAngleV + dy * sens));
      }
    };

    dom.addEventListener('touchmove', handleTouchMove);
    this.cleanupListeners.push(() => dom.removeEventListener('touchmove', handleTouchMove));

    // Window Resize
    const handleResize = () => {
      if (!this.container) return;
      const width = this.container.clientWidth;
      const height = this.container.clientHeight;
      this.camera.aspect = width / height;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(width, height);
    };

    window.addEventListener('resize', handleResize);
    this.cleanupListeners.push(() => window.removeEventListener('resize', handleResize));
  }

  // External control helpers for Mobile UI
  public setMoveInput(forward: number, right: number) {
    this.inputState.moveForward = forward;
    this.inputState.moveRight = right;
  }

  public triggerJump() {
    this.inputState.jump = true;
    this.inputState.jumpHeld = true;
    if (this.playerPhysics.isGrounded) {
      sounds.playJump();
    }
  }

  public releaseJump() {
    this.inputState.jump = false;
    this.inputState.jumpHeld = false;
  }

  public setSprint(sprint: boolean) {
    this.inputState.sprint = sprint;
  }

  public triggerFlap() {
    this.inputState.flap = true;
    this.playerPhysics.groundFlapTimer = 0.55;
    this.playerPhysics.isFlapping = true;
    sounds.playWingFlap();
    this.spawnFeatherBurst(this.playerPhysics.position, 6, '#ffffff');
  }

  public cluck() {
    sounds.playCluck('excited');
    this.playerPhysics.groundFlapTimer = 0.6;
    this.playerPhysics.isFlapping = true;
    sounds.playWingFlap();
    if (this.chickenRig) {
      this.spawnFeatherBurst(this.playerPhysics.position, 6, '#fbbf24');
    }
  }

  private loop = () => {
    this.animFrameId = requestAnimationFrame(this.loop);

    if (this.isPaused) {
      this.renderer.render(this.scene, this.camera);
      return;
    }

    const delta = this.clock.getDelta();
    const time = this.clock.getElapsedTime();

    if (!this.isLevelComplete) {
      this.timeElapsed = (performance.now() - this.startTime) / 1000;
    }

    // 1. Run Physics Simulation with sub-stepping for reliable bounce & platform collisions even on lag spikes
    const clampedDelta = Math.min(delta, 0.05);
    const subSteps = clampedDelta > 0.025 ? 2 : 1;
    const subDt = clampedDelta / subSteps;
    let result = { isDead: false, isCompleted: false };

    const physicsCallbacks = {
      onCollectCorn: (corn: CollectibleDef) => {
        this.cornCount += 1;
        sounds.playCollectCorn();
        this.spawnFeatherBurst(new THREE.Vector3(...corn.position), 8, '#facc15');
        if (this.collectibleMeshes[corn.id]) {
          this.scene.remove(this.collectibleMeshes[corn.id]);
        }
      },
      onReachCheckpoint: (cp: CheckpointDef) => {
        this.lastCheckpointPos = new THREE.Vector3(...cp.position);
        sounds.playCheckpoint();
        this.spawnFeatherBurst(this.lastCheckpointPos, 14, '#22c55e');

        // Update flag & nest visual
        if (this.checkpointMeshes[cp.id]) {
          this.scene.remove(this.checkpointMeshes[cp.id]);
          const updatedMesh = createCheckpointMesh(true);
          updatedMesh.position.set(...cp.position);
          this.scene.add(updatedMesh);
          this.checkpointMeshes[cp.id] = updatedMesh;
        }
      },
      onBounce: () => {
        sounds.playBounce();
        this.spawnFeatherBurst(this.playerPhysics.position, 10, '#ef4444');
      },
      onFlap: () => {
        sounds.playWingFlap();
        this.spawnFeatherBurst(this.playerPhysics.position, 3, '#ffffff');
      },
      onHazardPush: (_hazard: HazardDef, _pushVec: THREE.Vector3) => {
        sounds.playCluck('short');
        sounds.playBounce();
        this.spawnFeatherBurst(this.playerPhysics.position, 8, '#f97316');
      },
      onHazardHit: () => {
        this.respawn();
      },
      onMagneticLaunch: (impulse: THREE.Vector3) => {
        sounds.playBounce();
        sounds.playCluck('short');
        this.spawnFeatherBurst(this.playerPhysics.position, 14, '#38bdf8');
        if (impulse.z > 0) {
          this.spawnFeatherBurst(this.playerPhysics.position, 8, '#a855f7');
        }
      },
      onTeleport: (targetPos: THREE.Vector3) => {
        sounds.playCheckpoint();
        this.spawnFeatherBurst(this.playerPhysics.position, 14, '#a855f7');
        this.spawnFeatherBurst(targetPos, 14, '#38bdf8');
      },
      onSwitchToggle: (_switchId: string, targetId?: string) => {
        sounds.playCollectCorn();
        this.spawnFeatherBurst(this.playerPhysics.position, 12, '#22c55e');
        if (targetId && this.platformMeshes[targetId]) {
          this.spawnFeatherBurst(this.platformMeshes[targetId].position, 12, '#10b981');
        }
      },
      onFinish: () => {
        if (!this.isLevelComplete) {
          this.isLevelComplete = true;
          sounds.playVictory();
          const finalScore = this.cornCount * 50 + Math.max(0, Math.floor((this.currentLevel.targetTimeSeconds - this.timeElapsed) * 20));
          this.callbacks.onVictory(this.timeElapsed, this.cornCount, finalScore);
        }
      },
    };

    for (let step = 0; step < subSteps; step++) {
      const stepTime = time - (subSteps - 1 - step) * subDt;
      result = updatePhysics(
        this.playerPhysics,
        {
          moveForward: this.inputState.moveForward,
          moveRight: this.inputState.moveRight,
          jump: this.inputState.jump,
          jumpHeld: this.inputState.jumpHeld,
          flap: this.inputState.flap,
          sprint: this.inputState.sprint,
          cameraAngle: this.cameraAngleH,
        },
        this.currentLevel,
        subDt,
        stepTime,
        physicsCallbacks
      );

      // Single-frame jump & flap impulse reset immediately after first sub-step
      this.inputState.jump = false;
      this.inputState.flap = false;

      if (result.isDead) {
        this.respawn();
        break;
      }
    }

    // 2. Update Chicken Visuals & Rig Animation
    if (this.chickenRig) {
      this.chickenRig.group.position.copy(this.playerPhysics.position);
      this.chickenRig.group.rotation.y = this.playerPhysics.rotationY;

      const isMoving = this.inputState.moveForward !== 0 || this.inputState.moveRight !== 0;
      animateChicken(this.chickenRig, {
        isMoving,
        isGrounded: this.playerPhysics.isGrounded,
        isFlapping: this.playerPhysics.isFlapping,
        isSprinting: this.inputState.sprint,
        velocity: this.playerPhysics.velocity,
        time,
      });
    }

    // 3. Update Platforms (Moving, Crumbling, Disappearing, Switches, Gravity Lifts)
    for (const plat of this.currentLevel.platforms) {
      const mesh = this.platformMeshes[plat.id];
      if (!mesh) continue;

      // Handle switch-controlled hidden platforms
      if (plat.hidden) {
        const isActivated = !!this.playerPhysics.activeSwitches?.[plat.id];
        mesh.visible = isActivated;
        if (!isActivated) continue;
      }

      if (plat.type === 'moving' && plat.moveOffset && plat.moveSpeed) {
        const cycle = (Math.sin(time * plat.moveSpeed) + 1) / 2;
        mesh.position.set(
          plat.position[0] + plat.moveOffset[0] * cycle,
          plat.position[1] + plat.moveOffset[1] * cycle,
          plat.position[2] + plat.moveOffset[2] * cycle
        );
      } else if (plat.type === 'crumbling') {
        const crState = this.playerPhysics.crumblingStates[plat.id];
        if (crState && crState.timer > 0) {
          if (crState.fell) {
            mesh.position.y -= 15 * delta;
          } else {
            // Shake vibration
            mesh.position.x = plat.position[0] + (Math.random() - 0.5) * 0.15;
            mesh.position.z = plat.position[2] + (Math.random() - 0.5) * 0.15;
          }
        }
      } else if (plat.type === 'disappearing') {
        const period = plat.blinkPeriod || 3.0;
        const offset = plat.blinkOffset || 0;
        const phase = (time + offset) % period;
        const isSolid = phase < period * 0.65;
        const fadeMats = mesh.userData?.fadeMaterials as THREE.Material[] | undefined;
        if (fadeMats) {
          for (const fm of fadeMats) {
            (fm as THREE.MeshStandardMaterial).opacity = isSolid ? 0.92 : 0.14;
          }
        }
        const holoOutline = mesh.getObjectByName('HoloOutline') as THREE.LineSegments | undefined;
        if (holoOutline && holoOutline.material) {
          (holoOutline.material as THREE.LineBasicMaterial).opacity = isSolid ? 0.2 : 0.85;
        }
      } else if (plat.type === 'teleport') {
        const portalRing = mesh.getObjectByName('PortalRing');
        if (portalRing) {
          portalRing.rotation.z = time * 3.0;
        }
      } else if (plat.type === 'conveyor') {
        const rollerA = mesh.getObjectByName('ConveyorRollerA');
        const rollerB = mesh.getObjectByName('ConveyorRollerB');
        if (rollerA) rollerA.rotation.x = time * 6.0;
        if (rollerB) rollerB.rotation.x = time * 6.0;
      } else if (plat.type === 'gravityLift') {
        const gravityBeam = mesh.getObjectByName('GravityBeam');
        if (gravityBeam) {
          gravityBeam.rotation.y = time * 1.5;
        }
        const liftFan = mesh.getObjectByName('LiftFan');
        if (liftFan) {
          liftFan.rotation.y = time * 7.5;
        }
      } else if (plat.type === 'gravityInverter') {
        const invertOrb = mesh.getObjectByName('InvertOrb');
        if (invertOrb) {
          invertOrb.rotation.y = time * 2.2;
          invertOrb.rotation.x = time * 1.4;
        }
      } else if (plat.type === 'superGlide') {
        const glideRing = mesh.getObjectByName('GlideRing');
        const glideAura = mesh.getObjectByName('GlideAura');
        if (glideRing) {
          glideRing.rotation.z = time * 2.0;
        }
        if (glideAura) {
          glideAura.rotation.y = time * 1.2;
        }
      } else if (plat.type === 'antiGravZone') {
        const field = mesh.getObjectByName('AntiGravField');
        if (field) {
          field.rotation.y = time * 0.8;
          field.scale.y = 1.0 + Math.sin(time * 3.0) * 0.08;
        }
      } else if (plat.type === 'jumpBoosterRing') {
        const ring = mesh.getObjectByName('BoosterRing');
        const flare = mesh.getObjectByName('BoosterFlare');
        if (ring) {
          ring.rotation.z = time * 3.0;
        }
        if (flare) {
          flare.scale.setScalar(0.85 + Math.sin(time * 6.0) * 0.18);
          flare.rotation.y = time * 2.5;
        }
      } else if (plat.type === 'rotatingCylinder') {
        const cyl = mesh.getObjectByName('RollingCylinder');
        if (cyl) {
          cyl.rotation.z = time * (plat.rollSpeed || 4.5);
        }
      } else if (plat.type === 'windTunnel') {
        const cone = mesh.getObjectByName('WindCone');
        if (cone) {
          cone.rotation.z = time * 4.0;
        }
      }
    }

    // 4. Update Collectibles Animation (Spin & Float)
    for (const [id, mesh] of Object.entries(this.collectibleMeshes)) {
      mesh.rotation.y = time * 2.5;
      mesh.position.y = this.currentLevel.collectibles.find((c) => c.id === id)?.position[1]! + Math.sin(time * 3 + parseFloat(id.replace(/\D/g, '') || '0')) * 0.15;
    }

    // 4b. Update Remote Multiplayer Chickens (Lerp & Rig Animation)
    for (const [, remote] of this.remoteChickens.entries()) {
      remote.currentPos.lerp(remote.targetPos, Math.min(1, 15 * delta));
      remote.currentRotY = THREE.MathUtils.lerp(remote.currentRotY, remote.targetRotY, Math.min(1, 15 * delta));

      remote.rig.group.position.copy(remote.currentPos);
      remote.rig.group.rotation.y = remote.currentRotY;

      animateChicken(remote.rig, {
        isGrounded: remote.isGrounded,
        isFlapping: remote.isFlapping,
        isMoving: remote.speed > 0.1,
        isSprinting: remote.speed > 10,
        velocity: { x: remote.speed, y: 0, z: 0 },
        time,
      });
    }

    // 5. Update Hazards (Spin blades, hammers, pulsing lasers, orbital saws)
    for (const haz of this.currentLevel.hazards) {
      const mesh = this.hazardMeshes[haz.id];
      if (!mesh) continue;

      if (haz.type === 'spinner') {
        mesh.rotation.y = time * (haz.speed || 2);
      } else if (haz.type === 'swing_hammer') {
        const angle = Math.sin(time * (haz.speed || 2)) * 0.8;
        mesh.rotation.z = angle;
      } else if (haz.type === 'laser_beam') {
        const interval = haz.pulseInterval || 3.0;
        const isActive = (time % interval) < interval * 0.65;
        const laserCore = mesh.getObjectByName('LaserCore');
        if (laserCore) {
          laserCore.visible = isActive;
        }
      } else if (haz.type === 'orbital_saw') {
        const sawArm = mesh.getObjectByName('SawArm');
        if (sawArm) {
          sawArm.rotation.y = time * (haz.speed || 2.5);
        }
      } else if (haz.type === 'crushing_block') {
        const cycle = (Math.sin(time * (haz.speed || 3.0)) + 1) / 2;
        const slamY = -(cycle < 0.35 ? (haz.range || 5.0) * (1 - cycle / 0.35) : 0);
        const crusherBlock = mesh.getObjectByName('CrusherBlock');
        if (crusherBlock) {
          crusherBlock.position.y = slamY;
        }
      } else if (haz.type === 'flame_geyser') {
        const interval = haz.pulseInterval || 3.2;
        const isErupting = (time % interval) < 1.4;
        const flamePlume = mesh.getObjectByName('FlamePlume');
        if (flamePlume) {
          flamePlume.visible = isErupting;
          flamePlume.rotation.y = time * 4.0;
        }
      } else if (haz.type === 'electric_barrier') {
        const arcRing = mesh.getObjectByName('ArcRing');
        const teslaOrb = mesh.getObjectByName('TeslaOrb');
        if (arcRing) {
          arcRing.rotation.z = time * 3.5;
        }
        if (teslaOrb) {
          teslaOrb.scale.setScalar(0.9 + Math.sin(time * 8.0) * 0.15);
        }
      } else if (haz.type === 'shockwave_ring') {
        const waveRing = mesh.getObjectByName('WaveRing');
        if (waveRing) {
          const interval = haz.pulseInterval || 3.0;
          const cycle = (time % interval) / interval;
          const scale = cycle * (haz.range || 6.0);
          waveRing.scale.set(scale, scale, 1);
          const mat = (waveRing as THREE.Mesh).material as THREE.MeshBasicMaterial;
          if (mat) {
            mat.opacity = (1 - cycle) * 0.85;
          }
        }
      } else if (haz.type === 'patrol_blaster') {
        const droneBody = mesh.getObjectByName('DroneBody');
        if (droneBody) {
          const axis = haz.axis || 'x';
          const offset = Math.sin(time * (haz.speed || 2.5)) * (haz.range || 4.0);
          if (axis === 'x') droneBody.position.x = offset;
          else if (axis === 'y') droneBody.position.y = offset;
          else if (axis === 'z') droneBody.position.z = offset;
          droneBody.rotation.y = time * 2.0;
        }
      }
    }

    // 6. Update Finish Arch Animation
    if (this.finishMesh) {
      const trophyEgg = this.finishMesh.getObjectByName('TrophyEgg');
      const ring = this.finishMesh.getObjectByName('FinishRing');
      if (trophyEgg) {
        trophyEgg.rotation.y = time * 1.5;
        trophyEgg.position.y = 2 + Math.sin(time * 2) * 0.2;
      }
      if (ring) {
        ring.rotation.x = time * 2;
        ring.rotation.y = time * 1.5;
      }
    }

    // 7. Update Particles (Feather physics)
    for (let i = this.featherParticles.length - 1; i >= 0; i--) {
      const p = this.featherParticles[i];
      p.life += delta;
      if (p.life >= p.maxLife) {
        this.particleGroup.remove(p.mesh);
        this.featherParticles.splice(i, 1);
        continue;
      }

      // Air flutter & gentle descent
      p.vel.y -= 5 * delta;
      p.mesh.position.addScaledVector(p.vel, delta);
      p.mesh.rotation.x += p.rotSpeed.x * delta;
      p.mesh.rotation.y += p.rotSpeed.y * delta;
      p.mesh.rotation.z += p.rotSpeed.z * delta;

      const progress = p.life / p.maxLife;
      p.mesh.scale.setScalar(1 - progress * 0.5);
    }

    // 8. Update Camera Follow & Orbit
    const playerPos = this.playerPhysics.position;
    const camOffset = new THREE.Vector3(
      -Math.sin(this.cameraAngleH) * Math.cos(this.cameraAngleV) * this.cameraDistance,
      Math.sin(this.cameraAngleV) * this.cameraDistance + 1.2,
      -Math.cos(this.cameraAngleH) * Math.cos(this.cameraAngleV) * this.cameraDistance
    );

    this.targetCameraPos.copy(playerPos).add(camOffset);
    this.targetCameraLookAt.copy(playerPos).add(new THREE.Vector3(0, 0.8, 0));

    this.camera.position.lerp(this.targetCameraPos, 12 * delta);
    this.camera.lookAt(this.targetCameraLookAt);

    // Keep Directional Light centered near player for dynamic shadows
    if (this.dirLight) {
      this.dirLight.position.set(playerPos.x + 30, playerPos.y + 40, playerPos.z + 20);
      this.dirLight.target.position.copy(playerPos);
      this.dirLight.target.updateMatrixWorld();
    }

    // 9. Render Scene
    this.renderer.render(this.scene, this.camera);

    // 10. Send Stats to React HUD
    const speed = Math.sqrt(this.playerPhysics.velocity.x ** 2 + this.playerPhysics.velocity.z ** 2);
    this.callbacks.onStatsUpdate({
      cornCount: this.cornCount,
      totalCorn: this.totalCornInLevel,
      score: this.cornCount * 50,
      deaths: this.deaths,
      flapsRemaining: this.playerPhysics.flapsRemaining,
      maxFlaps: this.playerPhysics.maxFlaps,
      timeElapsed: this.timeElapsed,
      speed,
      isGrounded: this.playerPhysics.isGrounded,
      isFlapping: this.playerPhysics.isFlapping,
      isSprinting: this.inputState.sprint,
    });
  };

  private createNameTagSprite(name: string): THREE.Sprite {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 64;
    const ctx = canvas.getContext('2d')!;

    // Rounded background pill
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.beginPath();
    const r = 20;
    ctx.roundRect ? ctx.roundRect(8, 8, 240, 48, r) : ctx.rect(8, 8, 240, 48);
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Chicken Icon + Name Text
    ctx.font = 'bold 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#f8fafc';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const displayName = name.length > 13 ? name.slice(0, 11) + '..' : name;
    ctx.fillText(`🐔 ${displayName}`, 128, 32);

    const texture = new THREE.CanvasTexture(canvas);
    const mat = new THREE.SpriteMaterial({ map: texture, depthTest: false });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(1.8, 0.45, 1.0);
    sprite.position.set(0, 1.5, 0);
    return sprite;
  }

  public updateRemotePlayer(
    id: string,
    data: {
      name?: string;
      skin?: ChickenSkin;
      hat?: ChickenHat;
      costume?: ChickenCostume;
      neckwear?: ChickenNeckwear;
      position?: [number, number, number];
      rotationY?: number;
      isFlapping?: boolean;
      isGrounded?: boolean;
      speed?: number;
    }
  ) {
    let remote = this.remoteChickens.get(id);

    if (!remote) {
      const skin: ChickenSkin = data.skin || 'white';
      const hat: ChickenHat = data.hat || 'none';
      const costume: ChickenCostume = data.costume || 'none';
      const neckwear: ChickenNeckwear = data.neckwear || 'none';
      const name = data.name || 'Toyuq';

      // Create new chicken rig for this remote player
      const rig = createRealisticChicken(skin, hat, costume, neckwear);
      const nameTag = this.createNameTagSprite(name);
      rig.group.add(nameTag);

      const spawnPos = data.position ? new THREE.Vector3(...data.position) : new THREE.Vector3(0, 2, 0);
      rig.group.position.copy(spawnPos);
      this.scene.add(rig.group);

      remote = {
        rig,
        nameTag,
        targetPos: spawnPos.clone(),
        currentPos: spawnPos.clone(),
        targetRotY: data.rotationY || 0,
        currentRotY: data.rotationY || 0,
        isFlapping: !!data.isFlapping,
        isGrounded: data.isGrounded !== false,
        speed: data.speed || 0,
        name,
        skin,
        hat,
        costume,
        neckwear,
      };
      this.remoteChickens.set(id, remote);
    } else {
      // Determine if skin, hat, costume, neckwear, or name were explicitly provided and changed
      const targetSkin: ChickenSkin = data.skin !== undefined ? data.skin : remote.skin;
      const targetHat: ChickenHat = data.hat !== undefined ? data.hat : remote.hat;
      const targetCostume: ChickenCostume = data.costume !== undefined ? data.costume : remote.costume;
      const targetNeckwear: ChickenNeckwear = data.neckwear !== undefined ? data.neckwear : remote.neckwear;
      const targetName: string = data.name !== undefined ? data.name : remote.name;

      // Check if remote skin, hat, costume, or neckwear changed
      if (
        remote.skin !== targetSkin ||
        remote.hat !== targetHat ||
        remote.costume !== targetCostume ||
        remote.neckwear !== targetNeckwear
      ) {
        const curPos = remote.rig.group.position.clone();
        const curRot = remote.rig.group.rotation.y;
        this.scene.remove(remote.rig.group);

        remote.rig = createRealisticChicken(targetSkin, targetHat, targetCostume, targetNeckwear);
        remote.rig.group.position.copy(curPos);
        remote.rig.group.rotation.y = curRot;
        remote.nameTag = this.createNameTagSprite(targetName);
        remote.rig.group.add(remote.nameTag);
        this.scene.add(remote.rig.group);

        remote.skin = targetSkin;
        remote.hat = targetHat;
        remote.costume = targetCostume;
        remote.neckwear = targetNeckwear;
        remote.name = targetName;
      } else if (data.name !== undefined && remote.name !== data.name) {
        // Name tag only updated
        remote.rig.group.remove(remote.nameTag);
        remote.nameTag = this.createNameTagSprite(data.name);
        remote.rig.group.add(remote.nameTag);
        remote.name = data.name;
      }
    }

    if (data.position) {
      remote.targetPos.set(data.position[0], data.position[1], data.position[2]);
    }
    if (typeof data.rotationY === 'number') {
      remote.targetRotY = data.rotationY;
    }
    if (typeof data.isFlapping === 'boolean') {
      remote.isFlapping = data.isFlapping;
    }
    if (typeof data.isGrounded === 'boolean') {
      remote.isGrounded = data.isGrounded;
    }
    if (typeof data.speed === 'number') {
      remote.speed = data.speed;
    }
  }

  public updateSkin(skin: ChickenSkin) {
    this.updateOutfit({ skin });
  }

  public updateHat(hat: ChickenHat) {
    this.updateOutfit({ hat });
  }

  public updateCostume(costume: ChickenCostume) {
    this.updateOutfit({ costume });
  }

  public updateNeckwear(neckwear: ChickenNeckwear) {
    this.updateOutfit({ neckwear });
  }

  public updateSkinAndHat(skin: ChickenSkin, hat: ChickenHat) {
    this.updateOutfit({ skin, hat });
  }

  public updateOutfit(options: {
    skin?: ChickenSkin;
    hat?: ChickenHat;
    costume?: ChickenCostume;
    neckwear?: ChickenNeckwear;
  }) {
    if (options.skin) this.settings.skin = options.skin;
    if (options.hat !== undefined) this.settings.hat = options.hat;
    if (options.costume !== undefined) this.settings.costume = options.costume;
    if (options.neckwear !== undefined) this.settings.neckwear = options.neckwear;

    if (this.chickenRig) {
      const currentPos = this.chickenRig.group.position.clone();
      const currentRot = this.chickenRig.group.rotation.y;
      this.scene.remove(this.chickenRig.group);
      this.chickenRig = createRealisticChicken(
        this.settings.skin,
        this.settings.hat || 'none',
        this.settings.costume || 'none',
        this.settings.neckwear || 'none'
      );
      this.chickenRig.group.position.copy(currentPos);
      this.chickenRig.group.rotation.y = currentRot;
      this.scene.add(this.chickenRig.group);
      this.spawnFeatherBurst(currentPos, 14);
    }
  }

  public updateSettings(newSettings: Partial<GameSettings>) {
    const outfitChanged =
      (newSettings.skin !== undefined && this.settings.skin !== newSettings.skin) ||
      (newSettings.hat !== undefined && this.settings.hat !== newSettings.hat) ||
      (newSettings.costume !== undefined && this.settings.costume !== newSettings.costume) ||
      (newSettings.neckwear !== undefined && this.settings.neckwear !== newSettings.neckwear);

    Object.assign(this.settings, newSettings);

    if (outfitChanged) {
      this.updateOutfit({
        skin: this.settings.skin,
        hat: this.settings.hat,
        costume: this.settings.costume,
        neckwear: this.settings.neckwear,
      });
    }

    if (newSettings.shadows !== undefined) {
      if (this.dirLight) {
        this.dirLight.castShadow = newSettings.shadows;
      }
      this.renderer.shadowMap.enabled = newSettings.shadows;
    }

    if (newSettings.soundEnabled !== undefined) {
      sounds.setSoundEnabled(newSettings.soundEnabled);
    }
    if (newSettings.musicEnabled !== undefined) {
      sounds.setMusicEnabled(newSettings.musicEnabled);
    }
  }

  public removeRemotePlayer(id: string) {
    const remote = this.remoteChickens.get(id);
    if (remote) {
      this.spawnFeatherBurst(remote.currentPos, 12);
      this.scene.remove(remote.rig.group);
      this.remoteChickens.delete(id);
    }
  }

  public clearRemotePlayers() {
    for (const [, remote] of this.remoteChickens.entries()) {
      this.scene.remove(remote.rig.group);
    }
    this.remoteChickens.clear();
  }

  public triggerRemoteCluck(id: string, position?: [number, number, number]) {
    const remote = this.remoteChickens.get(id);
    const pos = position ? new THREE.Vector3(...position) : remote?.currentPos || this.playerPhysics.position;
    this.spawnFeatherBurst(pos, 8);
    sounds.playCluck();
  }

  public getLocalPlayerPhysicsState() {
    const speed = Math.sqrt(this.playerPhysics.velocity.x ** 2 + this.playerPhysics.velocity.z ** 2);
    return {
      position: [
        parseFloat(this.playerPhysics.position.x.toFixed(2)),
        parseFloat(this.playerPhysics.position.y.toFixed(2)),
        parseFloat(this.playerPhysics.position.z.toFixed(2)),
      ] as [number, number, number],
      rotationY: parseFloat(this.playerPhysics.rotationY.toFixed(2)),
      isFlapping: this.playerPhysics.isFlapping,
      isGrounded: this.playerPhysics.isGrounded,
      speed: parseFloat(speed.toFixed(2)),
      score: this.cornCount * 50,
      corns: this.cornCount,
      checkpoint: 0,
      isFinished: this.isLevelComplete,
      timeElapsed: this.timeElapsed,
    };
  }

  public setPaused(paused: boolean) {
    if (this.isPaused === paused) return;
    this.isPaused = paused;
    if (paused) {
      this.pausedStartTime = performance.now();
      if (document.pointerLockElement) {
        document.exitPointerLock?.();
      }
      this.inputState.moveForward = 0;
      this.inputState.moveRight = 0;
      this.inputState.jump = false;
      this.inputState.jumpHeld = false;
    } else {
      if (this.pausedStartTime > 0) {
        const pauseDuration = performance.now() - this.pausedStartTime;
        this.startTime += pauseDuration;
        this.pausedStartTime = 0;
      }
    }
  }

  public destroy() {
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
    }
    for (const cleanup of this.cleanupListeners) {
      try {
        cleanup();
      } catch {
        // Ignore cleanup errors
      }
    }
    this.cleanupListeners = [];

    if (document.pointerLockElement === this.renderer.domElement) {
      try {
        document.exitPointerLock?.();
      } catch {
        // Ignore exit pointer lock errors
      }
    }

    sounds.stopBGM();
    if (this.envRenderTarget) {
      this.envRenderTarget.dispose();
      this.envRenderTarget = null;
    }
    this.renderer.dispose();
    if (this.container.contains(this.renderer.domElement)) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
