const COLORS = ['red', 'yellow', 'blue', 'orange', 'green'];
const POSITIONS = [
  [1, 2], [1, 3], [1, 4], [1, 5], [1, 6],
  [2, 6], [2, 5], [2, 4], [2, 3], [2, 2],
  [3, 1], [3, 2], [3, 3], [3, 4],
];

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function image(source, className, alt = '') {
  const node = element('img', className);
  node.src = source;
  node.alt = alt;
  node.draggable = false;
  return node;
}

function position(node, [row, column]) {
  node.style.gridRow = String(row);
  node.style.gridColumn = String(column);
  node.dataset.row = String(row);
  node.dataset.column = String(column);
}

function pathStep(target, index, currentTargetId, placed) {
  const completed = placed.has(target.id);
  const current = target.id === currentTargetId && !completed;
  const button = element('button', 'path-step');
  button.type = 'button';
  button.dataset.color = target.colorId;
  button.dataset.targetKey = target.id;
  position(button, POSITIONS[index]);
  if (current) {
    button.dataset.targetId = target.id;
    button.dataset.current = 'true';
    button.setAttribute('aria-label', `${target.label} วงที่ถามอยู่`);
    button.append(element('span', 'path-current-label', 'วงนี้'));
  } else {
    button.disabled = true;
    button.setAttribute('aria-label', `${target.label}${completed ? ' เติมแล้ว' : ' รอเติม'}`);
  }
  if (completed) button.dataset.completed = 'true';
  button.append(element('span', 'path-step__circle'));
  return button;
}

function discChoice(source) {
  const button = element('button', 'game-piece path-disc');
  button.type = 'button';
  button.dataset.sourceId = source.id;
  button.dataset.color = source.colorId;
  button.setAttribute('aria-label', `เลือก${source.label}`);
  button.setAttribute('aria-pressed', 'false');
  button.append(element('span', 'path-disc__circle'));
  return button;
}

function discPool(sources, used) {
  const pool = element('section', 'path-pool');
  pool.setAttribute('aria-labelledby', 'path-pool-title');
  const title = element('h3', 'panel-label', 'เลือกวงกลมสี');
  title.id = 'path-pool-title';
  const columns = element('div', 'path-disc-columns');
  for (const color of COLORS) {
    const column = element('div', 'path-disc-stack');
    column.dataset.color = color;
    sources.filter(source => source.colorId === color && !used.has(source.id))
      .forEach(source => column.append(discChoice(source)));
    if (!column.childElementCount) column.hidden = true;
    columns.append(column);
  }
  pool.append(title, columns);
  return pool;
}

function track() {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'path-track');
  svg.setAttribute('viewBox', '0 0 600 300');
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('aria-hidden', 'true');
  const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  line.setAttribute('d', 'M50 50 H550 V150 H150 Q50 150 50 250 H450');
  line.setAttribute('vector-effect', 'non-scaling-stroke');
  svg.append(line);
  return svg;
}

function runner(imageUrl, completed) {
  const node = image(imageUrl, 'path-rabbit');
  node.setAttribute('aria-hidden', 'true');
  position(node, completed ? POSITIONS[completed - 1] : [1, 1]);
  return node;
}

function readyView(rabbitImageUrl, foodImageUrl, onStart) {
  const view = element('div', 'game-ready');
  const preview = element('span', 'ready-path');
  preview.setAttribute('aria-hidden', 'true');
  preview.append(image(rabbitImageUrl, 'ready-path__rabbit'));
  ['red', 'blue', 'green', 'yellow'].forEach(color => {
    const circle = element('i', 'ready-path__circle');
    circle.dataset.color = color;
    preview.append(circle);
  });
  preview.append(image(foodImageUrl, 'ready-path__food'));
  const heading = element('h2', '', 'พาฉันไปหาอาหารหน่อยได้ไหม');
  heading.id = 'game-area-title';
  const instruction = element('p', '', 'ลากวงกลมไปวางบนทางเดินสีเดียวกัน หรือแตะวงกลมแล้วแตะทางเดิน');
  const start = element('button', 'button button-primary', 'เริ่มเล่น');
  start.type = 'button';
  start.addEventListener('click', onStart, {once: true});
  view.append(preview, heading, instruction, start);
  return view;
}

export function createRabbitPathAdapter(config) {
  if (!config || !Array.isArray(config.tasks) || typeof config.rabbitImageUrl !== 'string' || typeof config.foodImageUrl !== 'string') {
    throw new Error('Invalid rabbit-path config');
  }
  const placed = new Map();
  const used = new Set();
  return {
    tasks: config.tasks,
    keepAreaOnComplete: true,
    renderReady(area, onStart) {
      area.replaceChildren(readyView(config.rabbitImageUrl, config.foodImageUrl, onStart));
    },
    renderTask(area, task) {
      const heading = element('h2', 'prototype-instruction', task.instruction);
      heading.id = 'game-area-title';
      const hint = element('p', 'path-hint', 'ดูสีขอบของวงที่มีป้าย “วงนี้” แล้วเลือกวงกลมสีเดียวกัน');
      const board = element('div', 'path-board');
      board.append(track());
      const start = element('span', 'path-start');
      start.style.gridArea = '1 / 1';
      start.setAttribute('aria-hidden', 'true');
      task.targets.forEach((target, index) => board.append(pathStep(target, index, task.expected.targetId, placed)));
      const rabbit = runner(config.rabbitImageUrl, placed.size);
      const food = image(config.foodImageUrl, 'path-food', 'แคร์รอต จุดหมายของกระต่าย');
      food.style.gridArea = '3 / 5 / 4 / 7';
      board.append(start, food, rabbit);
      area.replaceChildren(heading, hint, board, discPool(task.sources, used));
    },
    applyCorrect(area, attempt) {
      placed.set(attempt.targetId, attempt.sourceId);
      used.add(attempt.sourceId);
      area.querySelectorAll('[data-source-id], [data-target-id]').forEach(control => { control.disabled = true; });
      const source = [...area.querySelectorAll('[data-source-id]')].find(item => item.dataset.sourceId === attempt.sourceId);
      const target = [...area.querySelectorAll('[data-target-key]')].find(item => item.dataset.targetKey === attempt.targetId);
      if (source) source.hidden = true;
      if (target) {
        target.dataset.completed = 'true';
        target.querySelector('.path-current-label')?.remove();
        target.setAttribute('aria-label', `${target.getAttribute('aria-label')?.replace(' วงที่ถามอยู่', '')} เติมแล้ว`);
        const rabbit = area.querySelector('.path-rabbit');
        if (rabbit) {
          position(rabbit, [Number(target.dataset.row), Number(target.dataset.column)]);
          rabbit.classList.add('path-rabbit--moving');
        }
      }
      if (placed.size === config.tasks.length) area.querySelector('.path-pool')?.remove();
    },
    reset() {
      placed.clear();
      used.clear();
    },
  };
}
