import { string } from "zod";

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
  moveMinX:number;
  moveMaxX:number;
  moveSpeed: number;
  moveDir: number;
  moveAxis?: string;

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
  temporaryGroundChance?: number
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
  // world: { x: number; y: number; prevX: number; prevY: number; vx: number; vy: number; grounded: false; alive: true; expression: "idle"; };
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
  // ─── FREE ──────────────────────────────
  { id: 'default', name: 'Classic', color: '#FF6B35', price: 0 },

  // ─── CHEAP / BASIC (20–40) ─────────────
  { id: 'fire', name: 'Fire', color: '#FF2D2D', price: 20 },
  { id: 'ice', name: 'Ice', color: '#44DDFF', price: 20 },
  { id: 'grass', name: 'Grass', color: '#2ECC71', price: 20 },
  { id: 'sun', name: 'Sun', color: '#F1C40F', price: 20 },

  { id: 'aqua', name: 'Aqua', color: '#1ABC9C', price: 40 },
  { id: 'sky', name: 'Sky', color: '#74B9FF', price: 40 },
  { id: 'mint', name: 'Mint', color: '#55EFC4', price: 40 },

  // ─── NEON / GLOW VIBES (60–120) ─────────
  { id: 'neon-green', name: 'Neon Green', color: '#39FF14', price: 60 },
  { id: 'neon-pink', name: 'Neon Pink', color: '#FF2EFF', price: 60 },
  { id: 'neon-blue', name: 'Neon Blue', color: '#00E5FF', price: 60 },

  { id: 'electric', name: 'Electric', color: '#00FFFF', price: 120 },
  { id: 'toxic', name: 'Toxic', color: '#B6FF00', price: 120 },

  // ─── ELEMENT BALLS (200–350) ────────────
  { id: 'fireball', name: 'Fire Ball', color: '#FF4500', price: 200 },
  { id: 'iceball', name: 'Ice Ball', color: '#AEEFFF', price: 200 },
  { id: 'thunderball', name: 'Thunder Ball', color: '#F9CA24', price: 250 },
  { id: 'poisonball', name: 'Poison Ball', color: '#6AB04C', price: 250 },
  { id: 'lava', name: 'Lava Core', color: '#E17055', price: 350 },

  // ─── DARK / RARE (400–600) ──────────────
  { id: 'shadow', name: 'Shadow', color: '#2D3436', price: 400 },
  { id: 'smoke', name: 'Smoke', color: '#636E72', price: 400 },
  { id: 'blood', name: 'Blood Core', color: '#B71540', price: 500 },

  // ─── LEGENDARY / FLEX (700–800) ─────────
  { id: 'royal', name: 'Royal Orb', color: '#9B59FF', price: 700 },
  { id: 'galaxy', name: 'Galaxy Core', color: '#6C5CE7', price: 750 },
  { id: 'gold', name: 'Golden Core', color: '#FFD700', price: 800 },
  { id: 'diamond', name: 'Diamond Core', color: '#81ECEC', price: 800 },
];

