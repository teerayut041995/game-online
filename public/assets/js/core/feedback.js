export function createFeedback({controls, area}) {
  let destroyed = false;
  const clear = () => { area.classList.remove('feedback-correct', 'feedback-retry'); controls.setStatus(''); };
  return {
    clear,
    show(result) {
      if (destroyed || result === 'ignored') return '';
      clear();
      const message = result === 'correct' ? 'เยี่ยมมาก ✓' : 'ลองดูสีอีกครั้งนะ';
      area.classList.add(`feedback-${result}`); controls.setStatus(message); return message;
    },
    destroy() { if (!destroyed) clear(); destroyed = true; },
  };
}
