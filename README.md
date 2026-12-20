# Diku — The Courtyard House

An interactive architectural showcase: browse the floor plans, then walk a fully built
two-storey family house in first person. Built with **React 19 + Vite 7 + Tailwind CSS 4 +
Three.js**.

The house, most furniture, plants, cars and people are generated procedurally at runtime.
Photographic texture maps and a few detailed 3D props are inlined into the build.

## Experience

| Area | What you can do |
| --- | --- |
| **Floor plans** | Ground, first and terrace sheets with dimensions, door/window schedule and room legend |
| **3D walkthrough** | First-person walk with a joystick on touch, `WASD`/arrows + mouse-look on desktop |
| **Garden** | Lawn, flower beds, jhula, basin, stepping stones, carport with sports car, SUV and motorcycle |
| **House** | Four bedrooms, four baths + guest WC, living room, kitchen/dining, prayer room, study, laundry, 8-seat theatre and the reworked gaming room |
| **Terrace** | Solar array, telescope, sky lounge, garden jhula, stair mumty |
| **Scene dock** | Day / golden hour / night, sun, lamps, exposure, haze, FOV, walk speed, run, head-bob, quality, photo download, sound toggle |

### Real night sky: galaxies, Orion, Earth & Gargantua

At **Night** the terrace telescope now looks out on live deep-sky objects rendered from
photographic maps, every one of them in motion and visible with the naked eye as well:

* **Gargantua** — the Interstellar black hole. A real-time **raymarched gravitational-lensing
  shader**: light from behind bends over and under the shadow, Doppler beaming blazes the
  approaching crescent white-hot, and the dusty amber accretion plasma swirls on Keplerian
  orbits. No textures — it is computed every frame.
* **Andromeda (M31)** and the **Whirlpool (M51)** — Hubble-style portraits driven by a
  dual-phase **differential galactic rotation** shader, plus 320 orbiting 3D star clusters each.
* **Sombrero (M104)** — the edge-on bulge and dark dust lane, with its own orbiting clusters.
* **Orion Nebula (M42)** — the pink/teal stellar nursery, its gas drifting and shimmering.
* **Planet Earth** — a rotating Blue Marble globe with a day/night terminator, ocean sun-glint
  and a glowing atmosphere rim.
* The seven planets and the Moon are still on the arc, so the eyepiece sweeps **14 targets**
  west to east.

### New in this revision

- **A proper avenue:** 1.15 m flagstone footpaths on both sides, kerbs that are dropped at
  the two gate aprons and at the zebra crossing, correct right-hand lane markings, lane
  arrows, speed breakers, gullies, cat's eyes, speed/stop/crossing signs, heritage street
  namepost, staggered street lamps, park-side benches and litter bins. The zebra crossing
  and every signpost now sit **clear of the car-gate apron and driveway**; the crossing is
  centred on the garden frontage west of the main gate.
- **A living street:** six animated residents (including a jogger, a child and a dog
  walker), a dog on a lead, a cat patrolling the garden wall, and four vehicles driving
  their correct lanes. Traffic brakes smoothly if you step into the road.
- **Real texture maps everywhere:** the whole world was re-textured with CC0/Apache
  photographic PBR sets (diffuse + normal + roughness) — herringbone parquet in the
  living room and all four bedrooms, stone mosaic tiles in the baths, granite-look
  stone tiles on the terrace and in the kitchen, polished granite worktops and island,
  lime-plaster walls inside and out, real leather on the sofas, interlocking concrete
  pavers on the driveway, footpaths and avenue sidewalks, farm soil in the flower
  beds, clay roof tiles on the balcony canopies, and treaded tyres on every vehicle.
  Residents' clothes now have a woven bump and softer skin shading. The floor plan,
  layout, furniture placement and collision are unchanged — only surfaces, materials
  and shading were upgraded (plus 4096px shadows on high quality).
- **Balcony canopies:** both first-floor bedroom balconies now have a sloped terracotta
  tile roof with a brass gutter and downpipe, teak rafters, soffit LED line, recessed warm
  downlights, two real point lights and teak brackets. Birds can perch on the rails of both
  roofed balconies and the recessed front balcony.
- **Rebuilt gaming room:** four stations, each with a measured clear footprint — PS5/OLED
  media wall with sofa, arcade cabinet, racing simulator, and a three-monitor battle
  station — plus neon cove rings. Nothing overlaps the door swing or walkways.
- **Soundscape:** surface-aware multi-layer footsteps (interior hard floor, outdoor stone/
  gravel, hollow stair treads with occasional creaks), lighter sprint footfalls, birds at
  **1–2 phrases per minute**, distant ocean surf at **1–2 waves per minute**, wind, night
  crickets, fire bowl and door/gate sounds.

### Latest touches

- **Park mountain, multi-tier waterfall & stream out of town:** a craggy sculpted mountain
  rises on the west side of the park with a two-tier ballistic waterfall, real gravity-driven
  water splash & mist physics, foaming plunge pool, arched stone & teak footbridge, and a
  winding flow-mapped stream passing through a stone culvert beneath the park wall out of
  town — complete with spatial multi-band falling water and splash audio (`Places → Park waterfall`).
- **Terrace planter walls & deck precision:** terrace jhula deck and stone planter troughs now
  sit flush inside the west/south parapets and extend cleanly right up to the mumty/doorway
  wall with recessed soil (zero Z-fighting) and lush foliage.
- **Fuller trees & realistic bushes everywhere:** trees carry denser multi-layered canopies
  with sunlit crown shading, and all smooth hedge spheres were replaced with globally batched
  alpha-cut leafy bush clumps.
- **Accurate portal/room occlusion culling & exterior speed:** all architectural shell elements
  (walls, slabs, stairs, doors, windows, parapets) are strictly preserved so nothing ever
  vanishes; only genuinely enclosed interior rooms behind solid walls are culled when outside,
  and parked/street vehicles are statically merged per material.
- **FPS overlay:** a live `FPS: nn` badge is fixed to the top-left corner.
- **Upgraded realistic vehicles:** the parked Sports Grand Tourer (`DIKU 01`), Luxury SUV
  (`DIKU 02`), Superbike (`DIKU 03`) and street traffic cars feature true see-through
  greenhouses with visible leather interiors (and an exposed V10 engine bay on the sports
  car), forged multi-spoke alloy wheels with drilled brake rotors and calipers, curved
  wheel-arch flares, carbon aero parts, flush mirror glass, cowl wipers and crisp plates.
- **Realism FX everywhere (volumetric lighting removed & exterior optimized):**
  - **Soft shadows:** tuned `PCFSoftShadowMap` with tight frustum and lean shadow casters.
  - **Planar reflections:** proximity-gated real `Reflector` mirrors in the living room,
    foyer, all four ensuite baths, guest WC, Bedroom 3 and terrace reflecting pool.
  - **Flow-map water:** dual-phase animated flow distortion and caustics on the garden
    water basin, terrace reflecting pool, park fountain, clubhouse pool and Bedroom 3 fountain.
  - **GPU particle system & Poisson-disk sampling:** batched GPU indoor dust motes, candle
    & fire-bowl embers, garden pollen/fireflies, river pebbles and natural flower-bed layout.
  - **Ambient occlusion:** baked edge AO maps plus batched soft contact AO shadows under
    furniture, vehicles, trees and garden features.
  - **Texture splatting & turbulence:** blended natural variation on lawns, pavers,
    asphalt, plaster walls and rugs.
  - **Edge wear & subsurface scattering:** handcrafted wear on dark timber/metalwork and
    translucent back-scatter glow on tree/bonsai leaves, curtains, petals, lamps and glass.
  - **Displacement, alpha masks & fractal trees:** lean subdivided relief walls/floors,
    alpha-cutout foliage & jaali lattices, and over 70 branching trees/bonsais. Toggle
    house-wide enhancements in Scene → **Realism FX**.
- **Alloy wheels:** every car now has a profiled tyre, recessed rim barrel with a polished
  lip, five twin spokes, hub, lug nuts and a brake disc with caliper.
- **Road cars:** sculpted bodies with a separate glasshouse, lamps, mirrors, door shuts,
  plates and contact shadows. Traffic keeps a real following gap, queues bumper-to-bumper
  without overlapping, eases over the speed breakers and shows brake lights.
- **Swings:** both jhulas hang from dedicated hanger beams on equal brass chains fixed to
  the armrests, on posts with stone footings and knee braces; the seat swings level.
- **Clean view while walking:** menus appear when a walk starts and whenever `Esc` (or
  `M`) is pressed, and tuck away as soon as you move or look around.
- **Gate pier:** name plate, picture light and gate label are stacked without overlap.
- **Bedroom 3:** a Harry Potter-inspired, candlelit wizard's bedroom with photographic
  castle-stone walls, a scarlet four-poster bed, school trunk, owl cage, spellbooks,
  writing desk, detailed antique books and a vintage case, and a framed "I love you R"
  keepsake. The ensuite and balcony remain accessible.

### Vehicle and swing upgrade

- **Alloy wheels** on every car and bike: profiled tyre, rim barrel, five twin spokes, hub,
  lug nuts, brake disc and caliper.
- **Parked vehicles** get fender lips, headlights and tail lamps, grilles, plates, mirrors,
  door lines, handles and soft contact shadows; the bike has a cast wheel, gold forks,
  chain drive, twin exhausts and panniers.
- **Garden jhula** moved between the rose beds and the parking court and turned to face the
  cars, on a stone pad set clear of the wall.
- **Terrace jhula** turned to face the stairwell door and held back 1.5 m from the parapet,
  on a teak deck under a pergola, with planters, floor lighting, a reflecting pool and the
  open slatted lounge pergola.

### Terrace listening lounge

Use **Sky lounge** on arrival, select it in Places, or open `/#sky-lounge` to visit directly.
The path from D20 follows the east side of the stair tower. A north-facing linen sofa
and a teak armchair face the low stone table. The brass fire bowl sits to the east of
the vinyl-screen tablet, beneath three pendant lanterns.

- **F** or **Sit on the sofa** sits on the centre cushion. Look around normally. **F**
  or **Stand up** returns you to the clear spot between the sofa and the table.
- **T** or **Use the tablet** opens the listening tablet, including while seated.
  This releases pointer lock and suspends walking and camera input until the panel closes.
- The playlist contains the 26 supplied YouTube songs, with their titles and artists.
  Playback advances in order and loops. Shuffle makes a permutation of the full list,
  not a series of independent random choices. Repeat one is available separately.
- **Esc** or the tablet's close button puts the tablet down without pausing or reloading
  the current video. A small now-playing pill appears at the top of the screen as in
  the reference; click it to reopen. The video remains mounted offscreen and the
  tablet's **Stop music** control explicitly ends playback.
- Music needs a network connection and embeddable YouTube videos. Some browsers require
  pressing Play in the embedded video. No audio files are downloaded or extracted.
- **Night** shows a very large moon and the seven planets wearing **real photographic
  texture maps** (Solar System Scope / NASA data), lit with a soft terminator and limb
  darkening; Saturn carries its real ring map. They are laid out on a wide arc so that
  no two are closer than about 20° and all of them stand 30°+ above the horizon —
  Mercury, Venus, Mars, Jupiter and Saturn sweep west to north above the solar array,
  the moon hangs north-east along the moonlight, Uranus and Neptune continue east.
  Sizes follow the real ranking (Jupiter > Saturn > Uranus > Neptune > Venus > Mars >
  Mercury), compressed so even Mercury is a naked-eye disc; the moon is far bigger
  than all of them. The layout is curated rather than an ephemeris: the planets no
  longer follow their true positions for today's date. Around them: a dense star
  field, long-tailed shooting stars, seven satellites, 260 fireflies, and a much larger
  aurora — thirteen tall shader-animated curtains that wrap the whole sky, bright
  along the lower border and fading from green into violet and rose.
- **Sunrise** (Day) shows a big low sun rising in the east-south-east; **Golden**
  shows it setting west-north-west. Both use a higher-resolution sky with shaded
  cumulus, wisps of cirrus and a limb-darkened, granulated sun with layered corona
  and rays, aligned to the key light and visible from anywhere outdoors.
- **Rain** in the Scene menu toggles 1,100 gusting, wind-slanted instanced raindrops,
  expanding splash rings, low mist and a procedural rain sound bed outdoors. It stays
  off indoors and can be switched off at any time.
- **Snow** is a small simulation rather than a white overlay:
  - Two layers of flakes fall and swirl; snow first settles in patches that grow and
    merge into a full blanket over about 45 seconds, and melts back the same way.
  - The settled surface uses a **real photographic snow texture** (albedo + normal
    map, Poly Haven `snow_02`) with soft drifts and ice-crystal glitter that flashes
    as you move. It covers the whole site and the roof terrace, stays out from under
    the house and carport roof, and caps the mumty roof, canopy and swing pad.
  - **Your footsteps stay in the snow.** Each stride presses an alternating left/right
    boot print into a top-down compression map (GPU-stamped, ~1–2 cm per texel) that
    the snow shader turns into shaded, blue-shadowed dents. While it keeps snowing,
    old tracks slowly refill. Walking kicks up powder and crunches underfoot.
  - **Throw snowballs** with **B**, a left click while the mouse is captured, or the
    on-screen button. They fly on a real arc and burst into powder: a crater where
    they land in snow, a white splat on walls, parapets and gates, and a wobble from
    any snowman they hit.
  - **Build a snowman** with **N** (or the button): it rolls up a step ahead of you
    with a hat, scarf, carrot nose and twig arms, leaves scuffed snow around it, is
    solid to walk around (up to six at a time) and slumps away when the snow melts.
- Both jhulas have been rotated 180° and swing faster. At either one, approach from
  the front and press **F** (or tap **Sit on the jhula**). The camera follows the seat
  as it swings. Press F or tap **Stand up** to return to a safe spot in front. The
  garden jhula faces the carport, the terrace jhula faces the stairwell door, and the
  two garden benches now sit in a proper arc behind the garden swing.
- The **terrace telescope** now stands in front of the solar array, straight ahead of
  the stair-tower door (also under **Places → Telescope**), facing the arc of planets.
  Walk up and press **G** (or tap **Look through telescope**): it opens on the highest
  body and ←/→ (or the arrows) step west → east through Mercury, Venus, Mars,
  Jupiter, Saturn, Moon, Uranus and Neptune.
  - **Zoom** from 0.25× to 3.2× with the mouse wheel, a two-finger pinch, **+ / −**
    (or ↑ / ↓) or the − / + buttons.
  - **Rotate the planet** like a globe by dragging with the mouse or a finger (or
    **W A S D**). **R**, or the zoom read-out, resets zoom and rotation.
  - **Esc**, **G** or the close button returns you to walking.

## Controls

- **Walk:** `W A S D` or arrow keys · **Run:** hold `Shift`
- **Look:** mouse drag / click-drag on desktop, drag on touch
- **Turn:** `Q` / `E`
- **Joystick:** touch devices, bottom left
- **Place rail:** jump to any curated room or outdoor stop in the Scene dock
- **Menus:** `Esc` or `M` shows/hides them; on touch use the small menu button
- **Mute:** speaker button in the header
- **Snow play:** `B` throws a snowball, `N` builds a snowman (once snow has settled)
- **Telescope:** `G` to look. A target menu opens with all 14 views — click one to jump to
  it and the list collapses to the single name button. Drag to rotate, wheel / pinch /
  `+` `-` to zoom, `R` to reset. No orbital soundscape plays while looking through; general scene ambience such as wind and birds continues.

## Development

```bash
npm install
npm run dev      # local dev server
npm run build    # single-file production build in dist/index.html
npm run preview  # preview the production build
node --test tests/listening.test.mjs  # playlist regression tests
```

The build inlines JavaScript, CSS and all texture images into a single `dist/index.html`.

## Project structure

```
src/
  App.tsx                  view switch between 3D experience and floor plans
  components/
    Experience.tsx         HUD, loading, stop rail, overlays
    SceneDock.tsx          scene controls
    PlansView.tsx          SVG floor-plan sheets
    TabletPlayer.tsx       listening tablet and persistent YouTube player
  data/
    songs.ts               the 26 supplied videos, titles and artists
    listeningQueue.ts      ordered and shuffled passes, including wraparound
    youtube.ts             lazy IFrame API loader
  tour/
    core.ts                dimensions, collision world, tour stops
    world.ts               scene assembly, lighting, time of day
    nightSky.ts            animated deep sky (Andromeda, Whirlpool, Sombrero, Orion, Earth),
                           raymarched Gargantua, real-texture moon & planets, aurora, meteors
    weather.ts             clouds, rain, and the snow simulation (tracks, snowballs, snowmen)
    shell.ts               structure, stairs, doors, windows, facade
    roomsGround.ts         ground-floor rooms and furniture
    roomsUpper.ts          upper floor including gaming room and theatre
    wizardBedroom.ts       themed Bedroom 3, displaced stone and props
    realism.ts             house-wide planar reflections, flow water, GPU particles, AO & shaders
    pilotMath.ts           Poisson-disk sampling and tileable flow/turbulence fields
    fractalTree.ts         recursive garden tree and alpha-masked foliage
    furniture.ts           shared furniture builders
    finishes.ts            floor/wall finishes and small fixtures
    luxury.ts              lighting, art, balconies, balcony canopies, terrace
    site.ts                plot, garden, driveway, carport, terrace and backdrop
    parkWaterfall.ts       park mountain, ballistic waterfall, splash physics & stream
    avenue.ts              footpaths, carriageway, markings, lamps, signposts
    streetCoords.ts        shared measurements for the avenue
    life.ts                residents, dog, cat, traffic
    birds.ts               animated garden/balcony birds
    audio.ts               procedural Web Audio soundscape
    lib.ts                 primitives, materials, texture generators
    realtex.ts             real photographic texture loader
    vehicles.ts            car, SUV and motorcycle builders
  assets/tex/              inlined real texture maps
  assets/models/           inlined CC0 bedroom props
  assets/sky/              inlined moon, planet and ring maps
  types/assets.d.ts        image module typings
```

## Assets and licences

Texture maps and a few bedroom props are sourced externally; the rest of the house is procedural.
See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) and the Apache-2.0 licence text in
`licenses/TheWizardsCode-Textures-LICENSE.txt`.
