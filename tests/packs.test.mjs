import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { loadPacks } from '../scripts/packs.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const context = { module: { exports: {} }, MP_BUILD: { flags: { compositionPlans: true } } };
vm.runInNewContext(readFileSync(join(root, 'src/engine.js'), 'utf8'), context);
const engine = context.module.exports;

function fixtures(t) {
  const dir = mkdtempSync(join(tmpdir(), 'mp-packs-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  mkdirSync(join(dir, 'packs'));
  return {
    read: () => loadPacks(dir),
    write: (file, data) => writeFileSync(join(dir, 'packs', file), JSON.stringify(data)),
  };
}

const sample = id => ({
  id, name: 'Town green', recipes: [{
    id: id + '-park', title: 'Pocket park', description: 'Plant a small garden.',
    components: [{ capability: 'green', label: 'Garden', quantity: 0.5, area: 0.5 }],
  }],
});

test('MP-083 adding a JSON file extends the catalog in filename order without changing the engine', t => {
  const { read, write } = fixtures(t);
  write('z.json', sample('first'));
  write('a.json', sample('second'));
  write('notes.txt', 'ignored');
  assert.deepEqual(read(), [sample('second'), sample('first')]);
  write('z.json', sample('second'));
  assert.throws(read, /z.json.*duplicate pack/i);
  const duplicate = sample('first');
  duplicate.recipes[0].id = 'second-park';
  write('z.json', duplicate);
  assert.throws(read, /z.json.*duplicate recipe/i);
});

test('MP-083 invalid pack data fails the build with the offending filename and reason', t => {
  const { read, write } = fixtures(t);
  assert.throws(read, /no packs/i);
  for (const [change, reason] of [
    [p => p.id = 'Bad Id', /pack id/i],
    [p => p.name = '  ', /name/],
    [p => p.recipes = [], /recipes/],
    [(p, r) => p.recipes.push(r), /duplicate recipe/i],
    [(p, r) => r.id = 'bad--id', /recipe id/i],
    [(p, r) => r.title = '</script>', /title/],
    [(p, r) => delete r.description, /description/],
    [p => p.script = 'unknown', /script/],
    [(p, r) => r.price = 0, /price/],
    [(p, r) => r.components = [], /component/],
    [(p, r, c) => r.components = Array(25).fill(c), /component_count/],
    [(p, r, c) => c.effects = {}, /effects/],
    [(p, r, c) => c.label = 'x'.repeat(121), /label/],
    [(p, r, c) => c.capability = 'create-money', /unsupported_capability/],
    [(p, r, c) => c.quantity = '1', /quantity_bounds/],
    [(p, r, c) => c.capability = 'housing', /quantity_bounds/],
    [(p, r, c) => c.area = 65, /area_capacity/],
    [(p, r, c) => c.area = 0.25, /area_capacity/],
  ]) {
    const pack = sample('park'), recipe = pack.recipes[0];
    change(pack, recipe, recipe.components[0]);
    write('bad.json', pack);
    assert.throws(read, error => error.message.includes('bad.json') && reason.test(error.message), String(change));
  }
});

test('MP-083 each theme offers editable engine previews and compact starters mix across themes', () => {
  const packs = loadPacks(root);
  const town = engine.newGame(2301, undefined, { gameId: 'packs' });
  const land = town.grid.filter(c => engine.canBuildOn(town, c.x, c.y) && !c.b && !c.site && c.t === 'grass')
    .map(c => [c.x, c.y]);
  function preview({ title, description, components }, count) {
    const program = {
      version: 2, title, intent: description,
      components: components.map((c, i) => ({ ...c, id: 'activity-' + i, sharedWith: null })),
      conditions: { hours: 10, deliveries: 'daytime', access: true, buffer: 0, preserve: 0, affordable: false },
      assumptions: [], omissions: [],
    };
    const result = engine.previewProgram(town, { program, plots: land.slice(0, count) });
    assert.equal(result.ok, true, title + ' ' + result.reasons);
    assert.ok(result.forecast.money.costK > 0);
    return result;
  }
  const themes = ['Main Street', 'Bourbon Country', 'Waterfront Living','Harvest Valley'].map(name => packs.find(p => p.name === name));
  for (const pack of packs) {
    for (const recipe of pack.recipes) {
      const area = recipe.components.reduce((n, c) => n + c.area, 0);
      const { proposal } = preview(recipe, Math.ceil(area));
      assert.equal(engine.reviseProgram(town, proposal, { title: 'My edited plan' }).ok, true);
    }
  }
  for (const pack of themes) {
    assert.ok(pack?.recipes.length >= 2);
    for (const other of themes) {
      if (pack === other) continue;
      const first = pack.recipes[0];
      preview({ ...first, components: [...first.components, ...other.recipes[0].components] }, 1);
    }
  }
});
