# Product decisions

Decisions Nate made, with the date. New decisions go at the bottom.

## 2026-10-27: Foundation
- **Audience:** Personal game for Nate. Security still matters: no keys in the page, saves private to his account.
- **Premise:** You're the new mayor of a small town and try to grow it into a city, one turn at a time. The map shows the town growing or shrinking from your choices.
- **Realism:** Consequences follow real-world logic. Example: a strip mall raises commercial activity and lowers walkability. A luxury store in a small town is a bad bet with lasting effects.
- **Setting:** Small-town Pennsylvania, modeled on State College (a college drives growth) and Lancaster (a revived historic downtown with farmland pressure).
- **Proposals:** Citizens, developers, and the borough planner bring plans. Each presenter's relationship, plan detail, and competency affect the odds of success. You negotiate plans by talking to the presenter, and the plan drawing updates.
- **Core rule:** The AI talks; the simulation decides.

## 2026-10-27: Structure
- **Views:** Top-down plan view and an isometric street view that rotates in 90° steps. No free zoom.
- **Time:** One turn is one year. 32 turns total.
- **Elections:** Every 4 years. Two-term limit, then you play a successor you groomed.
- **Losing:** Bankruptcy (two straight years in deficit) or losing an election. After an election loss, you can keep playing from the opposition or concede and restart.
- **Opposition:** A 5-seat council, a named rival (Greg Marsh), public hearings, and campaigning.
- **Test scope:** First playable slice covers years 1 to 4.

## 2026-10-27: Expansion
- **Your own proposals:** Fully freeform. You describe any idea; the planner maps it onto fixed, engine-priced plan fields.
- **Map:** A 2x close-up with drag to pan, and much more detail. The map reflects metrics (traffic, pedestrians, streetlights, vacancies).
- **New meters:** Safety and housing affordability. Nine meters is the ceiling.
- **New systems:** Kish Creek flooding (an event, not a meter) and state grants that reward planning a year ahead.

## 2026-10-27: Name and workflow
- **Name:** Master Plan.
- **Workspace:** GitHub is the shared development workspace. Nate acts as PM and keeps ownership and control; Claude handles code, commits, and deployment through pull requests.
- **Hosting:** GitHub Pages hosts a public build alongside the claude.ai artifact.
- **Branching:** `main` is the stable game; `dev` is where new work lands first, with its own Pages page (`/dev/`), its own claude.ai artifact, and its own save. Feature flags control what's on in each channel.
- **Where the game lives:** The repo is the source of truth for code and docs. The claude.ai artifact is the real, playable game because it has AI characters at no extra cost. GitHub Pages stays a no-AI copy; adding AI there would need separately billed API access, so it's out of scope for now.
- **Process:** Run it like real product work. Conversations become requirements (`docs/requirements.md`), requirements become tests, and tests must pass. Claude merges into `dev` when everything passes; releases to `main` need Nate's approval. Branch protection is on `main` only.

## 2026-10-27: Touch first
- **Primary device:** Nate plays on the iPhone Duo inner display in portrait. Touch comes first in every design decision.
- **Map gestures:** Pinch to zoom from 1x to 3x (replacing the earlier "2x, no free zoom" decision), drag to pan, double-tap to zoom, and a two-finger twist that rotates the street view in 90° steps. On-map buttons cover the same actions.
- **Pinned map:** The map stays at the top while the agenda scrolls, with a control to shrink it.
- **UI tests:** Headless-browser tests at the Duo's screen size check touch targets, text size, layout, and gestures in CI.
- **Later:** A graphics overhaul with real building models.

## 2026-10-27: First playtest feedback
- **Pitches:** Were worth too much (a half-hearted pitch moved a vote 22 points). Pitches now earn what they say, with caps (MP-025).
- **Council statements:** Each member gets an on-the-record statement on each plan: support, oppose, and what would change their vote (MP-028).
- **Any plots:** Your proposals can use any plots, touching or not, including occupied ones and things the borough doesn't own. Size rules and real consequences apply. A Clear all control resets the selection (MP-033 to MP-035).
- **Layout:** The whole page scrolls as one stack. No section scrolls underneath another; the map is no longer pinned (MP-055).
- **Plan design:** Planning is the main creative space: detailed drawings, design by conversation, and one Plans tab for the town's history (MP-070 to MP-073).
- **Economics:** Deeper economics can wait.
- **Release order:** 0.6 stacked page, pitch scoring, statements. 0.7 any-plot proposals. 0.8 plan design and the Plans tab.

## 2026-11-10: Light paper UI (MP-058)
- Nate approved the lighter refinement of the Linea-inspired theme: warm paper, near-white cards, dark text, green primary actions and Host Grotesk, retaining Millbrook's seal, town map and Courier.
- No decorative side highlight bars on callouts or council statements. Use quiet surfaces, headings and spacing. Cards and controls have modest 8–10px rounding; card padding is 20–24px and section spacing follows the heading hierarchy.
- This is a visual update to the current game flow. The A/B/C exploration did not approve an agenda-first or site-notebook navigation change, new forecast/report mechanics, or the planned Plans history.
- The game stays light regardless of the OS theme. Embed the openly licensed UI font in both build outputs so offline play does not need a font service. Preserve the single scrolling page, touch controls, persistent sheet actions, providers, engine outcomes and save format.

## 2026-11-10: Council desk layout (MP-059)
- Nate confirmed B, the Council desk, after the theme update reached dev. Apply the confirmed layout on top of the approved lighter styling.
- Lead with the annual agenda and authorship, followed by town measures and the map. Keep one natural scroll stack and direct routes to map/plot selection.
- Lead proposal decisions with the actual vote gap and funding consequences. Keep the existing council, funding, quick asks, grants and optional site-plan details available.
- Lead the Courier report with before/after results and a cash reconciliation, then show engine causes grouped into decisions/projects and town response. Retain zero-valued events and all nine measures. Read existing history/reports; do not change engine outcomes or persist a new save shape.
- This supersedes the earlier statement that the agenda-first choice was still open. Site-notebook history and heuristic intent changes remain separate scope.

## 2026-11-10: Scenario foundation (MP-074)
- Nate's Epic A assignment supplies the product decision: Master Plan is the game; **Scenario 01 · Millbrooke** is its first campaign. Millbrooke is an established fictional Pennsylvania borough. Use the final **e** in new campaign content and keep a stable internal scenario ID separate from display names.
- The first foundation preserves 2027, annual turns, the existing 32-year horizon and four-year elections while moving campaign inputs behind a scenario boundary. The exact long-term endpoint and pacing remain open for later prototypes.
- Prove the boundary with a small test-only reconstruction input: a different date, map and recovery authority; housing requires a utility repair to complete. This is an architectural probe, not a second playable campaign.
- Preserve supported save progress and stable/dev save identifiers, including the historic `millbrook.v1` browser key. Display-name changes do not rewrite historical records.
- Epic A owns authoritative simulation, scenario data, eligibility, calendars and saves. Epic B owns provider orchestration and proposal drawings and can work against fixtures. The engine continues to validate plans and compute forecasts and outcomes. The showcase remains a separate follow-up.
- Acceptance source is Nate's Scenario 01 · Millbrooke assignment dated November 9, 2026. No new pacing, defeat-role, agenda-growth or proposal-design behavior is accepted by this foundation.

## 2026-11-11: Full autonomous planning loop (MP-076–082)

- Nate explicitly instructed Codex to execute the attached full-run package.
  This authorizes composition, simulation/rendering primitives, conditions,
  normal farm/campus situations, opportunities and migrations. Routine design,
  architecture, balancing and integration decisions proceed internally.
- Actual remote Dev baseline is `18dded6207f7217021d84b42aad6cc8e00b68f43`.
  There are no open PRs or published D/F branches at kickoff. Historical C
  `028ad21...` is reference, preserved byte-for-byte in docs/reference/frozen-C.
- C2 is the explicit successor. Project labels are identity; capability data
  selects numeric/render rules. Exact ordered site and original intent persist.
  Unknown physical mechanisms remain explicit scope gaps. Fictional costs and
  bounded project-specific effects are engine balance assumptions.
- `compositionPlans` is Dev-only. Dev v4 storage uses its own namespace with
  protected legacy backup and a slot-stable lock; Stable keeps existing behavior.
- Independent browser fixtures, live WebLLM, deployed checks and physical Duo
  evidence are reported separately. No AI-ready verdict without real Qwen.
  Dev integration is authorized after green checks; Stable remains Nate's gate.
- Historical factual credit survives action-receipt pruning. New earned facts
  carry a version marker and are retained independently of the bounded replay
  ledger. Older facts are matched through verified recorded revisions or an
  original retained persuasion receipt. If that provenance is unavailable,
  migration records a conservative policy and awards no uncertain new credit;
  existing relationships, points and original receipts remain intact. The
  result identifies unresolved history rather than treating a truthful claim
  as false. An unchanged earlier-engine save generated through 65 authorized
  title revisions supplies the portable regression fixture.

## 2026-12-17: Offline-first component planning and scoped engineering

Nate approved the pivot to a model-independent town simulation and modular development packs. Dev Pages is the first play surface. Core play must work without downloading weights, initializing a provider or contacting a remote service after the initial cache. Preserve optional Qwen/Claude integration and benchmarks, pause new model trials, and retain the existing evidence requirements for claims about those providers. The MP-083 to MP-085 slice adds mixed starters, independent shell caching and risk-based engineering. It does not expand the simulation vocabulary or change saves. Pack titles describe editable collections of existing functions. Promote a new mechanic only when supported combinations cannot deliver the intended consequence.

## 2026-12-17: Eclipse v2

Nate approved the Graphite and Pearl preview with compact switches and editable steppers. Adopt it on Dev behind eclipseUI. The phone map comes first, with an Agenda shortcut and a horizontal meter strip. Keep the real offline and persistence paths, preserve Stable, and store appearance separately from town state.

## 2026-12-21 | Town Tycoon playtest

Nate approved an offline tycoon experiment. Millbrooke is the first test case for investing in properties, watching them open and deciding where to reinvest. Keep the four-season story and planner available separately. On Dev open Play Town Tycoon or use #tycoon. Each career has a role, background, objective and one of two street layouts. The layouts reuse the same town, swapping the park and cinema. Broad procedural world generation remains future work.

The development catalogue, adjacency, operating rules and replay live in tycoon-game.js. Store a versioned founder configuration and action log under masterplan.dev.tycoon.v1 with the number of outstanding opening reports. Treat changes to the catalogue order or a decision's validity as save compatibility changes. The camera projects accepted builds and previews into Riverwalk. The five sites use the same concepts, features and audiences on either layout. Opening day reveals actual results after a qualitative demand preview. Crowd sizes illustrate relative turnout, capped for mobile.

For a 30-minute playtest, try a family cinema with a snack bar. Visit the portfolio, check what local demand could support, then pair the cinema with Dining row. Compare visits, expenses and referred customers. Reinvest in a different audience or buy Walking tours. Quit mid-build, reopen offline after the cache is ready and see whether the same project opens. The central playtest question is whether the first opening makes you want to invest somewhere new.

## 2026-12-21 | Town Tycoon after opening day

The first test took about five minutes in practice. Keep Millbrooke as a fixture for the investment loop. MP-116 through MP-120 add an operations forecast, two paths through four levels, optional features, a cash ledger, joint events and street activity. The first expansion commits the property to capacity or premium service. A new month settles trading, tracks demand lost to capacity and updates residents. Project and booking charges leave cash immediately. Only closed months appear in the ledger. A grant covers a negative closing balance, with no surplus.

Dev still uses masterplan.dev.tycoon.v1. Version 2 preserves the old action prefix under its original simulation via legacyCount, then applies new decisions with tycoon-growth.js. Old remodels keep their final concept and purchases. Those sites start on the first specialty level. A read alone never migrates disk data. The optional export contains this career, including project names, and the new ledger. No server logging. The scene uses capped representative cars, pedestrians and visitors. Counts indicate relative demand. The new mechanics and their visuals require device playtesting before release.

## 2026-12-21 | Cinema Tycoon

MP-121 through MP-125 give Dev a separate cinema career at #cinema, also accessible from the Town Tycoon cinema. Town saves and the existing simulator stay independent. Dev Pages embeds the workshop, simulation, and projected 3D diorama in the offline shell. The three markets share capital, research and blueprints. Locations keep their own equipment inventories and pay to refit. Each week settles Friday through Thursday. Construction costs leave cash at signing, with rent during closures. A single optional loan charges 36 weekly payments. A negative balance at close ends trading. The goal is three open sites with reputation 65 or higher at each, no loan outstanding, and at least $250,000 on hand.

Cinema saves use masterplan.dev.cinema.v1. Replay the ordered action array to reconstruct receipts, audience history and research. Per-site drafts and outstanding reports persist separately within that save. Treat catalog order and formulas as replay contracts. Export from Ledger includes timestamps, project names, drafts and weekly accounts. Nothing uploads. Opening reviews sample attending audience segments and remember returning guests. Test screening simulates a simultaneous rush, independent of actual weekly bookings. The three views use a local 3D projection on Canvas. Street crowds represent turnout at a maximum of 22 figures.

## 2026-12-21 | Cinema Studio on Dev

MP-126 to MP-130 preserve Cinema Tycoon as its own offline career at #cinema. Version 2 keeps the original key and action log. A read leaves disk alone. A design without rooms continues under the prior rules. Conversion starts a renovation draft with one editable 40-seat layout per old auditorium and carries forward compatible equipment. Room plans are independent copies stored on this device. Controls adjust physical dimensions, equipment, and calibration. A simplified luminance model uses assumed usable projector lumens and screen gain. Clearances and costs are game assumptions, not architectural guidance.

A weekly catchment replaces the old attendance pool for custom rooms. Millbrooke has 2,000 residents, another 20,000 in reach, and a base of three annual visits each. A rotating calendar and opening interest adjust that baseline. Separate bookings share the finite audience. The visitor stress estimate holds per-guest contribution constant and excludes debt. The major expansion loan is optional. All loans debit the circuit weekly, including through construction. Share of visitors shopping nearby and nearby spending are illustrative. The cinema street depicts a local district with representative people and traffic. It does not alter Town Tycoon saves.

Dev acceptance on a phone includes designing three 40-seat halls, tapping a chair, pinning and swapping changes, checking dim projection and failed clearances, programming each room, and comparing admissions with operating costs. Compare the regional multiplex before borrowing. Verify motion, rotation, tap targets and offline reopen on iOS before promotion.

### MP-131 · Cinema direction

The player should be able to build and open a cinema without figuring out which editor to use next. Keep the model in view. Change the controls and the measures that explain each choice. Compare with the design on entry to that step. Let the player finish one room before copying it, or return to design a different one. Keep exact measurements, advanced comparisons, blueprints, and detailed accounts available on request. Use the existing draft and quote throughout. Only the final signing action commits construction.
