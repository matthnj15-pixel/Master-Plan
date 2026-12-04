import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';

const context = { module: { exports: {} }, MP_BUILD: { flags: { compositionPlans: true } } };
vm.runInNewContext(readFileSync(new URL('../src/engine.js', import.meta.url), 'utf8'), context);
const E = context.module.exports;
const { create } = createRequire(import.meta.url)('../src/composition-requests.js');
const state = E.newGame(2301, undefined, { gameId: 'offline-claims' });
const proposal = state.proposals[0];
const actual = E.effectsOf(proposal, state).jobs;

async function readClaims(intent, response, offline = true) {
  let prompt;
  const provider = {
    offline,
    async admit() { return { ok: true, contextWindowTokens: 4096, promptTokens: 250, maxOutputTokens: 640 }; },
    async json(text) { prompt = text; return response; },
  };
  const result = await create({ engine: E }).run({ mode: 'claims', state, proposal, memberId: 'marsh', intent, provider });
  return { result, prompt };
}
const numeric = (value, quote) => ({ type: 'effect', field: 'jobs', value, quote });

test('MP-078 MP-081 offline extraction grounds Unicode quotes and passes false quantities to the engine', async () => {
  const right = actual + ' jobs', wrong = '999 homes';
  const { result, prompt } = await readClaims('🌳 We expect ' + right + ' and ' + wrong + '.', {
    claims: [numeric(actual, right), { type: 'effect', field: 'homes', value: 999, quote: wrong }],
  });
  assert.equal(result.status, 'ready', result.blocker);
  assert.equal(result.claims.claims[0].evidence.start, '🌳 We expect '.length);
  assert.equal(result.claims.claims[1].field, 'housing');
  assert.equal(result.evaluation.claims[0].valid, true);
  assert.equal(result.evaluation.claims[1].code, 'claim_false');
  assert.doesNotMatch(prompt, /"accepted"|"programRevision"|"leanBefore"/);
  assert.equal((await readClaims(right, { claims: [numeric(actual, right)] }, false)).result.status, 'invalid');
});

test('MP-078 MP-081 offline extraction rejects repeated, absent, invented and qualifier-stripped evidence', async () => {
  const quote = '8 jobs';
  for (const [intent, candidate] of [
    ['8 jobs; 8 jobs.', numeric(8, quote)], ['2 jobs.', numeric(8, quote)],
    ['I like it.', numeric(8, 'I like it.')], ['We might create 8 jobs.', numeric(8, quote)],
  ]) {
    const { result } = await readClaims(intent, { claims: [candidate] });
    assert.equal(result.code, 'claim_evidence_mismatch', intent);
  }
  const { result } = await readClaims('I like it.', { claims: [] });
  assert.equal(result.status, 'ready');
  assert.equal(result.evaluation.credit, 'none');
});
