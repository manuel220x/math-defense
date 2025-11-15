# Level Editor Feature Documentation

## Overview
A standalone visual level editor tool for creating and editing Math Defense game levels. The editor provides an intuitive drag-and-drop interface for designing enemy paths, tower placement slots, and wave configurations.

## File Location
- **Path**: `/home/manuel220/mathdefense/editor.html`
- **Type**: Standalone HTML file with embedded CSS and JavaScript
- **Dependencies**: None (no build step required)

## Technical Specifications

### Canvas Dimensions
- **Width**: 900px
- **Height**: 600px
- **Grid Size**: 20px
- **Grid Snapping**: Optional toggle (enabled by default)
- **Zoom Range**: 50% to 200%
- **Zoom Step**: 10% per button click, 5% per scroll wheel

### Editor Components

#### 1. Toolbar (Left Side)
Located on the left side of the canvas, contains:
- **Mode Selector Buttons**:
  - Path Mode: Add/edit enemy path waypoints
  - Tower Slot Mode: Add/edit tower placement positions
  - Select Mode: Move/delete existing elements
- **Grid Toggle**: Enable/disable snap-to-grid (20px increments)
- **Zoom Controls**:
  - Zoom In: Increase zoom by 10%
  - Zoom Out: Decrease zoom by 10%
  - Reset: Return to 100% zoom
  - Zoom Level Display: Shows current zoom percentage
- **Clear All**: Reset current level data
- **Undo/Redo**: Step through editing history

#### 2. Canvas (Center)
- **Background**: Grid pattern (20px squares)
- **Path Visualization**: 
  - Waypoints rendered as draggable circles (radius: 8px, color: #ff6b6b)
  - Connected by curved Bezier paths (stroke: #ff6b6b, width: 3px, dashed)
  - Numbered labels on each waypoint showing sequence
- **Tower Slots**: 
  - Draggable circles (radius: 12px, color: #4dabf7)
  - Semi-transparent fill with solid border
- **Interactive States**:
  - Hover: Highlight element with glow effect
  - Selected: Bold border and scale up slightly
  - Dragging: Semi-transparent with offset shadow

#### 3. Properties Panel (Right Side)
Form-based configuration with collapsible sections and enhanced UX:

**UX Improvements:**
- **Sticky Stats Header**: Always visible at top showing waypoint/slot/wave counts
- **Collapsible Sections**: Click section headers to expand/collapse
- **Gradient Fade Indicator**: Visual cue appears at bottom when more content exists below
- **Smooth Transitions**: Animated expand/collapse with 300ms duration

##### Level Metadata (Collapsible)
- **Level ID** (number input)
- **Level Name** (text input)
- **Required Stars** (number input, min: 0)
- **Unlocks** (comma-separated level IDs)
- **Theme** (dropdown: "multiplication", "mixed", "hard")
- **Boss Count** (number input, min: 0)

##### Wave Configuration (Collapsible)
Dynamic table/list with columns:
- **Wave #** (auto-numbered, 1-based)
- **Normal Enemies** (number input)
- **Boss Enemies** (number input)
- **Speed** (number input)
- **Operations** (dropdown: "easy", "mixed", "hard")
- **Actions**: Delete button for each row
- **Add Wave Button**: Append new wave with default values

Default wave values:
```javascript
{
  normal: 5,
  boss: 0,
  speed: 50,
  ops: "easy"
}
```

#### 4. Export/Import Section (Collapsible)
- **Export JSON**: Download level as `.json` file
- **Import JSON**: Load existing level file
- **Copy JSON**: Copy JSON to clipboard
- **JSON Preview/Paste Textarea**: View or paste JSON data
- **Load from JSON**: Parse and load pasted JSON

## User Interactions

### Path Creation Workflow
1. Click "Path Mode" button in toolbar
2. Click on canvas to add waypoints in sequence
3. Waypoints automatically connect with curved paths
4. Drag existing waypoints to adjust positions
5. Right-click or Delete key to remove selected waypoint
6. Path preview updates in real-time

### Tower Slot Placement Workflow
1. Click "Tower Slot Mode" button
2. Click on canvas to place tower slot markers
3. Drag slots to reposition
4. Right-click or Delete key to remove selected slot

### Select Mode Workflow
1. Click "Select Mode" button
2. Click any element (waypoint or tower slot) to select
3. Drag to move
4. Press Delete key or right-click to remove
5. Click empty space to deselect

### Wave Editor Workflow
1. Click "Add Wave" to append new wave
2. Edit values in table inputs (updates live)
3. Click trash icon to delete wave
4. Waves automatically renumber

### Export/Import Workflow
1. **Export**: Click "Export JSON" → Downloads `levelX.json` with current settings
2. **Import**: Click "Import JSON" → File picker → Loads and renders level
3. **Copy**: Click "Copy JSON" → Copies to clipboard
4. **Paste**: Paste JSON into textarea → Click "Load from JSON" → Renders level

## Data Structure

### Internal State Format
```javascript
{
  id: 1,
  name: "Level Name",
  bossCount: 1,
  requiredStars: 0,
  unlocks: [2, 3],
  theme: "multiplication",
  path: [
    {x: 450, y: 0},
    {x: 120, y: 70},
    // ... more waypoints
  ],
  towerSlots: [
    {x: 340, y: 100},
    {x: 560, y: 180},
    // ... more slots
  ],
  waves: [
    {normal: 6, boss: 0, speed: 50, ops: "easy"},
    {normal: 8, boss: 0, speed: 55, ops: "easy"},
    {normal: 10, boss: 0, speed: 60, ops: "mixed"},
    {normal: 12, boss: 0, speed: 65, ops: "mixed"},
    {normal: 6, boss: 1, speed: 55, ops: "mixed"}
  ]
}
```

### JSON Output Format
Matches the game's level file format exactly:
- Located in `/data/levels/levelX.json`
- All numeric coordinates stored as integers
- Compatible with existing game engine

## Visual Design

### Color Palette
- **Path Waypoints**: #ff6b6b (red)
- **Tower Slots**: #4dabf7 (blue)
- **Grid Lines**: #e0e0e0 (light gray)
- **Canvas Background**: #f8f9fa (off-white)
- **Selected Element**: #ffd43b (yellow glow)
- **Hover State**: #20c997 (teal tint)

### Typography
- **Font Family**: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif
- **Toolbar Buttons**: 14px, bold
- **Labels**: 12px, normal
- **Waypoint Numbers**: 10px, bold, white text

### Layout
```
┌─────────────────────────────────────────────────────────┐
│ Level Editor                                            │
├──────────┬───────────────────────────┬──────────────────┤
│          │                           │ [Sticky Stats]   │
│ Toolbar  │       Canvas              │ Properties Panel │
│          │       (900x600)           │                  │
│  - Path  │                           │ ▼ Metadata       │
│  - Tower │    [Grid with elements]   │ ▼ Waves          │
│  - Select│                           │ ▼ Export/Import  │
│          │                           │                  │
│  Zoom    │                           │ [Fade gradient   │
│  Grid ☑  │                           │  when scrollable]│
│  Undo    │                           │                  │
└──────────┴───────────────────────────┴──────────────────┘
```

## Implementation Details

### HTML Structure
- Single file: `editor.html`
- Embedded `<style>` block in `<head>`
- Embedded `<script>` block at end of `<body>`
- No external dependencies

### JavaScript Architecture
```javascript
// State Management
const editorState = {
  currentMode: 'path' | 'tower' | 'select',
  levelData: { /* level object */ },
  selectedElement: null,
  isDragging: false,
  dragOffset: {x: 0, y: 0},
  history: [],
  historyIndex: -1,
  gridSnap: true
};

// Core Functions
- renderCanvas(): Draw all elements on canvas
- addWaypoint(x, y): Add path waypoint
- addTowerSlot(x, y): Add tower placement slot
- selectElement(element): Mark element as selected
- deleteElement(element): Remove from levelData
- snapToGrid(x, y): Round to nearest 20px if enabled
- exportJSON(): Generate and download JSON
- importJSON(file): Parse and load level data
- updateWaveTable(): Sync wave editor with levelData.waves
- saveToHistory(): Store state for undo/redo
```

### Event Handlers
- **Canvas Click**: Add element based on currentMode (coordinates adjusted for zoom)
- **Canvas MouseDown**: Start drag if element clicked (coordinates adjusted for zoom)
- **Canvas MouseMove**: Update drag position (coordinates adjusted for zoom)
- **Canvas MouseUp**: Finish drag, snap to grid
- **Canvas RightClick**: Delete selected element
- **Canvas Wheel**: Zoom in/out (5% per scroll)
- **Keyboard Delete**: Remove selected element
- **Keyboard Ctrl+Z**: Undo
- **Keyboard Ctrl+Y**: Redo

### Canvas Rendering (2D Context)
- Clear canvas each frame
- Draw grid lines (20px spacing)
- Draw path waypoints as circles with numbers
- Draw bezier curves between waypoints
- Draw tower slots as circles
- Apply hover/selected visual effects

## Validation Rules

### Path Constraints
- Minimum 2 waypoints required
- Maximum 20 waypoints recommended
- First waypoint typically near top edge (y < 50)
- Last waypoint typically near bottom edge (y > 550)
- Waypoints must be within canvas bounds (0-900, 0-600)

### Tower Slot Constraints
- No minimum/maximum enforced
- Must be within canvas bounds
- Should not overlap with path (visual warning optional)

### Wave Constraints
- Minimum 1 wave required
- Normal enemies: >= 0
- Boss enemies: >= 0
- At least one enemy type per wave (normal or boss) > 0
- Speed: 1-200 recommended range
- Operations: Must be one of ["easy", "mixed", "hard"]

### Metadata Constraints
- ID: Positive integer
- Name: Non-empty string
- Required Stars: >= 0
- Theme: One of ["multiplication", "mixed", "hard"]
- Boss Count: >= 0
- Unlocks: Array of positive integers

## Future Enhancement Ideas
- Multi-level project management
- Path preview animation (enemy movement simulation)
- Tower range visualization circles
- Copy/paste elements between levels
- Templates library
- Collision detection warnings
- Difficulty calculator based on path length, tower slots, waves
- Visual theme preview (backgrounds from game)
- Keyboard shortcuts reference panel

## Testing Checklist
- [ ] Create new level from scratch
- [ ] Add/remove/drag path waypoints
- [ ] Add/remove/drag tower slots
- [ ] Edit all metadata fields
- [ ] Add/edit/remove waves
- [ ] Export JSON and verify format matches game levels
- [ ] Import existing level1.json, level2.json, level3.json
- [ ] Undo/redo operations
- [ ] Grid snapping on/off
- [ ] Copy/paste JSON via textarea
- [ ] All elements stay within canvas bounds
- [ ] Selected element visual feedback
- [ ] Hover states work correctly

## Known Limitations
- No validation for path connectivity/smoothness
- No automatic path curve optimization
- No tower range overlap checking
- Single level editing (no project file)
- No visual game preview/playtest mode
- No collaborative editing features

## Recent Game Engine Improvements

### Movement & Performance
- **Distance-based path interpolation**: Fixed speed inconsistency where horizontal/vertical movements appeared different speeds
  - Previous: Divided progress equally by number of segments (ignoring actual distance)
  - Current: Calculates progress based on actual distance traveled along path
  - Result: Enemies move at constant speed regardless of path direction
- **Frame-rate independent movement**: Delta time capped at 100ms per frame to prevent jumps during FPS drops or tab switches
- **Smooth movement**: Speed calculated as pixels/second and properly converted to progress units

### UI Improvements
- **Level name in sidebar**: Moved from canvas to left panel header with prominent styling
- **Emoji indicators**: Top HUD now uses ❤️ (hearts), 💰 (coins), 📊 (round), 🔥 (combo) instead of text
- **Tower shop icons**: Added 🏹 (Arrow), 💣 (Cannon), ⚡ (Shock) icons to shop items
- **Path markers**: Simplified 🚪 (start) and 🏰 (finish) indicators without labels for cleaner look
- **Shop styling**: Improved title with icon and better visual hierarchy

### Bug Fixes
- **Game Over detection**: Added proper game over modal when hearts reach 0
  - Shows "💀 GAME OVER 💀" with failure stats
  - Includes retry and level select options
  - Prevents multiple triggers with `gameOverTriggered` flag
- **Wrong answer targeting**: Speed boost now goes to most threatening enemy (furthest along path)
  - Previous: Semi-random enemy near middle of path
  - Current: Enemy with highest progress value (closest to finish)
  - Makes consequences more intuitive and strategically meaningful

### Gameplay Improvements
- **Manual tower personalization**: Displays player name instead of "Manual" text
  - Truncates long names with ellipsis (max 10 characters)
  - Example: "SuperLongPlayerName" → "SuperLong…"
- **Click to activate typing**: Can now click on manual tower to enter typing mode
  - Alternative to pressing ENTER key
  - More intuitive for mouse-focused players

## Integration with Main Game
The editor outputs JSON files compatible with the game's data format:
- Place exported files in `/data/levels/` directory with naming convention `levelX.json` (e.g., `level4.json`, `level5.json`)
- Levels are **automatically discovered** on game load (scans level1.json through level20.json)
- **Validation performed** on each level file:
  - Required fields: id, name, theme, path (min 2 points), towerSlots, waves (min 1)
  - Duplicate IDs and names are automatically filtered out
  - Invalid levels are logged to console and skipped
- No manual code changes required - just add the file and refresh the game
- Level unlocking based on `requiredStars` and `unlocks` fields still applies
