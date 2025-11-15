import { gameState } from './state.js';
import { updateSpawns } from './logic/waves.js';
import { updateProjectiles, drawProjectiles } from './entities/projectile.js';
import { updateHUD, drawOverlay, clampHearts } from './ui.js';

export function startLoop(){
  let last = performance.now();
  function frame(now){
    const dt = now - last; last = now;
    update(dt);
    render();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function update(dt){
  if(!gameState.levelData || gameState.paused) return;
  gameState.time += dt;
  updateSpawns(dt);
  // update enemies
  for(const e of gameState.enemies){ if(!e.dead) e.update(dt); }
  // clean dead
  gameState.enemies = gameState.enemies.filter(e=>!e.dead || e.health>0);
  // towers
  for(const t of gameState.placedTowers){ t.update(dt); }
  // projectiles
  updateProjectiles(dt);
  // floating texts
  for(const ft of gameState.floatingTexts){ ft.life -= dt; }
  gameState.floatingTexts = gameState.floatingTexts.filter(ft => ft.life > 0);
  clampHearts();
  updateHUD();
}

function render(){
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0,0,canvas.width,canvas.height);
  // path
  if(gameState.levelData){
    const pts = gameState.levelData.path;
    ctx.save();
    ctx.strokeStyle='#222'; ctx.lineWidth=36; ctx.lineJoin='round';
    ctx.beginPath(); for(let i=0;i<pts.length;i++){ const p=pts[i]; if(i===0) ctx.moveTo(p.x,p.y); else ctx.lineTo(p.x,p.y);} ctx.stroke();
    ctx.restore();
    
    // Draw start and finish indicators
    const startPoint = pts[0];
    const endPoint = pts[pts.length - 1];
    
    // Start indicator (entrance/spawn point)
    ctx.save();
    ctx.translate(startPoint.x, startPoint.y);
    ctx.font = 'bold 28px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = '#4fc3dc';
    ctx.shadowBlur = 8;
    ctx.fillText('🚪', 0, 0);
    ctx.shadowBlur = 0;
    ctx.restore();
    
    // Finish indicator (exit/castle)
    ctx.save();
    ctx.translate(endPoint.x, endPoint.y);
    ctx.font = 'bold 28px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = '#ff5777';
    ctx.shadowBlur = 8;
    ctx.fillText('🏰', 0, 0);
    ctx.shadowBlur = 0;
    ctx.restore();
  }
  // enemies
  for(const e of gameState.enemies){ if(!e.dead) e.draw(ctx); }
  // towers & manual
  drawOverlay(ctx);
  // projectiles
  drawProjectiles(ctx);
  // floating texts
  for(const ft of gameState.floatingTexts){
    const alpha = ft.life / 1000;
    const yOffset = (1 - alpha) * 40;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = ft.color;
    ctx.font = `bold ${ft.size || 16}px monospace`;
    ctx.textAlign = 'center';
    ctx.fillText(ft.text, ft.x, ft.y - yOffset);
    ctx.restore();
  }
  
  // pause overlay visual (game is paused, show dim effect)
  if(gameState.paused){
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(0,0,canvas.width,canvas.height);
  }
}
