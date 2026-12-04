// Run the game's comparison prompts against a local GGUF in Chromium's WASM CPU runtime.
import { execFileSync } from 'node:child_process';
import { once } from 'node:events';
import { readFile, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { basename, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { case: { type: 'string', default: 'all' }, 'max-tokens': { type: 'string', default: '640' } },
});
if (positionals.length !== 1 || !['all', 'draft', 'revise', 'reaction'].includes(values.case)) {
  throw new Error('Usage: node tools/models/browser-trial.mjs MODEL.gguf [--case draft|revise|reaction|all] [--max-tokens 1..640]');
}
const maxTokens = Number(values['max-tokens']);
if (!Number.isInteger(maxTokens) || maxTokens < 1 || maxTokens > 640) throw new Error('Use 1 to 640 output tokens.');
const modelFile = resolve(positionals[0]);
const info = await stat(modelFile);
if (!info.isFile()) throw new Error('Supply a single local GGUF file.');
const promptScript = fileURLToPath(new URL('./planning-trial.mjs', import.meta.url));
const prompts = JSON.parse(execFileSync(process.execPath, [promptScript, 'prompts'], { encoding: 'utf8' }))
  .filter(entry => values.case === 'all' || entry.id === values.case);

// The weights enter Chromium through a file picker. Serve just the harness page and two pinned runtime assets.
const runtimeURL = new URL(import.meta.resolve('@wllama/wllama'));
const runtimeManifest = JSON.parse(await readFile(new URL('../package.json', runtimeURL), 'utf8'));
const assets = new Map([
  ['/', ['text/html', '<!doctype html><title>Local model trial</title><input type="file">']],
  ['/runtime.js', ['text/javascript', await readFile(runtimeURL)]],
  ['/runtime.wasm', ['application/wasm', await readFile(new URL('wasm/wllama.wasm', runtimeURL))]],
]);
const server = createServer((request, response) => {
  const asset = assets.get(request.url);
  if (request.method !== 'GET' || request.headers.host !== server.address().address + ':' + server.address().port || !asset) {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, {
    'Content-Type': asset[0],
    'Cross-Origin-Opener-Policy': 'same-origin',
    'Cross-Origin-Embedder-Policy': 'require-corp',
    'Content-Security-Policy': "default-src 'none'; script-src 'self' 'wasm-unsafe-eval' blob:; worker-src blob:; connect-src 'self' blob:",
  }).end(asset[1]);
});
server.listen(0, '127.0.0.1');
await once(server, 'listening');
let browser;
try {
  const origin = 'http://127.0.0.1:' + server.address().port;
  browser = await chromium.launch({ args: ['--disable-dev-shm-usage'] });
  const page = await browser.newPage();
  await page.route(/^https?:/, route => {
    const url = new URL(route.request().url());
    return url.origin === origin && assets.has(url.pathname) ? route.continue() : route.abort();
  });
  await page.goto(origin);
  await page.locator('input').setInputFiles(modelFile);
  console.error('Loading ' + basename(modelFile) + ' in Chromium ' + browser.version());
  const loadMs = await page.evaluate(async () => {
    const { Wllama } = await import('/runtime.js');
    const model = new Wllama({ default: location.origin + '/runtime.wasm' });
    model.setCompat(null); // This Chromium test must use the bundled WASM binary.
    const start = performance.now();
    await model.loadModel([document.querySelector('input').files[0]], {
      n_ctx: 4096, n_threads: 3, n_gpu_layers: 0, n_batch: 256, n_ubatch: 128, reasoning: false,
    });
    window.trialModel = model;
    return Math.round(performance.now() - start);
  });
  const result = {
    model: basename(modelFile), bytes: info.size, runtime: runtimeManifest.name + '@' + runtimeManifest.version,
    browser: 'Chromium ' + browser.version(), backend: 'WASM CPU', loadMs, maxTokens, replies: {}, measurements: {},
  };
  for (const { id, prompt } of prompts) {
    console.error('Generating ' + id);
    const { reply, ...measurements } = await page.evaluate(async ({ prompt, maxTokens }) => {
      const start = performance.now();
      const response = await window.trialModel.createChatCompletion({
        messages: [{ role: 'user', content: prompt }], temperature: 0.2, seed: 42, max_tokens: maxTokens,
        chat_template_kwargs: { enable_thinking: false }, response_format: { type: 'json_object' },
      });
      const choice = response.choices[0];
      if (typeof choice?.message?.content !== 'string') throw new Error('Runtime returned no message content.');
      return {
        reply: choice.message.content, finishReason: choice.finish_reason, usage: response.usage,
        generationMs: Math.round(performance.now() - start),
      };
    }, { prompt, maxTokens });
    result.replies[id] = reply;
    result.measurements[id] = measurements;
  }
  console.log(JSON.stringify(result, null, 2));
} finally {
  try {
    await browser?.close();
  } finally {
    server.close();
    server.closeAllConnections();
  }
}
