# Browser model trials

Run one local GGUF model in Playwright Chromium using wllama's WASM CPU backend. The developer harness captures the actual offline draft, revision, and council prompts at the game's admission boundary. It runs separately from the game's WebLLM/WebGPU provider.

From the repository root, install the development packages and browser once:

```sh
npm ci
npm ci --prefix tools/models
npx playwright install chromium
```

Supply a local single-file GGUF supported by the pinned wllama runtime. Store model weights outside the repository. These commands run one case or all seven:

```sh
node tools/models/browser-trial.mjs /absolute/path/to/model.gguf --case reaction
node tools/models/browser-trial.mjs /absolute/path/to/model.gguf --case all > /tmp/master-plan-trial.json
```

The harness serves a page and two runtime files on loopback. Chromium reads the weights through a file input. JSON output records each raw reply, finish reason, token usage, wall-clock generation time, shared model load time, and runtime version. The comparison uses a 4,096-token context, a 640-token output budget, and seed 42. For a short installation check use `--max-tokens 16`. A reply that hits this limit may contain incomplete JSON.

Score the captured cases directly with the game's first-reply validator:

```sh
node tools/models/planning-trial.mjs score /tmp/master-plan-trial.json
```

The scorer rejects length-limited replies before JSON parsing. The run measures Chromium CPU inference and first-reply quality. The game's repair turn, WebGPU admission checks, and iPhone Safari offline behavior require separate runs.

## Repeatable comparisons

Suite `planning-3` includes the original workshop draft, quantity revision, and council reaction plus four additional cases: `mixed-use` (six homes and four jobs), `hours-only` (preserve quantities and delivery terms), `ambiguous` (a two-activity proposal with an unspecified edit target), and `existing-warehouse` (unsupported reuse). The warehouse case resolves before inference. A revision that clarifies an ambiguous edit before inference also appears under engine-only checks. Its result appears under `engineChecks` and earns zero model credit. The ambiguity case accepts a question identifying the missing activity. Workshop drafts must preserve neutral operating conditions and a workshop-related identity. The fixture uses a conservative title vocabulary when scoring that identity. The comparison scores the first reply produced by the supplied weights. A fallback reaction or output truncated at the generation limit fails.

For a **model comparison**, freeze the prompts once and use the same manifest for both weight files:

```sh
node tools/models/planning-trial.mjs prompts > /tmp/prompts.json
node tools/models/browser-trial.mjs A.gguf --prompt-set /tmp/prompts.json > /tmp/a.json
node tools/models/browser-trial.mjs B.gguf --prompt-set /tmp/prompts.json > /tmp/b.json
node tools/models/compare-trials.mjs models /tmp/a.json /tmp/b.json
```

For a **prompt revision comparison**, run the same weights and cases against each revision's current prompts, save both reports, and use `compare-trials.mjs prompts BEFORE.json AFTER.json`. The report includes both pass/fail outcomes and the candidate-minus-baseline timing for each case. A separate count flags comparable cases whose generation alone exceeded the game’s 90-second deadline on this test host. A single timing observation includes scheduling and warm-up effects. Different hosts or preceding prompt sequences suppress timing comparisons.

Use the checkout that produced a frozen manifest when scoring those prompts. Offline validation rejects mismatched prompt hashes during admission. New reports record the streamed SHA-256 of the GGUF, prompt and case fingerprints, source revision, scoring contract, backend, browser version, effective model settings, case order, raw replies, and scores at the time of the run. Use a clean checkout to reproduce the recorded source revision. The comparator counts comparable wins, ties, and regressions, and lists incompatible or absent cases and engine-only checks separately. Old reports remain scoreable but lack comparison provenance. Change the contract or suite version when changing scoring semantics or fixture definitions. Fallback-free CPU trials have their own runtime token counts and do not establish WebLLM or device admission.

## Recorded Qwen baseline

The [planning-3 baseline](./baselines/planning-3/) contains the frozen player requests, exact model replies, and per-case measurements. Use these commands from the repository root after installing the packages above.

```sh
baseline=tools/models/baselines/planning-3
node tools/models/browser-trial.mjs /absolute/path/to/candidate.gguf --prompt-set "$baseline/prompts.json" > /tmp/candidate.json
node tools/models/compare-trials.mjs models "$baseline/qwen.json" /tmp/candidate.json
```

For comparable timings on another machine, run Qwen again on that machine before running the candidate. Run each model separately. A candidate that ties the five baseline outcomes can still improve latency, preserve more player constraints on new scenarios, or perform better in Safari. Verify each proposed improvement on its corresponding runtime. Preserve fresh player requests for independent evaluation before adjusting prompts to fix a failure.
