const BOX_ORDER = ['red', 'yellow', 'blue', 'green', 'orange'];

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function basketObject(source) {
  const button = element('button', 'game-piece game-object sort-object');
  button.type = 'button';
  button.dataset.sourceId = source.id;
  button.dataset.color = source.colorId;
  button.setAttribute('aria-label', `เลือก${source.label}จากตะกร้า`);
  button.setAttribute('aria-pressed', 'false');

  const image = element('img', 'game-object__image');
  image.src = source.imageUrl;
  image.alt = '';
  image.draggable = false;
  const fallback = element('span', 'game-object__fallback', source.label);
  fallback.hidden = true;
  fallback.setAttribute('aria-hidden', 'true');
  image.addEventListener('error', () => {
    image.hidden = true;
    fallback.hidden = false;
  }, {once: true});
  button.append(image, fallback);
  return button;
}

function resultImage(imageUrl, label) {
  const image = element('img', 'result-object result-object--box');
  image.src = imageUrl;
  image.alt = '';
  image.draggable = false;
  image.setAttribute('aria-hidden', 'true');
  image.dataset.label = label;
  return image;
}

function sortBox(target, placedItem) {
  const button = element('button', 'game-piece sort-box');
  button.type = 'button';
  button.dataset.color = target.colorId;
  button.dataset.targetKey = target.id;
  if (placedItem) {
    button.disabled = true;
    button.dataset.completed = 'true';
    button.setAttribute('aria-label', `${target.label} มี${placedItem.label}แล้ว`);
  } else {
    button.dataset.targetId = target.id;
    button.setAttribute('aria-label', `นำของใส่${target.label}`);
  }
  const lid = element('span', 'sort-box__lid');
  lid.setAttribute('aria-hidden', 'true');
  const body = element('span', 'sort-box__body');
  body.setAttribute('aria-hidden', 'true');
  body.append(element('span', 'sort-box__swatch'));
  if (placedItem) body.append(resultImage(placedItem.imageUrl, placedItem.label));
  button.append(lid, body, element('span', 'sort-box__label', target.label));
  if (placedItem) {
    const check = element('span', 'correct-mark', '✓');
    check.setAttribute('aria-hidden', 'true');
    button.append(check);
  }
  return button;
}

function readyView(onStart) {
  const view = element('div', 'game-ready');
  const basket = element('span', 'ready-basket');
  basket.setAttribute('aria-hidden', 'true');
  const dots = element('span', 'ready-basket__colors');
  ['red', 'yellow', 'blue', 'orange', 'green'].forEach(color => {
    const dot = element('i');
    dot.dataset.color = color;
    dots.append(dot);
  });
  basket.append(dots);
  const heading = element('h2', '', 'แยกของลงกล่องสีเดียวกัน');
  heading.id = 'game-area-title';
  const instruction = element('p', '', 'ลากของใส่กล่อง หรือแตะของแล้วแตะกล่อง');
  const start = element('button', 'button button-primary', 'เริ่มเล่น');
  start.type = 'button';
  start.addEventListener('click', onStart, {once: true});
  view.append(basket, heading, instruction, start);
  return view;
}

export function createColorSortAdapter(config) {
  if (!config || !Array.isArray(config.tasks)) throw new Error('Invalid color-sort config');
  const placed = new Map();
  return {
    tasks: config.tasks,
    keepAreaOnComplete: true,
    renderReady(area, onStart) {
      area.replaceChildren(readyView(onStart));
    },
    renderTask(area, task) {
      const taskIndex = config.tasks.findIndex(item => item.id === task.id);
      const heading = element('h2', 'prototype-instruction', task.instruction);
      heading.id = 'game-area-title';

      const basket = element('div', 'prototype-panel source-panel basket-panel');
      basket.append(
        element('h3', 'panel-label', 'ของในตะกร้า'),
        basketObject(task.sources[0]),
        element('p', 'remaining-label', `เหลือ ${config.tasks.length - taskIndex} ชิ้น`),
      );

      const targetPanel = element('div', 'prototype-panel target-panel');
      targetPanel.append(element('h3', 'panel-label', 'เลือกกล่อง'));
      const boxes = element('div', 'color-target-grid sort-box-grid');
      BOX_ORDER.map(color => task.targets.find(target => target.colorId === color)).filter(Boolean)
        .forEach(target => boxes.append(sortBox(target, placed.get(target.id))));
      targetPanel.append(boxes);

      const layout = element('div', 'prototype-layout color-sort-layout');
      layout.append(basket, targetPanel);
      area.replaceChildren(heading, layout);
    },
    applyCorrect(area, attempt) {
      const controls = [...area.querySelectorAll('[data-source-id], [data-target-id]')];
      controls.forEach(control => { control.disabled = true; });
      const source = controls.find(control => control.dataset.sourceId === attempt.sourceId);
      const target = [...area.querySelectorAll('[data-target-key]')].find(control => control.dataset.targetKey === attempt.targetId);
      if (!source || !target) return;
      const sourceImage = source.querySelector('img:not([hidden])');
      const placedItem = {
        imageUrl: sourceImage?.src || '',
        label: source.getAttribute('aria-label')?.replace(/^เลือก|จากตะกร้า$/g, '') || 'ของสีเดียวกัน',
      };
      placed.set(attempt.targetId, placedItem);
      source.hidden = true;
      target.classList.add('is-correct');
      target.dataset.completed = 'true';
      target.removeAttribute('data-target-id');
      target.setAttribute('aria-label', `${target.querySelector('.sort-box__label')?.textContent || 'กล่อง'} มี${placedItem.label}แล้ว`);
      if (sourceImage) target.querySelector('.sort-box__body')?.append(resultImage(sourceImage.src, placedItem.label));
      const check = element('span', 'correct-mark', '✓');
      check.setAttribute('aria-hidden', 'true');
      target.append(check);
      if (placed.size === config.tasks.length) {
        area.querySelector('.source-panel')?.remove();
        area.querySelector('.color-sort-layout')?.classList.add('color-sort-layout--complete');
        const heading = area.querySelector('.prototype-instruction');
        if (heading) heading.textContent = 'แยกสีครบทุกสีแล้ว';
      }
    },
    reset() {
      placed.clear();
    },
  };
}
