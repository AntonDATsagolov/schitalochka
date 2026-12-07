// Prints every phrase the game can say as JSON [{k,t}], by running the game's
// own allPhrases() from index.html with a tiny stub of the browser.
import fs from 'node:fs';
import vm from 'node:vm';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const code = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join('\n');

const stubEl = () => new Proxy(function () {}, { get: (t, p) => (p === Symbol.toPrimitive ? () => '' : stubEl()), set: () => true, apply: () => stubEl() });
const ctx = {
  document: { documentElement: {}, querySelector: stubEl, querySelectorAll: () => [], createElement: stubEl, createElementNS: stubEl },
  localStorage: { getItem: () => null, setItem() {} },
  location: { search: '' },
  navigator: {},
  addEventListener() {}, matchMedia: () => ({ matches: false }),
  Audio: function () { return stubEl(); },
  setTimeout, clearTimeout, setInterval: () => 0, clearInterval() {}, console,
};
ctx.window = ctx;
vm.createContext(ctx);
vm.runInContext(code + '\n;globalThis.__out = allPhrases();', ctx);
process.stdout.write(JSON.stringify(ctx.__out));
