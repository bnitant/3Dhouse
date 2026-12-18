# Aurelia — The Courtyard House

An interactive architectural showcase: browse the floor plans, then walk a fully built
two-storey family house in first person. Built with **React 19 + Vite 7 + Tailwind CSS 4 +
Three.js**.

The project is entirely procedural at runtime — every wall, piece of furniture, plant, car
and person is generated from code — with real photographic texture maps inlined for the
lawn, upholstery, joinery and timber floors.

## Experience

| Area | What you can do |
| --- | --- |
| **Floor plans** | Ground, first and terrace sheets with dimensions, door/window schedule and room legend |
| **3D walkthrough** | First-person walk with a joystick on touch, `WASD`/arrows + mouse-look on desktop |
| **Garden** | Lawn, flower beds, jhula, basin, stepping stones, carport with sports car, SUV and motorcycle |
| **House** | Four bedrooms, four baths + guest WC, living room, kitchen/dining, prayer room, study, laundry, 8-seat theatre and the reworked gaming room |
| **Terrace** | Solar array, sky lounge, garden jhula, stair mumty |
| **Scene dock** | Day / golden hour / night, sun, lamps, exposure, haze, FOV, walk speed, run, head-bob, quality, photo download, sound toggle |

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
- **Real texture maps:** CC0/Apache-licensed photographic maps for lawn grass (+ normal),
  hessian-backed upholstery and walnut/teak/oak timber, plus real oak floors. See
  [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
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
- **Bedroom 3:** “I love you R 💕” in neon above the bed, carved and gilded in the wall,
  framed, on both nightstands and embroidered on the bench cushion.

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
- The playlist contains the 14 supplied YouTube songs, with their titles and artists.
  Playback advances in order and loops. Shuffle makes a permutation of the full list,
  not a series of independent random choices. Repeat one is available separately.
- **Esc** or the tablet's close button puts the tablet down without pausing or reloading
  the current video. A small now-playing pill appears at the top of the screen as in
  the reference; click it to reopen. The video remains mounted offscreen and the
  tablet's **Stop music** control explicitly ends playback.
- Music needs a network connection and embeddable YouTube videos. Some browsers require
  pressing Play in the embedded video. No audio files are downloaded or extracted.
- **Night** reveals a bigger cratered moon, seven textured planets (Mercury, Venus,
  Mars, Jupiter, ringed Saturn, Uranus and Neptune) placed from approximate Keplerian
  ephemerides for the current date and drifting slowly as time passes, a much denser
  star field, frequent long-tailed shooting stars, seven satellites, 260 textured
  pulsing fireflies and six tangled, shader-animated aurora ribbons. Clouds drift
  slowly during the day and fade to silver at night.
- **Sunrise** (Day) shows a big low sun rising in the east-south-east; **Golden**
  shows it setting west-north-west. Both use a higher-resolution sky with shaded
  cumulus, wisps of cirrus and a limb-darkened, granulated sun with layered corona
  and rays, aligned to the key light and visible from anywhere outdoors.
- **Rain** in the Scene menu toggles 1,100 gusting, wind-slanted instanced raindrops,
  expanding splash rings, low mist and a procedural rain sound bed outdoors. It stays
  off indoors and can be switched off at any time.
- **Snow** toggles fast-falling textured flakes; over about 45 seconds a white blanket
  gradually covers the ground, terrace, mumty roof, carport canopy and swing apron,
  then melts away after snowfall stops.
- Both jhulas have been rotated 180° and swing faster. At either one, approach from
  the front and press **F** (or tap **Sit on the jhula**). The camera follows the seat
  as it swings. Press F or tap **Stand up** to return to a safe spot in front. The
  garden jhula faces the carport, the terrace jhula faces the stairwell door, and the
  two garden benches now sit in a proper arc behind the garden swing.
- The **terrace telescope** stands by the east parapet. Walk up and press **G** (or
  tap **Look through telescope**): the tube turns in 360° to the highest visible
  target, the view zooms to the eyepiece, and the ←/→ keys (or the on-screen arrows)
  cycle Moon → Jupiter → Saturn → Mars → Venus → Mercury → Neptune → Uranus. **Esc**,
  **G** or the close button returns you to walking.

## Controls

- **Walk:** `W A S D` or arrow keys · **Run:** hold `Shift`
- **Look:** mouse drag / click-drag on desktop, drag on touch
- **Turn:** `Q` / `E`
- **Joystick:** touch devices, bottom left
- **Place rail:** jump to any curated room or outdoor stop in the Scene dock
- **Menus:** `Esc` or `M` shows/hides them; on touch use the small menu button
- **Mute:** speaker button in the header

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
    songs.ts               the 14 supplied videos, titles and artists
    listeningQueue.ts      ordered and shuffled passes, including wraparound
    youtube.ts             lazy IFrame API loader
  tour/
    core.ts                dimensions, collision world, tour stops
    world.ts               scene assembly, lighting, time of day
    nightSky.ts            cratered moon, halos, meteors, satellites, fireflies
    shell.ts               structure, stairs, doors, windows, facade
    roomsGround.ts         ground-floor rooms and furniture
    roomsUpper.ts          upper floor including gaming room and theatre
    furniture.ts           shared furniture builders
    finishes.ts            floor/wall finishes and small fixtures
    luxury.ts              lighting, art, balconies, balcony canopies, terrace
    site.ts                plot, garden, driveway, carport, park and backdrop
    avenue.ts              footpaths, carriageway, markings, lamps, signposts
    streetCoords.ts        shared measurements for the avenue
    life.ts                residents, dog, cat, traffic
    birds.ts               animated garden/balcony birds
    audio.ts               procedural Web Audio soundscape
    lib.ts                 primitives, materials, texture generators
    realtex.ts             real photographic texture loader
    vehicles.ts            car, SUV and motorcycle builders
  assets/tex/              inlined real texture maps
  types/assets.d.ts        image module typings
```

## Assets and licences

Only texture maps are sourced externally; all meshes are generated by this repository.
See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) and the Apache-2.0 licence text in
`licenses/TheWizardsCode-Textures-LICENSE.txt`.
