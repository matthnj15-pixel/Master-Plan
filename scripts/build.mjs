// Builds the game for one release channel.
// Usage: node scripts/build.mjs [--channel stable|dev] [--out dist]
//   <out>/master-plan.html  claude.ai artifact (full game with AI characters and cloud saves)
//   <out>/index.html        GitHub Pages page with browser saves and optional offline AI
import { riverwalkSource } from './riverwalk-source.mjs';
import { loadPacks } from './packs.mjs';
import { cpSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');
const arg = (name, dflt) => { const i = process.argv.indexOf(`--${name}`); return i > -1 ? process.argv[i + 1] : dflt; };

const channel = arg('channel', 'stable');
if (!['stable', 'dev'].includes(channel)) throw new Error(`Unknown channel "${channel}". Use stable or dev.`);
const threeTools = process.argv.includes('--three-tools');
if (threeTools && channel !== 'dev') throw new Error('Three.js tools require the dev channel.');
const out = resolve(root, arg('out', 'dist'));

const { version } = JSON.parse(read('package.json'));
let commit = 'local', commitFull = 'local';
try { commitFull = execSync('git rev-parse HEAD', { cwd: root }).toString().trim(); commit = commitFull.slice(0, 7); } catch {}
const flagDefs = JSON.parse(read('flags.json')).flags;
const flags = Object.fromEntries(Object.entries(flagDefs).map(([k, v]) => [k, !!v[channel]]));
const build = { channel, version, commit, commitFull, flags, flagInfo: Object.fromEntries(Object.entries(flagDefs).map(([k, v]) => [k, v.description])) };
if(flags.livingTown)build.northEnd=JSON.parse(read('neighborhoods/north-end.plan.json'));
if (flags.contentPacks) build.packs = loadPacks(root);

// Build info runs before the engine. On dev, flags can be overridden from the in-game menu.
const prelude = `var MP_BUILD=${JSON.stringify(build)};
(function(){if(MP_BUILD.channel!=='dev')return;try{var o=JSON.parse(localStorage.getItem('mp.flagOverrides')||'{}');for(var k in o)if(k in MP_BUILD.flags)MP_BUILD.flags[k]=!!o[k];}catch(e){}})();
`;

let template = read('src/index.html');
if (flags.eclipseUI) {
  const face = readFileSync(join(root,'src/eclipse/inter.woff2')).toString('base64');
  const css = read('src/eclipse/theme.css').replace('/*INTER*/',face);
  const license = read('src/eclipse/inter.txt');
  template = template.replace('</style>', () => '</style><style id="eclipseStyle" media="not all">/*\n'+license+'\n*/'+css+'</style>')
    .replace('/*UI*/', () => read('src/eclipse/controls.js')+'\n/*UI*/');
}
if (flags.riverwalk) template=template.replace('/*UI*/',()=>riverwalkSource()+'\n/*UI*/');
if(flags.seasons){
  template=template.replace("</style>",()=>"</style><style>"+read("src/seasons.css")+"</style>")
    .replace("/*UI*/",()=>["season-deck","season-game","seasons"].map(name=>read("src/"+name+".js")).join("\n")+"\n/*UI*/");
}
if(flags.townTycoon){
  template=template.replace("</style>",()=>"</style><style>"+read("src/tycoon.css")+"</style>")
    .replace("/*UI*/",()=>["tycoon-game","tycoon-growth","tycoon-panels","tycoon-block","tycoon"].map(name=>read("src/"+name+".js")).join("\n")+"\n/*UI*/");
}
if(flags.cinemaTycoon){
  template=template.replace('/*UI*/',()=>['cinema-kit','cinema-game','cinema-view','cinema'].map(name=>
    read('src/'+name+'.js').replace("/*CINEMA_STYLE*/''",()=>JSON.stringify(read('src/cinema.css')))).join('\n')+'\n/*UI*/');
}
for (const marker of ['/*ENGINE*/', '/*UI*/', '/*HOST_GROTESK*/', '/*HOST_GROTESK_LICENSE*/']) {
  if (!template.includes(marker)) throw new Error(`src/index.html is missing the ${marker} marker`);
}
// Embed the UI font so Pages and the single-file artifact render offline alike.
const font = readFileSync(join(root, 'src/fonts/host-grotesk-latin.woff2')).toString('base64');
let html = template.replace('/*HOST_GROTESK_LICENSE*/', () => '/*\n' + read('src/fonts/OFL.txt') + '\n*/')
  .replace('/*HOST_GROTESK*/', () => font)
  .replace('/*ENGINE*/', () => prelude + read('src/engine.js')).replace('/*UI*/', () => ['src/composition-requests.js', 'src/workspace.js', 'src/plan-requests.js', 'src/plan-renderer.js', 'src/ui.js'].map(read).join('\n'));
if (channel === 'dev') html = html.replace('<title>Master Plan</title>', '<title>Master Plan Dev</title>');

mkdirSync(out, { recursive: true });
if (threeTools) {
  const vendor = join(out, 'vendor', 'three');
  mkdirSync(vendor, { recursive: true });
  const three = join(root, 'node_modules', 'three');
  for (const module of ['three.module.js', 'three.core.js']) {
    cpSync(join(three, 'build', module), join(vendor, module));
  }
  cpSync(join(three, 'LICENSE'), join(vendor, 'LICENSE'));
}
writeFileSync(join(out, 'master-plan.html'), html);
// The diagnostics module is local to Dev Pages. Embedding it in the shell keeps
// file export available offline even when Qwen is off or its module cannot load.
const webAI = flags.offlineAI || flags.offlineShell ? '<script>window.MP_WEB_BUILD=true;\n' +
  (channel === 'dev' ? read('src/qwen-diagnostics.js') : '') + '\n</script>' : '';
if (flags.offlineAI) writeFileSync(join(out, 'offline-ai.js'), read('src/offline-ai.js'));
if (flags.offlineAI || flags.offlineShell) {
  writeFileSync(join(out, 'offline-worker.js'), read('src/offline-worker.js').replace('/*BUILD_COMMIT*/', commit));
}
writeFileSync(join(out, 'index.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>body{margin:0;font:14px system-ui,sans-serif}[hidden]{display:none!important}:root{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}</style>${webAI}</head><body>${html}${flags.offlineShell ? '<script>'+read('src/offline-shell.js')+'</script>' : ''}</body></html>`);
cpSync(join(root, 'site'), join(out, 'about'), { recursive: true });
console.log(`Built ${channel} v${version} (${commit}) into ${out} (${(html.length / 1024).toFixed(0)} KB). Flags on: ${Object.keys(flags).filter(k => flags[k]).join(', ') || 'none'}`);
