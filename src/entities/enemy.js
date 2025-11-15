import { gameState } from '../state.js';
import { interpolatePath } from '../logic/path.js';

function randomOp(difficulty) {
  const a = Math.floor(Math.random()* (difficulty==='hard'?12: difficulty==='mixed'?10:8)) + 1;
  const b = Math.floor(Math.random()* (difficulty==='hard'?12: difficulty==='mixed'?10:8)) + 1;
  const types = difficulty==='hard'? ['x','+','-']: difficulty==='mixed'? ['x','+']: ['x'];
  const op = types[Math.floor(Math.random()*types.length)];
  switch(op){
    case 'x': return { text: `${a} x ${b}`, answer: a*b };
    case '+': return { text: `${a} + ${b}`, answer: a+b };
    case '-': return { text: `${a} - ${b}`, answer: a-b };
  }
}

export class Enemy {
  constructor(isBoss, speed, difficulty){
    this.isBoss = isBoss;
    this.speed = speed;
    this.baseSpeed = speed;
    const hpBase = isBoss? 800 : 100;
    this.maxHealth = hpBase * (difficulty==='hard'?1.4: difficulty==='mixed'?1.15:1);
    this.health = this.maxHealth;
    this.progress = 0; // 0..1 along path
    this.dead = false;
    this.operation = randomOp(difficulty);
    this.coinValue = isBoss? 80 : 10;
    this.speedBoostTime = 0;
    this.alerted = false;
  }
  update(dt){
    // Cap delta time to prevent large jumps (e.g., when tab becomes inactive)
    const cappedDt = Math.min(dt, 100); // Max 100ms per frame
    
    // Handle speed boost from wrong answer
    if(this.speedBoostTime > 0){
      this.speedBoostTime -= cappedDt;
      this.speed = this.baseSpeed * 1.5;
      this.alerted = true;
    } else {
      this.speed = this.baseSpeed;
      this.alerted = false;
    }
    
    // Frame-rate independent movement with distance-based interpolation
    // speed is in pixels per second
    const progressPerSecond = this.speed / gameState.pathLength;
    const delta = progressPerSecond * (cappedDt / 1000);
    this.progress += delta;
    
    if(this.progress >= 1){
      this.dead = true;
      gameState.hearts = Math.max(0, gameState.hearts - 1);
    }
  }
  alertSpeed(){
    this.speedBoostTime = 2000; // 2 seconds
  }
  getPosition(){
    const path = gameState.levelData.path;
    return interpolatePath(path, this.progress);
  }
  damage(amount){
    this.health -= amount;
    if(this.health <= 0){
      this.dead = true;
      gameState.coins += this.coinValue;
    }
  }
  draw(ctx){
    const {x,y} = this.getPosition();
    ctx.save();
    ctx.translate(x,y);
    
    // Alert glow effect
    if(this.alerted){
      ctx.fillStyle = 'rgba(255, 100, 100, 0.4)';
      ctx.beginPath();
      ctx.arc(0,0,(this.isBoss? 26:18) + 8,0,Math.PI*2);
      ctx.fill();
    }
    
    ctx.fillStyle = this.alerted? '#ff4444' : (this.isBoss? '#ff5777':'#55aa55');
    ctx.beginPath();
    ctx.arc(0,0,this.isBoss? 26:18,0,Math.PI*2);
    ctx.fill();
    // health bar
    const w = this.isBoss? 50:40; const h=5;
    ctx.fillStyle='#222';
    ctx.fillRect(-w/2,-30,w,h);
    ctx.fillStyle='#2fd062';
    ctx.fillRect(-w/2,-30,(this.health/this.maxHealth)*w,h);
    // operation text
    ctx.fillStyle='#fff';
    ctx.font='14px monospace';
    ctx.textAlign='center';
    ctx.fillText(this.operation.text,0,-38);
    ctx.restore();
  }
}
