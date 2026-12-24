const assert = require('node:assert/strict');
const Module = require('node:module');
const { test } = require('node:test');
const notices = [];
class TFile {
  constructor(path) {
    this.path = path;
    this.name = path.split('/').pop();
    this.extension = this.name.includes('.') ? this.name.split('.').pop() : '';
    this.basename = this.extension ? this.name.slice(0, -this.extension.length - 1) : this.name;
  }
}
class Plugin { addSettingTab(tab) { this.tab = tab; } registerEvent(ref) { this.ref = ref; } }
class Notice { constructor(text) { notices.push(text); } }
const load = Module._load;
Module._load = function (id, ...args) {
  return id === 'obsidian' ? { Plugin, TFile, Notice, PluginSettingTab:class {} } : load.call(this, id, ...args);
};
const Copy = require('../main.js');
Module._load = load;

function setup(path = 'Folder/Brief.md') {
  const file = new TFile(path);
  const files = new Map([[path, file]]);
  const disk = new Set([path]);
  const written = [];
  const handlers = {};
  const vault = {
    getAbstractFileByPath: p => files.get(p),
    adapter: { exists: async p => disk.has(p) },
    async copy(source, target) {
      assert.equal(source, file);
      assert(!disk.has(target));
      const newFile = new TFile(target);
      files.set(target, newFile);
      disk.add(target);
      written.push(target);
      return newFile;
    }
  };
  const plugin = new Copy();
  plugin.app = {vault, workspace: {on(event, fn) { handlers[event] = fn; return event; }}};
  plugin.onload();
  const anchors = [];
  plugin.tab.containerEl = {
    empty() { anchors.length = 0; },
    createSpan() {},
    createEl(tag, props) {
      if (tag === 'a') anchors.push(props.href);
      return this;
    }
  };
  plugin.tab.display();
  plugin.tab.display();
  assert.deepEqual(anchors, [
    "https://github.com/ikkp/obsidian-duplicate-link-file",
    "https://github.com/ikkp/obsidian-duplicate-link-file/issues/new?template=bug.yml",
    "https://github.com/ikkp/obsidian-duplicate-link-file/issues/new?title=%5BFeedback%5D%20"
]);
  assert.equal(plugin.ref, 'file-menu');
  function menu() {
    return { items: [], addItem(setup) {
      const item = {
        setSection(section) { this.section = section; return this; },
        setTitle(title) { this.title = title; return this; },
        setIcon(icon) { this.icon = icon; return this; },
        onClick(fn) { this.click = fn; return this; }
      };
      setup(item);
      this.items.push(item);
    }};
  }
  function show(source = 'bases-context-menu', target = file, m = menu()) {
    handlers['file-menu'](m, target, source);
    return m;
  }
  return { file, files, vault, disk, written, show, click: () => show().items[0].click() };
}

test('one action on the resolved file, including a link inside a Base', () => {
  const {show, file} = setup();
  const menu = show('link-context-menu');
  show('bases-context-menu', file, menu);
  assert.equal(menu.items.length, 1);
  const action = menu.items[0];
  assert.equal(action.title, 'Make a copy');
  assert.equal(action.icon, 'files');
  assert.equal(action.section, 'action');
  assert.equal(show('bases-context-menu').items.length, 1);
  assert.equal(show('file-explorer').items.length, 0);
  assert.equal(show('bases-context-menu', new TFile('List.base')).items.length, 0);
  for (const invalid of [null, {}, [file], {path:'Folder'}]) {
    assert.equal(show('link-context-menu', invalid).items.length, 0);
  }
});

test('same basename in two folders and an unindexed collision', async () => {
  const {files, disk, click, written} = setup('Δοκιμές/Σχέδιο.v2.md');
  files.set('Σχέδιο.v2.md', new TFile('Σχέδιο.v2.md'));
  disk.add('Δοκιμές/Σχέδιο.v2 1.md');
  await click();
  assert.deepEqual(written, ['Δοκιμές/Σχέδιο.v2 2.md']);
});

test('rapid copies in the root fill the next free names in order', async () => {
  const {disk, click, written} = setup('Brief.md');
  disk.add('Brief 2.md');
  await Promise.all([click(), click(), click()]);
  assert.deepEqual(written, ['Brief 1.md', 'Brief 3.md', 'Brief 4.md']);
});

test('timestamp suffix advances across a date boundary', async t => {
  t.mock.method(Date, 'now', () => new Date(2026, 11, 31, 23, 59, 59).getTime());
  const {disk, click, written} = setup('Logs/Day-20261231235959.md');
  disk.add('Logs/Day-20270101000000.md');
  await click();
  assert.deepEqual(written, ['Logs/Day-20270101000001.md']);
});

test('attachments, extensionless files and ordinary numbers', async () => {
  for (const [source, target] of [
    ['Files/Map.pdf','Files/Map 1.pdf'], ['Photo.JPG','Photo 1.JPG'],
    ['Report-20261216.md','Report-20261216 1.md'], ['Notes','Notes 1']
  ]) {
    const {show, written} = setup(source);
    await show('link-context-menu').items[0].click();
    assert.deepEqual(written, [target]);
  }
});

test('a replaced or moved source is never confused with a new file', async () => {
  const {click, file, files, written, vault} = setup();
  files.set(file.path, new TFile(file.path));
  await click();
  files.set(file.path, file);
  vault.adapter.exists = async () => { file.path = 'Moved.md'; return false; };
  await click();
  assert.equal(written.length, 0);
  assert.match(notices.at(-1), /moved or removed/);
});

test('a failed copy does not block the next one or leak paths', async () => {
  const {vault, click, written} = setup();
  const original = vault.copy;
  vault.copy = async () => { throw new Error('private details'); };
  await click();
  assert.match(notices.at(-1), /Could not create/);
  assert(!notices.at(-1).includes('private'));
  vault.copy = original;
  await click();
  assert.equal(written.length, 1);
});

for (const [context, source] of [
  ['standalone Base', 'bases-context-menu'],
  ['embedded Base', 'synthetic-embedded-source'],
  ['internal link', 'link-context-menu']
]) {
  test(context + ' copies the resolved file', async () => {
    const {show, written} = setup();
    const menu = show(source);
    assert.equal(menu.items.length, 1);
    await menu.items[0].click();
    assert.deepEqual(written, ['Folder/Brief 1.md']);
  });
}

test('README matches feedback links checked on settings reopen', () => {
  setup();
  const readme = require('node:fs').readFileSync(require.resolve('../README.md'), 'utf8');
  const repo = 'https://github.com/ikkp/obsidian-duplicate-link-file';
  assert(readme.includes('[Star on GitHub](' + repo + ')'));
  assert(readme.includes('[Report a bug](' + repo + '/issues/new?template=bug.yml)'));
  assert(readme.includes('[Share feedback](' + repo + '/issues/new?title=%5BFeedback%5D%20)'));
});
