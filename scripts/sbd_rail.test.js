'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');

function loadRuntime(windowExtras = {}) {
  const context = { self: { ...windowExtras } };
  vm.createContext(context);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/sbd-registry.js'), 'utf8'), context, { filename: 'js/sbd-registry.js' });
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/sbd-rail.js'), 'utf8'), context, { filename: 'js/sbd-rail.js' });
  return { rail: context.self.SBD_RAIL, registry: context.self.SBD_REGISTRY };
}

test('the Rail, reset pins and All apps share the department order and Video identity', () => {
  const { registry } = loadRuntime();
  const ids = ['show-control', 'audio', 'av-video', 'lighting', 'infrastructure', 'show-ops', 'front-office', 'shop'];
  assert.deepEqual(Array.from(registry.menu.departments), ids);
  assert.deepEqual(Array.from(registry.rail.defaultPinned).slice(0, 8), ids.map(id => 'console:' + id));
  assert.equal(registry.toolById('av-video').name, 'Video');
  assert.equal(registry.consoles.find(item => item.id === 'av-video').label, 'Video');
});

class MemoryStorage {
  constructor(initial = {}, options = {}) {
    this.data = { ...initial };
    this.options = options;
    this.getCalls = [];
    this.setCalls = [];
  }

  getItem(key) {
    this.getCalls.push(key);
    if (this.options.throwOnGet) throw new Error('get blocked');
    return Object.prototype.hasOwnProperty.call(this.data, key) ? this.data[key] : null;
  }

  setItem(key, value) {
    this.setCalls.push([key, value]);
    if (this.options.throwOnSet) throw new Error('set blocked');
    this.data[key] = String(value);
  }
}

class FakeElement {
  constructor(tagName, ownerDocument, namespace = null) {
    this.tagName = tagName.toUpperCase();
    this.ownerDocument = ownerDocument;
    this.namespace = namespace;
    this.attributes = new Map();
    this.children = [];
    this.listeners = new Map();
    this.className = '';
    this.textContent = '';
    this.disabled = false;
    this.type = '';
  }

  setAttribute(name, value) {
    this.attributes.set(name, String(value));
  }

  getAttribute(name) {
    return this.attributes.has(name) ? this.attributes.get(name) : null;
  }

  hasAttribute(name) {
    return this.attributes.has(name);
  }

  appendChild(child) {
    this.children.push(child);
    return child;
  }

  replaceChildren(...children) {
    this.children = children;
  }

  addEventListener(type, listener) {
    if (!this.listeners.has(type)) this.listeners.set(type, []);
    this.listeners.get(type).push(listener);
  }

  dispatch(type) {
    const event = { type, target: this, preventDefault() {} };
    (this.listeners.get(type) || []).forEach((listener) => listener(event));
  }
}

class FakeDocument {
  createElement(tagName) {
    return new FakeElement(tagName, this);
  }

  createElementNS(namespace, tagName) {
    return new FakeElement(tagName, this, namespace);
  }
}

function descendants(element) {
  return element.children.flatMap((child) => [child, ...descendants(child)]);
}

function hasClass(element, className) {
  return element.className.split(/\s+/).includes(className);
}

function elementsByClass(root, className) {
  return descendants(root).filter((element) => hasClass(element, className));
}

test('runtime loads without a DOM or storage side effect', () => {
  const { rail } = loadRuntime();
  assert.equal(rail.version, 'sbd.rail.runtime.v1');
  assert.equal(rail.storageKey, 'sbd.rail.v1');
});

test('missing preferences read the exact ten-console defaults without writing', () => {
  const { rail, registry } = loadRuntime();
  const storage = new MemoryStorage({ unrelated: 'keep' });
  const store = rail.createPreferenceStore({ storage, registry });
  const state = store.read();

  assert.equal(state.status, 'default');
  assert.deepEqual(Array.from(state.pinned), Array.from(registry.rail.defaultPinned));
  assert.deepEqual(Array.from(state.visibleRefs), Array.from(registry.rail.defaultPinned));
  assert.deepEqual(Array.from(state.suppressedRefs), []);
  assert.equal(state.resetRequired, false);
  assert.deepEqual(storage.getCalls, ['sbd.rail.v1']);
  assert.deepEqual(storage.setCalls, []);
  assert.equal(storage.data.unrelated, 'keep');
});

test('saved preferences dedupe exact refs and retain unknown refs', () => {
  const { rail, registry } = loadRuntime();
  const stored = {
    version: 1,
    pinned: ['console:audio', 'tool:throwline', 'console:audio', 'console:future', 'external:arenaops']
  };
  const storage = new MemoryStorage({ 'sbd.rail.v1': JSON.stringify(stored) });
  const state = rail.createPreferenceStore({ storage, registry }).read();

  assert.equal(state.status, 'saved');
  assert.deepEqual(Array.from(state.pinned), ['console:audio', 'tool:throwline', 'console:future', 'external:arenaops']);
  assert.deepEqual(Array.from(state.visibleRefs), ['console:audio', 'tool:throwline']);
  assert.deepEqual(Array.from(state.suppressedRefs), ['console:future', 'external:arenaops']);
  assert.deepEqual(Array.from(state.rejectedRefs), []);
  assert.deepEqual(storage.setCalls, []);
});

test('explicit edits keep unresolved refs after visible refs and never alias IDs', () => {
  const { rail, registry } = loadRuntime();
  const storage = new MemoryStorage({
    'sbd.rail.v1': JSON.stringify({
      version: 1,
      pinned: ['console:audio', 'console:future', 'console:av-video', 'external:arenaops']
    }),
    unrelated: 'keep'
  });
  const store = rail.createPreferenceStore({ storage, registry });

  assert.equal(store.move('console:av-video', 0).ok, true);
  assert.deepEqual(JSON.parse(storage.data['sbd.rail.v1']).pinned, [
    'console:av-video', 'console:audio', 'console:future', 'external:arenaops'
  ]);

  assert.equal(store.pin('console:lighting', 1).ok, true);
  assert.deepEqual(JSON.parse(storage.data['sbd.rail.v1']).pinned, [
    'console:av-video', 'console:lighting', 'console:audio', 'console:future', 'external:arenaops'
  ]);

  assert.equal(store.unpin('console:audio').ok, true);
  assert.deepEqual(JSON.parse(storage.data['sbd.rail.v1']).pinned, [
    'console:av-video', 'console:lighting', 'console:future', 'external:arenaops'
  ]);

  assert.equal(store.pin('tool:cueforge').code, 'not-pinnable');
  assert.equal(store.pin('external:arenaops').code, 'not-pinnable');
  assert.equal(store.pin('external:cueforge', 0).ok, true);
  assert.deepEqual(JSON.parse(storage.data['sbd.rail.v1']).pinned, [
    'external:cueforge', 'console:av-video', 'console:lighting', 'console:future', 'external:arenaops'
  ]);
  assert.equal(storage.data.unrelated, 'keep');
});

test('typed resolution stays exact across available console, tool, and external namespaces', () => {
  const { rail, registry } = loadRuntime();

  const calculator = rail.resolveRef('console:av-calculator', registry);
  assert.equal(calculator.availability, 'available');
  assert.equal(calculator.navigable, true);
  assert.equal(calculator.href, 'av-calculator.html');

  assert.equal(rail.resolveRef('family:audio', registry), null, 'Toolbox families no longer exist');

  const throwline = rail.resolveRef('tool:throwline', registry);
  assert.equal(throwline.href, 'ProjectorThrow/');
  assert.ok(throwline.icon.length > 0);

  const cueForge = rail.resolveRef('external:cueforge', registry);
  assert.equal(cueForge.href, 'https://systembydave.com/cueforge.html');
  assert.ok(cueForge.icon.length > 0);
  assert.equal(rail.resolveRef('tool:cueforge', registry), null);
  assert.equal(rail.resolveRef('tool:plotforge', registry), null);
});

test('unreadable and unsupported payloads require an explicit reset', () => {
  const { rail, registry } = loadRuntime();

  for (const raw of ['{bad json', JSON.stringify({ version: 2, pinned: ['console:audio'] })]) {
    const storage = new MemoryStorage({ 'sbd.rail.v1': raw, unrelated: 'keep' });
    const store = rail.createPreferenceStore({ storage, registry });
    const state = store.read();

    assert.equal(state.resetRequired, true);
    assert.deepEqual(Array.from(state.visibleRefs), Array.from(registry.rail.defaultPinned));
    assert.equal(store.pin('console:audio').code, 'reset-required');
    assert.deepEqual(storage.setCalls, []);

    const reset = store.reset();
    assert.equal(reset.ok, true);
    assert.deepEqual(JSON.parse(storage.data['sbd.rail.v1']), {
      version: 1,
      pinned: Array.from(registry.rail.defaultPinned)
    });
    assert.equal(storage.data.unrelated, 'keep');
  }
});

test('storage failures are explicit and preserve unrelated data', () => {
  const { rail, registry } = loadRuntime();
  const blockedRead = new MemoryStorage({ unrelated: 'keep' }, { throwOnGet: true });
  const unavailable = rail.createPreferenceStore({ storage: blockedRead, registry });
  assert.equal(unavailable.read().status, 'unavailable');
  assert.equal(unavailable.pin('console:audio').code, 'storage-unavailable');
  assert.deepEqual(blockedRead.setCalls, []);

  const blockedWrite = new MemoryStorage({ unrelated: 'keep' }, { throwOnSet: true });
  const recoveringStore = rail.createPreferenceStore({ storage: blockedWrite, registry });
  const failed = recoveringStore.pin('external:cueforge');
  assert.equal(failed.code, 'storage-error');
  assert.equal(failed.changed, true);
  assert.equal(failed.state.status, 'unsaved');
  assert.equal(failed.state.persisted, false);
  assert.equal(failed.state.visibleRefs.at(-1), 'external:cueforge');
  assert.deepEqual(Array.from(recoveringStore.read().visibleRefs), Array.from(failed.state.visibleRefs));
  assert.equal(blockedWrite.data.unrelated, 'keep');
  assert.equal(Object.prototype.hasOwnProperty.call(blockedWrite.data, 'sbd.rail.v1'), false);

  blockedWrite.options.throwOnSet = false;
  const recovered = recoveringStore.unpin('external:cueforge');
  assert.equal(recovered.ok, true);
  assert.equal(recovered.state.status, 'saved');
  assert.deepEqual(JSON.parse(blockedWrite.data['sbd.rail.v1']).pinned, Array.from(registry.rail.defaultPinned));
});

test('standalone renderer exposes ten ordered application links', () => {
  const { rail, registry } = loadRuntime();
  const storage = new MemoryStorage();
  const store = rail.createPreferenceStore({ storage, registry });
  const document = new FakeDocument();
  const container = new FakeElement('div', document);
  let allAppsCount = 0;
  let customizeCount = 0;

  const rendered = rail.render(container, {
    registry,
    preferenceStore: store,
    currentRef: 'console:av-video',
    onAllApps: () => { allAppsCount += 1; },
    onCustomize: () => { customizeCount += 1; },
    appsDialogId: 'railAppsDialog',
    toolboxHref: 'https://avbydave.com/av/',
    resolveHref: (entry) => `https://avbydave.com/${entry.href}`
  });

  assert.equal(rendered.entries.length, 10);
  assert.deepEqual(Array.from(rendered.entries, (entry) => entry.getAttribute('data-rail-ref')), Array.from(registry.rail.defaultPinned));
  assert.equal(rendered.rail.tagName, 'NAV');
  assert.equal(rendered.rail.getAttribute('aria-label'), 'Applications');
  assert.equal(rendered.rail.getAttribute('data-web2-scroll'), '');
  assert.equal(rendered.rail.getAttribute('tabindex'), '0');
  assert.equal(rendered.launcher.getAttribute('aria-haspopup'), 'dialog');
  assert.equal(rendered.launcher.getAttribute('aria-controls'), 'railAppsDialog');
  assert.equal(elementsByClass(rendered.shell, 'sbd-rail__toolbox')[0].hasAttribute('aria-current'), false);

  const planned = rendered.entries.filter((entry) => entry.getAttribute('data-status') === 'planned');
  assert.equal(planned.length, 0);
  rendered.entries.forEach((entry) => {
    assert.equal(entry.tagName, 'A');
    assert.equal(entry.hasAttribute('href'), true);
  });
  assert.equal(rendered.entries[2].tagName, 'A');
  assert.equal(rendered.entries[2].getAttribute('aria-current'), 'page');
  const routes = ['show-control', 'av-audio', 'av-video', 'av-lighting', 'infrastructure', 'show-ops', 'front-office', 'the-shop'];
  assert.deepEqual(Array.from(rendered.entries).slice(0, 8).map(entry => entry.getAttribute('href')),
    routes.map(route => `https://avbydave.com/${route}/`));
  assert.equal(rendered.entries[8].getAttribute('href'), 'https://avbydave.com/equipment-lab/');
  assert.equal(rendered.entries[9].getAttribute('href'), 'https://avbydave.com/av-calculator.html');
  assert.equal(elementsByClass(rendered.shell, 'sbd-rail__toolbox')[0].getAttribute('href'), 'https://avbydave.com/av/');
  assert.equal(rendered.allAppsButton, elementsByClass(rendered.shell, 'sbd-rail__all')[0]);
  assert.equal(rendered.customizeButton, elementsByClass(rendered.shell, 'sbd-rail__customize')[0]);

  rendered.launcher.dispatch('click');
  elementsByClass(rendered.shell, 'sbd-rail__all')[0].dispatch('click');
  elementsByClass(rendered.shell, 'sbd-rail__customize')[0].dispatch('click');
  assert.equal(allAppsCount, 2);
  assert.equal(customizeCount, 1);
  assert.deepEqual(storage.setCalls, []);

  rendered.destroy();
  assert.equal(container.children.length, 0);
});

test('standalone renderer marks Workspace as current only when explicitly selected', () => {
  const { rail, registry } = loadRuntime();
  const document = new FakeDocument();
  const container = new FakeElement('div', document);
  const rendered = rail.render(container, {
    registry,
    currentRef: 'toolbox'
  });

  assert.equal(elementsByClass(rendered.shell, 'sbd-rail__toolbox')[0].getAttribute('aria-current'), 'page');
  assert.equal(rendered.entries.some((entry) => entry.hasAttribute('aria-current')), false);
});

test('rendering a corrupt preference fallback does not reset it implicitly', () => {
  const { rail, registry } = loadRuntime();
  const storage = new MemoryStorage({ 'sbd.rail.v1': '{broken' });
  const store = rail.createPreferenceStore({ storage, registry });
  const document = new FakeDocument();
  const container = new FakeElement('div', document);
  let resetCount = 0;

  const rendered = rail.render(container, {
    registry,
    preferenceStore: store,
    onResetPreferences: () => { resetCount += 1; }
  });
  const notices = elementsByClass(rendered.shell, 'sbd-rail__notice');
  const resetButtons = elementsByClass(rendered.shell, 'sbd-rail__reset');

  assert.equal(notices.length, 1);
  assert.equal(notices[0].getAttribute('role'), 'status');
  assert.equal(resetButtons.length, 1);
  assert.deepEqual(storage.setCalls, []);
  resetButtons[0].dispatch('click');
  assert.equal(resetCount, 1);
  assert.deepEqual(storage.setCalls, []);
});

test('unavailable and unsaved states stay visibly reported without offering reset', () => {
  const { rail, registry } = loadRuntime();
  const document = new FakeDocument();
  let resetCount = 0;
  const onResetPreferences = () => { resetCount += 1; };

  const blockedRead = new MemoryStorage({}, { throwOnGet: true });
  const unavailable = rail.render(new FakeElement('div', document), {
    registry,
    preferenceStore: rail.createPreferenceStore({ storage: blockedRead, registry }),
    onResetPreferences
  });
  const unavailableNotices = elementsByClass(unavailable.shell, 'sbd-rail__notice');
  assert.equal(unavailableNotices.length, 1);
  assert.equal(unavailableNotices[0].getAttribute('role'), 'status');
  assert.equal(unavailableNotices[0].children[0].textContent, 'Rail preferences are unavailable in this browser.');
  assert.equal(elementsByClass(unavailable.shell, 'sbd-rail__reset').length, 0);

  const blockedWrite = new MemoryStorage({}, { throwOnSet: true });
  const failed = rail.createPreferenceStore({ storage: blockedWrite, registry }).pin('external:cueforge');
  const unsaved = rail.render(new FakeElement('div', document), { registry, state: failed.state, onResetPreferences });
  const unsavedNotices = elementsByClass(unsaved.shell, 'sbd-rail__notice');
  assert.equal(unsavedNotices.length, 1);
  assert.match(unsavedNotices[0].children[0].textContent, /could not be saved/);
  assert.equal(elementsByClass(unsaved.shell, 'sbd-rail__reset').length, 0);

  const saved = rail.render(new FakeElement('div', document), {
    registry,
    preferenceStore: rail.createPreferenceStore({ storage: new MemoryStorage(), registry })
  });
  assert.equal(elementsByClass(saved.shell, 'sbd-rail__notice').length, 0);
  assert.equal(resetCount, 0);
});

test('a short window keeps Show tools, Reference and Learn expanded', () => {
  const { rail, registry } = loadRuntime({
    matchMedia: (query) => ({ matches: query === '(max-height: 800px)' })
  });
  const document = new FakeDocument();
  const rendered = rail.render(new FakeElement('div', document), { registry });
  const sections = elementsByClass(rendered.shell, 'sbd-rail__section');
  assert.ok(sections.every((section) => section.tagName === 'SECTION'), 'short height does not collapse groups into details');
  for (const title of ['Show tools', 'Reference', 'Learn']) {
    const section = sections.find((item) => elementsByClass(item, 'sbd-rail__heading')[0].textContent === title);
    assert.ok(section, title);
    assert.equal(section.children[1].hidden, false);
    assert.ok(section.children[1].children.length > 0, `${title} keeps its entries`);
  }
});

test('responsive stylesheet encodes the settled breakpoints and accessibility foundations', () => {
  const css = fs.readFileSync(path.join(ROOT, 'css/sbd-rail.css'), 'utf8');

  assert.match(css, /@media \(min-width: 720px\)/);
  assert.match(css, /@media \(min-width: 1440px\)/);
  assert.match(css, /min-width: 44px;[\s\S]*min-height: 44px;/);
  assert.match(css, /:focus-visible/);
  assert.match(css, /overflow-y: auto;/);
  assert.match(css, /\.sbd-rail__section\{display:flex;flex:0 0 auto;flex-direction:column;gap:2px;min-height:44px\}/);
  assert.match(css, /overscroll-behavior: contain;/);
  assert.match(css, /\.av-video-shell[\s\S]*height: calc\(100dvh - 44px\);/);
  assert.match(css, /grid-template-columns: auto minmax\(0, 1fr\);/);
  assert.match(css, /safe-area-inset-top/);
  assert.match(css, /safe-area-inset-bottom/);
  assert.match(css, /\.sbd-rail__entry\.is-planned:focus-visible[\s\S]*white-space: nowrap;[\s\S]*text-overflow: ellipsis;/);
  assert.match(css, /\.sbd-rail__title[\s\S]*white-space: nowrap;/);
  assert.match(css, /\.sbd-rail__label \{[\s\S]*font-size: 12px;/);
  assert.match(css, /@media print/);

  const collapsedStart = css.indexOf('@media (max-width: 1439px)');
  const wideStart = css.indexOf('@media (min-width: 1440px)');
  assert.ok(collapsedStart >= 0 && wideStart > collapsedStart);
  const collapsed = css.slice(collapsedStart, wideStart);
  const wide = css.slice(wideStart);
  assert.match(collapsed, /\.sbd-rail__badge\s*\{[\s\S]*clip-path:\s*inset\(50%\);/);
  assert.match(collapsed, /\.sbd-rail__entry:has\(\.sbd-rail__badge\)::after[\s\S]*width:\s*6px;[\s\S]*height:\s*6px;/);
  assert.match(collapsed, /\.sbd-rail__section \+ \.sbd-rail__section\s*\{[\s\S]*border-top:\s*1px solid var\(--av-line,/);
  assert.doesNotMatch(wide, /\.sbd-rail__badge/);
  assert.doesNotMatch(wide, /\.sbd-rail__section \+ \.sbd-rail__section/);
  assert.match(wide, /font-size: 12px;/);
  assert.match(wide, /white-space: nowrap;/);
  assert.match(wide, /text-overflow: ellipsis;/);
  assert.doesNotMatch(wide, /overflow-wrap: anywhere/);
});

test('rail entries keep a one-line title and a full-name tooltip', () => {
  const { rail, registry } = loadRuntime();
  const document = new FakeDocument();
  const rendered = rail.render(new FakeElement('div', document), { registry });
  const entries = elementsByClass(rendered.shell, 'sbd-rail__entry');
  assert.ok(entries.length > 0);
  for (const entry of entries) {
    const ref = entry.getAttribute('data-rail-ref');
    const titleEl = descendants(entry).find((node) => hasClass(node, 'sbd-rail__title'));
    assert.ok(titleEl, `${ref} has a title span`);
    const labelText = titleEl.textContent;
    assert.ok(labelText, `${ref} title is not empty`);
    const tip = entry.getAttribute('title');
    assert.ok(tip, `${ref} has a title tooltip`);
    assert.ok(tip.startsWith(labelText), `${ref} tooltip starts with the visible title (${tip} / ${labelText})`);
    const aria = entry.getAttribute('aria-label');
    if (aria) assert.ok(aria.includes(labelText), `${ref} accessible name includes the title`);
  }
});

test('default rail gives every entry its own icon and puts badges in the tooltip', () => {
  const { rail, registry } = loadRuntime();
  const document = new FakeDocument();
  const container = new FakeElement('div', document);
  const rendered = rail.render(container, { registry });
  const entries = elementsByClass(rendered.shell, 'sbd-rail__entry');
  function iconPaths(entry) {
    const icon = entry.children.find((child) => child.getAttribute('class') === 'sbd-rail__icon' || hasClass(child, 'sbd-rail__icon'));
    assert.ok(icon, `${entry.getAttribute('data-rail-ref')} has an icon`);
    return icon.children.map((path) => path.getAttribute('d')).join('|');
  }
  const signatures = entries.map((entry) => ({
    ref: entry.getAttribute('data-rail-ref'),
    paths: iconPaths(entry)
  }));
  const seen = new Map();
  signatures.forEach((item) => {
    assert.ok(item.paths, `${item.ref} has an icon`);
    assert.equal(seen.has(item.paths), false, `${item.ref} shares an icon with ${seen.get(item.paths)}`);
    seen.set(item.paths, item.ref);
  });

  const byRef = Object.fromEntries(signatures.map((item) => [item.ref, item.paths]));
  const generic = 'M4 4h16v16H4z|M8 9h8|M8 13h5';
  const external = 'M10 5H5v14h14v-5|M13 3h8v8|M21 3 11 13';
  assert.equal(byRef['tool:throwline'], 'M3 5h18v10H3z|M8 19h8|M12 15v4|M9 9h6');
  assert.equal(byRef['tool:led-wall-calculator'], 'M3 3h8v8H3z|M13 3h8v8h-8z|M3 13h8v8H3z|M13 13h8v8h-8z');
  assert.equal(byRef['panel:video:flow'], 'M6 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6z|M6 15a3 3 0 1 0 0 6 3 3 0 0 0 0-6z|M18 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z|M8.5 6.5l7 4|M8.5 17.5l7-4');
  assert.equal(byRef['guide:console-spec'], 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20|M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z');
  assert.equal(byRef['tool:teleprompter'], 'M3 6h18v10H3z|M8 20h8|M12 16v4|M7 10h10|M7 13h6');
  assert.equal(byRef['tool:show-timer'], 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z|M12 6v6l4 2');
  assert.equal(byRef['tool:cue-sheet'], 'M8 6h13|M8 12h13|M8 18h13|M3 6h.01|M3 12h.01|M3 18h.01');
  assert.equal(byRef['tool:pixelforge'], 'M3 3h7v7H3z|M14 3h7v7h-7z|M3 14h7v7H3z|M17 14v7|M14 17h7');
  assert.equal(byRef['tool:stageplotter'], 'M3 3h18v18H3z|M3 9h18|M9 9v12');
  assert.equal(byRef['tool:gear-reference'], 'M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z|M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z');
  assert.equal(byRef['guide:frame-sync'], 'M3 12a9 9 0 0 1 15.5-6.4L21 8|M21 3v5h-5|M21 12a9 9 0 0 1-15.5 6.4L3 16|M8 16H3v5');
  assert.equal(byRef['guide:fault-finding'], 'M11 5a6 6 0 1 0 0 12 6 6 0 0 0 0-12z|m21 21-4.3-4.3');
  assert.equal(byRef['guide:field-kit'], 'M5 12.55a11 11 0 0 1 14.08 0|M8.53 16.11a6 6 0 0 1 6.95 0|M12 20h.01');
  ['tool:throwline', 'guide:console-spec', 'guide:field-kit', 'guide:frame-sync'].forEach((ref) => {
    assert.notEqual(byRef[ref], generic, ref);
  });
  assert.notEqual(byRef['guide:field-kit'], external);
  assert.equal(byRef['external:rehearsal-capture'], external);
  assert.equal(rail.resolveRef('tool:ontrack', registry).icon.join('|'), generic);

  const fieldKit = entries.find((entry) => entry.getAttribute('data-rail-ref') === 'guide:field-kit');
  const spec = entries.find((entry) => entry.getAttribute('data-rail-ref') === 'guide:console-spec');
  const frameSync = entries.find((entry) => entry.getAttribute('data-rail-ref') === 'guide:frame-sync');
  assert.equal(fieldKit.getAttribute('title'), 'Sync & Signal Field Kit · $12');
  assert.equal(spec.getAttribute('title'), 'Console Spec Guide · GUIDE');
  assert.equal(fieldKit.getAttribute('target'), null);
  assert.equal(frameSync.getAttribute('target'), '_blank');
  assert.match(frameSync.getAttribute('rel'), /noopener/);
  assert.equal(frameSync.getAttribute('title'), 'Frame-sync demo');
  const calculator = entries.find((entry) => entry.getAttribute('data-rail-ref') === 'console:av-calculator');
  assert.equal(iconPaths(calculator), registry.consoles.find((item) => item.id === 'av-calculator').icon.join('|'));
});

test('section choices survive a new render without touching pins or show data', () => {
  const { rail, registry } = loadRuntime();
  const key = 'sbd.rail.sections.v1';
  const storage = new MemoryStorage({ [key]: '{bad', 'sbd.rail.v1': 'keep', 'sbd.showControl.v1': 'show' });
  const document = new FakeDocument();
  const render = sections => elementsByClass(rail.render(new FakeElement('div', document), { registry, sections }).shell, 'sbd-rail__toggle');
  const buttons = render(rail.createSections(storage));
  assert.ok(buttons.every(button => button.getAttribute('aria-expanded') === 'true'));
  assert.equal(storage.setCalls.length, 0);
  buttons[0].dispatch('click');
  buttons[2].dispatch('click');
  buttons[0].dispatch('click');
  assert.deepEqual(storage.data, { [key]: '["tools"]', 'sbd.rail.v1': 'keep', 'sbd.showControl.v1': 'show' });
  const restored = render(rail.createSections(storage));
  assert.equal(restored[2].getAttribute('aria-expanded'), 'false');
  assert.equal(restored[0].getAttribute('aria-expanded'), 'true');
  const blocked = rail.createSections(new MemoryStorage({}, { throwOnGet: true, throwOnSet: true }));
  render(blocked)[1].dispatch('click');
  assert.equal(render(blocked)[1].getAttribute('aria-expanded'), 'false');
  assert.equal(blocked.setAll(false), false);
  assert.ok(render(blocked).every(button => button.getAttribute('aria-expanded') === 'true'));
});
