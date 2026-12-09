<!doctype html><html lang="en"><meta charset="utf-8"><title>Phase 1 control tests</title>
<body><h1>Phase 1 control tests</h1><p id="result">Running…</p><pre id="details"></pre><div id="fixture"></div>
<script type="module">
import { mountControls } from '<?= htmlspecialchars($base, ENT_QUOTES, 'UTF-8') ?>/assets/js/core/controls.js';
const base = <?= json_encode($base) ?>;
const key = 'color-games.preferences.v1';
const storage = window.localStorage;
const saved = storage.getItem(key);
const descriptor = Object.getOwnPropertyDescriptor(window, 'localStorage');
let checks = 0;
function check(condition, message) { if (!condition) throw Error(message); checks++; }
try {
  const html = await (await fetch(base + '/games/color-match.php')).text();
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const root = document.importNode(doc.querySelector('[data-game-root]'), true);
  document.querySelector('#fixture').append(root);
  const sound = root.querySelector('[data-action="sound"]');
  const replay = root.querySelector('[data-action="replay"]');
  const restart = root.querySelector('[data-action="restart"]');
  const progress = root.querySelector('[data-progress]');
  const summary = root.querySelector('[data-summary]');
  storage.removeItem(key);
  let api = mountControls(root);
  check(api.soundEnabled && sound.getAttribute('aria-pressed') === 'true', 'Default sound');
  check(replay.disabled && restart.disabled, 'Missing callbacks are disabled');
  sound.click();
  check(!api.soundEnabled && sound.textContent.includes('ปิดเสียงอยู่'), 'Sound label and state');
  check(JSON.parse(storage.getItem(key)).soundEnabled === false, 'Preference saved');
  api = mountControls(root);
  check(!api.soundEnabled, 'Preference restored across mounts');
  let replayCount = 0, restartCount = 0, soundCount = 0;
  const callbacks = { onReplay: () => replayCount++, onRestart: () => restartCount++, onSoundChange: () => soundCount++ };
  api = mountControls(root, callbacks);
  api = mountControls(root, callbacks);
  replay.click(); restart.click(); sound.click();
  check(replayCount === 1 && restartCount === 1 && soundCount === 1, 'No duplicate listeners on remount');
  api.setProgress(3, 5);
  check(!progress.hidden && progress.querySelector('progress').value === 3 && progress.textContent.includes('3 จาก 5'), 'Real progress renders');
  for (const input of [[0,0],[-1,5],[6,5],[1.5,5],[NaN,5]]) { api.setProgress(...input); check(progress.hidden, 'Invalid progress hidden'); }
  api.setStatus('<img src=x onerror=alert(1)>');
  check(!root.querySelector('[data-status] img') && root.querySelector('[data-status]').textContent.includes('<img'), 'Status uses text, not HTML');
  api.showSummary(); check(!summary.hidden, 'Summary may be shown explicitly');
  api.destroy(); api.destroy();
  check(sound.disabled && replay.disabled && restart.disabled && summary.hidden && progress.hidden, 'Destroy resets controls and panels');
  replay.disabled = false; restart.disabled = false; sound.disabled = false;
  replay.click(); restart.click(); sound.click();
  check(replayCount === 1 && restartCount === 1 && soundCount === 1, 'Destroy removes listeners');
  api.setProgress(1,5); api.showSummary(); check(summary.hidden && progress.hidden, 'Destroyed API is inert');
  storage.setItem(key, 'broken JSON'); api = mountControls(root);
  check(api.soundEnabled, 'Corrupt preference defaults safely'); api.destroy();
  storage.setItem(key, '{"soundEnabled":"false"}'); api = mountControls(root);
  check(api.soundEnabled, 'Wrong preference type defaults safely'); api.destroy();
  Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new DOMException('Blocked', 'SecurityError'); } });
  api = mountControls(root); sound.click();
  check(!api.soundEnabled, 'Storage blocked: toggle still works'); api.destroy();
  document.querySelector('#result').textContent = `PASS — ${checks} checks`;
} catch (error) {
  document.querySelector('#result').textContent = 'FAIL';
  document.querySelector('#details').textContent = error.stack;
} finally {
  if (descriptor) Object.defineProperty(window, 'localStorage', descriptor);
  else delete window.localStorage;
  if (saved === null) storage.removeItem(key); else storage.setItem(key, saved);
  document.querySelector('#fixture').replaceChildren();
}
</script></body></html>
