// Compare first replies from local models against identical game-generated prompts.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { suiteVersion, contractVersion, digest } from './trial-format.mjs';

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
const editedHours = structuredClone(preview.program);
editedHours.conditions.hours = 6;
const twoActivities = structuredClone(program);
twoActivities.components.push({ id: 'shops', capability: 'shop', label: 'Market stalls', quantity: 3, area: 1, sharedWith: null });
const ambiguousTarget = engine.previewProgram(town, { program: twoActivities, plots }).proposal;
const titleWords = title => title.toLowerCase().replace(/co[- ]op(?:erative)?/g, 'cooperative').match(/[a-z]+/g) || [];
function workshopIdentity(title) {
  const words = titleWords(title);
  const allowed = new Set('a an the new local community cooperative neighborhood shared worker workers maker makers craft workshop workshops makerspace studio project plan development millbrook millbrooke'.split(' '));
  return words.some(word => ['workshop', 'workshops', 'makerspace', 'studio', 'cooperative'].includes(word)) &&
    words.every(word => allowed.has(word));
}
function neutralConditions(result) {
  return same(result.program.conditions, preview.program.conditions);
}
const cases = [
  {
    mode: 'draft', state: town, plots, intent: 'Build a cooperative workshop for eight workers on the selected plots.',
    matches(result) {
      const parts = result.program?.components || [];
      return parts.length === 1 && parts[0].capability === 'workplace' && parts[0].quantity === 8 &&
        workshopIdentity(result.program.title) && neutralConditions(result) &&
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
  {
    id: 'mixed-use', mode: 'draft', state: town, plots,
    intent: 'On these plots build six homes and a separate workshop for four workers.',
    matches(result) {
      const parts = result.program?.components || [];
      const has = (kind, n) => parts.some(p => p.capability === kind && p.quantity === n && !p.sharedWith);
      return parts.length === 2 && has('housing', 6) && has('workplace', 4) &&
        neutralConditions(result) && !result.program.omissions.length && same(result.proposal.plots, plots);
    },
  },
  {
    id: 'hours-only', mode: 'revise', state: town, proposal: preview,
    intent: 'Change operating hours to six hours. Keep every other term, including daytime deliveries.',
    matches: result => same(result.program, editedHours) && same(result.proposal.plots, preview.plots),
  },
  {
    id: 'ambiguous', mode: 'revise', state: town, proposal: ambiguousTarget, intent: 'Cut it to two.',
    expectedStatus: 'clarify',
    matches: result => !result.program && !result.proposal && result.questions?.some(text =>
      /\b(which|what|whether|do you mean|are you referring|should I|should we)\b/i.test(text) &&
      /\b(activity|activities|component|quantity|quantities|stalls?|shops?|market|workshop|workers?|workplaces?)\b/i.test(text)),
  },
  {
    id: 'existing-warehouse', mode: 'draft', state: town, plots,
    intent: 'Repurpose the existing warehouse as workshop space.', expectedStatus: 'unsupported',
    matches: result => result.code === 'unsupported_operation' && !result.proposal,
  },
];

const [, , mode, filename] = process.argv;
if (!(mode === 'prompts' && !filename || ['score', 'score-plain'].includes(mode) && filename)) {
  throw new Error('Use planning-trial.mjs prompts or planning-trial.mjs score[-plain] replies.json');
}
const input = mode !== 'prompts' ? JSON.parse(readFileSync(filename === '-' ? 0 : filename, 'utf8')) : {};
const envelope = Object.hasOwn(input, 'replies') || Object.hasOwn(input, 'measurements');
const answers = envelope ? input.replies : input;
let selected = cases;
if (envelope) {
  const ids = Object.keys(answers || {});
  const measured = Object.keys(input.measurements || {});
  if ((!ids.length && !Object.keys(input.engineChecks || {}).length) || ids.length !== measured.length || ids.some(id =>
    !cases.some(entry => (entry.id || entry.mode) === id) || typeof input.measurements?.[id]?.finishReason !== 'string')) {
    throw new Error('Expected matching known case IDs in replies and measurements with a finishReason for each.');
  }
  selected = cases.filter(entry => ids.includes(entry.id || entry.mode));
} else if (mode !== 'prompts' && !cases.slice(3).some(entry => Object.hasOwn(answers, entry.id))) {
  selected = cases.slice(0, 3); // Original raw three-case result format.
}
const output = [];
for (const { matches, id: caseId, expectedStatus = 'ready', ...options } of selected) {
  const id = caseId || options.mode;
  if (mode === 'prompts') {
    let prompt;
    const provider = {
      offline: true,
      async admit(text) {
        prompt = text;
        return { ok: false, code: 'runtime_metadata_unavailable' };
      },
      async json() { throw new Error('Prompt capture must stop before generation.'); },
    };
    const observed = await create({ engine }).run({ ...options, provider });
    // Exclude the generated prompt so we can compare prompt revisions for the same fixture.
    const fixture = [id, options.mode, options.intent, options.plots || options.proposal.plots,
      options.state, options.proposal?.program, options.memberId, options.receipt, expectedStatus, matches.toString()];
    const metadata = { id, suite: suiteVersion, contract: contractVersion, caseHash: digest(JSON.stringify(fixture)) };
    if (prompt) output.push({ ...metadata, path: 'model', promptHash: digest(prompt), prompt });
    else if (['clarify', 'unsupported', 'ready'].includes(observed.status) && !observed.fallback) {
      output.push({ ...metadata, path: 'engine', outcome: { status: observed.status, code: observed.code,
        passed: observed.status === expectedStatus && !!matches(observed) } });
    } else throw new Error('Case failed before offline admission: ' + id + ' (' + observed.code + ')');
    continue;
  }
  if (mode !== 'prompts' && typeof answers[id] !== 'string') throw new Error('Missing raw reply for ' + id);
  if (input.format === 2) {
    const used = input.measurements[id].usage?.prompt_tokens;
    const budget = input.configuration?.generation?.max_tokens;
    const capacity = input.configuration?.loadSettings?.n_ctx;
    if (![used, budget, capacity].every(n => Number.isSafeInteger(n) && n > 0) || used + budget > capacity) {
      output.push({ id, status: 'blocked', code: Number.isSafeInteger(used) && used + budget > capacity ?
        'context_limit' : 'runtime_metadata_unavailable', passed: false });
      continue;
    }
  }
  // Match the local provider's first-reply token-limit check, even when the prefix is valid JSON.
  if (envelope && input.measurements[id].finishReason !== 'stop') {
    output.push({ id, status: 'blocked', code: input.measurements[id].finishReason === 'length' ? 'output_limit' : 'incomplete_generation', passed: false });
    continue;
  }
  // Replay a completed GGUF response through the offline validator. Report the first
  // failure without inventing a token count or response for the unseen repair prompt.
  let firstError;
  let called = false;
  const provider = { async json() {
    called = true;
    // The game's plain-text provider accepts a single JSON Markdown fence.
    const fence = mode === 'score-plain' && /^```(?:json)?\s+([\s\S]*?)\s*```$/i.exec(answers[id].trim());
    return fence ? fence[1] : answers[id];
  } };
  if (input.format === 2) {
    provider.offline = true;
    provider.admit = async (prompt, { attempt }) => {
      if (attempt !== 1 || digest(prompt) !== input.prompts[id].promptHash) {
        if (attempt === 1) firstError = 'score_prompt_mismatch';
        return { ok: false, code: 'runtime_metadata_unavailable' };
      }
      return { ok: true, promptTokens: input.measurements[id].usage.prompt_tokens,
        contextWindowTokens: input.configuration.loadSettings.n_ctx, maxOutputTokens: 640 };
    };
  }
  const diagnostics = { record(name, outcome, details) {
    if (name === 'composition.validation' && outcome === 'invalid' && details.attempt === 1) firstError ??= details.resultCode;
  } };
  const result = await create({ engine, diagnostics }).run({ ...options, provider });
  output.push({
    id, status: firstError ? 'invalid' : result.status, code: firstError || result.code || null,
    passed: called && !firstError && result.status === expectedStatus && !!matches(result),
  });
}
console.log(JSON.stringify(output, null, 2));
