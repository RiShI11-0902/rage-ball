import {
  PlayerState, PlatformData, CoinData, CheckpointData, Particle,
  InputState, LevelConfig, LevelData, GameWorld, Modifiers,
  GRAVITY, JUMP_VELOCITY, MOVE_SPEED, MAX_FALL_SPEED,
  PLAYER_SIZE, PLATFORM_HEIGHT, COIN_SIZE, DECAY_DURATION,
} from './types';
import { hasActiveModifiers } from './levels';

let _id = 0;
function uid(p: string) { return `${p}${_id++}`; }

export function generateLevel(config: LevelConfig, gameHeight: number): LevelData {
  _id = 0;
  const platforms: PlatformData[] = [];
  const coins: CoinData[] = [];
  const checkpoints: CheckpointData[] = [];

  const spawnY = gameHeight * 0.6;

  platforms.push({
    id: uid('s'), x: 0, y: spawnY, width: 160, height: PLATFORM_HEIGHT,
    type: 'normal', touched: false, decayTimer: 0, visible: true, opacity: 1,
  });

  let cx = 160;
  let cy = spawnY;

  while (cx < config.length - 200) {
    const gap = config.minGap + Math.random() * (config.maxGap - config.minGap);
    cx += gap;
    const yDelta = (Math.random() - 0.45) * config.verticalVariation;
    cy += yDelta;
    cy = Math.max(70, Math.min(gameHeight - 55, cy));
    const w = config.minPlatformWidth + Math.random() * (config.maxPlatformWidth - config.minPlatformWidth);

    platforms.push({
      id: uid('p'), x: cx, y: cy, width: w, height: PLATFORM_HEIGHT,
      type: config.modifiers.temporaryGround ? 'temporary' : 'normal',
      touched: false, decayTimer: 0, visible: true, opacity: 1,
    });

    if (Math.random() < config.coinChance) {
      coins.push({ id: uid('c'), x: cx + w / 2, y: cy - 32, collected: false });
    }
    cx += w;
  }

  platforms.push({
    id: uid('e'), x: config.length - 160, y: gameHeight * 0.6, width: 160,
    height: PLATFORM_HEIGHT, type: 'normal', touched: false, decayTimer: 0,
    visible: true, opacity: 1,
  });

  if (!config.modifiers.noFloor) {
    const segs = Math.ceil(config.length / 250);
    for (let i = 0; i < segs; i++) {
      platforms.push({
        id: uid('f'), x: i * 250, y: gameHeight - PLATFORM_HEIGHT, width: 252,
        height: PLATFORM_HEIGHT, type: 'normal', touched: false, decayTimer: 0,
        visible: true, opacity: 1,
      });
    }
  }

  const interval = config.length / (config.checkpointCount + 1);
  for (let i = 1; i <= config.checkpointCount; i++) {
    const cpX = interval * i;
    let nearest = platforms[0];
    let nd = Infinity;
    for (const p of platforms) {
      if (p.id.startsWith('f')) continue;
      const d = Math.abs(p.x + p.width / 2 - cpX);
      if (d < nd) { nd = d; nearest = p; }
    }
    checkpoints.push({
      id: uid('k'), x: nearest.x + nearest.width / 2, y: nearest.y - 36, activated: false,
    });
  }

  return { platforms, coins, checkpoints, spawnX: 80, spawnY: spawnY - PLAYER_SIZE / 2 - 2 };
}

export function createWorld(config: LevelConfig, gameHeight: number, skinColor: string): GameWorld {
  const ld = generateLevel(config, gameHeight);
  return {
    player: {
      x: ld.spawnX, y: ld.spawnY, prevX: ld.spawnX, prevY: ld.spawnY,
      vx: 0, vy: 0, grounded: false, alive: true, expression: 'idle',
    },
    platforms: ld.platforms, coins: ld.coins, checkpoints: ld.checkpoints,
    particles: [], cameraX: 0,
    status: hasActiveModifiers(config.modifiers) ? 'warning' : 'playing',
    shakeX: 0, shakeY: 0, shakeTimer: 0,
    distance: 0, coinsCollected: 0,
    level: config.id, levelLength: config.length,
    modifiers: config.modifiers,
    jumpQueue: { queued: false, timer: 0 },
    lastCheckpoint: null,
    warningTimer: hasActiveModifiers(config.modifiers) ? 3 : 0,
    skinColor, gameHeight,
  };
}

export function tickWorld(world: GameWorld, input: InputState, dt: number): {
  died: boolean; completed: boolean; coinsGained: number;
} {
  if (world.status === 'warning') {
    world.warningTimer -= dt;
    if (world.warningTimer <= 0) world.status = 'playing';
    return { died: false, completed: false, coinsGained: 0 };
  }

  if (world.status !== 'playing') {
    updateParticles(world.particles, dt);
    updateShake(world, dt);
    return { died: false, completed: false, coinsGained: 0 };
  }

  const p = world.player;
  let coinsGained = 0;

  let mLeft = input.left;
  let mRight = input.right;
  let mJump = input.jumpPressed;

  if (world.modifiers.controlsRemapped) {
    const cm = world.modifiers.controlMap;
    mLeft = cm.leftAction === 'left' ? input.left :
            cm.leftAction === 'right' ? input.right : input.jumpPressed;
    mRight = cm.rightAction === 'right' ? input.right :
             cm.rightAction === 'left' ? input.left : input.jumpPressed;
    mJump = cm.jumpAction === 'jump' ? input.jumpPressed :
            cm.jumpAction === 'left' ? input.left : input.right;
  }

  if (mLeft && !mRight) p.vx = -MOVE_SPEED;
  else if (mRight && !mLeft) p.vx = MOVE_SPEED;
  else p.vx = 0;

  if (world.modifiers.jumpDelay > 0) {
    if (mJump && !world.jumpQueue.queued) {
      world.jumpQueue.queued = true;
      world.jumpQueue.timer = 0;
    }
    if (world.jumpQueue.queued) {
      world.jumpQueue.timer += dt;
      if (world.jumpQueue.timer >= world.modifiers.jumpDelay) {
        if (p.grounded) { p.vy = JUMP_VELOCITY; p.grounded = false; }
        world.jumpQueue.queued = false;
      }
    }
  } else {
    if (mJump && p.grounded) { p.vy = JUMP_VELOCITY; p.grounded = false; }
  }

  p.vy += GRAVITY * dt;
  if (p.vy > MAX_FALL_SPEED) p.vy = MAX_FALL_SPEED;

  p.prevX = p.x;
  p.prevY = p.y;
  p.x += p.vx * dt;
  p.y += p.vy * dt;

  if (p.x < PLAYER_SIZE / 2) p.x = PLAYER_SIZE / 2;

  p.grounded = false;
  const hs = PLAYER_SIZE / 2;

  for (const pl of world.platforms) {
    if (!pl.visible) continue;
    const pL = p.x - hs, pR = p.x + hs;
    const pB = p.y + hs, prevB = p.prevY + hs;
    if (pR <= pl.x || pL >= pl.x + pl.width) continue;
    if (prevB <= pl.y + 2 && pB >= pl.y && p.vy >= 0) {
      p.y = pl.y - hs;
      p.vy = 0;
      p.grounded = true;
      if (pl.type === 'temporary' && !pl.touched) {
        pl.touched = true;
        pl.decayTimer = 0;
      }
      break;
    }
  }

  p.expression = p.grounded ? 'idle' : (p.vy > 80 ? 'falling' : 'idle');

  for (const c of world.coins) {
    if (c.collected) continue;
    const dx = p.x - c.x, dy = p.y - c.y;
    if (dx * dx + dy * dy < ((PLAYER_SIZE + COIN_SIZE) / 2) ** 2) {
      c.collected = true;
      coinsGained++;
      addCoinParticles(world.particles, c.x, c.y);
    }
  }

  for (const cp of world.checkpoints) {
    if (cp.activated) continue;
    if (Math.abs(p.x - cp.x) < 28 && Math.abs(p.y - cp.y) < 38) {
      cp.activated = true;
      world.lastCheckpoint = { x: cp.x, y: cp.y - PLAYER_SIZE };
      addCheckpointParticles(world.particles, cp.x, cp.y);
    }
  }

  world.distance = Math.max(world.distance, p.x);

  if (p.y > world.gameHeight + 60) {
    p.alive = false;
    p.expression = 'death';
    world.status = 'dead';
    world.shakeTimer = 0.3;
    world.particles.push(...deathParticles(p.x, Math.min(p.y, world.gameHeight), world.skinColor));
    return { died: true, completed: false, coinsGained };
  }

  if (p.x >= world.levelLength - 80) {
    world.status = 'completed';
    return { died: false, completed: true, coinsGained };
  }

  for (const pl of world.platforms) {
    if (pl.type === 'temporary' && pl.touched && pl.visible) {
      pl.decayTimer += dt;
      pl.opacity = Math.max(0, 1 - pl.decayTimer / DECAY_DURATION);
      if (pl.decayTimer >= DECAY_DURATION) pl.visible = false;
    }
  }

  updateParticles(world.particles, dt);
  updateShake(world, dt);

  return { died: false, completed: false, coinsGained };
}

function updateParticles(particles: Particle[], dt: number) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const pp = particles[i];
    pp.life += dt;
    if (pp.life >= pp.maxLife) { particles.splice(i, 1); continue; }
    pp.x += pp.vx * dt;
    pp.y += pp.vy * dt;
    pp.vy += GRAVITY * 0.3 * dt;
    pp.opacity = Math.max(0, 1 - pp.life / pp.maxLife);
  }
}

function updateShake(world: GameWorld, dt: number) {
  if (world.shakeTimer > 0) {
    world.shakeTimer -= dt;
    world.shakeX = (Math.random() - 0.5) * 10;
    world.shakeY = (Math.random() - 0.5) * 10;
  } else {
    world.shakeX = 0;
    world.shakeY = 0;
  }
}

function deathParticles(x: number, y: number, color: string): Particle[] {
  const ps: Particle[] = [];
  for (let i = 0; i < 14; i++) {
    const a = (Math.PI * 2 * i) / 14;
    const sp = 80 + Math.random() * 180;
    ps.push({
      id: uid('d'), x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 120,
      color: [color, '#FF4444', '#FFD700', '#FF0066'][Math.floor(Math.random() * 4)],
      opacity: 1, size: 3 + Math.random() * 5, life: 0, maxLife: 0.5 + Math.random() * 0.4,
    });
  }
  return ps;
}

function addCoinParticles(particles: Particle[], x: number, y: number) {
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI * 2 * i) / 6;
    particles.push({
      id: uid('g'), x, y, vx: Math.cos(a) * 70, vy: Math.sin(a) * 70 - 40,
      color: '#FFD700', opacity: 1, size: 3, life: 0, maxLife: 0.35,
    });
  }
}

function addCheckpointParticles(particles: Particle[], x: number, y: number) {
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI * 2 * i) / 8;
    particles.push({
      id: uid('h'), x, y, vx: Math.cos(a) * 90, vy: Math.sin(a) * 90 - 50,
      color: '#00FF88', opacity: 1, size: 3.5, life: 0, maxLife: 0.5,
    });
  }
}

export function respawnAtCheckpoint(world: GameWorld) {
  if (!world.lastCheckpoint) return;
  world.player.x = world.lastCheckpoint.x;
  world.player.y = world.lastCheckpoint.y;
  world.player.vx = 0;
  world.player.vy = 0;
  world.player.grounded = false;
  world.player.alive = true;
  world.player.expression = 'idle';
  world.status = 'playing';
  world.shakeTimer = 0;
  world.shakeX = 0;
  world.shakeY = 0;
  world.particles = [];
  world.jumpQueue = { queued: false, timer: 0 };
}

export function restartLevel(world: GameWorld, config: LevelConfig) {
  const ld = generateLevel(config, world.gameHeight);
  world.player = {
    x: ld.spawnX, y: ld.spawnY, prevX: ld.spawnX, prevY: ld.spawnY,
    vx: 0, vy: 0, grounded: false, alive: true, expression: 'idle',
  };
  world.platforms = ld.platforms;
  world.coins = ld.coins;
  world.checkpoints = ld.checkpoints;
  world.particles = [];
  world.cameraX = 0;
  world.status = 'playing';
  world.distance = 0;
  world.coinsCollected = 0;
  world.lastCheckpoint = null;
  world.shakeTimer = 0;
  world.shakeX = 0;
  world.shakeY = 0;
  world.jumpQueue = { queued: false, timer: 0 };
}
