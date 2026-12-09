const COLOR_ORDER = ['blue', 'green', 'red', 'yellow', 'orange'];

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function objectName(label, colorLabel) {
  return label.replace(colorLabel, '').trim();
}

function objectImage(source) {
  const image = element('img', 'match-object__image');
  image.src = source.imageUrl;
  image.alt = '';
  image.draggable = false;
  const fallback = element('span', 'match-object__fallback', source.label);
  fallback.hidden = true;
  fallback.setAttribute('aria-hidden', 'true');
  image.addEventListener('error', () => {
    image.hidden = true;
    fallback.hidden = false;
  }, {once: true});
  return {image, fallback};
}

function sourceRow(task, currentTask, completed) {
  const source = task.sources[0];
  const colorLabel = task.targets.find(target => target.colorId === source.colorId).label;
  const name = objectName(source.label, colorLabel);
  const row = element('div', 'match-row match-source-row');
  const button = element('button', 'match-choice match-object');
  button.type = 'button';
  button.dataset.color = source.colorId;
  button.dataset.sourceKey = source.id;
  const active = task.id === currentTask.id && !completed;
  if (active) {
    button.dataset.sourceId = source.id;
    button.dataset.active = 'true';
    button.setAttribute('aria-label', 'เลือก' + name);
    button.setAttribute('aria-pressed', 'false');
  } else {
    button.disabled = true;
    button.setAttribute('aria-label', name + (completed ? ' จับคู่แล้ว' : ' รอจับคู่'));
  }
  if (completed) button.dataset.completed = 'true';
  const visual = objectImage(source);
  const nameLabel = element('span', 'match-object__name', name);
  const node = element('span', 'match-node');
  node.setAttribute('aria-hidden', 'true');
  button.append(visual.image, visual.fallback, nameLabel, node);
  row.append(button);
  return row;
}

function targetRow(target, completed) {
  const row = element('div', 'match-row match-target-row');
  const button = element('button', 'match-choice match-color');
  button.type = 'button';
  button.dataset.targetId = target.id;
  button.dataset.targetKey = target.id;
  button.dataset.color = target.colorId;
  button.setAttribute('aria-label', 'จับคู่กับ' + target.label);
  if (completed) {
    button.disabled = true;
    button.dataset.completed = 'true';
  }
  const node = element('span', 'match-node');
  node.setAttribute('aria-hidden', 'true');
  const swatch = element('span', 'match-color__swatch');
  swatch.setAttribute('aria-hidden', 'true');
  button.append(node, swatch, element('span', 'match-color__label', target.label));
  row.append(button);
  return row;
}

function pointWithin(node, board) {
  const nodeRect = node.getBoundingClientRect();
  const boardRect = board.getBoundingClientRect();
  return {
    x: ((nodeRect.left + nodeRect.width / 2 - boardRect.left) / boardRect.width) * 100,
    y: ((nodeRect.top + nodeRect.height / 2 - boardRect.top) / boardRect.height) * 100,
  };
}

function addLine(svg, start, end, className = 'matching-line') {
  const node = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  node.setAttribute('x1', String(start.x));
  node.setAttribute('y1', String(start.y));
  node.setAttribute('x2', String(end.x));
  node.setAttribute('y2', String(end.y));
  node.setAttribute('vector-effect', 'non-scaling-stroke');
  node.setAttribute('class', className);
  svg.append(node);
  return node;
}

function drawCompleted(area, matches) {
  const board = area.querySelector('.matching-board');
  const svg = area.querySelector('.matching-lines');
  if (!board || !svg) return;
  svg.replaceChildren();
  for (const [sourceId, targetId] of matches) {
    const source = [...area.querySelectorAll('[data-source-key]')].find(item => item.dataset.sourceKey === sourceId);
    const target = [...area.querySelectorAll('[data-target-key]')].find(item => item.dataset.targetKey === targetId);
    if (!source || !target) continue;
    addLine(svg, pointWithin(source.querySelector('.match-node'), board), pointWithin(target.querySelector('.match-node'), board));
  }
}

function readyView(onStart) {
  const view = element('div', 'game-ready');
  const preview = element('span', 'ready-match');
  preview.setAttribute('aria-hidden', 'true');
  const objectDot = element('i', 'ready-match__object');
  objectDot.dataset.color = 'red';
  const colorDot = element('i', 'ready-match__color');
  colorDot.dataset.color = 'red';
  preview.append(objectDot, element('i', 'ready-match__line'), colorDot);
  const heading = element('h2', '', 'ลากเส้นจับคู่ภาพกับสี');
  heading.id = 'game-area-title';
  const instruction = element('p', '', 'ลากจากภาพไปหาสี หรือแตะภาพแล้วแตะสี');
  const start = element('button', 'button button-primary', 'เริ่มเล่น');
  start.type = 'button';
  start.addEventListener('click', onStart, {once: true});
  view.append(preview, heading, instruction, start);
  return view;
}

export function createColorMatchAdapter(config) {
  if (!config || !Array.isArray(config.tasks)) throw new Error('Invalid color-match config');
  const matches = new Map();
  const targets = config.tasks[0].targets;
  return {
    tasks: config.tasks,
    keepAreaOnComplete: true,
    renderReady(area, onStart) {
      area.replaceChildren(readyView(onStart));
    },
    renderTask(area, currentTask) {
      const heading = element('h2', 'prototype-instruction', currentTask.instruction);
      heading.id = 'game-area-title';
      const hint = element('p', 'matching-hint', 'จับคู่ทีละภาพ เส้นที่ถูกต้องจะค้างไว้');
      const board = element('div', 'matching-board');
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('class', 'matching-lines');
      svg.setAttribute('viewBox', '0 0 100 100');
      svg.setAttribute('preserveAspectRatio', 'none');
      svg.setAttribute('aria-hidden', 'true');
      const sourceColumn = element('div', 'match-column match-source-column');
      config.tasks.forEach(task => sourceColumn.append(sourceRow(task, currentTask, matches.has(task.sources[0].id))));
      const targetColumn = element('div', 'match-column match-target-column');
      COLOR_ORDER.forEach(color => {
        const target = targets.find(item => item.colorId === color);
        targetColumn.append(targetRow(target, [...matches.values()].includes(target.id)));
      });
      board.append(svg, sourceColumn, targetColumn);
      area.replaceChildren(heading, hint, board);
      drawCompleted(area, matches);
    },
    applyCorrect(area, attempt) {
      matches.set(attempt.sourceId, attempt.targetId);
      area.querySelectorAll('[data-source-id], [data-target-id]').forEach(control => { control.disabled = true; });
      const source = [...area.querySelectorAll('[data-source-key]')].find(item => item.dataset.sourceKey === attempt.sourceId);
      const target = [...area.querySelectorAll('[data-target-key]')].find(item => item.dataset.targetKey === attempt.targetId);
      source?.setAttribute('data-completed', 'true');
      target?.setAttribute('data-completed', 'true');
      drawCompleted(area, matches);
    },
    onDrag(area, event) {
      const svg = area.querySelector('.matching-lines');
      const board = area.querySelector('.matching-board');
      svg?.querySelector('.matching-line--preview')?.remove();
      if (event.phase === 'resize') {
        requestAnimationFrame(() => drawCompleted(area, matches));
        return;
      }
      if (!svg || !board || event.phase === 'cancel') return;
      const source = [...area.querySelectorAll('[data-source-key]')].find(item => item.dataset.sourceKey === event.sourceId);
      if (!source) return;
      const boardRect = board.getBoundingClientRect();
      const end = {
        x: Math.max(0, Math.min(100, ((event.clientX - boardRect.left) / boardRect.width) * 100)),
        y: Math.max(0, Math.min(100, ((event.clientY - boardRect.top) / boardRect.height) * 100)),
      };
      addLine(svg, pointWithin(source.querySelector('.match-node'), board), end, 'matching-line matching-line--preview');
    },
    reset() {
      matches.clear();
    },
  };
}
