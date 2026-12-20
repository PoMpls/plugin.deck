const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '../src/usr/local/emhttp/plugins/plugin.deck');
const script = fs.readFileSync(path.join(root, 'assets/i18n.js'), 'utf8');
const spanish = fs.readFileSync(path.join(root, 'locales/es_ES.json'), 'utf8');

function translator(json) {
  const context = {
    window: {},
    document: { getElementById: () => json === undefined ? null : { textContent: json } },
  };
  vm.runInNewContext(script, context);
  return context.window.PluginDeckI18n.translate;
}

test('Spanish messages and missing-string fallback', () => {
  const tr = translator(spanish);
  assert.equal(tr('Check all'), 'Comprobar todos');
  assert.equal(tr('An untranslated message'), 'An untranslated message');
  assert.equal(tr('Upgrade {plugin} to {version}', { plugin: 'NUT v3', version: '2026.12.19' }), 'Actualizar NUT v3 a 2026.12.19');
});

test('English fallback for missing, invalid, and incomplete catalogues', () => {
  for (const json of [undefined, '{invalid', '{}', '{"Check all":null}']) {
    const tr = translator(json);
    assert.equal(tr('Check all'), 'Check all');
    assert.equal(tr('Remove {plugin}?', { plugin: 'Plugin Deck' }), 'Remove Plugin Deck?');
  }
});

test('a translation can reorder named placeholders; unknown placeholders remain visible', () => {
  const tr = translator(JSON.stringify({ '{first} then {second}': '{second}, antes {first}' }));
  assert.equal(tr('{first} then {second}', { first: 'A', second: 'B' }), 'B, antes A');
  assert.equal(tr('Version {version}'), 'Version {version}');
  assert.equal(tr('Original {name}', { name: '{version}', version: 'example' }), 'Original {version}');
});

test('every Spanish message has the same named placeholders as its source', () => {
  const names = text => [...text.matchAll(/\{([a-zA-Z][a-zA-Z0-9_]*)\}/g)].map(match => match[1]).sort();
  for (const [source, translated] of Object.entries(JSON.parse(spanish))) {
    assert.equal(typeof translated, 'string', source);
    assert.deepEqual(names(translated), names(source), source);
  }
});

test('all literal translation calls have a Spanish message', () => {
  const catalogue = JSON.parse(spanish);
  for (const file of ['deck.js', 'install.js']) {
    const source = fs.readFileSync(path.join(root, 'assets', file), 'utf8');
    for (const [, quoted] of source.matchAll(/\btr(?:HTML)?\(("(?:\\.|[^"\\])*")/g)) {
      const message = JSON.parse(quoted);
      assert.ok(Object.hasOwn(catalogue, message), file + ': ' + message);
    }
  }
});
