const STORAGE_KEY = 'color-games.preferences.v1';
const mounted = new WeakMap();

function readSoundPreference() {
  try {
    const preference = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return typeof preference?.soundEnabled === 'boolean' ? preference.soundEnabled : true;
  } catch { return true; }
}

/** Mount once per root. Call destroy() before handing the same shell to another game. */
export function mountControls(root, { onReplay, onRestart, onSoundChange } = {}) {
  mounted.get(root)?.destroy();
  let soundEnabled = readSoundPreference();
  let destroyed = false;
  const listeners = [];
  const sound = root.querySelector('[data-action="sound"]');
  const replay = root.querySelector('[data-action="replay"]');
  const restarts = [...root.querySelectorAll('[data-action="restart"]')];
  const progressPanel = root.querySelector('[data-progress]');
  const summary = root.querySelector('[data-summary]');
  const status = root.querySelector('[data-status]');

  function listen(element, callback) {
    if (!element) return;
    element.addEventListener('click', callback);
    listeners.push(() => element.removeEventListener('click', callback));
  }
  function renderSound() {
    if (!sound) return;
    sound.setAttribute('aria-pressed', String(soundEnabled));
    sound.querySelector('[data-sound-label]').textContent = soundEnabled ? 'เปิดเสียงอยู่' : 'ปิดเสียงอยู่';
  }
  if (sound) sound.disabled = false;
  renderSound();
  listen(sound, () => {
    soundEnabled = !soundEnabled;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ soundEnabled })); } catch { /* Storage is optional. */ }
    renderSound();
    if (typeof onSoundChange === 'function') onSoundChange(soundEnabled);
  });
  if (replay) replay.disabled = typeof onReplay !== 'function';
  if (typeof onReplay === 'function') listen(replay, () => onReplay());
  for (const button of restarts) {
    button.disabled = typeof onRestart !== 'function';
    if (typeof onRestart === 'function') listen(button, () => onRestart());
  }

  const api = {
    get soundEnabled() { return soundEnabled; },
    setProgress(completed, total) {
      if (destroyed || !progressPanel) return;
      const valid = Number.isInteger(completed) && Number.isInteger(total) && total > 0 && completed >= 0 && completed <= total;
      progressPanel.hidden = !valid;
      if (!valid) return;
      const progress = progressPanel.querySelector('progress');
      progress.max = total;
      progress.value = completed;
      progressPanel.querySelector('[data-progress-label]').textContent = `ทำแล้ว ${completed} จาก ${total}`;
    },
    setStatus(message = '') {
      if (!destroyed && status) status.textContent = message;
    },
    showSummary(visible = true) {
      if (!destroyed && summary) summary.hidden = !visible;
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      listeners.forEach(remove => remove());
      [sound, replay, ...restarts].filter(Boolean).forEach(button => { button.disabled = true; });
      if (progressPanel) progressPanel.hidden = true;
      if (summary) summary.hidden = true;
      if (status) status.textContent = '';
      mounted.delete(root);
    },
  };
  mounted.set(root, api);
  return api;
}
