export const COLORS = {
  background: '#0a0a1a',
  backgroundLight: '#121228',
  gridLine: '#1a1a3a',

  // Beaker / Ingredient colors
  red: '#ff2d55',
  blue: '#00d4ff',
  green: '#39ff14',
  yellow: '#ffe600',
  purple: '#bf5fff',

  // Neon glow variants
  redGlow: 'rgba(255, 45, 85, 0.6)',
  blueGlow: 'rgba(0, 212, 255, 0.6)',
  greenGlow: 'rgba(57, 255, 20, 0.6)',
  yellowGlow: 'rgba(255, 230, 0, 0.6)',
  purpleGlow: 'rgba(191, 95, 255, 0.6)',

  // UI colors
  white: '#ffffff',
  textPrimary: '#f0f0ff',
  textSecondary: '#8888aa',
  accent: '#ff6b00',
  gold: '#ffd700',
  gem: '#00ffcc',
  heart: '#ff4466',

  // Power-up colors
  freeze: '#88ddff',
  slowmo: '#aa88ff',
  bomb: '#ff4444',
  shield: '#44ddff',
  lightning: '#ffee44',
  magnet: '#ff88cc',
  doublePoints: '#ffaa00',
  ghost: '#aaaacc',
  extraLife: '#ff4466',
  rainbow: '#ff88ff',

  // Misc
  overlay: 'rgba(0, 0, 0, 0.7)',
  overlayLight: 'rgba(0, 0, 0, 0.4)',
  subscriberBadge: '#ffd700',
} as const;

export type BeakerColor = 'red' | 'blue' | 'green' | 'yellow' | 'purple';

export const BEAKER_COLORS: BeakerColor[] = ['red', 'blue', 'green', 'yellow', 'purple'];

export const BEAKER_HEX: Record<BeakerColor, string> = {
  red: COLORS.red,
  blue: COLORS.blue,
  green: COLORS.green,
  yellow: COLORS.yellow,
  purple: COLORS.purple,
};

export const BEAKER_GLOW: Record<BeakerColor, string> = {
  red: COLORS.redGlow,
  blue: COLORS.blueGlow,
  green: COLORS.greenGlow,
  yellow: COLORS.yellowGlow,
  purple: COLORS.purpleGlow,
};
