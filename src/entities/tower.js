import { gameState } from '../state.js';
import { Enemy } from './enemy.js';

export class Tower {
  constructor(def, x, y){
    this.def = def;
    this.x = x; this.y = y;
    this.cooldown = 0;
  }
  update(dt){
    this.cooldown -= dt;
    if(this.cooldown <= 0){
      const target = this.findTarget();
      if(target){
        this.shoot(target);
        this.cooldown = 1000/this.def.fireRate;
      }
    }
  }
  findTarget(){
    let chosen = null; let minProgress = -1;
    for(const e of gameState.enemies){
      if(e.dead) continue;
      const pos = e.getPosition();
      const dx = pos.x - this.x; const dy = pos.y - this.y;
      const dist = Math.hypot(dx,dy);
      if(dist <= this.def.range){
        if(e.progress > minProgress){
          chosen = e; minProgress = e.progress;
        }
      }
    }
    return chosen;
  }
  shoot(enemy){
    const pos = enemy.getPosition();
    gameState.projectiles.push({
      x:this.x,y:this.y, tx:pos.x, ty:pos.y, speed:this.def.projectileSpeed,
      damage:this.def.damage, target:enemy, done:false, color:this.def.color
    });
  }
  draw(ctx){
    ctx.save();
    ctx.translate(this.x,this.y);
    ctx.fillStyle=this.def.color;
    switch(this.def.shape){
      case 'triangle':
        ctx.beginPath();
        ctx.moveTo(0,-18); ctx.lineTo(16,14); ctx.lineTo(-16,14); ctx.closePath(); ctx.fill();
        break;
      case 'circle':
        ctx.beginPath(); ctx.arc(0,0,18,0,Math.PI*2); ctx.fill();
        break;
      case 'square':
        ctx.fillRect(-18,-18,36,36);
        break;
    }
    ctx.restore();
  }
}

export function drawManualTower(ctx){
  const t = gameState.manualTower;
  ctx.save();
  ctx.translate(t.x,t.y);
  ctx.fillStyle = t.typing? '#ffcc33':'#3366ff';
  ctx.beginPath(); ctx.arc(0,0,t.radius,0,Math.PI*2); ctx.fill();
  
  // Draw player name (truncate if too long)
  const playerName = gameState.playerName || 'Player';
  const maxLength = 10;
  const displayName = playerName.length > maxLength 
    ? playerName.substring(0, maxLength - 1) + '…' 
    : playerName;
  
  ctx.font='14px monospace'; 
  ctx.fillStyle='#fff'; 
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  ctx.fillText(displayName, 0, 0);
  ctx.restore();
}
