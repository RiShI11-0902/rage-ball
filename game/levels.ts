import { LevelConfig, Modifiers } from './types';

const NO_MOD: Modifiers = {
  temporaryGround: false,
  jumpDelay: 0,
  noFloor: false,
  controlsRemapped: false,
  controlMap: { leftAction: 'left', rightAction: 'right', jumpAction: 'jump' },
};

const LEVELS: LevelConfig[] = [
  {
    id: 1, name: 'Baby Steps', length: 2000,
    modifiers: { ...NO_MOD },
    minGap: 50, maxGap: 90, minPlatformWidth: 90, maxPlatformWidth: 150,
    verticalVariation: 35, coinChance: 0.7, checkpointCount: 2,
  },
  {
    id: 2, name: 'Wider Gaps', length: 2500,
    modifiers: { ...NO_MOD },
    minGap: 70, maxGap: 120, minPlatformWidth: 75, maxPlatformWidth: 130,
    verticalVariation: 45, coinChance: 0.6, checkpointCount: 2,
  },
  {
    id: 3, name: 'Crumbling', length: 2800,
    modifiers: { ...NO_MOD, temporaryGround: true },
    minGap: 60, maxGap: 110, minPlatformWidth: 80, maxPlatformWidth: 140,
    verticalVariation: 40, coinChance: 0.6, checkpointCount: 2,
  },
  {
    id: 4, name: 'Slow Reflexes', length: 2500,
    modifiers: { ...NO_MOD, jumpDelay: 0.22 },
    minGap: 60, maxGap: 105, minPlatformWidth: 85, maxPlatformWidth: 140,
    verticalVariation: 38, coinChance: 0.55, checkpointCount: 2,
  },
  {
    id: 5, name: 'The Void', length: 3000,
    modifiers: { ...NO_MOD, noFloor: true },
    minGap: 50, maxGap: 95, minPlatformWidth: 80, maxPlatformWidth: 145,
    verticalVariation: 40, coinChance: 0.65, checkpointCount: 3,
  },
  {
    id: 6, name: 'Crumbling Void', length: 3200,
    modifiers: { ...NO_MOD, temporaryGround: true, noFloor: true },
    minGap: 55, maxGap: 100, minPlatformWidth: 85, maxPlatformWidth: 140,
    verticalVariation: 42, coinChance: 0.6, checkpointCount: 3,
  },
  {
    id: 7, name: 'Delayed Void', length: 3000,
    modifiers: { ...NO_MOD, jumpDelay: 0.3, noFloor: true },
    minGap: 55, maxGap: 100, minPlatformWidth: 85, maxPlatformWidth: 140,
    verticalVariation: 40, coinChance: 0.55, checkpointCount: 3,
  },
  {
    id: 8, name: 'Mirror World', length: 2800,
    modifiers: {
      ...NO_MOD, controlsRemapped: true,
      controlMap: { leftAction: 'right', rightAction: 'left', jumpAction: 'jump' },
    },
    minGap: 60, maxGap: 105, minPlatformWidth: 80, maxPlatformWidth: 135,
    verticalVariation: 40, coinChance: 0.55, checkpointCount: 2,
  },
  {
    id: 9, name: 'Total Chaos', length: 3500,
    modifiers: {
      temporaryGround: true, jumpDelay: 0.25, noFloor: true,
      controlsRemapped: false,
      controlMap: { leftAction: 'left', rightAction: 'right', jumpAction: 'jump' },
    },
    minGap: 55, maxGap: 105, minPlatformWidth: 80, maxPlatformWidth: 135,
    verticalVariation: 44, coinChance: 0.5, checkpointCount: 3,
  },
  {
    id: 10, name: 'Nightmare', length: 4000,
    modifiers: {
      temporaryGround: true, jumpDelay: 0.3, noFloor: true,
      controlsRemapped: true,
      controlMap: { leftAction: 'right', rightAction: 'left', jumpAction: 'jump' },
    },
    minGap: 60, maxGap: 115, minPlatformWidth: 70, maxPlatformWidth: 120,
    verticalVariation: 48, coinChance: 0.5, checkpointCount: 3,
  },
];

export function getLevelConfig(level: number): LevelConfig {
  if (level <= LEVELS.length) {
    return LEVELS[level - 1];
  }
  const scale = 1 + (level - LEVELS.length) * 0.1;
  const base = LEVELS[LEVELS.length - 1];
  return {
    id: level,
    name: `Endless ${level}`,
    length: Math.floor(base.length + (level - 10) * 300),
    modifiers: {
      temporaryGround: true,
      jumpDelay: Math.min(0.5, 0.3 + (level - 10) * 0.02),
      noFloor: true,
      controlsRemapped: level % 3 === 0,
      controlMap: level % 3 === 0
        ? { leftAction: 'right', rightAction: 'left', jumpAction: 'jump' }
        : { leftAction: 'left', rightAction: 'right', jumpAction: 'jump' },
    },
    minGap: Math.floor(base.minGap + (level - 10) * 3),
    maxGap: Math.floor(base.maxGap + (level - 10) * 5),
    minPlatformWidth: Math.max(50, Math.floor(base.minPlatformWidth - (level - 10) * 2)),
    maxPlatformWidth: Math.max(70, Math.floor(base.maxPlatformWidth - (level - 10) * 3)),
    verticalVariation: Math.min(70, base.verticalVariation + (level - 10) * 2),
    coinChance: Math.max(0.3, base.coinChance - (level - 10) * 0.02),
    checkpointCount: 3,
  };
}

export function getModifierDescription(m: Modifiers): string {
  const parts: string[] = [];
  if (m.temporaryGround) parts.push('Platforms crumble after touch');
  if (m.jumpDelay > 0) parts.push(`Jump delay: ${(m.jumpDelay * 1000).toFixed(0)}ms`);
  if (m.noFloor) parts.push('No floor - don\'t fall!');
  if (m.controlsRemapped) parts.push('Controls are REVERSED!');
  return parts.join('\n');
}

export function hasActiveModifiers(m: Modifiers): boolean {
  return m.temporaryGround || m.jumpDelay > 0 || m.noFloor || m.controlsRemapped;
}
