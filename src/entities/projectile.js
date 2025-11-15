import { gameState } from '../state.js';

export function updateProjectiles(dt){
  for(const p of gameState.projectiles){
    if(p.done || p.target.dead){ p.done = true; continue; }
    const txPos = p.target.getPosition(); // homing simplification
    p.tx = txPos.x; p.ty = txPos.y;
    const dx = p.tx - p.x; const dy = p.ty - p.y; const dist = Math.hypot(dx,dy);
    const step = p.speed * dt/1000;
    if(step >= dist){
      // impact
      p.target.damage(p.damage);
      p.done = true;
    } else {
      p.x += dx/dist * step; p.y += dy/dist * step;
    }
  }
  gameState.projectiles = gameState.projectiles.filter(p=>!p.done);
}

export function drawProjectiles(ctx){
  ctx.save();
  for(const p of gameState.projectiles){
    ctx.fillStyle = p.color || '#fff';
    ctx.beginPath(); ctx.arc(p.x,p.y,4,0,Math.PI*2); ctx.fill();
  }
  ctx.restore();
}
