import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';

const context = { module: { exports: {} }, MP_BUILD: { flags: { compositionPlans: true } } };
vm.runInNewContext(readFileSync(new URL('../src/engine.js', import.meta.url), 'utf8'), context);
const engine = context.module.exports;
const { create } = createRequire(import.meta.url)('../src/composition-requests.js');
const state = engine.newGame(2301, undefined, { gameId: 'intent-constraints' });
const plots = state.grid.filter(c => engine.canBuildOn(state, c.x, c.y) && !c.b && !c.site && c.t === 'grass')
  .slice(0, 4).map(c => [c.x, c.y]);
const program = {
  version: 2, title: 'Depot', intent: 'Depot and studios',
  components: [
    { id: 'bays', label: 'distribution shed', capability: 'storage', quantity: 7, area: 0.3, sharedWith: null },
    { id: 'studios', label: 'studio row', capability: 'shop', quantity: 3, area: 0.9, sharedWith: null },
  ],
  conditions: { hours: 13, deliveries: 'none', access: true, buffer: 0, preserve: 0, affordable: false },
  assumptions: [], omissions: [],
};
const proposal = engine.previewProgram(state, { program, plots }).proposal;

async function run(mode, intent, ...answers) {
  const calls = [];
  const provider = {
    offline: true,
    admit: async () => ({ ok: true, promptTokens: 150, contextWindowTokens: 4096, maxOutputTokens: 640 }),
    json: async prompt => {
      calls.push(prompt);
      return answers[Math.min(calls.length, answers.length) - 1];
    },
  };
  const result = await create({ engine }).run({ mode, intent, state, plots, proposal: mode === 'revise' ? proposal : undefined, provider });
  return { result, calls };
}

test('MP-081 an explicit delivery schedule survives draft and repair', async () => {
  const intent = 'Build a depot. Deliveries can arrive day or night.';
  const wrong = { program: { title: program.title, components: program.components, conditions: { ...program.conditions, deliveries: 'daytime' } } };
  const right = { program: { title: program.title, components: program.components, conditions: { ...program.conditions, deliveries: 'anytime' } } };
  const failed = await run('draft', intent, wrong);
  assert.equal(failed.result.code, 'intent_mismatch');
  assert.equal(failed.calls.length, 2);
  const repaired = await run('draft', intent, wrong, right);
  assert.equal(repaired.result.program.conditions.deliveries, 'anytime');
  assert.equal(repaired.calls.length, 2);
  // A neighboring property's operating rules do not determine this depot's schedule.
  const neighbor = await run('draft', 'Build a depot. Next door, deliveries can arrive day or night.', wrong);
  assert.equal(neighbor.result.status, 'ready');
});

test('MP-077 MP-081 a scoped quantity edit preserves the protected component and unrelated fields', async () => {
  const intent = 'Do not reduce the pallet bays. Change the studio row to two storefronts and keep everything else.';
  const wrong = { patch: { upsert: [{ id: 'bays', quantity: 7 }] } };
  const extra = { patch: { upsert: [{ id: 'studios', quantity: 2 }, { id: 'bays', quantity: 1 }] } };
  const right = { patch: { upsert: [{ id: 'studios', quantity: 2 }] } };
  for (const unsafe of [wrong, extra]) {
    const blocked = await run('revise', intent, unsafe);
    assert.equal(blocked.result.code, 'intent_mismatch');
    assert.equal(blocked.calls.length, 2);
  }
  const corrected = await run('revise', intent, wrong, right);
  assert.equal(corrected.result.status, 'ready');
  const expected = structuredClone(program);
  expected.components[1].quantity = 2;
  assert.equal(engine.canonical(corrected.result.program), engine.canonical(expected));
});

test('MP-077 MP-081 a quantity change and a separate hours request both survive', async () => {
  const result = await run('revise', 'Change the studio row to two storefronts. Set operating hours to 7.',
    { patch: { upsert: [{ id: 'studios', quantity: 2 }], conditions: { hours: 7 } } });
  assert.equal(result.result.status, 'ready');
  assert.equal(result.result.program.conditions.hours, 7);
});

test('MP-081 contradictory explicit constraints ask for clarification before generating', async () => {
  for (const [mode, intent] of [
    ['draft', 'Allow deliveries at any time. Prohibit deliveries.'],
    ['revise', 'Do not reduce the pallet bays. Change the distribution shed to two pallet bays.'],
  ]) {
    const { result, calls } = await run(mode, intent);
    assert.equal(result.status, 'clarify');
    assert.equal(calls.length, 0);
    assert.ok(result.questions.length);
  }
});
