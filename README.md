# Master Plan

A town-planning game set in fictional Millbrooke, Pennsylvania. Each turn is a year: review proposals from residents and developers, negotiate the plans, win council votes, and watch the town change because of what you approved. Every four years, voters decide if you keep the job.

## Explore and play
- **[Play Cinema Tycoon on Dev](https://matthnj15-pixel.github.io/Master-Plan/dev/#cinema)**. Pick a district and design a theater. Drag the scene to turn it, switch to the lobby or auditorium, and tap Customize to fit the building. Try Test screening, choose your films, then sign and run weeks to opening. Keep changing the bill, check reviews, and reuse a blueprint in another district. A negative weekly cash balance closes the circuit. The ledger exports your local cinema career.
- **[Play Town Tycoon on Dev](https://matthnj15-pixel.github.io/Master-Plan/dev/#tycoon)**. Choose a career and layout, develop five sites, and see which neighbors help each other. Resume in the same browser. Open a property to manage its audience, pricing and staff. Improve it through four levels or book joint events. Tap Population for housing and jobs, Treasury for cash flow, or the trophy for progress, a local decision history and JSON export.
- **Game showcase:** [Meet Millbrook and compare the Old Mill proposals](https://matthnj15-pixel.github.io/Master-Plan/dev/about/) on the dev edition of GitHub Pages.
- **Play offline on Dev.** Open [Dev Pages](https://matthnj15-pixel.github.io/Master-Plan/dev/) online, check the game menu for offline readiness, then reopen from the same browser or Home Screen installation. Browser storage can be cleared or evicted. No model required.
- **Make a plan.** Open Private workspace, create a draft, then open Starter plans. Mix activities from [content packs](docs/packs.md), pick a site and preview the result. Saved plans keep ordinary editable components.
- **Optional hosted play.** The claude.ai artifact supports AI characters and account saves.
- **GitHub Pages:** https://matthnj15-pixel.github.io/Master-Plan/ runs the stable game with quick options and browser saves.
- **Dev builds:** https://matthnj15-pixel.github.io/Master-Plan/dev/ and the Master Plan Dev artifact run what's on `dev`, with separate saves. Dev Pages can download Qwen for local inference on a compatible WebGPU device. No API key is required.
- **Experimental planning loop:** private component plans, alternatives, resident operating conditions, explicit agenda decisions and persistent project drawings use the Dev-only `compositionPlans` flag. See the [play-test script](docs/dev-playtest.md) and [acceptance evidence](docs/autonomous-evidence.md); automated fixtures, real Qwen and physical-device results are distinct.

## Develop
Requires Node 20 or later. Run `npm ci` to install the locked development dependencies, then `npx playwright install chromium` for browser tests.

```
npm test        # all tests plus the requirements traceability check
npm run trace   # print the requirements-to-tests matrix
npm run build                      # stable build into dist/
npm run build -- --channel dev     # dev build (dev tools and dev flags on)
```

The stable quick-option build can open directly from `dist/index.html`. Serve Dev from localhost or HTTPS for Web Locks, service workers and Offline AI, for example `python3 -m http.server 8000 --directory dist`, then open `http://localhost:8000/`.

### Local 3D development

Run `npm run build:3d` for a dev build with the Three.js WebGL renderer in `dist-3d/vendor/three/`. Serve it with `python3 -m http.server 8000 --directory dist-3d`. A scene running on that page can import `./vendor/three/three.module.js` with no CDN connection. The normal builds keep their existing game entry points and asset size. Run `npm run test:3d` to build in a temporary directory and verify a mesh renders with the expected foreground and background pixels in Chromium.

## How we work
Nate owns the product and the repo. `main` is the stable game and `dev` is where new work lands first, behind feature flags when needed. Changes arrive as pull requests. See [docs/branching.md](docs/branching.md) for the policy, [CLAUDE.md](CLAUDE.md) for the working agreement and design rules, and [docs/](docs/) for the design handoff, decisions, and roadmap.
