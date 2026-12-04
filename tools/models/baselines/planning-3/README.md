# Offline planning model baseline

The controlled comparison used game revision `8df2e75837d6a949db3b087fcd1bf4cc1c003e61`, five generated replies per model, and two pre-inference game decisions. Both GGUF runs used the five prompts in the recorded order, seed 42, one Chromium process per model, and the same three CPU cores. Each latency is a single shared-host observation.

| Report | What it measures |
| --- | --- |
| [Qwen](qwen.json) | Qwen2.5-1.5B-Instruct Q4_K_M, upstream revision `91cad51170dc346986eccefdc2dd33a9da36ead9` |
| [Liquid](liquid.json) | LFM3-1.7B Q4_K_M, upstream revision `cd0c74c575b5c416f3011b5b4c298077f26ca8c2` |
| [Game UI](game-ui-qwen.json) | Real local Qwen through a loopback llama.cpp adapter, two selected plots, workshop draft, private revision, reload, and typed council pitch |
| [Additional scenarios](holdouts-qwen.json) | Ten native Qwen scenarios. Six correct generated outcomes and two correct engine decisions. A draft lost day-or-night delivery permission, and a revision left a storefront count unchanged. Both previews were accepted. Two scenarios had already informed prompt design. |
| [Shipping runtime diagnostic](webllm-qwen.json) | The game's actual q4f16_1 weights, compiled model, and WebLLM 0.2.87 on Linux software Vulkan with a local file-backed cache. The revised council reaction finished in 88.8 seconds. The plan revision timed out at 90.1 seconds. |

Reproduce the measured comparison from the repository root with `node tools/models/compare-trials.mjs models tools/models/baselines/planning-3/qwen.json tools/models/baselines/planning-3/liquid.json`. The [trial guide](../../README.md) explains how to enter a new candidate. The physical iPhone Safari offline flow, including download, persistence, and generation, still requires a device run.

Qwen passed all five generated cases. Liquid passed the council reaction and hours-only revision. It put unsupported fields on both draft programs' components and put the quantity in the wrong place on the workshop revision. Neither model exceeded 90 seconds on this Chromium CPU run.

After the independent scenarios exposed two incorrectly accepted plans, new checks verified explicit delivery windows and named component edits. Both [targeted retests](holdout-retests-qwen.json) produced correct plans on the first real Qwen attempt. The original ten-scenario result above remains the pre-fix observation.
