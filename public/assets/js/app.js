import { mountControls } from './core/controls.js';
import { mountSession } from './core/session.js';
import { createColorMatchAdapter } from './games/color-match.js';
import { createRabbitTailAdapter } from './games/rabbit-tail.js';
import { createRabbitPathAdapter } from './games/rabbit-path.js';
import { createColorSortAdapter } from './games/color-sort.js';
import { createIceCreamAdapter } from './games/ice-cream.js';

const root = document.querySelector('[data-game-root]');
if (root) {
  const adapters = {
    'color-match': createColorMatchAdapter,
    'rabbit-tail': createRabbitTailAdapter,
    'rabbit-path': createRabbitPathAdapter,
    'color-sort': createColorSortAdapter,
    'ice-cream': createIceCreamAdapter,
  };
  const createAdapter = adapters[root.dataset.gameId];
  if (!createAdapter) {
    mountControls(root);
  } else {
    try {
      const config = JSON.parse(document.querySelector('#game-config')?.textContent || '');
      mountSession(root, createAdapter(config));
    } catch {
      mountControls(root);
      const area = root.querySelector('#game-area');
      area.replaceChildren();
      area.textContent = 'เปิดกิจกรรมไม่ได้ กรุณาลองใหม่';
    }
  }
}
