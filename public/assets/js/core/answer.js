export const COLORS = ['red', 'yellow', 'blue', 'orange', 'green'];
export function validateTasks(tasks) {
  if (!Array.isArray(tasks) || !tasks.length) throw Error('No tasks');
  const ids = new Set();
  for (const task of tasks) {
    if (!task.id || ids.has(task.id) || typeof task.instruction !== 'string') throw Error('Invalid task');
    ids.add(task.id);
    for (const list of [task.sources, task.targets]) {
      if (!Array.isArray(list) || !list.length || new Set(list.map(x => x.id)).size !== list.length || list.some(x => !x.id || !COLORS.includes(x.colorId))) throw Error('Invalid pieces');
    }
    const target = task.targets.find(x => x.id === task.expected?.targetId && !x.disabled);
    if (!target || target.colorId !== task.expected.sourceColorId || !task.sources.some(x => x.colorId === target.colorId && !x.disabled)) throw Error('Invalid expected answer');
  }
}
export function checkAnswer(task, attempt) {
  if (!attempt || attempt.taskId !== task.id) return 'ignored';
  const source = task.sources.find(x => x.id === attempt.sourceId && !x.disabled);
  const target = task.targets.find(x => x.id === attempt.targetId && !x.disabled);
  if (!source || !target) return 'ignored';
  return source.colorId === task.expected.sourceColorId && target.id === task.expected.targetId && source.colorId === target.colorId ? 'correct' : 'retry';
}
