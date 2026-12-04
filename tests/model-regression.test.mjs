import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { checkPromptSet } from '../tools/models/trial-format.mjs';

function run(script, args, input) {
  return JSON.parse(execFileSync(process.execPath, ['tools/models/' + script, ...args], {
    input: input && JSON.stringify(input), encoding: 'utf8',
  }));
}
const prompts = run('planning-trial.mjs', ['prompts']);

test('Offline prompt snapshots retain all seven case identities and detect tampering', () => {
  assert.deepEqual(prompts.map(p => p.id), ['draft', 'revise', 'reaction', 'mixed-use', 'hours-only', 'ambiguous', 'existing-warehouse']);
  assert.equal(prompts.at(-1).path, 'engine');
  assert.equal(prompts.at(-1).outcome.passed, true);
  checkPromptSet(prompts, prompts);
  assert.throws(() => checkPromptSet([{ ...prompts[0], prompt: 'different' }], prompts));
  assert.throws(() => checkPromptSet([{ ...prompts[0], caseHash: 'changed' }], prompts));
});

test('Held-out planning cases score quantities, preservation and clarification', () => {
  const mixed = { program: { title: 'Homes and workshop', components: [
    { id: 'h', capability: 'housing', quantity: 6 }, { id: 'w', capability: 'workplace', quantity: 4 },
  ] } };
  const hours = { patch: { conditions: { hours: 6 } } };
  const ambiguous = { status: 'clarify', questions: ['Which quantity should change, and to what number?'] };
  function score() {
    const replies = { 'mixed-use': JSON.stringify(mixed), 'hours-only': JSON.stringify(hours), ambiguous: JSON.stringify(ambiguous) };
    const measurements = Object.fromEntries(Object.keys(replies).map(key => [key, { finishReason: 'stop' }]));
    return run('planning-trial.mjs', ['score', '-'], { replies, measurements }).map(row => row.passed);
  }
  assert.deepEqual(score(), [true, true, true]);
  mixed.program.components[1].quantity = 5;
  hours.patch.conditions.deliveries = 'anytime';
  ambiguous.questions = ['What is your favorite color?'];
  assert.deepEqual(score(), [false, false, false]);
});

test('Comparison rejects mixed changes, missing provenance and incompatible runtimes', () => {
  const dir = mkdtempSync(join(tmpdir(), 'mp-compare-'));
  try {
    const paths = ['before', 'after'].map(name => join(dir, name));
    const baseline = {
      format: 2, suite: 'planning-3', contract: 'composition-first-reply-2',
      modelHash: 'a'.repeat(64), hostHash: 'b'.repeat(64), browser: 'Chromium 153', backend: 'CPU', runtime: 'wllama@4',
      configuration: { loadSettings: { n_ctx: 4096 }, generation: { max_tokens: 640 } },
      caseOrder: ['reaction'], prompts: { reaction: prompts.find(p => p.id === 'reaction') },
      replies: { reaction: '{}' }, scores: [{ id: 'reaction', passed: false }],
      measurements: { reaction: { finishReason: 'stop', generationMs: 6 } },
    };
    const after = structuredClone(baseline);
    const check = mode => {
      [baseline, after].forEach((entry, i) => writeFileSync(paths[i], JSON.stringify(entry)));
      return run('compare-trials.mjs', [mode, ...paths]).rows[0];
    };
    after.modelHash = 'c'.repeat(64);
    after.scores[0].passed = true;
    after.measurements.reaction.generationMs = 4;
    assert.equal(check('models').passDelta, 1);
    assert.equal(check('models').generationMsDelta, -2);
    after.prompts.reaction.promptHash = 'd'.repeat(64);
    assert.equal(check('models').reason, 'prompt changed');
    assert.equal(check('prompts').reason, 'weights changed');
    after.modelHash = baseline.modelHash;
    assert.equal(check('prompts').comparable, true);
    after.hostHash = 'e'.repeat(64);
    assert.equal(check('prompts').generationMsDelta, null);
    after.runtime = 'other';
    assert.equal(check('prompts').reason, 'runtime or generation settings changed');
    delete after.modelHash;
    assert.equal(check('prompts').reason, 'missing run provenance');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('Measured offline replies require the exact admitted prompt and preserve the first validation failure', () => {
  const entry = prompts.find(item => item.id === 'revise');
  const report = {
    format: 2, configuration: { loadSettings: { n_ctx: 4096 }, generation: { max_tokens: 640 } },
    prompts: { revise: entry }, replies: { revise: '{"patch":{"upsert":[{"id":"work","quantity":4}]}}' },
    measurements: { revise: { finishReason: 'stop', usage: { prompt_tokens: 333 } } },
  };
  const score = () => run('planning-trial.mjs', ['score', '-'], report)[0];
  assert.equal(score().passed, true);
  report.replies.revise = '{"patch":{"unexpected":true}}';
  assert.equal(score().code, 'unknown_field');
  report.prompts.revise = { ...entry, promptHash: '0'.repeat(64) };
  assert.equal(score().code, 'score_prompt_mismatch');
});

test('A workshop draft preserves its identity and baseline operating terms', () => {
  const program = { title: 'Cooperative workshop', components: [{ id: 'w', capability: 'workplace', quantity: 8 }] };
  function score() {
    return run('planning-trial.mjs', ['score', '-'], {
      replies: { draft: JSON.stringify({ program }) }, measurements: { draft: { finishReason: 'stop' } },
    })[0].passed;
  }
  assert.equal(score(), true);
  program.title = 'Casino';
  assert.equal(score(), false);
  program.title = 'Cooperative workshop and casino';
  assert.equal(score(), false);
  program.title = 'Co-op workshop';
  program.conditions = { hours: 24, deliveries: 'anytime' };
  assert.equal(score(), false);
});
