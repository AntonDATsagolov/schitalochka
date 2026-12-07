// Prints every phrase the game can say as JSON [{k,t}], by running the game's
// own allPhrases() from index.html with a tiny stub of the browser.
import fs from 'node:fs';
import vm from 'node:vm';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const code = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join('\n');
const story = fs.readFileSync(new URL('../story.js', import.meta.url), 'utf8');

const stubEl = () => new Proxy(function () {}, { get: (t, p) => (p === Symbol.toPrimitive ? () => '' : stubEl()), set: () => true, apply: () => stubEl() });
const ctx = {
  document: { addEventListener() {}, documentElement: {}, querySelector: stubEl, querySelectorAll: () => [], createElement: stubEl, createElementNS: stubEl },
  localStorage: { getItem: () => null, setItem() {} },
  location: { search: '' },
  navigator: {},
  addEventListener() {}, matchMedia: () => ({ matches: false }),
  Audio: function () { return stubEl(); },
  innerWidth: 800, innerHeight: 600, requestAnimationFrame: () => 0, cancelAnimationFrame() {},
  fetch: () => new Promise(() => {}), setTimeout, clearTimeout, setInterval: () => 0, clearInterval() {}, console,
};
ctx.window = ctx;
// the 100-day story: both the boy's and the girl's text of every language built so far
ctx.TALE_ALL = {};
for (const lang of ['ru', 'kk', 'en', 'zh']) {
  const f = new URL(`../tale/${lang}.json`, import.meta.url);
  if (!fs.existsSync(f)) continue;
  ctx.TALE_ALL[lang] = JSON.parse(fs.readFileSync(f, 'utf8')).days.flatMap(d => [d.b.join(' '), d.g.join(' ')]);
}
vm.createContext(ctx);
vm.runInContext(story + '\n' + code + '\n;globalThis.__out = allPhrases();', ctx);
process.stdout.write(JSON.stringify(ctx.__out));
