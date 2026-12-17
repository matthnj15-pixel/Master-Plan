// MP-085. Suggest the smallest useful iteration check. PR and release gates are separate.
import {pathToFileURL} from 'node:url';
import {spawnSync} from 'node:child_process';

const levels=['low','medium','high'];
const tiers=[[0,1,2],[1,2,3],[3,3,4]];
const guidance=[
  'Direct edit, no handoff',
  'One owner, use content_builder for data',
  'Assign independent slices only, targeted QA',
  'Freeze shared contracts, independent integrated review and affected QA',
  'Phase the change, check failure recovery and migration before integration'
];
export function route(risk,complexity,paths){
  let r=levels.indexOf(risk), c=levels.indexOf(complexity);
  if(r<0||c<0)throw new Error('Use low, medium or high for risk and complexity');
  const tests=new Set();
  let full=!paths.length;
  for(const raw of paths){
    const path=raw.replaceAll('\\','/').replace(/^\.\//,'');
    if(/^src\/(engine|workspace|offline-shell|offline-worker)\.js$|^flags\.json$|^scripts\/build\.mjs$|^\.github\/workflows\//.test(path)) r=2;
    if(/^packs\/[\w.-]+\.json$/.test(path)||path==='scripts/packs.mjs'){
      for(const t of ['packs','pack-ui','build'])tests.add('tests/'+t+'.test.mjs');
    }else if(/^tests\/[\w-]+\.test\.mjs$/.test(path)) tests.add(path);
    else if(path==='scripts/agent-route.mjs'||/^\.codex\/agents\/[\w-]+\.toml$/.test(path))tests.add('tests/agent-routing.test.mjs');
    else if(path==='src/offline-worker.js'||path==='src/offline-shell.js'){
      for(const t of ['offline-ai','offline-shell','offline-plan-flow','diagnostics-ui','build'])tests.add('tests/'+t+'.test.mjs');
    }else if(!/^(docs\/.*|README|AGENTS|CLAUDE)\.md$/.test(path))full=true;
  }
  const tier=tiers[r][c];
  const check=full?['npm','test']:tests.size?['node','--test',...Array.from(tests).sort()]:['node','scripts/trace.mjs'];
  return {tier,guidance:guidance[tier],check};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [risk,complexity,...args]=process.argv.slice(2);
  const result=route(risk,complexity,args.filter(x=>x!=='--run'));
  console.log(JSON.stringify(result));
  if(args.includes('--run')){
    const [command,...flags]=result.check;
    const run=spawnSync(command,flags,{stdio:'inherit'});
    if(run.error)throw run.error;
    process.exitCode=run.status??1;
  }
}
