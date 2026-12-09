const COLORS = ['red', 'yellow', 'blue', 'orange', 'green'];
const COLOR_LABELS = {
  red: 'สีแดง',
  yellow: 'สีเหลือง',
  blue: 'สีน้ำเงิน',
  orange: 'สีส้ม',
  green: 'สีเขียว',
};

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function scoop(color, className = 'ice-scoop') {
  const shape = element('span', className);
  shape.dataset.color = color;
  shape.setAttribute('aria-hidden', 'true');
  shape.append(element('i', 'ice-scoop__shine'));
  return shape;
}

function cone() {
  const shape = element('span', 'ice-cone');
  shape.setAttribute('aria-hidden', 'true');
  shape.append(element('i', 'ice-cone__line ice-cone__line--one'), element('i', 'ice-cone__line ice-cone__line--two'));
  return shape;
}

function orderCard(task) {
  const card = element('section', 'ice-order-card');
  const title = element('h3', 'panel-label', `แบบสีชุดที่ ${task.orderNumber}`);
  title.id = 'ice-order-title';
  card.setAttribute('aria-labelledby', title.id);
  const direction = element('p', 'ice-order-direction', 'ดูจากล่างขึ้นบน ↑');
  const accessible = element(
    'p',
    'visually-hidden',
    `ลำดับจากล่างขึ้นบน ${task.orderColors.map(color => COLOR_LABELS[color]).join(' ตามด้วย ')}`,
  );
  const preview = element('div', 'ice-order-preview');
  preview.setAttribute('aria-hidden', 'true');
  [...task.orderColors].reverse().forEach((color, index) => {
    const row = element('span', 'ice-order-row');
    row.append(scoop(color, 'ice-order-scoop'), element('b', '', COLOR_LABELS[color]));
    if (index === 0) row.dataset.edge = 'top';
    if (index === task.orderColors.length - 1) row.dataset.edge = 'bottom';
    preview.append(row);
  });
  card.append(title, direction, accessible, preview);
  return card;
}

function dropSlot(task) {
  const button = element('button', 'game-piece ice-drop-slot');
  button.type = 'button';
  button.dataset.targetId = task.expected.targetId;
  button.setAttribute('aria-label', `วางไอศกรีมที่${task.targets[0].label}`);
  const placeholder = element('span', 'ice-drop-placeholder');
  placeholder.setAttribute('aria-hidden', 'true');
  placeholder.append(element('i', '', '+'));
  button.append(placeholder, element('span', 'ice-drop-label', `ลูกที่ ${task.level}`));
  return button;
}

function builder(task, placed) {
  const panel = element('section', 'ice-builder-panel');
  const title = element('h3', 'panel-label', 'ไอศกรีมของเรา');
  title.id = 'ice-builder-title';
  panel.setAttribute('aria-labelledby', title.id);
  const stage = element('div', 'ice-builder-stage');
  const stack = element('div', 'ice-built-stack');
  stack.append(dropSlot(task));
  [...placed].reverse().forEach(color => stack.append(scoop(color, 'ice-built-scoop')));
  const coneShape = cone();
  stage.append(stack, coneShape);
  const count = element('p', 'ice-build-count', `วางแล้ว ${placed.length} จาก 5 ลูก`);
  panel.append(title, stage, count);
  return panel;
}

function scoopChoice(source) {
  const button = element('button', 'game-piece ice-scoop-choice');
  button.type = 'button';
  button.dataset.sourceId = source.id;
  button.dataset.color = source.colorId;
  button.setAttribute('aria-label', `เลือก${source.label}`);
  button.setAttribute('aria-pressed', 'false');
  button.append(scoop(source.colorId), element('span', 'ice-scoop-label', COLOR_LABELS[source.colorId]));
  return button;
}

function tray(task) {
  const panel = element('section', 'ice-tray-panel');
  const title = element('h3', 'panel-label', 'เลือกไอศกรีม');
  title.id = 'ice-tray-title';
  panel.setAttribute('aria-labelledby', title.id);
  const choices = element('div', 'ice-scoop-grid');
  COLORS.map(color => task.sources.find(source => source.colorId === color)).filter(Boolean)
    .forEach(source => choices.append(scoopChoice(source)));
  panel.append(title, choices);
  return panel;
}

function readyView(onStart) {
  const view = element('div', 'game-ready');
  const preview = element('span', 'ready-ice-cream');
  preview.setAttribute('aria-hidden', 'true');
  ['yellow', 'red', 'blue', 'green', 'orange'].forEach(color => preview.append(scoop(color, 'ready-ice-scoop')));
  preview.append(cone());
  const heading = element('h2', '', 'มาทำไอศกรีมกันเถอะ');
  heading.id = 'game-area-title';
  const instruction = element('p', '', 'ดูแบบจากล่างขึ้นบน แล้วลากไอศกรีมมาวาง หรือแตะสีแล้วแตะตำแหน่งวาง');
  const start = element('button', 'button button-primary', 'เริ่มทำไอศกรีม');
  start.type = 'button';
  start.addEventListener('click', onStart, {once: true});
  view.append(preview, heading, instruction, start);
  return view;
}

export function createIceCreamAdapter(config) {
  if (!config || config.totalOrders !== 5 || !Array.isArray(config.tasks) || config.tasks.length !== 25) {
    throw new Error('Invalid ice-cream config');
  }
  const placedByOrder = new Map();
  return {
    tasks: config.tasks,
    keepAreaOnComplete: true,
    renderReady(area, onStart) {
      area.replaceChildren(readyView(onStart));
    },
    renderTask(area, task) {
      const placed = placedByOrder.get(task.orderId) || [];
      const heading = element('h2', 'prototype-instruction', task.instruction);
      heading.id = 'game-area-title';
      const progress = element('p', 'ice-set-progress', `ชุดที่ ${task.orderNumber} จาก ${config.totalOrders} • ลูกที่ ${task.level} จาก 5`);
      const layout = element('div', 'ice-cream-layout');
      layout.append(orderCard(task), builder(task, placed), tray(task));
      area.replaceChildren(heading, progress, layout);
    },
    applyCorrect(area, attempt) {
      area.querySelectorAll('[data-source-id], [data-target-id]').forEach(control => { control.disabled = true; });
      const task = config.tasks.find(item => item.id === attempt.taskId);
      const source = [...area.querySelectorAll('[data-source-id]')].find(item => item.dataset.sourceId === attempt.sourceId);
      const target = [...area.querySelectorAll('[data-target-id]')].find(item => item.dataset.targetId === attempt.targetId);
      if (!task || !source || !target) return;
      const placed = placedByOrder.get(task.orderId) || [];
      placed.push(task.expected.sourceColorId);
      placedByOrder.set(task.orderId, placed);
      source.classList.add('is-correct');
      target.classList.add('is-correct', 'ice-drop-slot--filled');
      target.dataset.color = task.expected.sourceColorId;
      target.removeAttribute('data-target-id');
      target.setAttribute('aria-label', `${task.targets[0].label} วาง${COLOR_LABELS[task.expected.sourceColorId]}แล้ว`);
      target.replaceChildren(scoop(task.expected.sourceColorId, 'ice-built-scoop'), element('span', 'correct-mark', '✓'));
      const count = area.querySelector('.ice-build-count');
      if (count) count.textContent = `วางแล้ว ${placed.length} จาก 5 ลูก`;
      if (task.level === 5) {
        area.querySelector('.ice-builder-panel')?.classList.add('ice-builder-panel--complete');
        const heading = area.querySelector('.prototype-instruction');
        if (heading) heading.textContent = `ทำไอศกรีมชุดที่ ${task.orderNumber} สำเร็จแล้ว`;
      }
    },
    reset() {
      placedByOrder.clear();
    },
  };
}
