export const gameState = {
  playerName: null,
  screen: 'player', // player | level | shop | playing
  hearts: 5,
  coins: 120,
  currentLevel: null,
  levelData: null,
  towersData: [],
  placedTowers: [],
  enemies: [],
  projectiles: [],
  manualTower: { x: 450, y: 300, radius: 32, typing: false, typed: '', fireCooldown: 0 },
  roundIndex: 0,
  time: 0,
  pendingSpawns: [],
  lastSpawnTime: 0,
  manualDamageBossFactor: 0.25, // fraction of boss HP removed per correct answer (capped)
  pathLength: 1,
  paused: false,
  comboStreak: 0,
  maxCombo: 0,
  lastTargetedEnemy: null,
  floatingTexts: [], // {x, y, text, life, color}
  correctAnswers: 0,
  totalAttempts: 0,
  levelComplete: false,
  gameOver: false,
  gameOverTriggered: false,
  startCoins: 120
};

export function resetForLevel(levelData) {
  gameState.hearts = 5;
  gameState.coins = 0;
  gameState.startCoins = 0;
  gameState.enemies = [];
  gameState.projectiles = [];
  gameState.placedTowers = [];
  gameState.levelData = levelData;
  gameState.roundIndex = 0;
  gameState.pendingSpawns = [];
  gameState.lastSpawnTime = 0;
  gameState.comboStreak = 0;
  gameState.maxCombo = 0;
  gameState.lastTargetedEnemy = null;
  gameState.floatingTexts = [];
  gameState.correctAnswers = 0;
  gameState.totalAttempts = 0;
  gameState.levelComplete = false;
  // compute and cache path length
  import('./logic/path.js').then(({ computePathLength }) => {
    gameState.pathLength = computePathLength(levelData.path);
  }).catch(()=>{ gameState.pathLength = 1; });
}
