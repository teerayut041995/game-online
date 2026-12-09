import {validateTasks, checkAnswer} from './answer.js';
export function createGameState(input) {
  validateTasks(input);
  const tasks = JSON.parse(JSON.stringify(input));
  let phase = 'ready', index = 0, completed = 0;
  const snapshot = () => ({phase, completed, total: tasks.length, task: JSON.parse(JSON.stringify(tasks[index]))});
  return {
    get snapshot() { return snapshot(); },
    start() { if (phase === 'ready') phase = 'playing'; return snapshot(); },
    submit(attempt) {
      if (phase !== 'playing') return 'ignored';
      const result = checkAnswer(tasks[index], attempt);
      if (result === 'correct') { completed++; phase = 'feedback'; }
      return result;
    },
    advance() {
      if (phase === 'feedback') { if (completed === tasks.length) phase = 'completed'; else { index++; phase = 'playing'; } }
      return snapshot();
    },
    restart() { if (phase !== 'destroyed') { phase = 'ready'; index = completed = 0; } return snapshot(); },
    destroy() { phase = 'destroyed'; },
  };
}
