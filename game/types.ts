export const PLAYER_SIZE = 30;
export const PLATFORM_HEIGHT = 14;
export const GRAVITY = 1400;
export const JUMP_VELOCITY = -520;
export const MOVE_SPEED = 250;
export const MAX_FALL_SPEED = 800;
export const COIN_SIZE = 16;
export const DECAY_DURATION = 1.0;
export const SPIKE_WIDTH = 14;
export const SPIKE_HEIGHT = 16;
export const SAW_SIZE = 22;

export interface PlayerState {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  grounded: boolean;
  alive: boolean;
  expression: 'idle' | 'falling' | 'death';
}

export interface PlatformData {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  type: 'normal' | 'temporary';
  touched: boolean;
  decayTimer: number;
  visible: boolean;
  opacity: number;
  moving: boolean;
  moveMinY: number;
  moveMaxY: number;
  moveSpeed: number;
  moveDir: number;
}

export interface SpikeData {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  onCeiling: boolean;
}

export interface SawData {
  id: string;
  x: number;
  y: number;
  minY: number;
  maxY: number;
  speed: number;
  size: number;
  direction: number;
  angle: number;
}

export interface CoinData {
  id: string;
  x: number;
  y: number;
  collected: boolean;
}

export interface CheckpointData {
  id: string;
  x: number;
  y: number;
  activated: boolean;
}

export interface Particle {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  opacity: number;
  size: number;
  life: number;
  maxLife: number;
}

export interface InputState {
  left: boolean;
  right: boolean;
  jumpPressed: boolean;
}

export interface Modifiers {
  temporaryGround: boolean;
  jumpDelay: number;
  noFloor: boolean;
  controlsRemapped: boolean;
  controlMap: {
    leftAction: 'left' | 'right' | 'jump';
    rightAction: 'left' | 'right' | 'jump';
    jumpAction: 'left' | 'right' | 'jump';
  };
}

export interface LevelConfig {
  id: number;
  name: string;
  length: number;
  modifiers: Modifiers;
  minGap: number;
  maxGap: number;
  minPlatformWidth: number;
  maxPlatformWidth: number;
  verticalVariation: number;
  coinChance: number;
  checkpointCount: number;
  spikeChance: number;
  sawChance: number;
  movingPlatformChance: number;
  ceilingSpikeChance: number;
}

export interface LevelData {
  platforms: PlatformData[];
  coins: CoinData[];
  checkpoints: CheckpointData[];
  spikes: SpikeData[];
  saws: SawData[];
  spawnX: number;
  spawnY: number;
}

export interface GameWorld {
  player: PlayerState;
  platforms: PlatformData[];
  coins: CoinData[];
  checkpoints: CheckpointData[];
  spikes: SpikeData[];
  saws: SawData[];
  particles: Particle[];
  cameraX: number;
  status: 'warning' | 'playing' | 'dead' | 'completed';
  shakeX: number;
  shakeY: number;
  shakeTimer: number;
  distance: number;
  coinsCollected: number;
  level: number;
  levelLength: number;
  modifiers: Modifiers;
  jumpQueue: { queued: boolean; timer: number };
  lastCheckpoint: { x: number; y: number } | null;
  warningTimer: number;
  skinColor: string;
  gameHeight: number;
}

export interface Skin {
  id: string;
  name: string;
  color: string;
  price: number;
}

export const SKINS: Skin[] = [
  { id: 'default', name: 'Classic', color: '#FF6B35', price: 0 },
  { id: 'fire', name: 'Fire', color: '#FF2D2D', price: 50 },
  { id: 'ice', name: 'Ice', color: '#44DDFF', price: 75 },
  { id: 'neon', name: 'Neon', color: '#39FF14', price: 100 },
  { id: 'royal', name: 'Royal', color: '#9B59FF', price: 150 },
  { id: 'gold', name: 'Gold', color: '#FFD700', price: 200 },
  { id: 'shadow', name: 'Shadow', color: '#4A4A4A', price: 250 },
  { id: 'bubble', name: 'Bubble', color: '#FF69B4', price: 300 },
];
