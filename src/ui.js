import { gameState, resetForLevel } from './state.js';
import { prepareCurrentRound } from './logic/waves.js';
import { Tower, drawManualTower } from './entities/tower.js';

let towersDefs = [];
let levelsList = [];

export async function loadData(){
  towersDefs = await fetch('./data/towers.json').then(r=>r.json());
  await discoverLevels();
  await populateLevelSelect();
  populateShop();
}

async function discoverLevels(){
  try {
    // Fetch directory listing via a simple directory index request
    // This works if the server supports directory listing or we use a manifest
    // For simplicity, we'll try fetching known level files and build a list
    
    const discoveredLevels = [];
    const seenNames = new Set();
    const seenIds = new Set();
    
    // Try to discover levels by attempting to fetch level1.json through level20.json
    // This is a reasonable range for most games
    const promises = [];
    for(let i = 1; i <= 20; i++){
      promises.push(
        fetch(`./data/levels/level${i}.json`)
          .then(r => {
            if(r.ok) return r.json();
            return null;
          })
          .catch(() => null)
      );
    }
    
    const results = await Promise.all(promises);
    
    for(let i = 0; i < results.length; i++){
      const levelData = results[i];
      if(!levelData) continue;
      
      // Validate level structure
      if(!validateLevel(levelData)){
        console.warn(`Invalid level structure in level${i+1}.json, skipping...`);
        continue;
      }
      
      // Check for duplicate IDs
      if(seenIds.has(levelData.id)){
        console.warn(`Duplicate level ID ${levelData.id} found, skipping level${i+1}.json`);
        continue;
      }
      
      // Check for duplicate names
      if(seenNames.has(levelData.name)){
        console.warn(`Duplicate level name "${levelData.name}" found, skipping level${i+1}.json`);
        continue;
      }
      
      seenIds.add(levelData.id);
      seenNames.add(levelData.name);
      discoveredLevels.push(levelData);
    }
    
    // Sort by level ID
    discoveredLevels.sort((a, b) => a.id - b.id);
    levelsList = discoveredLevels;
    
    console.log(`Discovered ${levelsList.length} valid levels`);
  } catch(err) {
    console.error('Error discovering levels:', err);
    // Fallback to default levels if discovery fails
    levelsList = [];
  }
}

function validateLevel(levelData){
  // Required fields
  if(typeof levelData.id !== 'number' || levelData.id <= 0){
    return false;
  }
  if(typeof levelData.name !== 'string' || !levelData.name.trim()){
    return false;
  }
  if(typeof levelData.theme !== 'string'){
    return false;
  }
  
  // Path validation
  if(!Array.isArray(levelData.path) || levelData.path.length < 2){
    return false;
  }
  for(const point of levelData.path){
    if(typeof point.x !== 'number' || typeof point.y !== 'number'){
      return false;
    }
  }
  
  // Tower slots validation
  if(!Array.isArray(levelData.towerSlots)){
    return false;
  }
  for(const slot of levelData.towerSlots){
    if(typeof slot.x !== 'number' || typeof slot.y !== 'number'){
      return false;
    }
  }
  
  // Waves validation
  if(!Array.isArray(levelData.waves) || levelData.waves.length === 0){
    return false;
  }
  for(const wave of levelData.waves){
    if(typeof wave.speed !== 'number' || wave.speed <= 0){
      return false;
    }
    if(typeof wave.ops !== 'string'){
      return false;
    }
    // Must have at least normal or boss enemies
    const normalCount = wave.normal || 0;
    const bossCount = wave.boss || 0;
    if(normalCount + bossCount === 0){
      return false;
    }
  }
  
  return true;
}

async function populateLevelSelect(){
  const listEl = document.getElementById('levelSelectListModal');
  if(!listEl) return;
  listEl.innerHTML = '';
  
  if(levelsList.length === 0){
    listEl.innerHTML = '<p style="padding:20px; text-align:center; color:#888;">No valid levels found</p>';
    return;
  }
  
  for(const levelData of levelsList){
    const stars = getLevelStars(levelData.id);
    const unlocked = isLevelUnlocked(levelData.id, levelData.requiredStars || 0);
    
    const btn = document.createElement('button');
    btn.style.position = 'relative';
    btn.style.opacity = unlocked ? '1' : '0.5';
    btn.style.cursor = unlocked ? 'pointer' : 'not-allowed';
    
    const starDisplay = stars > 0 ? '⭐'.repeat(stars) + '☆'.repeat(3 - stars) : '☆☆☆';
    btn.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <span>${levelData.id}. ${levelData.name}</span>
        <span style="font-size:12px;">${starDisplay}</span>
      </div>
    `;
    
    if(unlocked){
      btn.onclick = ()=> selectLevel(levelData);
    } else {
      btn.onclick = ()=> {
        alert(`Unlock this level by earning ${levelData.requiredStars} total stars!`);
      };
    }
    
    listEl.appendChild(btn);
  }
}

function showLevelSelectScreen(){
  populateLevelSelect();
  const modal = document.getElementById('modalOverlay');
  if(modal){
    modal.classList.remove('hidden');
    document.getElementById('levelStep').classList.add('active');
    document.getElementById('playerStep').classList.remove('active');
  }
}

function populateShop(){
  const shop = document.getElementById('towerShopList');
  shop.innerHTML='';
  
  const towerIcons = {
    'arrow': '🏹',
    'cannon': '💣',
    'shock': '⚡'
  };
  
  for(const d of towersDefs){
    const b = document.createElement('button');
    b.className='tower-btn';
    const icon = towerIcons[d.id] || '🗼';
    b.innerHTML = `<span style="font-size:20px; margin-right:8px;">${icon}</span>${d.name} <span style="color:#2fd062; font-weight:bold;">$${d.cost}</span>`; 
    b.onclick = ()=> openPopup(d);
    shop.appendChild(b);
  }
}

function openPopup(def){
  const overlay = document.getElementById('towerPopupOverlay');
  overlay.classList.add('active');
  document.getElementById('towerPopupTitle').textContent = def.name;
  document.getElementById('towerPopupStats').innerHTML = `Damage: ${def.damage}<br>Range: ${def.range}<br>Speed: ${def.fireRate}/s<br>Proj Spd: ${def.projectileSpeed}<br>Cost: ${def.cost}`;
  
  // Draw tower preview
  drawTowerPreview(def);
  
  const buyBtn = document.getElementById('towerBuyBtn');
  buyBtn.disabled = gameState.coins < def.cost;
  buyBtn.onclick = ()=> startPlacing(def);
}

function drawTowerPreview(def){
  const canvas = document.getElementById('towerPreviewCanvas');
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  // Draw tower in center of canvas
  ctx.save();
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.fillStyle = def.color;
  
  switch(def.shape){
    case 'triangle':
      ctx.beginPath();
      ctx.moveTo(0, -18); ctx.lineTo(16, 14); ctx.lineTo(-16, 14); ctx.closePath(); ctx.fill();
      break;
    case 'circle':
      ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI*2); ctx.fill();
      break;
    case 'square':
      ctx.fillRect(-18, -18, 36, 36);
      break;
  }
  
  // Draw range indicator as a faint circle
  ctx.strokeStyle = 'rgba(255, 200, 100, 0.3)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(0, 0, def.range / 3, 0, Math.PI*2); // Scaled down for visibility
  ctx.stroke();
  
  ctx.restore();
}

function startPlacing(def){
  const overlay = document.getElementById('towerPopupOverlay');
  overlay.classList.remove('active');
  placingDef = def;
  updateCursorForPlacement();
  highlightSlots();
}

let placingDef = null;

function updateCursorForPlacement(){
  const canvas = document.getElementById('gameCanvas');
  if(!placingDef) {
    canvas.style.cursor = 'default';
    return;
  }
  // Visual indicator: change cursor to a crosshair or tower-like marker
  canvas.style.cursor = 'crosshair';
}

function cancelPlacement(){
  placingDef = null;
  updateCursorForPlacement();
  const slotsOverlay = document.getElementById('slotsOverlay');
  slotsOverlay.innerHTML = '';
}

function highlightSlots(){
  const slotsOverlay = document.getElementById('slotsOverlay');
  slotsOverlay.innerHTML='';
  if(!gameState.levelData) return;
  for(const slot of gameState.levelData.towerSlots){
    const div = document.createElement('div');
    div.className='slot';
    const occupied = gameState.placedTowers.some(t=> Math.hypot(t.x-slot.x, t.y-slot.y) < 5);
    if(occupied) div.classList.add('occupied');
    div.style.left=slot.x+'px'; div.style.top=slot.y+'px';
    if(!occupied && placingDef){
      div.style.pointerEvents='auto'; 
      div.style.cursor='pointer';
      div.style.borderColor='#4fc3dc'; // highlight available slots
      div.onclick = (e)=> { 
        e.stopPropagation();
        placeTower(slot.x, slot.y);
        cancelPlacement();
      };
    } else {
      div.style.pointerEvents='none';
    }
    slotsOverlay.appendChild(div);
  }
}

function placeTower(x,y){
  if(!placingDef) return;
  if(gameState.coins < placingDef.cost) return;
  gameState.coins -= placingDef.cost;
  gameState.placedTowers.push(new Tower(placingDef,x,y));
  placingDef = null;
  updateHUD();
  highlightSlots();
}

export function updateHUD(){
  document.getElementById('hudHearts').textContent = `❤️ ${gameState.hearts}`;
  document.getElementById('hudCoins').textContent = `💰 ${gameState.coins}`;
  document.getElementById('hudRound').textContent = `📊 Round: ${gameState.roundIndex+1} / ${gameState.levelData? gameState.levelData.waves.length: '?'}`;
  
  const comboEl = document.getElementById('hudCombo');
  comboEl.textContent = `🔥 Combo: ${gameState.comboStreak}`;
  
  // Update level title in sidebar
  if(gameState.levelData){
    const levelTitleEl = document.getElementById('levelTitle');
    if(levelTitleEl){
      levelTitleEl.textContent = gameState.levelData.name || 'Unknown Level';
    }
  }
  
  // Celebration effect at multiples of 10
  if(gameState.comboStreak > 0 && gameState.comboStreak % 10 === 0){
    comboEl.style.animation = 'pulse 0.5s';
    setTimeout(()=> comboEl.style.animation = '', 500);
  }
}

function selectLevel(level){
  gameState.currentLevel = level.id;
  resetForLevel(level);
  prepareCurrentRound();
  gameState.screen='playing';
  showScreen('shop');
  highlightSlots();
  const modal = document.getElementById('modalOverlay');
  if(modal) modal.classList.add('hidden');
}

export function showScreen(name){
  ['shop'].forEach(id=>{
    const el = document.getElementById(id+'Screen');
    if(el) el.classList.toggle('active', id===name);
  });
}

export function initUI(){
  const startBtnModal = document.getElementById('startBtnModal');
  if(startBtnModal){
    startBtnModal.onclick = ()=>{
      const val = document.getElementById('playerNameInputModal').value.trim() || 'Player';
      gameState.playerName = val;
      // Switch modal to level selection
      const playerStep = document.getElementById('playerStep');
      const levelStep = document.getElementById('levelStep');
      if(playerStep) playerStep.classList.remove('active');
      if(levelStep) levelStep.classList.add('active');
    };
  }
  document.getElementById('towerCancelBtn').onclick = ()=>{
    cancelPlacement();
    document.getElementById('towerPopupOverlay').classList.remove('active');
  };
  document.getElementById('resumeBtn').onclick = ()=>{
    gameState.paused = false;
    document.getElementById('pauseOverlay').classList.remove('active');
  };
  
  // Victory screen buttons
  document.getElementById('retryLevelBtn').onclick = ()=>{
    document.getElementById('victoryOverlay').style.display = 'none';
    resetForLevel(gameState.levelData);
    prepareCurrentRound();
  };
  
  document.getElementById('levelSelectBtn').onclick = ()=>{
    document.getElementById('victoryOverlay').style.display = 'none';
    showLevelSelectScreen();
  };
  
  document.getElementById('continueBtn').onclick = async ()=>{
    document.getElementById('victoryOverlay').style.display = 'none';
    const nextLevelId = gameState.levelData.unlocks?.[0];
    if(nextLevelId){
      const levelData = await fetch(`./data/levels/level${nextLevelId}.json`).then(r=>r.json());
      selectLevel(levelData);
    }
  };
  const canvas = document.getElementById('gameCanvas');
  canvas.addEventListener('click', (e)=>{
    // Only check if clicking manual tower (tower placement is handled by slot onclick)
    if(placingDef) return; // Don't interfere with placement
    if(gameState.screen !== 'playing') return; // Only during gameplay
    
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left; const y = e.clientY - rect.top;
    const mt = gameState.manualTower;
    const dist = Math.hypot(x-mt.x,y-mt.y);
    if(dist <= mt.radius){
      if(!gameState.manualTower.typing){
        gameState.manualTower.typing = true;
        gameState.manualTower.typed = '';
        showTypingMode();
      }
    }
  });
  window.addEventListener('keydown',(e)=>{
    // Pause toggle on spacebar (only during gameplay, not during typing or when modal is open)
    if(e.code === 'Space' && gameState.screen === 'playing' && !gameState.manualTower.typing){
      e.preventDefault();
      gameState.paused = !gameState.paused;
      document.getElementById('pauseOverlay').classList.toggle('active', gameState.paused);
      return;
    }
    const mt = gameState.manualTower;
    
    // ENTER to toggle typing mode
    if(e.key === 'Enter' && gameState.screen === 'playing'){
      e.preventDefault();
      if(!mt.typing){
        mt.typing = true;
        mt.typed = '';
        showTypingMode();
      } else {
        submitManualAnswer();
      }
      return;
    }
    
    // If not in typing mode, ignore other keys
    if(!mt.typing) return;
    
    // ESC to exit typing mode
    if(e.key === 'Escape'){
      e.preventDefault();
      mt.typing = false;
      mt.typed = '';
      hideTypingMode();
      return;
    }
    if(e.key === 'Backspace'){ 
      e.preventDefault();
      mt.typed = mt.typed.slice(0,-1); 
    }
    else if(/^[0-9]$/.test(e.key)){ 
      e.preventDefault();
      mt.typed += e.key; 
    }
    document.getElementById('typingInputField').value = mt.typed;
  });
}

// Ensure hearts HUD clamps after external changes (e.g., enemy leak)
export function clampHearts(){
  if(gameState.hearts < 0) gameState.hearts = 0;
}

function showTypingMode(){
  const overlay = document.getElementById('typingInput');
  overlay.classList.add('active');
  const inputField = document.getElementById('typingInputField');
  inputField.value = '';
  inputField.focus();
}

function hideTypingMode(){
  const overlay = document.getElementById('typingInput');
  overlay.classList.remove('active');
}

function submitManualAnswer(){
  const mt = gameState.manualTower;
  const value = parseInt(mt.typed,10);
  if(isNaN(value)) return;
  
  // Find enemy whose answer matches; prefer one furthest along path
  let target = null; let maxProg=-1;
  for(const e of gameState.enemies){
    if(e.dead) continue;
    if(e.operation.answer === value){
      if(e.progress > maxProg){ target=e; maxProg=e.progress; }
    }
  }
  
  const inputField = document.getElementById('typingInputField');
  
  gameState.totalAttempts++;
  
  if(target){
    // Correct answer!
    gameState.correctAnswers++;
    gameState.comboStreak++;
    if(gameState.comboStreak > gameState.maxCombo){
      gameState.maxCombo = gameState.comboStreak;
    }
    gameState.lastTargetedEnemy = target;
    
    // Calculate bonus coins based on streak
    let bonusCoins = 0;
    if(gameState.comboStreak >= 10){
      bonusCoins = Math.floor(gameState.comboStreak / 10) * 2;
    }
    
    if(target.isBoss){
      const dmg = target.maxHealth * gameState.manualDamageBossFactor;
      target.damage(dmg);
    } else {
      target.damage(target.health); // instant kill
    }
    
    // Add bonus coins
    if(bonusCoins > 0){
      gameState.coins += bonusCoins;
      const pos = target.getPosition();
      addFloatingText(pos.x, pos.y - 30, `+${bonusCoins} BONUS`, '#ffcc33');
    }
    
    // Celebration at multiples of 10
    if(gameState.comboStreak % 10 === 0){
      const pos = target.getPosition();
      addFloatingText(pos.x, pos.y - 50, `${gameState.comboStreak} COMBO!`, '#ff77ff', 18);
    }
    
    // Flash green
    inputField.style.borderColor = '#33ff33';
    setTimeout(()=> inputField.style.borderColor = '#4fc3dc', 200);
    
  } else {
    // Wrong answer!
    gameState.comboStreak = 0;
    
    // Flash red and shake
    inputField.classList.add('wrong');
    setTimeout(()=> inputField.classList.remove('wrong'), 300);
    
    // Speed boost the most threatening enemy (furthest along the path)
    let alertEnemy = null;
    let maxProgress = -1;
    for(const e of gameState.enemies){
      if(e.dead) continue;
      if(e.progress > maxProgress){
        maxProgress = e.progress;
        alertEnemy = e;
      }
    }
    
    if(alertEnemy && !alertEnemy.dead){
      alertEnemy.alertSpeed();
      const pos = alertEnemy.getPosition();
      addFloatingText(pos.x, pos.y - 30, 'WRONG!', '#ff4444');
    }
  }
  
  mt.typed=''; 
  inputField.value='';
  updateHUD();
}

function addFloatingText(x, y, text, color, size=16){
  gameState.floatingTexts.push({x, y, text, color, life:1000, size});
}

// Victory Screen
export function showVictoryScreen(){
  const accuracy = gameState.totalAttempts > 0 ? Math.round((gameState.correctAnswers / gameState.totalAttempts) * 100) : 100;
  const stars = calculateStars(accuracy, gameState.hearts);
  
  // Save progress
  saveProgress(gameState.currentLevel, stars);
  
  const overlay = document.getElementById('victoryOverlay');
  overlay.style.display = 'flex';
  
  // Show stars
  const starsEl = document.getElementById('victoryStars');
  starsEl.textContent = '⭐'.repeat(stars) + '☆'.repeat(3 - stars);
  
  // Show stats
  const coinsEarned = gameState.coins - gameState.startCoins;
  const statsEl = document.getElementById('victoryStats');
  statsEl.innerHTML = `
    <div style="display:flex; justify-content:space-between;"><span>Accuracy:</span><span style="color:#4fc3dc; font-weight:bold;">${accuracy}%</span></div>
    <div style="display:flex; justify-content:space-between;"><span>Max Combo:</span><span style="color:#ffcc33; font-weight:bold;">${gameState.maxCombo}</span></div>
    <div style="display:flex; justify-content:space-between;"><span>Coins Earned:</span><span style="color:#2fd062; font-weight:bold;">${coinsEarned}</span></div>
    <div style="display:flex; justify-content:space-between;"><span>Hearts Left:</span><span style="color:#ff5777; font-weight:bold;">${gameState.hearts}</span></div>
  `;
  
  // Check if next level is unlocked
  const nextLevelId = gameState.levelData.unlocks?.[0];
  const continueBtn = document.getElementById('continueBtn');
  if(nextLevelId){
    continueBtn.style.display = 'block';
    continueBtn.disabled = false;
  } else {
    continueBtn.style.display = 'none';
  }
}

export function showGameOverScreen(){
  const accuracy = gameState.totalAttempts > 0 ? Math.round((gameState.correctAnswers / gameState.totalAttempts) * 100) : 0;
  
  const overlay = document.getElementById('victoryOverlay');
  overlay.style.display = 'flex';
  
  // Show 0 stars for game over
  const starsEl = document.getElementById('victoryStars');
  starsEl.textContent = '💀 GAME OVER 💀';
  
  // Update title
  const titleEl = overlay.querySelector('h2');
  if(titleEl){
    titleEl.textContent = 'Level Failed!';
    titleEl.style.color = '#ff5777';
  }
  
  // Show stats
  const coinsEarned = gameState.coins - gameState.startCoins;
  const statsEl = document.getElementById('victoryStats');
  statsEl.innerHTML = `
    <div style="display:flex; justify-content:space-between;"><span>Accuracy:</span><span style="color:#4fc3dc; font-weight:bold;">${accuracy}%</span></div>
    <div style="display:flex; justify-content:space-between;"><span>Max Combo:</span><span style="color:#ffcc33; font-weight:bold;">${gameState.maxCombo}</span></div>
    <div style="display:flex; justify-content:space-between;"><span>Coins Earned:</span><span style="color:#2fd062; font-weight:bold;">${coinsEarned}</span></div>
    <div style="display:flex; justify-content:space-between;"><span>You ran out of hearts!</span><span style="color:#ff5777; font-weight:bold;">💔</span></div>
  `;
  
  // Hide continue button for game over
  const continueBtn = document.getElementById('continueBtn');
  continueBtn.style.display = 'none';
}

function calculateStars(accuracy, hearts){
  if(hearts <= 0) return 0; // Failed
  if(accuracy >= 90 && hearts >= 4) return 3;
  if(accuracy >= 70) return 2;
  return 1;
}

function saveProgress(levelId, stars){
  const progress = loadProgress();
  if(!progress[levelId] || progress[levelId] < stars){
    progress[levelId] = stars;
    localStorage.setItem('mathDefenseProgress', JSON.stringify(progress));
  }
}

function loadProgress(){
  const saved = localStorage.getItem('mathDefenseProgress');
  return saved ? JSON.parse(saved) : {};
}

export function getTotalStars(){
  const progress = loadProgress();
  return Object.values(progress).reduce((sum, stars) => sum + stars, 0);
}

export function getLevelStars(levelId){
  const progress = loadProgress();
  return progress[levelId] || 0;
}

export function isLevelUnlocked(levelId, requiredStars){
  const totalStars = getTotalStars();
  return totalStars >= requiredStars;
}

export function drawOverlay(ctx){
  drawManualTower(ctx);
  for(const t of gameState.placedTowers){ t.draw(ctx); }
}
