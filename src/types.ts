export interface LevelData {
  id: string;
  name: string;
  nameAz: string;
  description: string;
  difficulty: 'Asan' | 'Orta' | 'Çətin' | 'Sonsuz' | 'Ekstremal' | 'Usta';
  theme:
    | 'farm'
    | 'sky'
    | 'volcano'
    | 'cyber'
    | 'ice'
    | 'desert'
    | 'space'
    | 'crystalCavern'
    | 'mysticRuins'
    | 'clockwork'
    | 'magma'
    | 'quantum'
    | 'solarForge'
    | 'toxicJungle'
    | 'hyperdimension'
    | 'stormCitadel'
    | 'celestialApex'
    | 'cyberMatrix'
    | 'abyssalVoid'
    | 'volcanicInferno'
    | 'crystalPrism'
    | 'steampunkAirship'
    | 'plasmaReactor'
    | 'nebulaDrift'
    | 'frostbiteGlacier'
    | 'gravityInversionLab'
    | 'chronosCathedral'
    | 'omegaFortress'
    | 'multiverseSummit'
    | 'auroraSanctuary'
    | 'cyberpunkSkyline'
    | 'ancientAtlantis'
    | 'solarEclipseCitadel'
    | 'emeraldDragonLair'
    | 'steampunkSkyDocks'
    | 'blackHoleEventHorizon'
    | 'valhallaSkyPalace'
    | 'quantumSingularityCore'
    | 'infiniteCosmicGenesis'
    | 'thunderstormBastion'
    | 'crystalCaverns'
    | 'magmaVolcanoCore'
    | 'neonCyberGrid'
    | 'timeWarpNexus'
    | 'phantomNebula'
    | 'titanSkyCitadel'
    | 'deepSeaTrench'
    | 'infernoSupernova'
    | 'celestialSanctuary'
    | 'hyperionReactor'
    | 'shadowRealmVoid'
    | 'solarFlareCrown'
    | 'vortexWormhole'
    | 'glitchMatrix'
    | 'dragonHeartForge'
    | 'celestialOlympus'
    | 'darkMatterDomain'
    | 'multiverseOverlord'
    | 'omegaGenesisEternity'
    | 'ultimateGodEmperor';
  skyColorTop: string;
  skyColorBottom: string;
  fogColor: string;
  ambientColor: string;
  sunColor: string;
  platforms: PlatformDef[];
  collectibles: CollectibleDef[];
  checkpoints: CheckpointDef[];
  hazards: HazardDef[];
  spawnPoint: [number, number, number];
  targetTimeSeconds: number;
}

export type PlatformType =
  | 'normal'
  | 'moving'
  | 'bounce'
  | 'crumbling'
  | 'ice'
  | 'speedBoost'
  | 'finish'
  | 'teleport'
  | 'switch'
  | 'disappearing'
  | 'gravityLift'
  | 'conveyor'
  | 'timedGate'
  | 'superGlide'
  | 'magneticRail'
  | 'antiGravZone'
  | 'jumpBoosterRing'
  | 'rotatingCylinder'
  | 'windTunnel'
  | 'rocketBooster'
  | 'iceSlideRamp'
  | 'phaseAccelerator'
  | 'superFeatherPad'
  | 'gravityInverter'
  | 'hyperCannon'
  | 'lightningDashPad'
  | 'blackHoleSling'
  | 'chronoRewindPad'
  | 'energyShieldBumper'
  | 'magmaGeyser';

export interface PlatformDef {
  id: string;
  type: PlatformType;
  position: [number, number, number];
  size: [number, number, number];
  rotation?: [number, number, number];
  color?: string;
  textureType?:
    | 'wood'
    | 'hay'
    | 'stone'
    | 'grass'
    | 'metal'
    | 'bouncePad'
    | 'lavaStone'
    | 'goldenNest'
    | 'iceCrystal'
    | 'sandstone'
    | 'cyberGrid'
    | 'ancientStone'
    | 'neonPlank'
    | 'crystal'
    | 'cosmic'
    | 'magmaCore'
    | 'portal'
    | 'switchActive'
    | 'switchInactive'
    | 'hologram'
    | 'toxicSlime'
    | 'goldRune'
    | 'conveyorBelt'
    | 'quantumMatrix'
    | 'solarPlasma'
    | 'toxicBio'
    | 'celestialGold'
    | 'stormStone'
    | 'cyberMatrixTexture'
    | 'abyssalVoidTexture'
    | 'prismGlass'
    | 'steampunkBrass'
    | 'plasmaEnergy'
    | 'nebulaMist'
    | 'glacialFrost'
    | 'omegaPlating'
    | 'auroraGlow'
    | 'cyberpunkNeon'
    | 'atlantisCoral'
    | 'eclipseObsidian'
    | 'emeraldDragon'
    | 'steampunkGear'
    | 'eventHorizon'
    | 'valhallaGold'
    | 'singularityFlux'
    | 'cosmicGenesis'
    | 'rocketPlating'
    | 'thunderStorm'
    | 'crystalAmethyst'
    | 'magmaInferno'
    | 'neonCircuit'
    | 'timeNexus'
    | 'phantomCosmos'
    | 'titanGold'
    | 'deepAbyss'
    | 'supernovaFlare'
    | 'celestialDiamond'
    | 'hyperionPlasma'
    | 'shadowVoid'
    | 'solarCorona'
    | 'wormholePortal'
    | 'glitchCyber'
    | 'dragonFire'
    | 'olympusMarble'
    | 'darkMatter'
    | 'multiverseCrown'
    | 'omegaEternity'
    | 'ultimateGod'
    | 'cannonPlating'
    | 'lightningGrid';
  // Moving platform parameters
  moveOffset?: [number, number, number];
  moveSpeed?: number;
  moveAxis?: 'x' | 'y' | 'z';
  // Crumbling platform state duration in seconds
  crumbleDelay?: number;
  // Teleport destination
  teleportTarget?: [number, number, number];
  // Switch trigger target platform ID that it toggles
  switchTargetId?: string;
  // Disappearing platform timing
  blinkPeriod?: number;
  blinkOffset?: number;
  // Initial hidden status for switchable platforms
  hidden?: boolean;
  // Conveyor push velocity [x, y, z]
  conveyorVelocity?: [number, number, number];
  // Timed gate active duration in seconds
  gateDuration?: number;
  // Magnetic rail impulse vector [x, y, z]
  magneticImpulse?: [number, number, number];
  // Wind force vector [x, y, z]
  windVector?: [number, number, number];
  // Rolling speed for cylinder
  rollSpeed?: number;
  // Rocket thruster impulse [x, y, z]
  rocketThrust?: [number, number, number];
  // Hyper Cannon parabolic launch impulse [x, y, z]
  cannonLaunchImpulse?: [number, number, number];
  // Lightning Dash forward velocity
  dashVelocity?: number;
  // Black Hole slingshot velocity [x, y, z]
  slingshotVelocity?: [number, number, number];
  // Energy Shield Bumper impulse [x, y, z]
  shieldImpulse?: [number, number, number];
  // Magma Geyser lift speed
  geyserLift?: number;
}

export interface CollectibleDef {
  id: string;
  type: 'corn' | 'golden_egg' | 'feather_boost';
  position: [number, number, number];
  value: number;
  collected?: boolean;
}

export interface CheckpointDef {
  id: string;
  index: number;
  position: [number, number, number];
  reached?: boolean;
}

export interface HazardDef {
  id: string;
  type:
    | 'spinner'
    | 'swing_hammer'
    | 'spike'
    | 'lava_jet'
    | 'laser_beam'
    | 'orbital_saw'
    | 'crushing_block'
    | 'flame_geyser'
    | 'electric_barrier'
    | 'shockwave_ring'
    | 'patrol_blaster';
  position: [number, number, number];
  size: [number, number, number];
  speed?: number;
  axis?: 'x' | 'y' | 'z';
  range?: number;
  pulseInterval?: number;
}

export interface PlayerStats {
  score: number;
  cornCount: number;
  totalCorn: number;
  deaths: number;
  flapsRemaining: number;
  maxFlaps: number;
  currentCheckpoint: number;
  isGrounded: boolean;
  isFlapping: boolean;
  isSprinting: boolean;
  speed: number;
  timeElapsed: number;
  isCompleted: boolean;
  isDead: boolean;
}

export type ChickenSkin =
  | 'white'
  | 'golden'
  | 'black'
  | 'rainbow'
  | 'chick'
  | 'rooster'
  | 'phoenix'
  | 'cyberpunk'
  | 'peacock'
  | 'silver'
  | 'spotted'
  | 'emerald'
  | 'shadow';

export type ChickenHat =
  | 'none'
  | 'engineer'
  | 'crown'
  | 'cowboy'
  | 'viking'
  | 'chef'
  | 'wizard'
  | 'tophat'
  | 'pirate'
  | 'beanie'
  | 'cap'
  | 'party'
  | 'space_helmet'
  | 'ninja_headband'
  | 'sombrero'
  | 'detective'
  | 'aviator'
  | 'graduate'
  | 'beret'
  | 'fedora';

export type ChickenCostume =
  | 'none'
  | 'tuxedo'
  | 'engineer_vest'
  | 'superhero_cape'
  | 'lab_coat'
  | 'leather_jacket'
  | 'hawaiian_shirt'
  | 'royal_mantle'
  | 'wizard_robe'
  | 'armor_plate';

export type ChickenNeckwear =
  | 'none'
  | 'red_tie'
  | 'blue_tie'
  | 'black_tie'
  | 'gold_tie'
  | 'red_bowtie'
  | 'black_bowtie'
  | 'blue_bowtie'
  | 'gold_bowtie'
  | 'rainbow_bowtie'
  | 'emerald_bowtie'
  | 'medallion'
  | 'gold_medallion'
  | 'bell_collar'
  | 'winter_scarf';

export type LanguageCode =
  | 'en'
  | 'tr'
  | 'ru'
  | 'de'
  | 'fr'
  | 'es'
  | 'it'
  | 'pt'
  | 'nl'
  | 'pl'
  | 'uk'
  | 'sv'
  | 'ar'
  | 'fa'
  | 'zh'
  | 'ja'
  | 'ko'
  | 'hi'
  | 'id'
  | 'ka';

export interface GameSettings {
  language: LanguageCode;
  soundEnabled: boolean;
  musicEnabled: boolean;
  volume: number;
  cameraSensitivity: number;
  shadows: boolean;
  highQuality: boolean;
  cameraMode: 'follow' | 'free';
  skin: ChickenSkin;
  hat: ChickenHat;
  costume?: ChickenCostume;
  neckwear?: ChickenNeckwear;
}

export type AppScreen = 'menu' | 'playing' | 'multiplayer_lobby';

export interface RemotePlayerData {
  id: string;
  name: string;
  skin: ChickenSkin;
  hat?: ChickenHat;
  costume?: ChickenCostume;
  neckwear?: ChickenNeckwear;
  position: [number, number, number];
  rotationY: number;
  isFlapping: boolean;
  isGrounded: boolean;
  speed: number;
  score: number;
  corns: number;
  checkpoint: number;
  isFinished: boolean;
  finishTime?: number;
}

export interface RoomSummary {
  id: string;
  name: string;
  levelId: string;
  playersCount: number;
  maxPlayers: number;
  createdAt: number;
}

export interface ChatMessage {
  id: string;
  playerId: string;
  senderName: string;
  text: string;
  timestamp: number;
}

export interface PeerNetworkInfo {
  id: string;
  name: string;
  skin: string;
  ping: number;
  isDirectP2P: boolean;
  channelState: 'connecting' | 'open' | 'closing' | 'closed';
  candidateType?: string;
}

export interface P2PNetworkStats {
  isP2PActive: boolean;
  directPeersCount: number;
  totalPeersCount: number;
  averagePing: number;
  mode: 'p2p_mesh' | 'signaling_relay' | 'disconnected';
}

