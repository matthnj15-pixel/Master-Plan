import { isDeepStrictEqual } from 'node:util';
import { createHash } from 'node:crypto';

export const suiteVersion = 'planning-3';
export const contractVersion = 'composition-first-reply-2';
export const digest = value => createHash('sha256').update(value).digest('hex');

export function checkPromptSet(recorded, current) {
  if (!Array.isArray(recorded) || !recorded.length) throw new Error('Expected a nonempty prompt set.');
  const ids = new Set();
  for (const entry of recorded) {
    const fixture = current.find(item => item.id === entry.id);
    if (!fixture || ids.has(entry.id) || entry.suite !== suiteVersion || entry.contract !== contractVersion ||
        entry.caseHash !== fixture.caseHash || entry.path !== fixture.path) throw new Error('Incompatible frozen case: ' + entry.id);
    if (entry.path === 'engine' ? !isDeepStrictEqual(entry.outcome, fixture.outcome) :
        typeof entry.prompt !== 'string' || !entry.prompt.length || digest(entry.prompt) !== entry.promptHash) {
      throw new Error('Damaged or changed frozen case: ' + entry.id);
    }
    ids.add(entry.id);
  }
}
