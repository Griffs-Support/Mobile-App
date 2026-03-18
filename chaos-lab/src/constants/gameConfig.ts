import { Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

export const SCREEN = {
  width,
  height,
};

export const GAME_CONFIG = {
  // Physics
  initialFallSpeed: 2.5,
  speedIncreaseRate: 0.03, // per second
  maxDrift: 0.8, // horizontal drift range
  wobbleAmount: 0.3,
  wobbleFrequency: 3,

  // Spawning
  initialSpawnInterval: 1200, // ms between ingredient spawns
  minSpawnInterval: 300,
  spawnIntervalDecreaseRate: 8, // ms decrease per second
  dualSpawnScoreThreshold: 300, // start dual spawns after this score

  // Ingredients
  ingredientRadius: 22,
  ingredientStartY: -30,

  // Beakers
  beakerWidth: 56,
  beakerHeight: 72,
  beakerY: height - 140,
  beakerSpacing: 12,
  initialBeakerCount: 3,
  fourthBeakerScore: 200,
  fifthBeakerScore: 500,

  // Lives
  initialLives: 3,
  maxLives: 5,

  // Scoring
  pointsPerCatch: 10,
  comboThresholds: [
    { streak: 5, multiplier: 2 },
    { streak: 10, multiplier: 3 },
    { streak: 20, multiplier: 5 },
  ],

  // Gems
  gemsPerHundredPoints: 5,
  labPassGemMultiplier: 2,
  madScientistGemMultiplier: 1.5,

  // Power-ups
  powerUpSpawnMinInterval: 30000, // 30 seconds
  powerUpSpawnMaxInterval: 45000, // 45 seconds
  extraLifeSpawnMultiplier: 0.5, // half as frequent

  // Game pacing
  impossibleSpeedTime: 90, // seconds until near-impossible

  // Revives
  maxRevivesPerSession: 3,
  reviveCountdownSeconds: 5,

  // Level up
  levelUpInterval: 10, // every 10 speed tiers

  // Scientist
  scientistSize: 80,
  scientistX: 10,
  scientistY: height - 230,
  speechBubbleDuration: 2000,
} as const;

export const PHYSICS = {
  gravity: 0.12,
  dragFriction: 0.92,
  swipeVelocityThreshold: 0.5,
  snapDistance: 40,
} as const;
