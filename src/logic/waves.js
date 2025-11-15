import { gameState } from '../state.js';
import { Enemy } from '../entities/enemy.js';

export function prepareCurrentRound(){
  const level = gameState.levelData;
  const wave = level.waves[gameState.roundIndex];
  const arr = [];
  const difficulty = wave.ops;
  for(let i=0;i<wave.normal;i++) arr.push({boss:false});
  if(wave.boss){ for(let i=0;i<wave.boss;i++) arr.push({boss:true}); }
  gameState.pendingSpawns = arr;
  gameState.lastSpawnTime = 0;
}

export function updateSpawns(dt){
  if(!gameState.levelData) return;
  if(gameState.levelComplete) return;
  
  const wave = gameState.levelData.waves[gameState.roundIndex];
  if(!wave) return;
  gameState.lastSpawnTime += dt;
  const interval = 900; // ms between spawns
  while(gameState.pendingSpawns.length && gameState.lastSpawnTime >= interval){
    gameState.lastSpawnTime -= interval;
    const next = gameState.pendingSpawns.shift();
    gameState.enemies.push(new Enemy(next.boss, wave.speed, wave.ops));
  }
  // Check for game over (hearts reached 0)
  if(gameState.hearts <= 0 && !gameState.gameOverTriggered){
    gameState.gameOver = true;
    gameState.gameOverTriggered = true;
    import('../ui.js').then(m => m.showGameOverScreen());
    return;
  }
  
  // if wave complete and all enemies dead -> advance round or complete level
  if(gameState.pendingSpawns.length===0 && gameState.enemies.every(e=>e.dead)){
    if(gameState.roundIndex < gameState.levelData.waves.length-1){
      gameState.roundIndex++;
      prepareCurrentRound();
    } else {
      // All waves complete!
      gameState.levelComplete = true;
      import('../ui.js').then(m => m.showVictoryScreen());
    }
  }
}
