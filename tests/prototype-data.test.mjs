import assert from 'node:assert/strict';
import {readFile, stat} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';

const file = new URL('../data/prototype-games.json', import.meta.url);
const catalog = JSON.parse(await readFile(file, 'utf8'));
const colors = ['red', 'yellow', 'blue', 'orange', 'green'];
const taskGames = ['color-match', 'color-sort'];
assert.deepEqual(Object.keys(catalog), ['color-match', 'rabbit-tail', 'rabbit-path', 'color-sort', 'ice-cream']);
assert.deepEqual(
  catalog['color-match'].tasks.map(task => task.instruction),
  ['สตรอว์เบอร์รีมีสีอะไร', 'รถมีสีอะไร', 'เสื้อมีสีอะไร', 'ส้มมีสีอะไร', 'กบมีสีอะไร'],
  'color-match: object-specific questions',
);
assert.deepEqual(
  catalog['color-sort'].tasks.map(task => task.instruction),
  ['สตรอว์เบอร์รีมีสีอะไรนะ', 'กล้วยมีสีอะไรนะ', 'ถุงเท้ามีสีอะไรนะ', 'ส้มมีสีอะไรนะ', 'มะม่วงมีสีอะไรนะ'],
  'color-sort: object-specific questions',
);
assert.deepEqual(
  catalog['color-sort'].tasks.map(task => task.sources[0].id),
  ['strawberry-red', 'banana-yellow', 'socks-blue', 'orange-fruit', 'mango-green'],
  'color-sort: requested objects',
);

const imagePaths = new Set();
for (const gameId of taskGames) {
  const tasks = catalog[gameId].tasks;
  assert.equal(tasks.length, 5, `${gameId}: five tasks`);
  assert.deepEqual(tasks.map(task => task.expected.sourceColorId), colors, `${gameId}: color order`);
  assert.equal(new Set(tasks.map(task => task.id)).size, 5, `${gameId}: unique task ids`);
  for (const task of tasks) {
    assert.equal(task.sources.length, 1, `${task.id}: one source`);
    assert.equal(task.targets.length, 5, `${task.id}: five targets`);
    assert.deepEqual(task.targets.map(target => target.colorId), colors, `${task.id}: stable targets`);
    const source = task.sources[0];
    assert.equal(source.colorId, task.expected.sourceColorId, `${task.id}: source answer`);
    const target = task.targets.find(item => item.id === task.expected.targetId);
    assert.equal(target?.colorId, source.colorId, `${task.id}: matching target`);
    assert.match(source.imagePath, /^assets\/images\/prototypes\/[a-z0-9-]+\.webp$/);
    imagePaths.add(source.imagePath);
  }
}

const rabbitTail = catalog['rabbit-tail'];
assert.deepEqual(Object.keys(rabbitTail), ['imagePath', 'pairs']);
assert.match(rabbitTail.imagePath, /^assets\/images\/prototypes\/[a-z0-9-]+\.webp$/);
assert.deepEqual(rabbitTail.pairs.map(pair => pair.colorId), colors, 'rabbit-tail: color order');
assert.equal(new Set(rabbitTail.pairs.map(pair => pair.id)).size, 5, 'rabbit-tail: unique ids');
assert.equal(new Set(rabbitTail.pairs.map(pair => pair.colorId)).size, 5, 'rabbit-tail: unique colors');

const rabbitPath = catalog['rabbit-path'];
const pathColors = ['red', 'blue', 'green', 'yellow', 'red', 'green', 'orange', 'yellow', 'green', 'blue', 'red', 'orange', 'yellow', 'blue'];
assert.deepEqual(Object.keys(rabbitPath), ['rabbitImagePath', 'foodImagePath', 'steps']);
assert.match(rabbitPath.rabbitImagePath, /^assets\/images\/prototypes\/[a-z0-9-]+\.webp$/);
assert.match(rabbitPath.foodImagePath, /^assets\/images\/prototypes\/[a-z0-9-]+\.webp$/);
assert.equal(rabbitPath.steps.length, 14, 'rabbit-path: fourteen steps');
assert.deepEqual(rabbitPath.steps.map(step => step.colorId), pathColors, 'rabbit-path: path order');
assert.deepEqual(new Set(rabbitPath.steps.map(step => step.colorId)), new Set(colors), 'rabbit-path: all five colors');
assert.equal(new Set(rabbitPath.steps.map(step => step.id)).size, 14, 'rabbit-path: unique ids');

const iceCream = catalog['ice-cream'];
const iceCreamOrders = [
  ['orange', 'green', 'blue', 'red', 'yellow'],
  ['red', 'blue', 'orange', 'yellow', 'green'],
  ['yellow', 'orange', 'green', 'blue', 'red'],
  ['green', 'red', 'yellow', 'orange', 'blue'],
  ['blue', 'yellow', 'red', 'green', 'orange'],
];
assert.deepEqual(Object.keys(iceCream), ['orders']);
assert.equal(iceCream.orders.length, 5, 'ice-cream: five orders');
assert.deepEqual(iceCream.orders.map(order => order.colors), iceCreamOrders, 'ice-cream: bottom-to-top orders');
assert.equal(new Set(iceCream.orders.map(order => order.id)).size, 5, 'ice-cream: unique order ids');
for (const order of iceCream.orders) {
  assert.equal(order.colors.length, 5, `${order.id}: five scoops`);
  assert.deepEqual(new Set(order.colors), new Set(colors), `${order.id}: all five colors`);
}

for (const imagePath of imagePaths) {
  const imageUrl = new URL(`../public/${imagePath}`, import.meta.url);
  const info = await stat(imageUrl);
  assert(info.size > 0 && info.size <= 120 * 1024, `${imagePath}: size`);
  const bytes = await readFile(imageUrl);
  assert.equal(bytes.subarray(0, 4).toString(), 'RIFF', `${imagePath}: RIFF`);
  assert.equal(bytes.subarray(8, 12).toString(), 'WEBP', `${imagePath}: WebP`);
  assert(fileURLToPath(imageUrl).startsWith(fileURLToPath(new URL('../public/', import.meta.url))));
}

const rabbitImageUrl = new URL(`../public/${rabbitTail.imagePath}`, import.meta.url);
const rabbitInfo = await stat(rabbitImageUrl);
assert(rabbitInfo.size > 0 && rabbitInfo.size <= 120 * 1024, `${rabbitTail.imagePath}: size`);
const rabbitBytes = await readFile(rabbitImageUrl);
assert.equal(rabbitBytes.subarray(0, 4).toString(), 'RIFF', `${rabbitTail.imagePath}: RIFF`);
assert.equal(rabbitBytes.subarray(8, 12).toString(), 'WEBP', `${rabbitTail.imagePath}: WebP`);

for (const imagePath of [rabbitPath.rabbitImagePath, rabbitPath.foodImagePath]) {
  const imageUrl = new URL(`../public/${imagePath}`, import.meta.url);
  const info = await stat(imageUrl);
  assert(info.size > 0 && info.size <= 120 * 1024, `${imagePath}: size`);
  const bytes = await readFile(imageUrl);
  assert.equal(bytes.subarray(0, 4).toString(), 'RIFF', `${imagePath}: RIFF`);
  assert.equal(bytes.subarray(8, 12).toString(), 'WEBP', `${imagePath}: WebP`);
}

console.log('PASS prototype data: 5 games, 54 tasks, 11 WebP images');
