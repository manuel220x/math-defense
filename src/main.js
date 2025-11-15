import { loadData, initUI } from './ui.js';
import { startLoop } from './gameLoop.js';

(async function init(){
  initUI();
  await loadData();
  startLoop();
})();
