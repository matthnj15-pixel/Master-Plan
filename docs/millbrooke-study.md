# Millbrooke in 2027

The starting town sits in a central Pennsylvania valley. From the bridge a visitor should be able to find the borough clock. From the clock they should be able to walk past a vacant shop into a neighborhood. Beyond the last blocks, the horizon belongs to fields, trees, and ridges.

## What the reference towns contribute

| Place and source | Observation | Decision for Millbrooke |
| --- | --- | --- |
| [Lewisburg](https://www.lewisburgpa.com/history) | Its historic district includes ordinary houses from different periods as well as much of Bucknell. | Mix porch houses and storefront heights. Give the college its own greens and halls within walking distance of downtown. |
| [Lewistown](https://www.mifflincountypa.gov/planning/monument-square) | Main and Market meet at Monument Square. The county improved the streetscape in phases. | Make the civic intersection recognizable with a clock, crosswalks, lamps, and planters. |
| [Northumberland](https://17857.org/history/) | River transport, canals, and rail shaped the borough. | Let travel routes organize the settlement. Both bridge decks must carry an actual road across the creek. |
| [Huntingdon](https://gis.penndot.gov/BPR_pdf_files/Maps/Type5/31407.pdf) | The borough street map shows the river constraining the street network. | Follow the existing creek bends and keep the two crossings distinct. |
| [Milton](https://www.miltonpa.org/about-milton/) | Fire and flood changed the built fabric. | Leave gaps and signs of previous use. Keep the floodplain available for decisions. |
| [Kimberton](https://frenchandpickering.org/french-pickering-creeks-conservation-trust-preserves-4-45-more-acres-and-connects-trails-in-the-heart-of-kimberton-village-east-pikeland-township/) | Land protection connected trails in the village. | Preserve open land next to homes. Future paths could link it to the creek. |
| [Phoenixville](https://www.phoenixvillefoundry.org/the-foundry/) | A surviving foundry became a focus of reuse after the steelworks closed. | Show the Old Mill through its foundations and chimney. Leave its future to the player. |

Kimberton and Phoenixville are Chester County precedents for conservation and redevelopment. Lewisburg is the main reference for scale. The town, architecture, and distances are fictional. The 16 m parcels compress a borough into a playable area.

## What to look for in Dev

Open **Explore Millbrooke · 3D**. The aerial view uses the 24 × 24 starting map. Locate the two crossings, dense storefronts, residential blocks, school, college, and agricultural edge. Walk the Main Street sidewalk, then compare the school and college entrances. Look back toward town from Farms. The ridges should remain visible above the low roofs.

Old Mill is still a decision. A future park could open the creek approach, while a commercial proposal could reuse the industrial footprint. Neither outcome appears in the starting scene. The viewer reads the authored map only. Changes to a saved town remain on the planning map.

The scenery outside the grid, crops, vehicles, and people are illustrative. The two school parcels represent one school. The two bridge approaches, college district, and Route 22 are part of the authored layout. No new road, historic designation, or land restriction changes gameplay.

## Flying over a neighborhood

In Aerial, drag the town with one finger. Pinch around a block to descend toward it, twist two fingers to turn the map, or slide both up together to tilt toward the horizon. Slide down to look straight down. The minus and plus buttons zoom around the current focus. Select Orbit to rotate or tilt around that same block. Select Orbit again to return to pan. Aerial restores the town overview. The normal planning map keeps its own controls.

With the canvas focused, arrow keys pan, Shift plus arrows orbits, plus and minus zoom, and Home resets the view. On foot, arrows turn the camera. Pause holds traffic and pedestrians still while you inspect the neighborhood.

For a middle-distance check, zoom in on the school and orbit toward the clock. Watch the slate and brick roofs, porch roofs, garden beds, driveways, and tree crowns as you change altitude. Pan past Route 22 to inspect the farm boundaries. The camera steepens near the perimeter to clear the surrounding hills.

## Penns Valley College (MP-093)

[Juniata’s Founders Hall](https://more.juniata.edu/history/buildings-and-grounds/founders_hall.php) suggests an older anchor hall at the head of a green. [Susquehanna’s buildings and spaces](https://www.susqu.edu/campus-life/buildings-spaces/) informed the mix of historic and contemporary architecture and a fountain court. Millbrooke uses an original site plan. Three town approaches lead to seven entrances, with a clear central lawn and seating at its edges. The 20 college and 10 quad cells still govern planning.

## Works, school, and homes (MP-094)

The four vacant Old Mill lots share a roofless shell inspired by Pennsylvania industrial sites including [Phoenixville](https://www.phoenixvillefoundry.org/the-foundry/) and [Cambria Iron](https://www.johnstowncafe.com/johnstownarchiveloccambriaironrollingmilloffice.pdf). A trolley track leads beneath the truss. The starting plan still leaves reuse open.

The old schoolhouse takes its scale from rural schools such as [Foltz School](https://events.dcnr.pa.gov/event/foltz-school-holiday-open-day-2026). A connected classroom wing suggests later expansion. The recess yard occupies two unassigned grass cells and leaves the school development site clear.

[PHMC's suburban landscapes](https://www.phmc.state.pa.us/portal/communities/architecture/landscapes/suburban.html) informed the Main Line mix of Colonial and Tudor Revival homes, stone cottages, and planted front gardens. The compact lots retain the existing street grid.

## MP-097 through MP-099

The 3D study grades the rural approaches across the valley, with level benches for the town center and barns. Creek water stays level between carved banks. The walking camera and traffic use the same ground profile.

Choose a fixed sky or run the day cycle. Pause freezes the clock, activity, and rainfall. The shader approximates wet reflections using sky and lamp light. Outdoor dining, student groups, and passing traffic illustrate town life. These controls and people live only in the viewer. They have no effect on planning outcomes or saved data.

## Millbrooke Realism (MP-100 through MP-103)

Preserve the Pennsylvania town's proportions, warm masonry and wooded skyline. At walking distance use modeled lanterns, vegetation and joinery. Adjust house, pedestrian and vehicle detail with distance, zoom and preset. The offline viewer generates its own 512 × 512 material layers.

Open Graphics to choose a preset or toggle Stats. High is the default for each visit. Settings stay out of planning saves.

| Preset | Pixel budget | Density limit | Shadow side | Screen effects |
| --- | ---: | ---: | ---: | --- |
| Performance | 640,000 | 1.25× | 1,024 | Direct color |
| Balanced | 1,100,000 | 1.75× | 2,048 | Edge smoothing and night halo |
| High | 2,200,000 | 2.5× | 2,048 | Adds contact shading |
| Ultra | 4,000,000 | 4× | 4,096 | Extra contact samples |

Device density and resource limits can reduce these targets. Sustained slow frames lower resolution during movement and animation. Pause requests full preset quality. The viewer measures submitted frames over a rolling interval. Triangle and draw counts describe one rendered frame, including shadow and screen passes when issued. A cached scene can have a much lower count. Memory estimates cover mesh buffers, materials, shadows and active offscreen targets, excluding driver overhead, browser compositing, and CPU memory.

For Safari checks, compare a slow walk on Main Street with a stationary view, orbit around Homes, and inspect a College lantern at night. Repeat with rain and compare High and Ultra during sustained movement.

## School frontage, creek and North End (MP-104 through MP-106)

Both entrances face a public lawn. Millbrooke excludes the two frontage cells from automatic growth. New towns place the two displaced houses elsewhere. The starting-town viewer shows this arrangement even if a saved campaign retains its earlier layout. Creek distance increases toward positive Z. Texture motion follows that distance across each bend.

## Playing the living town (MP-107 to MP-109)

Fresh Dev campaigns include five North End houses and a connected street on both maps. The planning grid approximates its curve at 16 metres per plot. The saved street geometry supplies the 3D view. These lots and school access stay reserved. The opening population stays at 3,200. Earlier towns retain their original grid and omit the North End shortcut.

A first-term play route for about 30 minutes, at your own pace

1. In 2027, choose a personal goal, inspect the bridge, compare funding and approve a repair. Visit its work zone, then read the annual report.
2. In 2028, compare the competing Old Mill plans. Review council forecasts, make a revision or lobby a member, and call a vote. Visit the result from the report. Reload your save.
3. In 2029, weigh student housing and retail incentives. Draft a local initiative and check its cost, land use and resident response before submitting it.
4. In 2030, review the subdivision, check the goal against the opening baseline, and defend the record at the debate. Winning permits another term. There is no timer or voting bonus for the goal.

Explore uses the current year and grid. Proposed sites retain existing buildings. Approved projects display construction until delivery. Completed structures illustrate primary uses, with simplified treatments for partial campus and mill redevelopment. The 2D plan retains the allocation details. Back returns to the same planning or report screen.

The authoring dependency [CityGen](https://github.com/hxtnv/citygen) by hxtnv (MIT, 0.1.1) supplies street samples, road widths, facing, and lot positions. To regenerate, edit neighborhoods/north-end.json, run npm ci, then node scripts/neighborhood.mjs and node --test tests/neighborhood.test.mjs. Commit the recipe and generated plan together. The offline shell includes the resulting coordinates and uses Millbrooke's meshes. Pages can rebuild without installing the generator. No third-party renderer is bundled.

The first recipe fits a west-facing, flat residential site. Its kit names existing home models and reserves space for their gardens. A new building family needs its own mesh, footprint, access and clearance checks before the authoring tool can accept it. Preserve civic approaches before allocating private lots. Terrain grading, arbitrary connectors and edits to live campaign parcels remain future work.

## Four Seasons (MP-110 and MP-111)

Open [the seasonal game](https://matthnj15-pixel.github.io/Master-Plan/dev/#seasons) or choose Play Four Seasons above Explore on Dev. This is a standalone first term in the CityGen town. Its browser save uses masterplan.dev.seasons.v1. It stores choices, negotiations, annual promises and whether the latest newspaper is open. Exit returns to the original planning game. Record lets you start over after confirmation. A stale tab stops before replacing a newer save that it can see.

- Visit the marker or use the bottom action. Tap a concept to see it, compare with the arrows, then choose. Previews do not spend the reserve. You may negotiate one eligible project per year.
- Each spring, visit two neighbors and optionally promise one a result. Check progress on the map and the verdict in winter. New homes and jobs count from that spring. A reserve promise checks the closing balance.
- Completed land uses are illustrative. Operating decisions such as training, leases and public access can change the story without replacing a building. Explore lets you walk Main Street and the mill. Devices without WebGL retain decisions and the paper.
- After sixteen seasons, election night explains the vote. You can explore the result or replay the term. The story has no timer. Thirty minutes is a playtest target.
- After a Dev build, run `node scripts/play-seasons.mjs` for a 30-minute browser soak or pass 0 for a quick route. The automated test budgets time for reading and exploration. Measure human pacing separately.
