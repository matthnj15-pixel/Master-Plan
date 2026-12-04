// Only compare equivalent workloads. Direction is candidate minus baseline.
import { readFileSync } from 'node:fs';
import { isDeepStrictEqual as equal } from 'node:util';

const [mode, ...paths] = process.argv.slice(2);
if (!['models', 'prompts'].includes(mode) || paths.length !== 2) {
  throw new Error('Usage: compare-trials.mjs models|prompts baseline.json candidate.json');
}
const [base, candidate] = paths.map(path => JSON.parse(readFileSync(path, 'utf8')));
const sha = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
const ids = [...new Set([base, candidate].flatMap(run => [...Object.keys(run.replies || {}), ...Object.keys(run.engineChecks || {})]))];
if (!ids.length) throw new Error('No cases in supplied reports.');
function check(run, id) {
  if (run.format !== 2 || !sha(run.modelHash) || !run.suite || !run.contract ||
      !run.browser || !run.runtime || !run.backend || !run.configuration?.loadSettings ||
      !run.configuration?.generation || !Array.isArray(run.caseOrder)) return 'missing run provenance';
  if (!run.caseOrder.includes(id) || typeof run.replies?.[id] !== 'string') return 'case missing';
  const prompt = run.prompts?.[id];
  if (!sha(prompt?.caseHash) || !sha(prompt?.promptHash)) return 'missing case or prompt identity';
  const scores = run.scores?.filter(item => item.id === id) || [];
  if (['score_prompt_mismatch', 'runtime_metadata_unavailable'].includes(scores[0]?.code)) return 'incomplete scoring evidence';
  const m = run.measurements?.[id];
  if (scores.length !== 1 || typeof scores[0].passed !== 'boolean' || !m?.finishReason ||
      !Number.isFinite(m.generationMs) || m.generationMs <= 0 ||
      (m.finishReason !== 'stop' && scores[0].passed)) return 'missing or contradictory results';
}
const rows = ids.map(id => {
  const row = { id };
  const oldRule = base.engineChecks?.[id], newRule = candidate.engineChecks?.[id];
  if (oldRule || newRule) {
    return { ...row, comparable: false, engineOnly: !!oldRule && !!newRule,
      reason: oldRule && newRule ? 'engine-only' : 'inference coverage differs',
      baselineRule: oldRule || null, candidateRule: newRule || null };
  }
  let reason = check(base, id) || check(candidate, id);
  if (!reason) {
    if (base.suite !== candidate.suite || base.contract !== candidate.contract ||
        base.prompts[id].caseHash !== candidate.prompts[id].caseHash) reason = 'case or contract changed';
    else if (base.runtime !== candidate.runtime || base.backend !== candidate.backend || base.browser !== candidate.browser ||
        !equal(base.configuration, candidate.configuration)) reason = 'runtime or generation settings changed';
    else if (mode === 'models' && base.prompts[id].promptHash !== candidate.prompts[id].promptHash) reason = 'prompt changed';
    else if (mode === 'prompts' && base.modelHash !== candidate.modelHash) reason = 'weights changed';
  }
  if (reason) return { ...row, comparable: false, reason };
  const before = base.scores.find(item => item.id === id);
  const after = candidate.scores.find(item => item.id === id);
  const orderBefore = base.caseOrder.slice(0, base.caseOrder.indexOf(id));
  const orderAfter = candidate.caseOrder.slice(0, candidate.caseOrder.indexOf(id));
  const timingComparable = sha(base.hostHash) && base.hostHash === candidate.hostHash &&
    equal(orderBefore, orderAfter) && orderBefore.every(prior =>
      base.prompts[prior]?.promptHash === candidate.prompts[prior]?.promptHash);
  return { ...row, comparable: true, baseline: before, candidate: after,
    baselineOverGameDeadline: base.measurements[id].generationMs > 90000,
    candidateOverGameDeadline: candidate.measurements[id].generationMs > 90000,
    samePrompt: base.prompts[id].promptHash === candidate.prompts[id].promptHash, sameWeights: base.modelHash === candidate.modelHash,
    passDelta: Number(after.passed) - Number(before.passed),
    generationMsDelta: timingComparable ? candidate.measurements[id].generationMs - base.measurements[id].generationMs : null,
    timing: timingComparable ? 'single observations' : 'host or preceding workload differs' };
});
const counts = { wins: 0, regressions: 0, ties: 0, incomparable: 0, engineOnly: 0, baselineOverGameDeadline: 0, candidateOverGameDeadline: 0 };
for (const row of rows) {
  if (row.baselineOverGameDeadline) counts.baselineOverGameDeadline++;
  if (row.candidateOverGameDeadline) counts.candidateOverGameDeadline++;
  if (row.engineOnly) counts.engineOnly++;
  else if (!row.comparable) counts.incomparable++;
  else if (row.passDelta > 0) counts.wins++;
  else if (row.passDelta < 0) counts.regressions++;
  else counts.ties++;
}
console.log(JSON.stringify({ mode, counts, rows }, null, 2));
