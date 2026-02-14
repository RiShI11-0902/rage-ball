import { LevelConfig, Modifiers } from "./types";
const ADVANCED_NAMES = [
  "Rising Panic",
  "Steel Horizon",
  "Broken Rhythm",
  "Edge of Control",
  "Falling Logic",
  "Cracked Reality",
  "Phantom Gaps",
  "Unstable Ground",
  "Reverse Fate",
  "Infernal Shift",
  "Velocity Trap",
  "Gravity Betrayal",
  "Echo Chamber",
  "Shattered Reflex",
  "Final Descent",
];
const NO_MOD: Modifiers = {
  temporaryGround: false,
  jumpDelay: 0,
  noFloor: false,
  controlsRemapped: false,
  controlMap: { leftAction: "left", rightAction: "right", jumpAction: "jump" },

};
const LEVELS: LevelConfig[] = [
  {
    id: 1,
    name: "First Blood",
    length: 2500,
    modifiers: { ...NO_MOD, noFloor: true },
    minGap: 70,
    maxGap: 120,
    minPlatformWidth: 65,
    maxPlatformWidth: 110,
    verticalVariation: 50,
    coinChance: 0.5,
    checkpointCount: 2,
    spikeChance: 0.35,
    sawChance: 0.1,
    movingPlatformChance: 0.1,
    ceilingSpikeChance: 0.05,
  },
  {
    id: 2,
    name: "Blade Runner",
    length: 2800,
    modifiers: { ...NO_MOD, noFloor: true },
    minGap: 80,
    maxGap: 135,
    minPlatformWidth: 60,
    maxPlatformWidth: 105,
    verticalVariation: 55,
    coinChance: 0.45,
    checkpointCount: 2,
    spikeChance: 0.45,
    sawChance: 0.2,
    movingPlatformChance: 0.5,
    ceilingSpikeChance: 0.08,
  },
  {
    id: 3,
    name: "Crumbling Spikes",
    length: 3000,
    modifiers: { ...NO_MOD, temporaryGround: true },
    minGap: 75,
    maxGap: 125,
    minPlatformWidth: 65,
    maxPlatformWidth: 110,
    verticalVariation: 52,
    coinChance: 0.45,
    checkpointCount: 2,
    spikeChance: 0.5,
    sawChance: 0.2,
    movingPlatformChance: 0.2,
    ceilingSpikeChance: 0.1,
  },
  {
    id: 4,
    name: "Slow Death",
    length: 2800,
    modifiers: { ...NO_MOD, jumpDelay: 0.2 },
    minGap: 75,
    maxGap: 120,
    minPlatformWidth: 65,
    maxPlatformWidth: 110,
    verticalVariation: 48,
    coinChance: 0.45,
    checkpointCount: 2,
    spikeChance: 0.5,
    sawChance: 0.25,
    movingPlatformChance: 0.2,
    ceilingSpikeChance: 0.12,
  },
  {
    id: 5,
    name: "The Abyss",
    length: 3200,
    modifiers: { ...NO_MOD, noFloor: true },
    minGap: 65,
    maxGap: 115,
    minPlatformWidth: 65,
    maxPlatformWidth: 115,
    verticalVariation: 50,
    coinChance: 0.5,
    checkpointCount: 3,
    spikeChance: 0.45,
    sawChance: 0.25,
    movingPlatformChance: 0.2,
    ceilingSpikeChance: 0.1,
  },
  {
    id: 6,
    name: "Sawmill",
    length: 3500,
    modifiers: { ...NO_MOD, noFloor: true },
    minGap: 70,
    maxGap: 120,
    minPlatformWidth: 60,
    maxPlatformWidth: 105,
    verticalVariation: 55,
    coinChance: 0.4,
    checkpointCount: 3,
    spikeChance: 0.3,
    sawChance: 0.4,
    movingPlatformChance: 0.3,
    ceilingSpikeChance: 0.15,
  },
  {
    id: 7,
    name: "Crumble & Burn",
    length: 3200,
    modifiers: { ...NO_MOD, temporaryGround: true, noFloor: true },
    minGap: 65,
    maxGap: 115,
    minPlatformWidth: 65,
    maxPlatformWidth: 110,
    verticalVariation: 52,
    coinChance: 0.45,
    checkpointCount: 3,
    spikeChance: 0.2,
    sawChance: 0.3,
    movingPlatformChance: 0.4,
    ceilingSpikeChance: 0.12,
    temporaryGroundChance: 0.35,
  },
  {
    id: 8,
    name: "Mirror Blades",
    length: 3000,
    modifiers: {
      ...NO_MOD,
      controlsRemapped: true,
      noFloor: true,
      temporaryGround: true,
      controlMap: {
        leftAction: "right",
        rightAction: "left",
        jumpAction: "jump",
      },
    },
    minGap: 70,
    maxGap: 115,
    minPlatformWidth: 65,
    maxPlatformWidth: 110,
    verticalVariation: 50,
    coinChance: 0.4,
    checkpointCount: 2,
    spikeChance: 0.5,
    sawChance: 0.25,
    movingPlatformChance: 0.5,
    ceilingSpikeChance: 0.2,
    temporaryGroundChance: 0.45,
  },
  {
    id: 9,
    name: "Total Chaos",
    length: 3800,
    modifiers: {
      temporaryGround: true,
      jumpDelay: 0.2,
      noFloor: true,
      controlsRemapped: false,
      controlMap: {
        leftAction: "left",
        rightAction: "right",
        jumpAction: "jump",
      },
    },
    minGap: 70,
    maxGap: 120,
    minPlatformWidth: 60,
    maxPlatformWidth: 100,
    verticalVariation: 55,
    coinChance: 0.4,
    checkpointCount: 3,
    spikeChance: 0.1,
    sawChance: 0.45,
    movingPlatformChance: 0.5,
    ceilingSpikeChance: 0.15,
  },
  {
    id: 10,
    name: "NIGHTMARE",
    length: 4500,
    modifiers: {
      temporaryGround: true,
      jumpDelay: 0.25,
      noFloor: true,
      controlsRemapped: true,
      controlMap: {
        leftAction: "right",
        rightAction: "left",
        jumpAction: "jump",
      },
    },
    minGap: 75,
    maxGap: 130,
    minPlatformWidth: 55,
    maxPlatformWidth: 95,
    verticalVariation: 60,
    coinChance: 0.35,
    checkpointCount: 3,
    spikeChance: 0.65,
    sawChance: 0.5,
    movingPlatformChance: 0.5,
    ceilingSpikeChance: 0.5,
  },
  {
    id: 11,
    name: "Rising Panic",
    length: 4700,
    modifiers: { ...NO_MOD, temporaryGround: true, noFloor: true },
    minGap: 80,
    maxGap: 140,
    minPlatformWidth: 55,
    maxPlatformWidth: 95,
    verticalVariation: 60,
    coinChance: 0.35,
    checkpointCount: 2,
    spikeChance: 0.6,
    sawChance: 0.5,
    movingPlatformChance: 0.5,
    ceilingSpikeChance: 0.25,
    temporaryGroundChance: 0.4,
  },
  {
    id: 12,
    name: "Steel Horizon",
    length: 5000,
    modifiers: {
      ...NO_MOD,
      temporaryGround: true,
      jumpDelay: 0.2,
      noFloor: true,
    },
    minGap: 85,
    maxGap: 150,
    minPlatformWidth: 50,
    maxPlatformWidth: 90,
    verticalVariation: 65,
    coinChance: 0.3,
    checkpointCount: 2,
    spikeChance: 0.65,
    sawChance: 0.55,
    movingPlatformChance: 0.5,
    ceilingSpikeChance: 0.3,
    temporaryGroundChance: 0.45,
  },
  {
    id: 13,
    name: "Broken Rhythm",
    length: 5200,
    modifiers: {
      ...NO_MOD,
      temporaryGround: true,
      jumpDelay: 0.25,
      noFloor: true,
      controlsRemapped: true,
      controlMap: {
        leftAction: "right",
        rightAction: "left",
        jumpAction: "jump",
      },
    },
    minGap: 90,
    maxGap: 160,
    minPlatformWidth: 50,
    maxPlatformWidth: 85,
    verticalVariation: 70,
    coinChance: 0.25,
    checkpointCount: 1,
    spikeChance: 0.7,
    sawChance: 0.6,
    movingPlatformChance: 0.55,
    ceilingSpikeChance: 0.35,
    temporaryGroundChance: 0.5,
  },
  {
    id: 14,
    name: "Edge of Control",
    length: 5500,
    modifiers: {
      ...NO_MOD,
      temporaryGround: true,
      jumpDelay: 0.3,
      noFloor: true,
      controlsRemapped: true,
      controlMap: {
        leftAction: "right",
        rightAction: "left",
        jumpAction: "jump",
      },
    },
    minGap: 95,
    maxGap: 170,
    minPlatformWidth: 45,
    maxPlatformWidth: 80,
    verticalVariation: 75,
    coinChance: 0.2,
    checkpointCount: 1,
    spikeChance: 0.75,
    sawChance: 0.65,
    movingPlatformChance: 0.6,
    ceilingSpikeChance: 0.4,
    temporaryGroundChance: 0.55,
  },
  {
    id: 15,
    name: "Final Descent",
    length: 6000,
    modifiers: {
      ...NO_MOD,
      temporaryGround: true,
      jumpDelay: 0.35,
      noFloor: true,
      controlsRemapped: true,
      controlMap: {
        leftAction: "right",
        rightAction: "left",
        jumpAction: "jump",
      },
    },
    minGap: 100,
    maxGap: 180,
    minPlatformWidth: 40,
    maxPlatformWidth: 75,
    verticalVariation: 80,
    coinChance: 0.15,
    checkpointCount: 1,
    spikeChance: 0.8,
    sawChance: 0.7,
    movingPlatformChance: 0.65,
    ceilingSpikeChance: 0.45,
    temporaryGroundChance: 0.10,
  },
];

export function getLevelConfig(level: number): LevelConfig {
  if (level <= LEVELS.length) {
    return LEVELS[level - 1];
  }
  const extra = level - LEVELS.length;
  const base = LEVELS[LEVELS.length - 1];
  return {
    id: level,
    name: `Hell ${level}`,
    length: Math.floor(base.length + extra * 400),
    modifiers: {
      temporaryGround: true,
      jumpDelay: Math.min(0.45, 0.25 + extra * 0.02),
      noFloor: true,
      controlsRemapped: level % 2 === 0,
      controlMap:
        level % 2 === 0
          ? { leftAction: "right", rightAction: "left", jumpAction: "jump" }
          : { leftAction: "left", rightAction: "right", jumpAction: "jump" },
    },
    minGap: Math.floor(base.minGap + extra * 3),
    maxGap: Math.floor(base.maxGap + extra * 5),
    minPlatformWidth: Math.max(
      40,
      Math.floor(base.minPlatformWidth - extra * 2),
    ),
    maxPlatformWidth: Math.max(
      60,
      Math.floor(base.maxPlatformWidth - extra * 3),
    ),
    verticalVariation: Math.min(75, base.verticalVariation + extra * 2),
    coinChance: Math.max(0.25, base.coinChance - extra * 0.02),
    checkpointCount: 3,
    spikeChance: Math.min(0.8, base.spikeChance + extra * 0.02),
    sawChance: Math.min(0.6, base.sawChance + extra * 0.03),
    movingPlatformChance: Math.min(
      0.5,
      base.movingPlatformChance + extra * 0.02,
    ),
    ceilingSpikeChance: Math.min(0.35, base.ceilingSpikeChance + extra * 0.02),
  };
}

export function getModifierDescription(m: Modifiers): string {
  const parts: string[] = [];
  if (m.temporaryGround) parts.push("Platforms crumble after touch");
  if (m.jumpDelay > 0)
    parts.push(`Jump delay: ${(m.jumpDelay * 1000).toFixed(0)}ms`);
  if (m.noFloor) parts.push("No floor - don't fall!");
  if (m.controlsRemapped) parts.push("Controls are REVERSED!");
  return parts.join("\n");
}

export function hasActiveModifiers(m: Modifiers): boolean {
  return (
    m.temporaryGround || m.jumpDelay > 0 || m.noFloor || m.controlsRemapped
  );
}

// function generateAdvancedLevels(startId: number, count: number): LevelConfig[] {
//   const levels: LevelConfig[] = [];

//   for (let i = 0; i < count; i++) {
//     const id = startId + i;

//     const difficulty = i / count; // 0 → 1 scaling

//     levels.push({
//       id,
//       name: `Chaos ${id}`,
//       length: 3000 + i * 200,

//       modifiers: {
//         temporaryGround: difficulty > 0.2,
//         jumpDelay: difficulty > 0.4 ? 0.15 + difficulty * 0.2 : 0,
//         noFloor: difficulty > 0.3,
//         controlsRemapped: difficulty > 0.6,
//         controlMap: {
//           leftAction: difficulty > 0.6 ? "right" : "left",
//           rightAction: difficulty > 0.6 ? "left" : "right",
//           jumpAction: "jump",
//         },
//       },

//       minGap: 70 + difficulty * 20,
//       maxGap: 120 + difficulty * 40,

//       minPlatformWidth: 60 - difficulty * 15,
//       maxPlatformWidth: 110 - difficulty * 25,

//       verticalVariation: 50 + difficulty * 20,

//       coinChance: 0.5 - difficulty * 0.2,
//       checkpointCount: difficulty > 0.7 ? 1 : 2,

//       spikeChance: 0.3 + difficulty * 0.5,
//       sawChance: 0.2 + difficulty * 0.5,
//       movingPlatformChance: 0.2 + difficulty * 0.5,
//       ceilingSpikeChance: 0.05 + difficulty * 0.45,

//       temporaryGroundChance: difficulty > 0.3 ? 0.3 + difficulty * 0.3 : 0,
//     });
//   }

//   return levels;
// }
