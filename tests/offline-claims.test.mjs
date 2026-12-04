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

test('MP-078 MP-081 the recorded assertion controls credit even when local extraction shortens the quote', async () => {
  const site = state.proposals.find(p => p.id === 'stripmall');
  const jobs = E.effectsOf(site, state).jobs, quote = jobs + ' jobs';
  const runner = create({ engine: E });
  async function evaluate(argument, text = quote) {
    const response = { claims: [numeric(jobs, text)] };
    const provider = { offline: true, admit: async () => ({ ok: true, contextWindowTokens: 4096, promptTokens: 250, maxOutputTokens: 640 }), json: async () => response };
    return runner.run({ mode: 'claims', state, proposal: site, memberId: 'marsh', intent: argument, provider });
  }
  for (const modifier of ["won't", "doesn’t", "can't", 'cannot', "shouldn't", 'might', 'possibly']) {
    const argument = 'It ' + modifier + ' create ' + quote + '.';
    assert.equal((await evaluate(argument)).code, 'claim_evidence_mismatch', argument);
    assert.equal((await evaluate(argument, argument)).evaluation.credit, 'none', argument);
  }
  assert.equal((await evaluate('Does this create ' + quote + ' in town?')).evaluation.credit, 'none');
  assert.equal((await evaluate('It will create ' + quote + ', possibly.')).code, 'claim_evidence_mismatch');
  for (const tail of [' will not be created.', ' might be created.', ' won’t materialize.']) {
    assert.equal((await evaluate(quote + tail)).code, 'claim_evidence_mismatch');
    assert.equal((await evaluate(quote + tail, quote + tail)).evaluation.credit, 'none');
  }
  assert.equal((await evaluate(quote + ' will be created without raising taxes.')).evaluation.credit, 'strong');
  const uncertain = 'It will create ' + quote + ' only if the grant is approved.';
  assert.equal((await evaluate(uncertain, uncertain)).evaluation.credit, 'none');
  const denied = "The project won't create " + quote + '.';
  const full = await evaluate(denied, denied);
  const suppressed = structuredClone(full.claims);
  suppressed.claims[0].evidence = { start: denied.indexOf(quote), end: denied.indexOf(quote) + quote.length, quote };
  const rejected = E.applyCommand(state, {
    id: state.actionHighWater + 1, gameId: state.gameId, expectedRevision: state.revision,
    expectedGeneration: 0, type: 'persuade', payload: { proposalId: site.id, memberId: 'marsh', ...suppressed },
  });
  assert.equal(rejected.ok, true);
  assert.equal(rejected.receipt.originalResult.claims[0].creditEligible, false);
  assert.equal(rejected.receipt.originalResult.claims[0].code, 'claim_evidence_mismatch');
  for (const argument of [
    'We might create one home but we will definitely add ' + quote + '.',
    'Housing is uncertain; the project adds ' + quote + '.',
    'It cannot fund housing, and the plan adds ' + quote + '.',
  ]) {
    const result = await evaluate(argument);
    assert.equal(result.evaluation.credit, 'strong', argument);
    const committed = E.applyCommand(state, {
      id: state.actionHighWater + 1, gameId: state.gameId, expectedRevision: state.revision,
      expectedGeneration: 0, type: 'persuade', payload: { proposalId: site.id, memberId: 'marsh', ...result.claims },
    });
    assert.equal(committed.ok, true);
    assert.equal(committed.receipt.originalResult.claims[0].creditEligible, true);
  }
});
