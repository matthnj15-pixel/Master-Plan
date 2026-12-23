# Requirements

What Nate asks for becomes a requirement here. Each requirement has an ID, acceptance criteria, how it's verified, and a status.

- **Verify:** `Test` means an automated test must reference the ID and pass. `Play-test` means Nate or Claude checks it by playing, recorded in the release checklist.
- **Status:** `Proposed` (drafted, waiting for Nate), `Accepted` (agreed; must be verified), `Planned` (agreed, not built yet), `Retired`.
- `npm test` fails if any `Accepted` requirement verified by `Test` has no passing test, or if a test names an ID that isn't listed.
- IDs never change or get reused. Changed requirements keep their ID; retired ones stay in the table.

## Game structure
| ID | Requirement | Acceptance criteria | Verify | Status |
|---|---|---|---|---|
| MP-001 | Each turn is one year, and a career lasts 32 turns. | A new game starts in year 1 (2027) with 32 years available. Ending a turn advances exactly one year. | Test | Accepted |
| MP-002 | Elections happen every four years. | After year 4 resolves, the game enters the election phase. Vote share stays between 20% and 80%, and 50% or more wins. | Test | Accepted |
| MP-003 | Mayors serve at most two terms, then the player continues as a groomed successor. | Successor inherits approval, the rival, and unfinished projects. | Test | Planned |
| MP-004 | Two straight years with a negative reserve ends the career. | A borough below zero at the end of two consecutive years enters the bankrupt phase. | Test | Accepted |
| MP-005 | Losing an election offers opposition mode or a restart. | After a loss the player can start a new town. Opposition mode: one council seat, blocking and bargaining, and a rematch four years later. | Play-test | Planned |
| MP-006 | The town starts as a small Pennsylvania borough modeled on State College and Lancaster growth patterns. | Starting population 3,200 with a college, a historic downtown, a creek, and farmland. | Test | Accepted |

## Simulation and causality
| ID | Requirement | Acceptance criteria | Verify | Status |
|---|---|---|---|---|
| MP-010 | Every consequence has a visible cause. | For each year resolved, every meter that changed has at least one cause entry in the year-end report. | Test | Accepted |
| MP-011 | The same seed plays out the same way. | Two games with the same seed and choices produce identical histories. | Test | Accepted |
| MP-012 | Consequences follow real-world logic. | A strip mall lowers walkability and adds jobs and storefronts. A park raises livability and property values. | Test | Accepted |
| MP-013 | A luxury store is a bad bet in a small town. | When subsidized in a town under 5,000 people, it usually closes within two years, lowering business confidence and approval. | Test | Accepted |
| MP-014 | Routine housing grows on its own where demand exists. | When demand exceeds housing, new homes appear on the map without player action. | Test | Accepted |
| MP-015 | The AI talks; the simulation decides. | AI output can only change plan fields within allowed values. All outcomes come from the engine. | Test | Accepted |

## Proposals, presenters, and council
| ID | Requirement | Acceptance criteria | Verify | Status |
|---|---|---|---|---|
| MP-020 | Presenter relationship, competency, and plan detail affect success. | Delivery odds rise with relationship. A high-competency presenter's odds beat a low-competency one's. | Test | Accepted |
| MP-021 | Thin plans carry hidden cost risk. | A plan from a low-detail presenter shows a cost range wider than a high-detail presenter's. | Test | Accepted |
| MP-022 | Competing plans for one site are exclusive. | Approving one plan for a site rejects the competing plan. | Test | Accepted |
| MP-023 | Big items need 3 of 5 council votes. | A motion with no option at 3 votes fails. | Test | Accepted |
| MP-024 | The Old Mill fight is contested by default. | With no lobbying, the park-versus-commercial vote has no majority. Good arguments plus a favor can swing it. | Test | Accepted |
| MP-025 | A pitch earns what it actually says. (Changed 2026-10-27: pitches were worth too much.) | The engine scores every pitch. Quick-tap pitches and vague pitches move a member's lean by 3 points or less. A specific pitch moves it by 10 points or less. A favor moves it by 15 or less. Favors spend political capital. Hostile pitches lower relationship and lean. The character's reply reflects the credit given. | Test | Accepted |
| MP-026 | You negotiate plans by talking, and the plan drawing updates. | Agreed changes update the plan, its drawing, and its forecast. | Play-test | Accepted |
| MP-028 | Each council member has a public statement on each plan. | In a hearing, every member shows what they support, what they oppose, and what would change their vote on that specific plan, built from their priorities and the plan's numbers. The statement updates when the plan changes. | Test | Accepted |
| MP-027 | A named rival opposes you. | Greg Marsh leans against plans the mayor backs and runs against the mayor. | Test | Accepted |

## Your own initiatives
| ID | Requirement | Acceptance criteria | Verify | Status |
|---|---|---|---|---|
| MP-030 | One mayor's initiative per year. | A second initiative in the same year is refused. A new year allows one again. | Test | Accepted |
| MP-031 | Initiatives are freeform but priced by the engine. | On Dev with composition enabled, original intent becomes a validated program of functional components, allocations and operating conditions with engine-computed cost and forecast. Private previews precede explicit agenda posting. Stable and legacy plans retain the fixed-field compatibility path. | Test | Accepted |
| MP-032 | Programs and ordinances need no site. | A policy-only initiative has no site and still has effects. | Test | Accepted |
| MP-033 | Propose on any plots you choose, or let your description decide. | Tap plots anywhere on the map to add or remove them, built or empty; they don't need to touch. Only roads and the creek are off limits. A Clear all control empties the selection. The planner drafts for exactly the plots chosen and never moves them. Or choose "Let my description decide" and the plots follow what you wrote ("on the old mill lot"), occupied or not. Each plot holds a limited amount (a suburb needs many plots); plans that don't fit are scaled down with a note, and more plots raise capacity and cost. | Test | Accepted |
| MP-034 | Redevelopment has consequences. | Building on occupied plots means demolition: it costs money, displaces residents and jobs, removes what was there, and moves approval and council votes, all shown in the forecast before you commit. | Test | Accepted |
| MP-035 | Impossible ideas can be proposed and are answered realistically. | Proposing to demolish something the borough doesn't own (the college, the school) shows the acquisition cost and backlash, the planner warns, and the council opposes it on the record. It fails unless you somehow win the votes, and then the consequences are real. | Test | Accepted |

## Meters and systems
| ID | Requirement | Acceptance criteria | Verify | Status |
|---|---|---|---|---|
| MP-040 | The town has exactly nine meters. | Population, reserve, jobs, walkability, livability, business, safety, affordability, approval. | Test | Accepted |
| MP-041 | Safety matters to voters and growth. | With everything else equal, higher safety produces higher approval after a year. | Test | Accepted |
| MP-042 | Kish Creek can flood, and planning changes the odds. | More parking raises flood risk. Stormwater work lowers it. | Test | Accepted |
| MP-043 | State grants reward planning ahead. | Applying tables the item for a year. The grant then either covers 50% to 80% of the cost or is denied. | Test | Accepted |
| MP-044 | Housing affordability responds to supply. | A housing shortage lowers affordability; new homes raise it. | Test | Accepted |

## Map and presentation
| ID | Requirement | Acceptance criteria | Verify | Status |
|---|---|---|---|---|
| MP-050 | Plan view and a street view that rotates in 90° steps. | Both views draw the same town. Rotation cycles four directions. | Play-test | Accepted |
| MP-051 | Pinch to zoom and drag to pan the map. (Changed 2026-10-27: replaces "2x close-up, no free zoom.") | Pinching the map zooms only the map, from 1x to 3x, around the point between your fingers. Dragging pans. A gesture on the map never zooms the page. | Test | Accepted |
| MP-052 | The map shows how the town is doing. | Traffic, pedestrians, streetlights, and vacancies on the map follow the meters. | Play-test | Accepted |
| MP-053 | Works on a phone. | No sideways scrolling at 400px wide. All actions reachable by tap. | Test | Accepted |
| MP-054 | Touch first everywhere. | Every button and control is at least 44 × 44 points. Nothing depends on hover. Text is at least 12 points. | Test | Accepted |
| MP-055 | Built for the iPhone Duo inner display in portrait, as one stacked page. (Changed 2026-10-27: no pinned map.) | No sideways scrolling at 669 × 951. Meters fit in two rows or fewer. The page scrolls as one stack: the map scrolls with everything else, and no content scrolls underneath another section. At 1x a swipe on the map scrolls the page; zoomed in, a drag pans the map. | Test | Accepted |
| MP-056 | Map touch controls. | Double-tap zooms in on that spot. On-map buttons zoom in, zoom out, recenter on downtown, and rotate. A two-finger twist rotates the street view, snapping to the nearest 90°. Tapping a building or site shows its info. | Test | Accepted |
| MP-057 | Main actions within thumb reach. | "End year" sits at the bottom of the screen. In every sheet, the main action buttons stay pinned to the bottom while the sheet scrolls. | Test | Accepted |
| MP-058 | Light paper UI with restrained cards and spacing. | The map page, proposal, council, budget, initiative, menu and year-end sheets use the approved light paper/near-white palette, dark readable text, green primary actions, Host Grotesk and the existing Courier identity. Cards use subtle outlines, 8–10px corners and comfortable padding; headings and sections have more room than related labels and values. Callouts and council statements have no decorative side highlight bars. The same light presentation is used with dark OS preferences, and the UI font is available offline in both builds. Preserve map gestures, nine meters, 44px controls and bottom sheet actions at 669 × 951 and 400px wide. | Play-test | Accepted |
| MP-059 | Council desk (B) leads with the year's work and explains decisions and outcomes. | At 669 × 951 and 400px wide, agenda proposals and the available initiative precede the nine meters and town map in one scrolling page; map and plot-selection actions bring the map into view. A persistent review action opens the next unresolved proposal while End year remains reachable. Open proposals show the actual preferred-option council tally, cost range, remaining cash after payment, annual upkeep and bond alternative before optional plan details, with clear insufficient-cash feedback; these update with negotiation and lobbying. Year-end starts with the Courier and before/after results, reconciles recorded opening reserve, changes before resolution, annual budget and other year-end changes with closing reserve, retains every engine cause including zero-valued map/decision events, and exposes all nine measures. Derive the presentation from existing engine/save data; preserve voting, grants, forecasts, simulation outcomes, providers and save format. | Test | Accepted |

## Saves, channels, and security
| ID | Requirement | Acceptance criteria | Verify | Status |
|---|---|---|---|---|
| MP-060 | Saves survive updates. | A save from an older version loads and keeps playing. | Test | Accepted |
| MP-061 | Dev and stable never share a save. | Dev and stable builds use different save keys and database documents. | Test | Accepted |
| MP-062 | Feature flags control what's on in each channel. | Flags come from the build. With no build info, every flag is off. | Test | Accepted |
| MP-063 | No API keys ever ship in the page. | Built pages contain no API key or direct-API access header. | Test | Accepted |
| MP-064 | The Claude artifact uses its AI runtime and Pages offers quick options when AI is off. | The artifact uses Claude for AI and account saves. Pages falls back to quick options with no errors when its local model is off or unavailable. | Play-test | Accepted |
| MP-065 | The dev Pages game can use a downloaded AI model in airplane mode. | Choose a model in the game menu. After a successful download, reopen the installed game offline and use freeform AI actions with the existing engine validation and browser save. Stable Pages leaves the feature off. | Test | Accepted |
| MP-066 | Offline AI is responsive and preserves the mayor's intent on the iPhone Duo. | On the Duo, force-quit the Home Screen app and relaunch in airplane mode. Draft a freeform Old Mill initiative and negotiate a revision. Check the location, plan changes, response time, and whether Safari reloads. Compare 1.5B and 3B if both load. | Play-test | Accepted |

## Plan design and history
| ID | Requirement | Acceptance criteria | Verify | Status |
|---|---|---|---|---|
| MP-070 | Detailed plan drawings. | Each proposal shows a detailed site plan (footprints, rooflines, materials, trees, paths, benches, planters, lighting) and a street-level view. | Play-test | Planned |
| MP-071 | Design by conversation. | Talking to the planner sets style, materials, colors, landscaping, and furnishings. The engine still prices the plan; higher design quality costs more and adds livability and property value. | Test | Planned |
| MP-072 | Built results match the design. | What gets built on the map uses the approved plan's design. | Play-test | Planned |
| MP-073 | One Plans tab holds the town's history. | Replaces "Built so far" and the past year-end reports. Each year lists every proposal with its final drawing, revisions, vote, and outcome. | Test | Planned |

## Scenario engine
| ID | Requirement | Acceptance criteria | Verify | Status |
|---|---|---|---|---|
| MP-074 | Campaigns load through a scenario boundary. | Normal new game loads Scenario 01 · Millbrooke, a fictional Pennsylvania borough, with a stable internal ID and a 2027 start. Scenario input owns display metadata, starting state and map, calendar defaults, opening proposal definitions and the decision route. Preserve the existing annual calendar, horizon, seeded first-term outcomes, approvals and reports except approved names. The same engine loads a tiny deterministic reconstruction fixture with another date, map and approving authority: housing stays blocked until an approved utility repair completes through common validation and project resolution. Persist scenario identity and distinguish calendar year from turn ordinal; migrate supported older saves without losing progress, parcels, projects, finances or pending decisions. Supply Epic B a read-only scenario/turn, legal-site geometry, town-facts and editable-fields contract; validation and forecasts remain engine-owned. | Test | Accepted |

MP-074 acceptance source: Nate’s Epic A · New game engine assignment (Scenario 01 · Millbrooke, November 9, 2026), applied November 10, 2026. The foundation above is authorized; pacing prototypes and later feasibility/agenda changes require their own proposed requirements.

## Epic B acceptance scope (Nate's November 9, 2026 launch brief)

This accepted dev slice refines the requirements above without changing their overall status. `planRequests` and `planDrawings` are reversible dev-only flags. The existing engine remains authoritative through a UI compatibility adapter; save shape and time advancement belong to Epic A.

| IDs | Accepted slice | Verification |
|---|---|---|
| MP-015, MP-026, MP-031, MP-033, MP-065 | Offline Qwen draft/revision requests capture bounded town/turn/target/site/provider/intent, serialize inference, strictly validate fields and allow one repair. Selected plots or one recognized named site take precedence. Unknown locations require clarification; unsupported ideas never become an automatic park. Preserve intent on failure. Check identity again before one-time acceptance; stale/duplicate results cannot mutate saves, initiatives or relationships. Confirm actual post-fit fields and engine forecasts rather than model claims. | Runner/provider tests; actual dev Pages service-worker flow with valid, malformed and delayed mocked Qwen replies, including bridge and different mayoral plans. |
| MP-022, MP-026, MP-053–055; partial MP-070 | Old Mill Existing conditions / Memorial Park / Commons use one viewport, scale and orientation. Reviewed and preview plans are explicit; previews do not mutate decisions or saves. NPC and authored supported plans share an offline deterministic renderer of actual selected coordinates, context and accepted fields. Approximate placement is labeled illustrative. Policy-only items have no construction site; unsupported drawing kinds keep the old renderer. | Renderer fixtures shared with runner/cost checks; normal-entry browser checks at 400 × 951 and 669 × 951; accepted revision updates drawing, quantities, cost and forecast together. |
| MP-060–065 | Preserve current save format, dev/stable isolation, Claude path, quick controls, and flag-off game. Reuse the pinned WebLLM install/runtime/model cache and service worker. | `npm test`, traceability, dev and stable builds, offline shell integration fixture and flag-off checks. |
| MP-010–011, MP-015 | AI may explain an engine-supplied eligible opportunity read-only. It cannot advance time, approve, spend or build; deterministic turn completion does not await it. | Engine-event fixture until Epic A publishes an opportunity contract; distinguish fixture evidence from combined-engine gameplay. |
| MP-066 | Actual Duo/Safari model quality, memory and latency need separate evidence. | Record exact model/runtime, successful offline cold launch, draft/revision latency and Safari reloads. Compare 1.5B/3B only if both run. |

MP-070–073 remain **Planned** overall: this slice does not deliver street-level design, materials/furnishings authorship, persistent built-design fidelity, or the Plans archive. The renderer depicts engine-supported features; it does not introduce new mechanics. The compatibility adapter requires selected plots or a recognized named place for physical drafts; omitted/unknown locations prompt clarification with editable intent and a choose-plots action. This is a recoverable placement limitation, not complete arbitrary-description location coverage.

## Offline initiative play-test (Nate's November 10, 2026 feedback)

- **MP-015, MP-031, MP-033, MP-065, MP-066.** After an offline cold launch with the downloaded Qwen model, use freeform text to propose a new combination of supported uses on chosen plots. Verify the initial drawing and exact plot locations. Revise it twice using text, including adding a feature, without using a quick ask. A provider failure preserves the text, plots and current plan and offers a Qwen retry with a bounded diagnostic when available.
- **MP-023, MP-026, MP-059, MP-060.** Each accepted change updates the drawing and shows the engine's before-and-after cost, projected support and affected effects. If the council tally stays the same, verify changed member support when applicable. Call the council vote and verify that the approved revision is saved and marks the chosen plots for construction. Proposal forecasts preview effects. Actual town results come from the normal decision and year simulation.
- **Verification.** Browser fixtures verify the normal draft, revision, drawing, funding and vote flow independently of model quality. Record actual Qwen generation separately from fixtures, and record device model, iOS version, inference latency, and any reloads for the MP-066 airplane-mode play-test.

## Local Qwen diagnostics
| ID | Requirement | Acceptance criteria | Verify | Status |
|---|---|---|---|---|
| MP-075 | Dev Offline AI diagnostics can be exported locally by incident date. | Game menu → Offline AI → Diagnostics remains available with Qwen off, loading, or failing. Retain sanitized, correlated launch/startup/provider/validation/application events in separate channel-scoped IndexedDB for the previous 168 hours, bounded by 1,000 events or 1 MiB of UTF-8 event data, oldest first. Inclusive device-local From/Through dates preview the count and export chronological UTF-8 JSON using local system file share or download, including schema, build/model/runtime, timing, timezone/UTC boundaries, retention/cap trimming and incomplete attempts with unknown cause. Missing/reversed/empty ranges have clear feedback. Logging/storage failures cannot block play, startup, or saves. Exclude prompts, replies, coordinates, titles, saves, accounts, raw stacks and credentials through allowlisted metadata/errors. Preserve provider queue, fallback, validation, commit and save behavior; keep Stable and Claude artifacts unchanged. Supports MP-065 offline operation and MP-066 Duo verification. | Test | Proposed |

MP-075 acceptance source: Nate's Local Qwen diagnostics assignment (November 10, 2026). The requested status remains **Proposed** while this authorized diagnostics-only implementation is verified. The automated Test verification is supplemented by the separate MP-066 Home Screen play-test described in [the diagnostics checklist](qwen-diagnostics.md). Chromium/runtime fixtures and real iPhone Home Screen evidence are recorded separately; device acceptance does not follow from automated fixtures. No plan interpretation, simulation, or save schema change is included.

## Full autonomous composition run (authorized November 11, 2026)

Nate's instruction to execute `Master_Plan_Full_Autonomous_Run.zip` authorizes
these requirements and expands frozen C's narrow fixed-field slice. G/X IDs
refer to the preserved run briefs; they are acceptance gates, not claims that
verification has already passed. The annual calendar, nine meters, existing
persuasion caps, elections and Stable approval remain in force.

| ID | Requirement | Acceptance criteria | Verification | Status |
|---|---|---|---|---|
| MP-076 | Generalized engine-owned project composition. | G1.1–G1.7, X6: multiple functional components across housing, workplace/commercial, civic, recreation/events, agriculture, access/infrastructure and policy; explicit capacity/shared-space accounting, exact ordered sites, visible occupied-site consequences, closed validation, scope acknowledgment and one representation through forecast/render/delivery. Novel combinations and a data-defined trusted program use the shared pipeline. | Test | Accepted |
| MP-077 | Private drafts and explicit revisions. | G2.1–G2.6: three typed additions/reductions/condition edits retain unrelated functions/site and synchronize costs/support/drawings; compare alternatives; feasible resident requests shown before stance/counter and confirmed explicitly; preserve input on failure/staleness/reload; four drafts, eight input versions each and 128 KiB per game, no expiry. | Test | Accepted |
| MP-078 | Fact-grounded residents and council. | G3.1–G3.7: generic interests/exposure/authority govern agree/counter/refuse and concessions in playable farm and campus conflicts; trusted prerequisites block confirmation; typed claims are checked against current plan, bounded by existing persuasion caps, committed once, with reactions bound to actual member/receipt; explicit offers and votes. | Test | Accepted |
| MP-079 | Durable composed decisions and evolving town. | G4.1–G4.7, X4: atomic initiative/decision/resources/receipts, replay and changed-ID protection; exact composition/geometry/conditions survive construction and migrated saves; compact project records, deterministic follow-up opportunities, twelve-year strategic divergence, first-election and later-year play. | Test | Accepted |
| MP-080 | Coordinated saves and private recovery. | G2.4/G2.6/G4.2, X4: slot-stable Web Locks, reread under lock, monotonic generations, v4 namespace fences, protected legacy bytes, stale autosave/account-copy rejection, explicit failure/safe mode, private-workspace revision conflicts; eight two-page interleavings and channel isolation. | Test | Accepted |
| MP-081 | Typed composition provider and safe diagnostics. | X1/X5/X6: bounded serialized draft/revise/claim/reaction tasks, engine-owned results, one repair, cancellation/staleness and precise safe validator reasons with seven-day selected-date diagnostics; complete original input retained privately. Live downloaded Qwen is required for an AI-ready verdict, separate from mocks. | Test | Accepted |
| MP-082 | Mobile, offline and generalization acceptance. | X1–X7: independent twelve-case corpus and three normal full browser lifecycles; touch 669×951 and 400×951 with 44px actions; local rendering/assets, cached offline model/shell checks; exact model/runtime/revision recorded, physical Duo gate distinct from browser. | Play-test | Accepted |

The new accepted model supersedes the fixed-field-only interpretation in the
previous Epic B notes. MP-070–073 remain separate visual-detail commitments;
this run delivers functional schematic fidelity and project provenance, not
unmodeled interior materials or furniture. Actual verification and remaining
external gates are recorded in the autonomous evidence ledger.

## Offline development packs (December 17, 2026)

| ID | Requirement | Acceptance criteria | Verify | Status |
|---|---|---|---|---|
| MP-083 | Editable starter plans | Dev offers at least three data-only themed packs. Validate recipes at build time. Mix activities across packs on a private site, edit, preview and retain ordinary program data through reload without a model. Preserve the blank editor and Stable. | Test | Accepted |
| MP-084 | Independent offline town | On the first connected Dev Pages visit, cache the playable game without a model or GPU. Reopen offline, advance and retain the same town. Keep existing optional model opt-in and channel separation. | Test | Accepted |
| MP-085 | Risk-based development | Route work by risk and complexity, select focused local checks for known paths, fall back to full testing on unknown or shared changes and retain full integration gates. | Test | Accepted |

## Eclipse Dev interface (December 17, 2026)

| ID | Requirement | Acceptance criteria | Verify | Status |
|---|---|---|---|---|
| MP-086 | Eclipse mobile planning | With Eclipse enabled on Dev, show the map first on phones, preserve direct agenda access, support Graphite and Pearl, compact switches with 44px touch targets for settings and activities, and bounded steppers with direct entry for planning numbers. Keep explicit scope consent as a checkbox. MP-058 and MP-059 continue to govern the default Stable appearance and layout. | Test | Accepted |
| MP-087 | Accessible planning density | Eclipse defaults to Comfortable with an optional local Compact layout. Wrap statistics, support enlarged header text, keep focus in sheets, and check both themes for WCAG 2.1 A and AA regressions across planning screens. | Test | Accepted |
| MP-088 | Harvest Valley and 3D site models | On Dev, mix Harvest Valley recipes with other packs. Rotate a site model from a component plan and show elevated landmarks on the isometric map using the same saved allocations. Leave costs, decisions and boundaries unchanged. | Test | Accepted |
| MP-089 | Riverwalk study | Explore a separate offline Dev neighborhood, orbit and move between aerial, street and park views, pause activity and return to the unchanged town. Keep the map usable without WebGL. | Test | Accepted |
| MP-090 | Millbrooke starting town | Explore the 2027 starting grid in offline Dev 3D with eight stops, low-rise neighborhoods, a campus, school, vacant mill site, two creek crossings, and rural edges. Leave saves unchanged. Supersedes the MP-089 showcase layout. | Test | Accepted |
| MP-091 | Free aerial camera and neighborhood detail | Pan to another block, zoom toward a pinch location, invert aerial orbit drags, and reset with Aerial. Preserve walking controls and planning saves. Show varied roofs, yards, vehicles, wooded terrain and rural approaches. | Test | Accepted |
| MP-092 | Direct map gestures and connected sites | Drag the town with one finger, pinch and twist around the touch midpoint, or slide two fingers vertically to tilt. Keep walking controls usable on hold. Connect campus paths to doors and the sidewalk, grade home walks, contain crops, and remove bridge and awning seams and solid tree cones. | Test | Accepted |
| MP-093 | Penns Valley College green | Frame an open green with distinct halls and connect their entrances to a curved promenade, fountain court, and town sidewalks. Keep the starting parcels, navigation, and saves intact. | Test | Accepted |
| MP-094 | Distinct historic districts | Show an unreclaimed mill shell across the four vacant lots, a brick schoolhouse and connected wing, and three Main Line home styles. Preserve existing planning parcels and navigation. | Test | Accepted |
| MP-095 | Ground and daylight | Generate offline clouds and weathered pavement, vary lawn and garden treatments, and align curb ramps with crossings. Preserve clear walks, camera gestures, saves, and the bridge deck. | Test | Accepted |
| MP-096 | Tree canopies and building surfaces | Give planted trees layered crowns and bark. Show weathered masonry and angle-dependent reflections in daytime and warm windows. Keep streets and paths clear and support offline viewing. | Test | Accepted |
| MP-097 | Valley grade | Grade rural approaches and match walking and traffic heights. Keep the creek and bridge decks level. | Test | Accepted |
| MP-098 | Light and rain | Choose daylight, golden hour, night or a pausable cycle and switch rain independently in the offline viewer. | Test | Accepted |
| MP-099 | Street life | Show outdoor dining, campus gatherings, walkers and moving traffic without changing the plan. | Test | Accepted |
| MP-100 | Millbrooke Realism rendering | Smooth edges and improve contact shading, stone, metal, and lamp lighting in the offline viewer. | Test | Accepted |
| MP-101 | Lanterns and planting | Model period lanterns and layered foliage, with light sources aligned to the fixtures. Keep campus paths clear. | Test | Accepted |
| MP-102 | Street architecture | Add dimensional joinery and facade details on Main Street and homes without moving lot boundaries. | Test | Accepted |
| MP-103 | Graphics and performance | Offer four quality presets with distance detail, adaptive resolution, and optional frame and drawing metrics. Leave planning saves unchanged. | Test | Accepted |
| MP-104 | School frontage | Keep both approaches to the elementary school open from the public sidewalk through subsequent growth, retain 53 homes, and preserve historical saves. | Test | Accepted |
| MP-105 | Creek current | Carry ripples downstream along the creek, including at bends. | Test | Accepted |
| MP-106 | North End | Generate a connected residential street using CityGen, with an offline 3D preview using local home assets, without adding homes to campaign totals. | Test | Accepted |
| MP-107 | Explore | Honor Eclipse appearance and density in the town viewer with touch controls. | Test | Accepted |
| MP-108 | Living North End | Include CityGen homes and street in new Dev towns while retaining existing layouts. | Test | Accepted |
| MP-109 | First term | Track a personal goal through four annual reports and inspect campaign sites before and after decisions. | Test | Accepted |
| MP-110 | Four seasons | Play sixteen seasonal choices with recurring residents, consequences, an election and independent offline resume. | Test | Accepted |
| MP-111 | On the ground | Start in the 3D world, compare site futures, walk the town and see committed changes without editing the planner save. | Test | Accepted |
| MP-112 | Town Tycoon | Start a separate offline Dev town with a character, background, and measurable objective. Preserve planner and season saves, resume safely, and protect unreadable data. | Test | Accepted |
| MP-113 | Investment | Use one deterministic simulation for five sites, concept, features, audience, demand, construction, local spillover, research, reinvestment and goals. Exercise a second layout. | Test | Accepted |
| MP-114 | Place | Show five street-accessible sites in the 3D world with distinct previews, construction, and completed upgrades, independent of the seasonal game. | Test | Accepted |
| MP-115 | Opening day | On portrait touch, visit, configure, finance, advance, see an opening with local feedback, review the portfolio and return to play. | Test | Accepted |
| MP-116 | Lasting investments | Preserve each site's concept, name and installed features through upgrades. Offer two distinct paths through four levels with prerequisites, visible changes and meaningful payoffs. | Test | Accepted |
| MP-117 | Operating choices | Make pricing, staffing, demand, capacity, expenses and research affect net cash and attendance. Show a reconciled monthly ledger and a recovery route. | Test | Accepted |
| MP-118 | Living streets | Connect visible road and foot traffic to actual site activity while keeping existing scenes unchanged. Show population, change, housing and demand on mobile. | Test | Accepted |
| MP-119 | Connected projects | Let nearby sites cooperate on recurring or time-limited opportunities. Provide concrete objectives and payoffs for follow-on investments as the town grows. | Test | Accepted |
| MP-120 | Continue a career | Reopen existing careers without repricing prior investments. Preserve unfinished work, opening reports and other game saves. Keep history local with opt-in export. | Test | Accepted |
| MP-121 | Cinema workshop | Design a named theater using 8–10 disciplines, 60–100 choices, spatial and equipment constraints, and a live 3D preview. | Test | Accepted |
| MP-122 | Cinema research | Unlock roughly 40 technologies with visible prerequisites that change what can be built. | Test | Accepted |
| MP-123 | Cinema trading | Set programming, ticket prices, staffing and showtimes. Simulate distinct audiences, independent competition, construction, opening weekend, critics, individual customers, repeat trade and financial consequences. | Test | Accepted |
| MP-124 | Renovations and chain | Keep installed equipment and prior investment through changes, save and adapt named designs, and open additional locations in competing markets. | Test | Accepted |
| MP-125 | Dev cinema career | Support touch, offline reload, recovery and local play history, isolated from existing town saves and Stable. | Test | Accepted |
| MP-126 | Independent screening rooms | Add, duplicate, fit, remove and reuse individually tuned rooms including 3 × 40. Derive seats, fit, light, comfort, power and price from dimensions and equipment. | Test | Accepted |
| MP-127 | Visual engineering | Show the room, seating, screens and equipment in 3D as they change. Inspect an audience viewpoint and the multi-room layout. | Test | Accepted |
| MP-128 | Catchment economics | Limit admissions by population, regional reach, tastes, capacity and competition. Forecast costs before signing. Excess capacity can lose money. | Test | Accepted |
| MP-129 | Cinema Studio | Offer touch-first room design, comparison and local room templates. Preserve previous contracts, drafts, receipts and save recovery in the offline Dev game. | Test | Accepted |
| MP-130 | Cinema district | Schedule films by room, show admissions by screening room and reflect turnover and local spillover on the street. | Test | Accepted |
| MP-131 | Guided cinema creation | Open design on the 3D cinema. Walk through one related decision at a time, show live differences, and keep Back and Continue in reach. Carry the design through room copies, the opening program, and contract review. Keep direct workshop access for detailed edits. | Test | Accepted |

## Town Tycoon block workshop

| ID | Requirement | Acceptance criteria | Verify | Status |
|---|---|---|---|---|
| MP-132 | Design a block | In Dev Town Tycoon, shape a mixed-use block on the mill, street, or shop parcel in guided steps. See geometry, housing, retail, parking, road load, cost, and operating forecasts respond to design and local conditions. | Test | Accepted |
| MP-133 | Experiment and reuse | Save named versions locally, compare designs on a common parcel, test a year without advancing, and adapt a copy on a different site. Preserve the original design and protect unreadable data. | Test | Accepted |
| MP-134 | Build and revisit | Fund the design, see construction and opening, reconcile cash, residents, and nearby activity, manage it, and redesign it later. Replay old and new careers and retain stable isolation. | Test | Accepted |
