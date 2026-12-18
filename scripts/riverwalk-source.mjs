// Assemble the offline viewer once for both the game and geometry tests.
import { readFileSync } from 'node:fs';
const read = name => readFileSync(new URL('../src/' + name + '.js', import.meta.url), 'utf8');

export function riverwalkSource() {
  return read('riverwalk')
    .replace('/*VALLEY*/', () => read('valley').replace('/*LANDMARKS*/', () => read('landmarks')))
    .replace('/*CAMPUS*/', () => read('campus'))
    .replace('/*STREETLIFE*/', () => read('streetlife'))
    .replace('/*ATMOSPHERE*/', () => read('atmosphere'));
}
