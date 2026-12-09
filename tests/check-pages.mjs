// Optional QA tool: Node.js 18+. No npm dependencies; not part of the public site.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const bases = process.argv.slice(2);
assert(bases.length, 'Usage: node tests/check-pages.mjs http://127.0.0.1:8088 http://127.0.0.1:8089/game-online');
const catalog = JSON.parse(await readFile(new URL('../data/games.json', import.meta.url), 'utf8'));
const prototypeIds = new Set(['color-match', 'rabbit-tail', 'rabbit-path', 'color-sort', 'ice-cream']);
let pages = 0, assets = 0;
for (const input of bases) {
  const base = input.replace(/\/$/, '');
  const origin = new URL(base).origin;
  for (const path of ['index.php', ...catalog.map(game => game.route)]) {
    const response = await fetch(`${base}/${path}`);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    assert(!/Warning:|Fatal error:|Notice:/.test(html), `PHP warning: ${path}`);
    assert.equal((html.match(/<h1[ >]/g) || []).length, 1, `h1: ${path}`);
    assert(html.includes('<html lang="th">') && html.includes('charset="UTF-8"'));
    const game = catalog.find(game => game.route === path);
    assert(html.includes(`<title>${game ? game.title + ' | ' : ''}เกมเรียนรู้เรื่องสี</title>`));
    assert(html.includes(`content="${game ? game.title + ' — ' + game.instruction : 'เกมเรียนรู้ 5 สี สำหรับใช้ประกอบการจัดการเรียนการสอน'}"`));
    assert(html.includes('viewport-fit=cover') && !html.includes('user-scalable=no'));
    const configMatch = html.match(/<script type="application\/json" id="game-config">([\s\S]*?)<\/script>/);
    if (game && prototypeIds.has(game.id)) {
      assert(configMatch, `Prototype config: ${path}`);
      const config = JSON.parse(configMatch[1]);
      const expectedTasks = game.id === 'rabbit-path' ? 14 : game.id === 'ice-cream' ? 25 : 5;
      assert.equal(config.tasks.length, expectedTasks, `Prototype tasks: ${path}`);
      const imageUrls = new Set([
        config.rabbitImageUrl,
        config.foodImageUrl,
        ...config.tasks.flatMap(task => task.sources.map(source => source.imageUrl)),
      ].filter(Boolean));
      for (const imageUrl of imageUrls) {
        const target = new URL(imageUrl, `${base}/${path}`);
        assert.equal(target.origin, origin, 'No external prototype images');
        assert(target.pathname.startsWith(new URL(base).pathname.replace(/\/$/, '') + '/'), 'Prototype image base path');
        const resource = await fetch(target);
        assert.equal(resource.status, 200, target.href);
        assert.equal(resource.headers.get('content-type'), 'image/webp', target.href);
        assets++;
      }
    } else {
      assert.equal(configMatch, null, `No prototype config: ${path}`);
    }
    for (const match of html.matchAll(/(?:href|src)="([^"#]+)"/g)) {
      const target = new URL(match[1], `${base}/${path}`);
      assert.equal(target.origin, origin, 'No external runtime dependencies');
      assert(target.pathname.startsWith(new URL(base).pathname.replace(/\/$/, '') + '/'), 'Base path preserved');
      const resource = await fetch(target);
      assert.equal(resource.status, 200, target.href);
      if (/\.(css|js|svg|ttf|webp)$/.test(target.pathname)) assets++;
    }
    pages++;
  }
  for (const path of ['config/app.php', 'data/games.json', 'data/prototype-games.json', 'blueprint-phase-1.md', 'blueprint-phase-3.md', 'tests/controls.php']) {
    assert.equal((await fetch(`${base}/${path}`)).status, 404, `Private file: ${path}`);
  }
  const controls = await fetch(`${base}/assets/js/core/controls.js`);
  assert.equal(controls.status, 200);
  for (const module of ['games/color-match.js', 'games/rabbit-tail.js', 'games/rabbit-path.js', 'games/color-sort.js', 'games/ice-cream.js']) {
    const response = await fetch(`${base}/assets/js/${module}`);
    assert.equal(response.status, 200, module);
  }
}
const luminance = hex => {
  const values = hex.match(/[a-f\d]{2}/gi).map(v => parseInt(v,16)/255).map(v => v <= .04045 ? v/12.92 : ((v+.055)/1.055)**2.4);
  return values[0]*.2126 + values[1]*.7152 + values[2]*.0722;
};
const pairs = [
  ['Text/surface', '172B4D','FFFFFF',4.5], ['Muted/background','475569','F5F8FC',4.5],
  ['Primary text','FFFFFF','1746A2',4.5], ['Text/yellow','172B4D','F9D423',4.5],
  ['Text/orange','172B4D','F58220',4.5], ['Focus/background','1746A2','F5F8FC',3],
  ['Control border/surface','64748B','FFFFFF',3], ['Control border/background','64748B','F5F8FC',3],
];
const contrast = pairs.map(([name, a, b, required]) => {
  const values = [luminance(a), luminance(b)].sort((a,b)=>b-a);
  const ratio = (values[0]+.05)/(values[1]+.05);
  assert(ratio >= required, name);
  return { name, ratio: Number(ratio.toFixed(2)), required };
});
console.log(JSON.stringify({ result: 'PASS', pages, assetRequests: assets, contrast }, null, 2));
