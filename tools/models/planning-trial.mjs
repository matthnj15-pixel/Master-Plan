// Compare first replies from local models against identical game-generated prompts.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';

const require = createRequire(import.meta.url);
const { create } = require('../../src/composition-requests.js');
const context = { module: { exports: {} }, MP_BUILD: { flags: { compositionPlans: true } } };
vm.runInNewContext(readFileSync(new URL('../../src/engine.js', import.meta.url), 'utf8'), context);
const engine = context.module.exports;
const town = engine.newGame(2301, undefined, { gameId: 'trial' });
const plots = town.grid.filter(cell => engine.canBuildOn(town, cell.x, cell.y) &&
  !cell.b && !cell.site && cell.t === 'grass').slice(0, 4).map(cell => [cell.x, cell.y]);
const program = {
  version: 2, title: 'Cooperative', intent: 'A cooperative workshop',
  components: [{ id: 'work', capability: 'workplace', label: 'work', quantity: 8, area: .5, sharedWith: null }],
  conditions: { hours: 10, deliveries: 'daytime', access: true, buffer: 0, preserve: 0, affordable: false },
  assumptions: [], omissions: [],
};

function apply(state, type, payload) {
  const result = engine.applyCommand(state, {
    id: state.actionHighWater + 1, gameId: state.gameId, expectedRevision: state.revision,
    expectedGeneration: 0, type, payload,
  });
  if (!result.ok) throw new Error(result.reasons.join(', '));
  return result;
}

const posted = apply(town, 'postProgram', { program, plots, acknowledgedScope: true }).state;
const proposal = posted.proposals.at(-1);
const jobs = engine.effectsOf(proposal, posted).jobs;
const argument = 'The accepted plan provides ' + jobs + ' jobs.';
const persuasion = apply(posted, 'persuade', {
  proposalId: proposal.id, memberId: 'marsh', argument, source: 'typed', programRevision: proposal.programRevision,
  claims: [{ id: 'jobs', type: 'effect', field: 'jobs', operator: 'eq', value: jobs,
    evidence: { start: 0, end: argument.length, quote: argument } }],
});
const preview = engine.previewProgram(town, { program, plots }).proposal;
const same = (a, b) => engine.canonical(a) === engine.canonical(b);
const expectedRevision = structuredClone(preview.program);
expectedRevision.components[0].quantity = 4;
const cases = [
  {
    mode: 'draft', state: town, plots, intent: 'Build a cooperative workshop for eight workers on the selected plots.',
    matches(result) {
      const parts = result.program?.components || [];
      return parts.length === 1 && parts[0].capability === 'workplace' && parts[0].quantity === 8 &&
        result.program.omissions.length === 0 && same(result.proposal.plots, plots);
    },
  },
  {
    mode: 'revise', state: town, proposal: preview, intent: 'Reduce work places to 4; keep everything else.',
    matches: result => same(result.program, expectedRevision) && same(result.proposal.plots, preview.plots),
  },
  {
    mode: 'reaction', state: persuasion.state, proposal: persuasion.state.proposals.at(-1), intent: argument,
    memberId: 'marsh', receipt: { id: persuasion.receipt.id, fingerprint: persuasion.receipt.fingerprint, memberId: 'marsh' },
    matches: result => !result.fallback,
  },
];

const [, , mode, filename] = process.argv;
if (!(mode === 'prompts' && !filename || ['score', 'score-plain'].includes(mode) && filename)) {
  throw new Error('Use planning-trial.mjs prompts or planning-trial.mjs score[-plain] replies.json');
}
const input = mode !== 'prompts' ? JSON.parse(readFileSync(filename, 'utf8')) : {};
const envelope = Object.hasOwn(input, 'replies') || Object.hasOwn(input, 'measurements');
const answers = envelope ? input.replies : input;
let selected = cases;
if (envelope) {
  const ids = Object.keys(answers || {});
  const measured = Object.keys(input.measurements || {});
  if (!ids.length || ids.length !== measured.length || ids.some(id =>
    !cases.some(entry => entry.mode === id) || typeof input.measurements?.[id]?.finishReason !== 'string')) {
    throw new Error('Expected matching known case IDs in replies and measurements with a finishReason for each.');
  }
  selected = cases.filter(entry => ids.includes(entry.mode));
}
const output = [];
for (const { matches, ...options } of selected) {
  const id = options.mode;
  if (mode !== 'prompts' && typeof answers[id] !== 'string') throw new Error('Missing raw reply for ' + id);
  // Match the local provider's first-reply token-limit check, even when the prefix is valid JSON.
  if (envelope && input.measurements[id].finishReason === 'length') {
    output.push({ id, status: 'blocked', code: 'output_limit', passed: false });
    continue;
  }
  // Repeating the recorded answer on repair preserves its first-pass validation error.
  // This does not measure recovery with a newly generated repair.
  const provider = { async json(prompt, { attempt }) {
    if (mode === 'prompts' && attempt === 1) output.push({ id, prompt });
    if (mode === 'prompts') return {};
    // The game's plain-text provider accepts a single JSON Markdown fence.
    const fence = mode === 'score-plain' && /^```(?:json)?\s+([\s\S]*?)\s*```$/i.exec(answers[id].trim());
    return fence ? fence[1] : answers[id];
  } };
  const result = await create({ engine }).run({ ...options, provider });
  if (mode !== 'prompts') output.push({
    id, status: result.status, code: result.code || null,
    passed: result.status === 'ready' && matches(result),
  });
}
console.log(JSON.stringify(output, null, 2));
