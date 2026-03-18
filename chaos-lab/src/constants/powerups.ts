export type PowerUpType =
  | 'freeze'
  | 'slowmo'
  | 'bomb'
  | 'shield'
  | 'lightning'
  | 'magnet'
  | 'doublePoints'
  | 'ghost'
  | 'extraLife'
  | 'rainbow';

export interface PowerUpConfig {
  type: PowerUpType;
  emoji: string;
  name: string;
  duration: number; // ms, 0 for instant
  description: string;
  gemCost: number;
  color: string;
}

export const POWER_UP_CONFIGS: Record<PowerUpType, PowerUpConfig> = {
  freeze: {
    type: 'freeze',
    emoji: '❄️',
    name: 'Freeze Ball',
    duration: 4000,
    description: 'Freezes all falling ingredients for 4 seconds',
    gemCost: 20,
    color: '#88ddff',
  },
  slowmo: {
    type: 'slowmo',
    emoji: '🌀',
    name: 'Slow Mo',
    duration: 6000,
    description: 'Slows fall speed by 50% for 6 seconds',
    gemCost: 0, // not purchasable with gems
    color: '#aa88ff',
  },
  bomb: {
    type: 'bomb',
    emoji: '💣',
    name: 'Bomb',
    duration: 0,
    description: 'Clears all ingredients on screen',
    gemCost: 30,
    color: '#ff4444',
  },
  shield: {
    type: 'shield',
    emoji: '🛡️',
    name: 'Shield',
    duration: 0, // lasts until used
    description: 'Protects against next wrong catch or miss',
    gemCost: 25,
    color: '#44ddff',
  },
  lightning: {
    type: 'lightning',
    emoji: '⚡',
    name: 'Lightning',
    duration: 0,
    description: 'Auto-catches all current ingredients correctly',
    gemCost: 40,
    color: '#ffee44',
  },
  magnet: {
    type: 'magnet',
    emoji: '🧲',
    name: 'Magnet',
    duration: 5000,
    description: 'Ingredients drift toward correct beaker for 5 seconds',
    gemCost: 0,
    color: '#ff88cc',
  },
  doublePoints: {
    type: 'doublePoints',
    emoji: '2️⃣',
    name: 'Double Points',
    duration: 8000,
    description: 'All points doubled for 8 seconds',
    gemCost: 35,
    color: '#ffaa00',
  },
  ghost: {
    type: 'ghost',
    emoji: '👻',
    name: 'Ghost',
    duration: 5000,
    description: 'Ingredients pass through wrong beakers for 5 seconds',
    gemCost: 0,
    color: '#aaaacc',
  },
  extraLife: {
    type: 'extraLife',
    emoji: '❤️',
    name: 'Extra Life',
    duration: 0,
    description: 'Adds 1 life (max 5)',
    gemCost: 50,
    color: '#ff4466',
  },
  rainbow: {
    type: 'rainbow',
    emoji: '🌈',
    name: 'Rainbow Beaker',
    duration: 6000,
    description: 'Auto-catches any color for 6 seconds (Lab Pass exclusive)',
    gemCost: 0,
    color: '#ff88ff',
  },
};

// Power-ups available as random drops (excludes rainbow which is Lab Pass only)
export const DROPPABLE_POWER_UPS: PowerUpType[] = [
  'freeze',
  'slowmo',
  'bomb',
  'shield',
  'lightning',
  'magnet',
  'doublePoints',
  'ghost',
  'extraLife',
];

// Power-ups purchasable with gems
export const GEM_PURCHASABLE_POWER_UPS: PowerUpType[] = [
  'freeze',
  'shield',
  'bomb',
  'lightning',
  'extraLife',
  'doublePoints',
];
