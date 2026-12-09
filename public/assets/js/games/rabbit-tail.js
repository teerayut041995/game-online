const RABBIT_ORDER = ['red', 'orange', 'yellow', 'green', 'blue'];
const TAIL_ORDER = ['yellow', 'green', 'blue', 'red', 'orange'];

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function byColor(items, order) {
  return order.map(color => items.find(item => item.colorId === color)).filter(Boolean);
}

function tailShape(colorId, className = '') {
  const tail = element('span', `tail-shape ${className}`.trim());
  tail.dataset.color = colorId;
  tail.setAttribute('aria-hidden', 'true');
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'tail-shape__svg');
  svg.setAttribute('viewBox', '0 0 100 100');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', 'M50 6C60 6 67 13 70 22C79 17 89 21 93 30C97 39 93 48 86 53C93 61 92 71 85 78C78 84 69 84 62 80C58 90 49 95 40 91C33 88 29 82 29 76C19 80 10 75 7 66C4 57 9 48 17 44C11 36 13 27 21 21C28 16 36 19 41 24C41 14 45 6 50 6Z');
  path.setAttribute('fill', 'currentColor');
  path.setAttribute('stroke', '#30343B');
  path.setAttribute('stroke-width', '3');
  path.setAttribute('stroke-linejoin', 'round');
  svg.append(path);
  tail.append(svg);
  return tail;
}

function rabbitCard(target, currentTargetId, placed, imageUrl) {
  const completed = placed.has(target.id);
  const button = element('button', 'game-piece rabbit-card');
  button.type = 'button';
  button.dataset.targetId = target.id;
  button.dataset.color = target.colorId;
  button.setAttribute('aria-label', `${target.label}${target.id === currentTargetId && !completed ? ' ตัวที่ถามอยู่' : ''}${completed ? ' ติดหางแล้ว' : ''}`);
  if (completed) {
    button.disabled = true;
    button.dataset.completed = 'true';
  }
  if (target.id === currentTargetId && !completed) {
    button.dataset.current = 'true';
    button.append(element('span', 'rabbit-current-label', 'ตัวนี้'));
  }

  const picture = element('span', 'rabbit-picture');
  const image = element('img', 'rabbit-image');
  image.src = imageUrl;
  image.alt = '';
  image.draggable = false;
  const fallback = element('span', 'rabbit-fallback', 'กระต่าย');
  fallback.hidden = true;
  fallback.setAttribute('aria-hidden', 'true');
  image.addEventListener('error', () => {
    image.hidden = true;
    fallback.hidden = false;
  }, {once: true});

  const pawMarks = element('span', 'rabbit-paw-marks');
  pawMarks.setAttribute('aria-hidden', 'true');
  pawMarks.append(element('i', 'rabbit-paw-dot'), element('i', 'rabbit-paw-dot'));
  picture.append(image, fallback, pawMarks);
  if (completed) picture.append(tailShape(target.colorId, 'rabbit-tail-placed'));
  button.append(picture);
  return button;
}

function tailChoice(source, placed) {
  const button = element('button', 'game-piece tail-choice');
  button.type = 'button';
  button.dataset.color = source.colorId;
  button.dataset.sourceId = source.id;
  button.setAttribute('aria-label', `เลือก${source.label}`);
  button.setAttribute('aria-pressed', 'false');
  if ([...placed.values()].includes(source.id)) {
    button.disabled = true;
    button.hidden = true;
  }
  button.append(tailShape(source.colorId), element('span', 'tail-choice__label', source.label));
  return button;
}

function readyView(imageUrl, onStart) {
  const view = element('div', 'game-ready');
  const preview = element('span', 'ready-rabbit');
  preview.setAttribute('aria-hidden', 'true');
  const image = element('img', 'ready-rabbit__image');
  image.src = imageUrl;
  image.alt = '';
  image.draggable = false;
  preview.append(image, tailShape('red', 'ready-rabbit__tail'));
  const heading = element('h2', '', 'หางฉันอยู่ไหน');
  heading.id = 'game-area-title';
  const instruction = element('p', '', 'ลากหางไปติดกระต่ายสีเดียวกัน หรือแตะหางแล้วแตะกระต่าย');
  const start = element('button', 'button button-primary', 'เริ่มเล่น');
  start.type = 'button';
  start.addEventListener('click', onStart, {once: true});
  view.append(preview, heading, instruction, start);
  return view;
}

export function createRabbitTailAdapter(config) {
  if (!config || !Array.isArray(config.tasks) || typeof config.rabbitImageUrl !== 'string') {
    throw new Error('Invalid rabbit-tail config');
  }
  const placed = new Map();
  return {
    tasks: config.tasks,
    keepAreaOnComplete: true,
    renderReady(area, onStart) {
      area.replaceChildren(readyView(config.rabbitImageUrl, onStart));
    },
    renderTask(area, task) {
      const heading = element('h2', 'prototype-instruction', task.instruction);
      heading.id = 'game-area-title';
      const hint = element('p', 'rabbit-hint', 'ดูสีที่เท้ากระต่าย แล้วเลือกหางสีเดียวกัน');

      const rabbits = element('div', 'rabbit-grid');
      byColor(task.targets, RABBIT_ORDER).forEach(target => {
        rabbits.append(rabbitCard(target, task.expected.targetId, placed, config.rabbitImageUrl));
      });

      const tailPanel = element('section', 'tail-panel');
      tailPanel.setAttribute('aria-labelledby', 'tail-panel-title');
      const label = element('h3', 'panel-label', 'เลือกหาง');
      label.id = 'tail-panel-title';
      const tails = element('div', 'tail-grid');
      byColor(task.sources, TAIL_ORDER).forEach(source => tails.append(tailChoice(source, placed)));
      tailPanel.append(label, tails);
      area.replaceChildren(heading, hint, rabbits, tailPanel);
    },
    applyCorrect(area, attempt) {
      placed.set(attempt.targetId, attempt.sourceId);
      area.querySelectorAll('[data-source-id], [data-target-id]').forEach(control => { control.disabled = true; });
      const source = [...area.querySelectorAll('[data-source-id]')].find(item => item.dataset.sourceId === attempt.sourceId);
      const target = [...area.querySelectorAll('[data-target-id]')].find(item => item.dataset.targetId === attempt.targetId);
      const colorId = source?.dataset.color;
      if (source) source.hidden = true;
      if (target && colorId) {
        target.dataset.completed = 'true';
        target.querySelector('.rabbit-current-label')?.remove();
        target.setAttribute('aria-label', `${target.getAttribute('aria-label')?.replace(' ตัวที่ถามอยู่', '')} ติดหางแล้ว`);
        target.querySelector('.rabbit-picture')?.append(tailShape(colorId, 'rabbit-tail-placed'));
        const check = element('span', 'correct-mark', '✓');
        check.setAttribute('aria-hidden', 'true');
        target.append(check);
      }
      if (placed.size === config.tasks.length) area.querySelector('.tail-panel')?.remove();
    },
    reset() {
      placed.clear();
    },
  };
}
