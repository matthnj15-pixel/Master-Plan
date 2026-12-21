// Assemble the offline viewer once for both the game and geometry tests.
import { readFileSync } from 'node:fs';
const read = name => readFileSync(new URL('../src/' + name + '.js', import.meta.url), 'utf8');

export function riverwalkSource() {
  return read('riverwalk')
    .replace('/*NEIGHBORHOOD*/', () => read('neighborhood').replace('/*PLAN*/', () =>
      JSON.stringify(JSON.parse(readFileSync(new URL('../neighborhoods/north-end.plan.json',import.meta.url),'utf8')))))
    .replace('/*VALLEY*/', () => read('valley').replace('/*LANDMARKS*/', () => read('landmarks'))+'\n'+read('campaign-sites'))
    .replace('/*TYCOON*/', () => read('tycoon-scene'))
    .replace('/*CAMPUS*/', () => read('campus'))
    .replace('/*STREETLIFE*/', () => read('streetlife'))
    .replace('/*ATMOSPHERE*/', () => read('atmosphere'));
}
