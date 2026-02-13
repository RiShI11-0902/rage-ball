import {
  PlayerState,
  PlatformData,
  CoinData,
  CheckpointData,
  Particle,
  SpikeData,
  SawData,
  InputState,
  LevelConfig,
  LevelData,
  GameWorld,
  Modifiers,
  GRAVITY,
  JUMP_VELOCITY,
  MOVE_SPEED,
  MAX_FALL_SPEED,
  PLAYER_SIZE,
  PLATFORM_HEIGHT,
  COIN_SIZE,
  DECAY_DURATION,
  SPIKE_WIDTH,
  SPIKE_HEIGHT,
  SAW_SIZE,
} from "./types";
import { hasActiveModifiers } from "./levels";
type MoveAxis = "x" | "y";

let _id = 0;
function uid(p: string) {
  return `${p}${_id++}`;
}

const MAX_JUMP_DISTANCE =
  ((MOVE_SPEED * Math.abs(JUMP_VELOCITY)) / GRAVITY) * 0.85;

function makePlatform(
  id: string,
  x: number,
  y: number,
  w: number,
  type: "normal" | "temporary",
  moving: boolean,
  moveRange: number,
  moveSpeed: number,
  moveAxis: MoveAxis,
): PlatformData {
  return {
    id,
    x,
    y,
    width: w,
    height: PLATFORM_HEIGHT,
    type,
    touched: false,
    decayTimer: 0,
    visible: true,
    opacity: 1,
    moving,
    moveMinX: moving && moveAxis === "x" ? x - moveRange : x,
    moveMaxX: moving && moveAxis === "x" ? x + moveRange : x,
    moveMinY: moving && moveAxis === "y" ? y - moveRange : y,
    moveMaxY: moving && moveAxis === "y" ? y + moveRange : y,
    moveSpeed: moving ? moveSpeed : 0,
    moveDir: moving ? 1 : 0,
    moveAxis,
  };
}

export function generateLevel(
  config: LevelConfig,
  gameHeight: number,
): LevelData {
  _id = 0;
  const platforms: PlatformData[] = [];
  const coins: CoinData[] = [];
  const checkpoints: CheckpointData[] = [];
  const spikes: SpikeData[] = [];
  const saws: SawData[] = [];

  const spawnY = gameHeight * 0.6;

  const isMoving = Math.random() < config.movingPlatformChance;

  const moveAxis: MoveAxis = isMoving ? (Math.random() < 0.5 ? "x" : "y") : "y"; // value doesn't matter if not movingr

  platforms.push(
    makePlatform(uid("s"), 0, spawnY, 140, "normal", false, 0, 0, moveAxis),
  );

  let cx = 140;
  let cy = spawnY;
  let platIndex = 0;

  while (cx < config.length - 200) {
    const gap = config.minGap + Math.random() * (config.maxGap - config.minGap);
    cx += gap;
    const yDelta = (Math.random() - 0.45) * config.verticalVariation;
    cy += yDelta;
    cy = Math.max(70, Math.min(gameHeight - 55, cy));
    // const w =
    //   config.minPlatformWidth +
    //   Math.random() * (config.maxPlatformWidth - config.minPlatformWidth);

    const maxWidthAllowed = Math.min(
      config.maxPlatformWidth,
      MAX_JUMP_DISTANCE - gap - PLAYER_SIZE * 0.5,
    );

    const safeMaxWidth = Math.max(config.minPlatformWidth, maxWidthAllowed);

    const w =
      config.minPlatformWidth +
      Math.random() * (safeMaxWidth - config.minPlatformWidth);

    const isMoving = Math.random() < config.movingPlatformChance;

    const moveAxis: MoveAxis = isMoving
      ? Math.random() < 0.5
        ? "x"
        : "y"
      : "y"; // value doesn't matter if not moving

    const moveRange = 25 + Math.random() * 35;
    const moveSpeed = 40 + Math.random() * 50;

    // const platType = config.modifiers.temporaryGround ? 'temporary' : 'normal';
    const platType =
      config.modifiers.temporaryGround &&
      Math.random() < (config.temporaryGroundChance ?? 0.25)
        ? "temporary"
        : "normal";

    platforms.push(
      makePlatform(
        uid("p"),
        cx,
        cy,
        w,
        platType,
        isMoving,
        moveRange,
        moveSpeed,
        moveAxis,
      ),
    );

    if (Math.random() < config.spikeChance && w > 50) {
      const numSpikes =
        1 + Math.floor(Math.random() * Math.min(3, Math.floor(w / 30)));
      const spacing = w / (numSpikes + 1);
      for (let si = 0; si < numSpikes; si++) {
        const sx = cx + spacing * (si + 1) - SPIKE_WIDTH / 2;
        spikes.push({
          id: uid("sp"),
          x: sx,
          y: cy - SPIKE_HEIGHT,
          width: SPIKE_WIDTH,
          height: SPIKE_HEIGHT,
          onCeiling: false,
        });
      }
    }

    if (Math.random() < config.ceilingSpikeChance && platIndex > 2) {
      const csx = cx + Math.random() * (w - SPIKE_WIDTH);
      spikes.push({
        id: uid("cs"),
        x: csx,
        y: 10 + Math.random() * 40,
        width: SPIKE_WIDTH,
        height: SPIKE_HEIGHT,
        onCeiling: true,
      });
    }

    if (Math.random() < config.sawChance && platIndex > 0) {
      const sawX = cx - gap / 2;
      const sawMinY = Math.min(cy, spawnY) - 30;
      const sawMaxY = Math.max(cy, spawnY) + 30;
      const clampedMin = Math.max(50, sawMinY);
      const clampedMax = Math.min(gameHeight - 30, sawMaxY);
      if (clampedMax - clampedMin > 40) {
        saws.push({
          id: uid("sw"),
          x: sawX,
          y: (clampedMin + clampedMax) / 2,
          minY: clampedMin,
          maxY: clampedMax,
          speed: 60 + Math.random() * 80,
          size: SAW_SIZE,
          direction: Math.random() > 0.5 ? 1 : -1,
          angle: 0,
        });
      }
    }

    if (Math.random() < config.coinChance) {
      let coinY = cy - 34;
      const hasSpikeHere = spikes.some(
        (s) =>
          !s.onCeiling &&
          Math.abs(s.x + s.width / 2 - (cx + w / 2)) < 20 &&
          Math.abs(s.y - coinY) < 20,
      );
      if (!hasSpikeHere) {
        coins.push({ id: uid("c"), x: cx + w / 2, y: coinY, collected: false });
      }
    }

    cx += w;
    platIndex++;
  }

  platforms.push(
    makePlatform(
      uid("e"),
      config.length - 140,
      gameHeight * 0.6,
      140,
      "normal",
      false,
      0,
      0,
      "y",
    ),
  );

  if (!config.modifiers.noFloor) {
    const segs = Math.ceil(config.length / 250);
    for (let i = 0; i < segs; i++) {
      platforms.push(
        makePlatform(
          uid("f"),
          i * 250,
          gameHeight - PLATFORM_HEIGHT,
          252,
          "normal",
          false,
          0,
          0,
          "y",
        ),
      );
    }

    if (config.spikeChance > 0) {
      for (
        let fx = 300;
        fx < config.length - 300;
        fx += 180 + Math.random() * 220
      ) {
        if (Math.random() < config.spikeChance * 0.6) {
          const numFloorSpikes = 1 + Math.floor(Math.random() * 2);
          for (let fi = 0; fi < numFloorSpikes; fi++) {
            spikes.push({
              id: uid("fs"),
              x: fx + fi * (SPIKE_WIDTH + 4),
              y: gameHeight - PLATFORM_HEIGHT - SPIKE_HEIGHT,
              width: SPIKE_WIDTH,
              height: SPIKE_HEIGHT,
              onCeiling: false,
            });
          }
        }
      }
    }
  }

  const interval = config.length / (config.checkpointCount + 1);
  for (let i = 1; i <= config.checkpointCount; i++) {
    const cpX = interval * i;
    let nearest = platforms[0];
    let nd = Infinity;
    for (const p of platforms) {
      if (p.id.startsWith("f")) continue;
      const d = Math.abs(p.x + p.width / 2 - cpX);
      if (d < nd) {
        nd = d;
        nearest = p;
      }
    }
    checkpoints.push({
      id: uid("k"),
      x: nearest.x + nearest.width / 2,
      y: nearest.y - 36,
      activated: false,
    });
  }

  return {
    platforms,
    coins,
    checkpoints,
    spikes,
    saws,
    spawnX: 70,
    spawnY: spawnY - PLAYER_SIZE / 2 - 2,
  };
}

export function createWorld(
  config: LevelConfig,
  gameHeight: number,
  skinColor: string,
): GameWorld {
  const ld = generateLevel(config, gameHeight);
  return {
    player: {
      x: ld.spawnX,
      y: ld.spawnY,
      prevX: ld.spawnX,
      prevY: ld.spawnY,
      vx: 0,
      vy: 0,
      grounded: false,
      alive: true,
      expression: "idle",
    },
    platforms: ld.platforms,
    coins: ld.coins,
    checkpoints: ld.checkpoints,
    spikes: ld.spikes,
    saws: ld.saws,
    particles: [],
    cameraX: 0,
    status: hasActiveModifiers(config.modifiers) ? "warning" : "playing",
    shakeX: 0,
    shakeY: 0,
    shakeTimer: 0,
    distance: 0,
    coinsCollected: 0,
    level: config.id,
    levelLength: config.length,
    modifiers: config.modifiers,
    jumpQueue: { queued: false, timer: 0 },
    lastCheckpoint: null,
    warningTimer: hasActiveModifiers(config.modifiers) ? 3 : 0,
    skinColor,
    gameHeight,

  };
}

export function tickWorld(
  world: GameWorld,
  input: InputState,
  dt: number,
): {
  died: boolean;
  completed: boolean;
  coinsGained: number;
} {
  if (world.status === "warning") {
    world.warningTimer -= dt;
    if (world.warningTimer <= 0) world.status = "playing";
    return { died: false, completed: false, coinsGained: 0 };
  }

  if (world.status !== "playing") {
    updateParticles(world.particles, dt);
    updateShake(world, dt);
    updateSaws(world.saws, dt);
    return { died: false, completed: false, coinsGained: 0 };
  }

  const p = world.player;
  let coinsGained = 0;

  // 1️⃣ Move moving platforms and store their delta
  const platformDeltas = new Map<PlatformData, { dx: number; dy: number }>();
  for (const pl of world.platforms) {
    if (!pl.moving || !pl.visible) continue;

    const prevX = pl.x;
    const prevY = pl.y;

    if (pl.moveAxis === "x") {
      pl.x += pl.moveSpeed * pl.moveDir * dt;
      if (pl.x <= pl.moveMinX) pl.moveDir = 1;
      if (pl.x >= pl.moveMaxX) pl.moveDir = -1;
    }

    if (pl.moveAxis === "y") {
      pl.y += pl.moveSpeed * pl.moveDir * dt;
      if (pl.y <= pl.moveMinY) pl.moveDir = 1;
      if (pl.y >= pl.moveMaxY) pl.moveDir = -1;
    }

    platformDeltas.set(pl, { dx: pl.x - prevX, dy: pl.y - prevY });
  }

  // 2️⃣ Handle player input
  let mLeft = input.left;
  let mRight = input.right;
  let mJump = input.jumpPressed;

  if (world.modifiers.controlsRemapped) {
    const cm = world.modifiers.controlMap;
    mLeft =
      cm.leftAction === "left"
        ? input.left
        : cm.leftAction === "right"
          ? input.right
          : input.jumpPressed;
    mRight =
      cm.rightAction === "right"
        ? input.right
        : cm.rightAction === "left"
          ? input.left
          : input.jumpPressed;
    mJump =
      cm.jumpAction === "jump"
        ? input.jumpPressed
        : cm.jumpAction === "left"
          ? input.left
          : input.right;
  }

  p.vx = mLeft && !mRight ? -MOVE_SPEED : mRight && !mLeft ? MOVE_SPEED : 0;

  if (world.modifiers.jumpDelay > 0) {
    if (mJump && !world.jumpQueue.queued) {
      world.jumpQueue.queued = true;
      world.jumpQueue.timer = 0;
    }
    if (world.jumpQueue.queued) {
      world.jumpQueue.timer += dt;
      if (world.jumpQueue.timer >= world.modifiers.jumpDelay && p.grounded) {
        p.vy = JUMP_VELOCITY;
        p.grounded = false;
        world.jumpQueue.queued = false;
      }
    }
  } else if (mJump && p.grounded) {
    p.vy = JUMP_VELOCITY;
    p.grounded = false;
  }

  // 3️⃣ Apply gravity
  p.vy += GRAVITY * dt;
  if (p.vy > MAX_FALL_SPEED) p.vy = MAX_FALL_SPEED;

  // 4️⃣ Move player
  p.prevX = p.x;
  p.prevY = p.y;
  p.x += p.vx * dt;
  p.y += p.vy * dt;

  if (p.x < PLAYER_SIZE / 2) p.x = PLAYER_SIZE / 2;

  // 5️⃣ Platform collisions
  const hs = PLAYER_SIZE / 2;
  let landedPlatform: PlatformData | null = null;
  p.grounded = false;

  for (const pl of world.platforms) {
    if (!pl.visible) continue;

    const pL = p.x - hs,
      pR = p.x + hs;
    const pB = p.y + hs,
      prevB = p.prevY + hs;

    if (pR <= pl.x || pL >= pl.x + pl.width) continue;

    if (pR <= pl.x || pL >= pl.x + pl.width) continue;

    const normalLanding = prevB <= pl.y + 4 && pB >= pl.y && p.vy >= 0;

    const alreadyStanding = Math.abs(prevB - pl.y) <= 6 && p.vy >= 0;

    if (normalLanding || alreadyStanding) {
      p.y = pl.y - hs;
      p.vy = 0;
      p.grounded = true;
      landedPlatform = pl;

      if (pl.type === "temporary" && !pl.touched) {
        pl.touched = true;
        pl.decayTimer = 0;
      }

      break;
    }

    if (prevB <= pl.y + 4 && pB >= pl.y && p.vy >= 0) {
      p.y = pl.y - hs;
      p.vy = 0;
      p.grounded = true;
      landedPlatform = pl;

      if (pl.type === "temporary" && !pl.touched) {
        pl.touched = true;
        pl.decayTimer = 0;
      }

      break;
    }
  }

  // 6️⃣ Move player with platform delta if standing on it
  if (p.grounded && landedPlatform && platformDeltas.has(landedPlatform)) {
    const delta = platformDeltas.get(landedPlatform)!;
    p.x += delta.dx;
    p.y += delta.dy;
  }

  p.expression = p.grounded ? "idle" : p.vy > 80 ? "falling" : "idle";

  // 7️⃣ Kill player if touching hazards
  const killPlayer = () => {
    p.alive = false;
    p.expression = "death";
    world.status = "dead";
    world.shakeTimer = 0.3;
    world.particles.push(...deathParticles(p.x, p.y, world.skinColor));
  };

  for (const spike of world.spikes) {
    const spikeL = spike.x + 2;
    const spikeR = spike.x + spike.width - 2;
    const spikeT = spike.y + 3;
    const spikeB = spike.y + spike.height;

    const pL = p.x - hs + 3;
    const pR = p.x + hs - 3;
    const pT = p.y - hs + 3;
    const pB = p.y + hs - 3;

    if (pR > spikeL && pL < spikeR && pB > spikeT && pT < spikeB) {
      killPlayer();
      return { died: true, completed: false, coinsGained };
    }
  }

  for (const saw of world.saws) {
    const dx = p.x - saw.x;
    const dy = p.y - saw.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < (PLAYER_SIZE + saw.size) / 2 - 5) {
      killPlayer();
      return { died: true, completed: false, coinsGained };
    }
  }

  // 8️⃣ Collect coins
  for (const c of world.coins) {
    if (c.collected) continue;
    const dx = p.x - c.x,
      dy = p.y - c.y;
    if (dx * dx + dy * dy < ((PLAYER_SIZE + COIN_SIZE) / 2) ** 2) {
      c.collected = true;
      coinsGained++;
      addCoinParticles(world.particles, c.x, c.y);
    }
  }

  // 9️⃣ Checkpoints
  for (const cp of world.checkpoints) {
    if (cp.activated) continue;
    if (Math.abs(p.x - cp.x) < 28 && Math.abs(p.y - cp.y) < 38) {
      cp.activated = true;
      world.lastCheckpoint = { x: cp.x, y: cp.y - PLAYER_SIZE };
      addCheckpointParticles(world.particles, cp.x, cp.y);
    }
  }

  // 10️⃣ Level progress
  world.distance = Math.max(world.distance, p.x);

  if (p.y > world.gameHeight + 60) {
    killPlayer();
    return { died: true, completed: false, coinsGained };
  }

  if (p.x >= world.levelLength - 80) {
    world.status = "completed";
    return { died: false, completed: true, coinsGained };
  }

  // 11️⃣ Temporary platform decay
  for (const pl of world.platforms) {
    if (pl.type === "temporary" && pl.touched && pl.visible) {
      pl.decayTimer += dt;
      pl.opacity = Math.max(0, 1 - pl.decayTimer / DECAY_DURATION);
      if (pl.decayTimer >= DECAY_DURATION) pl.visible = false;
    }
  }

  updateParticles(world.particles, dt);
  updateShake(world, dt);
  updateSaws(world.saws, dt);

  return { died: false, completed: false, coinsGained };
}

function updateSaws(saws: SawData[], dt: number) {
  for (const saw of saws) {
    saw.y += saw.speed * saw.direction * dt;
    if (saw.y <= saw.minY) {
      saw.y = saw.minY;
      saw.direction = 1;
    }
    if (saw.y >= saw.maxY) {
      saw.y = saw.maxY;
      saw.direction = -1;
    }
    saw.angle += 300 * dt;
  }
}

function updateParticles(particles: Particle[], dt: number) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const pp = particles[i];
    pp.life += dt;
    if (pp.life >= pp.maxLife) {
      particles.splice(i, 1);
      continue;
    }
    pp.x += pp.vx * dt;
    pp.y += pp.vy * dt;
    pp.vy += GRAVITY * 0.3 * dt;
    pp.opacity = Math.max(0, 1 - pp.life / pp.maxLife);
  }
}

function updateShake(world: GameWorld, dt: number) {
  if (world.shakeTimer > 0) {
    world.shakeTimer -= dt;
    world.shakeX = (Math.random() - 0.5) * 12;
    world.shakeY = (Math.random() - 0.5) * 12;
  } else {
    world.shakeX = 0;
    world.shakeY = 0;
  }
}

function deathParticles(x: number, y: number, color: string): Particle[] {
  const ps: Particle[] = [];
  for (let i = 0; i < 16; i++) {
    const a = (Math.PI * 2 * i) / 16;
    const sp = 90 + Math.random() * 200;
    ps.push({
      id: uid("d"),
      x,
      y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 130,
      color: [color, "#FF4444", "#FFD700", "#FF0066"][
        Math.floor(Math.random() * 4)
      ],
      opacity: 1,
      size: 3 + Math.random() * 5,
      life: 0,
      maxLife: 0.5 + Math.random() * 0.4,
    });
  }
  return ps;
}

function addCoinParticles(particles: Particle[], x: number, y: number) {
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI * 2 * i) / 6;
    particles.push({
      id: uid("g"),
      x,
      y,
      vx: Math.cos(a) * 70,
      vy: Math.sin(a) * 70 - 40,
      color: "#FFD700",
      opacity: 1,
      size: 3,
      life: 0,
      maxLife: 0.35,
    });
  }
}

function addCheckpointParticles(particles: Particle[], x: number, y: number) {
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI * 2 * i) / 8;
    particles.push({
      id: uid("h"),
      x,
      y,
      vx: Math.cos(a) * 90,
      vy: Math.sin(a) * 90 - 50,
      color: "#00FF88",
      opacity: 1,
      size: 3.5,
      life: 0,
      maxLife: 0.5,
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
  world.player.expression = "idle";
  world.status = "playing";
  world.shakeTimer = 0;
  world.shakeX = 0;
  world.shakeY = 0;
  world.particles = [];
  world.jumpQueue = { queued: false, timer: 0 };
}

export function restartLevel(world: GameWorld, config: LevelConfig) {
  const ld = generateLevel(config, world.gameHeight);
  world.player = {
    x: ld.spawnX,
    y: ld.spawnY,
    prevX: ld.spawnX,
    prevY: ld.spawnY,
    vx: 0,
    vy: 0,
    grounded: false,
    alive: true,
    expression: "idle",
  };
  world.platforms = ld.platforms;
  world.coins = ld.coins;
  world.checkpoints = ld.checkpoints;
  world.spikes = ld.spikes;
  world.saws = ld.saws;
  world.particles = [];
  world.cameraX = 0;
  world.status = "playing";
  world.distance = 0;
  world.coinsCollected = 0;
  world.lastCheckpoint = null;
  world.shakeTimer = 0;
  world.shakeX = 0;
  world.shakeY = 0;
  world.jumpQueue = { queued: false, timer: 0 };
}
