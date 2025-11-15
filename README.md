# Math Defense

An educational browser-based tower defense game where players solve math problems to destroy enemies. Perfect for kids practicing arithmetic while having fun!

## Core Gameplay
- Enemies travel along curved paths displaying math operations (e.g., "3 x 2")
- Press **ENTER** to activate typing mode and submit answers
- Correct answers destroy normal enemies instantly; bosses take heavy damage
- Auto towers shoot enemies automatically based on their stats
- 5 hearts; lose one when an enemy reaches the end
- 5 waves per level with boss encounters in the final wave

## Key Features

### 🎯 Combo & Scoring System
- Build combo streaks with consecutive correct answers
- Wrong answers reset combo and make the targeted enemy speed up temporarily
- Earn bonus coins at combo milestones (every 10 hits)
- Visual celebrations at 10, 20, 30+ combos
- Track max combo and accuracy per level

### ⭐ Star Rating & Progression
- Earn 1-3 stars per level based on:
  - ⭐ Complete level (hearts > 0)
  - ⭐⭐ Complete + 70% accuracy
  - ⭐⭐⭐ Complete + 90% accuracy + 4+ hearts
- Victory screen shows detailed stats after each level
- Progress saved automatically in browser storage
- Levels unlock as you earn stars

### 🗼 Tower System
- **Buy Mode**: Click tower in shop → Modal shows stats & preview → Buy with coins
- **Place Mode**: Cursor becomes crosshair → Click highlighted slot to place
- **Manual Tower**: Center tower for typing answers (doesn't auto-shoot)
- Three tower types: Arrow (fast), Cannon (heavy), Shock (rapid)
- All stats configurable in `data/towers.json`

### ⏸️ Game Controls
- **SPACE**: Pause/unpause game
- **ENTER**: Activate typing mode
- **ESC**: Exit typing mode
- **Numbers**: Type answer
- **ENTER** (in typing mode): Submit answer

## Run
Simply open `index.html` in a modern browser (Chrome/Firefox). No build step needed.

Or use the included server:
```bash
cd /home/manuel220/mathdefense
python3 -m http.server 5173
```
Then visit: http://localhost:5173/index.html

## Project Structure
```
mathdefense/
├── index.html              # Main HTML with UI and modals
├── data/
│   ├── towers.json         # Tower definitions (damage, range, speed, cost)
│   └── levels/
│       ├── level1.json     # Level 1: Training Grounds
│       ├── level2.json     # Level 2: Curvy Canyon
│       └── level3.json     # Level 3: Boss Gauntlet
└── src/
    ├── main.js             # Entry point
    ├── state.js            # Game state management
    ├── gameLoop.js         # Update and render loop
    ├── ui.js               # UI logic, modals, input handling
    ├── entities/
    │   ├── enemy.js        # Enemy class with movement & rendering
    │   ├── tower.js        # Tower class with auto-shooting
    │   └── projectile.js   # Projectile collision & rendering
    └── logic/
        ├── path.js         # Path interpolation for enemy movement
        └── waves.js        # Wave spawning and level completion
```

## Configuration

### Adding/Editing Towers (`data/towers.json`)
```json
{
  "id": "arrow",
  "name": "Arrow Tower",
  "damage": 12,
  "range": 150,
  "fireRate": 1.2,
  "projectileSpeed": 420,
  "cost": 60,
  "color": "#6bc2ff",
  "shape": "triangle"
}
```

### Creating Levels (`data/levels/levelX.json`)
```json
{
  "id": 1,
  "name": "Training Grounds",
  "bossCount": 1,
  "requiredStars": 0,
  "unlocks": [2],
  "theme": "multiplication",
  "path": [{"x":450,"y":0}, {"x":120,"y":70}, ...],
  "towerSlots": [{"x":340,"y":100}, ...],
  "waves": [
    {"normal": 6, "speed": 50, "ops": "easy"},
    {"normal": 8, "speed": 55, "ops": "easy"},
    {"normal": 10, "speed": 60, "ops": "mixed"},
    {"normal": 12, "speed": 65, "ops": "mixed"},
    {"normal": 6, "boss": 1, "speed": 55, "ops": "mixed"}
  ]
}
```

**Fields:**
- `requiredStars`: Total stars needed to unlock (0 = always unlocked)
- `unlocks`: Array of level IDs that unlock after completing this level
- `theme`: Operation difficulty (`easy` = x only, `mixed` = x+, `hard` = x+-)
- `ops`: Per-wave operation type

## Roadmap / Future Ideas
- 🎵 Sound effects and background music
- 🎨 Visual themes per level (forest, desert, ice)
- 📊 Global leaderboards
- 📱 Mobile-friendly touch controls
- 🏆 Achievement system
- 🔧 In-game level editor
- ➗ More operation types (division, fractions, exponents)
- 🌐 Multiplayer co-op mode

## License
MIT (You may adapt freely.)
