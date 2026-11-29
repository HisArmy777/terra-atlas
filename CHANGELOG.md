# Changelog

Newest first. Each entry: what changed, which files, anything left unfinished.

## 2026-11-29: Phone party fixes and US States (published, with the 2026-11-27 fixes)
- Party play on phones: switching apps no longer pauses a live game; a pinch no longer flings the map away; the address bar or keyboard no longer resets the map or rebuilds the screen; typing boxes no longer zoom the page on iPhone; typing Nigeria no longer stops at Niger.
- Party rooms: the screen stays awake, a closed or reloaded tab can rejoin for 20 minutes, the back swipe stays in the game, Leave asks for a second tap, players see a notice when the host's phone stalls or they go offline, and the host's Change game screen is no longer closed when someone joins.
- New US States category on the home screen: Pin the States, Name the States, Name That State, State Shapes, State Capital Quiz and Hunt, Speedrun, Survival, Hot & Cold, Explore, and "Play states with friends". Party rooms can use the states map (Pin, Capital Hunt, Name the States). 50 states; Washington, D.C. is drawn but not asked.
- Also fixed: the Explore panel close mark was invisible; zoom buttons covered the found list in Name Them All.
- Files: js/features/together.js, polish.js, lazy.js, js/boot.js, core.js, map.js, extras.js, js/menu/menu.js, categories.js, hub.js, js/game/frame.js, results.js, js/modes/pin.js, name-all.js, name-it.js, css/design.css, css/together.css.
- Small phones held sideways: the question card, answer buttons and tool buttons no longer overlap, and the party Leave button is back in place.
- Checked: three-player party games with a stand-in server and a real two-browser states game on the live site; every game mode started and played for several moves at phone size; the self-test found no errors.
- Left unfinished: not tried on real phones. The game still runs on the host's phone, so it waits if that phone leaves the app.


## 2026-11-27: Full play-through and fixes (not published yet)
- Published the Firebase database rules for Together (added the "ta" section to the live rules; Quiz Night's live rules left as they were). A real online game between two browsers worked: lobby, Pin rounds, results, play again, Name Them All, rejoin and host leaving.
- Together on phones: the map now moves to show the answer or a found country when it is off screen, and rival names no longer cut off their score.
- Phones: score columns no longer overlap in typing, city, border, shape and quick-fire modes; Hot & Cold, Compare, Hot Seat, Stories and Tricks cards fit the screen.
- Shape quizzes: outlines are visible again, and Shape Zoom always starts on a border.
- Computer: Hot & Cold instructions and Compare no longer run off the card; mini-doc and lesson cards sit below the black cinema bar.
- Files: js/features/together.js, js/features/modes-new.js, css/design.css, css/together.css.

## 2026-11-27: Together mode (published)
- Live rooms on the Party screen: host or join with a 4-letter code or QR code, up to 10 players. Pin the Country, Flag Finder, Capital Hunt rounds and a Name Them All race, with rivals as locator globes (tap to enlarge), live scores, results and Play again. ?party opens the Party screen.
- Files: js/features/together.js, css/together.css, js/firebase-config.js, js/vendor/qrcode.js, index.html, js/map.js, js/features/hud.js, icons/terra.ico; rules added under "ta" in quiz-board/firebase/database.rules.json (not committed there, not pasted into Firebase).
- Checked: three players in one browser with a stand-in server (all four games, 10-player room, rejoin, host leaving), computer and phone sizes.
- Left unfinished: never run against the real Firebase server; not tried on real phones or with a phone keyboard open.

## 2026-11-27: Last phone fixes
- Phones sideways: long country names wrap inside the question card, and the streak meter stays in its column.
- Space on phones: an open info card is no longer covered by the caption or the zoom buttons.
- Files: css/design.css. Together mode plan saved in docs/together-plan.md (nothing built).
- Checked: full self-test with no game errors; taps on the 3D globe and a Space object at four phone sizes; rotating mid-game.

## 2026-11-27: Phone fixes and the hidden points pop
- Fixed the "+points" pop hiding behind the locator globe near the bottom-right corner: it now sits just above the globe, and stays on screen at the edges.
- Phone portrait: hub header buttons no longer overlap; the question card fits at 360 px and long country names wrap; the map can be zoomed out to see the whole region; Space toolbar buttons keep their shape.
- Phone sideways: the hub shows the globe on the left and the menu list on the right (it used to pile up), the question card is shorter, and the Explore 3D panel no longer covers the back button.
- Explore 3D: city names are readable again (they were navy on the dark globe); tool panels sit over the imagery credit.
- Files: js/features/expedition.js, js/map.js, js/menu/hub.js, js/globe.js, css/design.css, css/features.css.
- Checked in headless Edge with emulated phones (390x844, 844x390, 360x800, 800x360) and desktop 1280x800. Still to check by hand on a real phone: pinch zoom, sound, install and offline, notch areas, browser bars.

## 2026-11-27: Published on GitHub Pages
- Live at https://hisarmy777.github.io/terra-atlas/ (public repo HisArmy777/terra-atlas, main branch). Only the game, its tests and this changelog are uploaded.
- Files: .gitignore, .nojekyll.
- Checked on the live link: home screen, a Pin the Country answer, Explore 3D and Space loaded with no errors.

## 2026-11-27: Getting ready to publish
- sw.js now only clears its own old caches, so other sites on the same github.io address keep theirs. Nothing is online yet.
- Fixed: pausing no longer moves the hint buttons onto the question card (css/design.css).

## 2026-11-27: Expedition pieces
- In Pin the Country, Flag Finder and Capital Hunt: a round ring and streak meter in the question card, score, recent stops (luggage tags), a "+points" pop, a small compass mark on your last correct answer and a dashed line to a wrong click. On the map in games: latitude and longitude ticks and a locator globe.
- Phones show the ring, streak, pop and compass; recent stops, ticks and globe are hidden there. The ring fills with rounds played (these modes have no countdown).
- Files: js/features/expedition.js (new), css/design.css, index.html. Display only, no scoring changes.
- Checked: played rounds at desktop and phone width, self-test with no errors.

## 2026-11-26: Papaya expedition reskin
- The whole game now uses the chosen design (mockups/FINAL.md): sky-blue sea, cream land, navy outlines with print shadows, papaya accent, new fonts. Home, category screens, in-game HUD (question card, round hint buttons, survey border), recap, Career, Passport, Progress, Settings, Explore, Explore 3D and Space panels. Visual only; no logic changes.
- Files: css/*.css (old dark colours swapped for variables; css/design.css rewritten), index.html (fonts, "Atlas" in the in-game brand), manifest.webmanifest, and colour or font values in js/globe.js, progress.js, extras.js, game/results.js, menu/hub.js, modes/flag-globe.js, modes/capital-quiz.js, features/space-explore.js.
- Checked: screenshots at desktop and phone width, self-test with no errors.
- Left unfinished: the new pieces in FINAL.md (recent stops, locator globe, streak meter, points pop, compass ring, round ring, latitude/longitude ticks); older hand-drawn icons not yet swapped for Lucide; sharing card colours unchanged.

## 2026-11-26: Design pass (styling only)
- New css/design.css, loaded last: one set of tokens (palette, type scale, spacing, radius, one shadow) plus the shared look; no game logic, data or features changed. Palette kept as approved (deep sea, vellum, coral; per-mode accents).
- Labels now speak in the map's own voice: italic Fraunces, sentence case, instead of tracked-out capitals (home cards, rarity tags, lesson and group headings, tables, Space panels, postcard, flag globe, region heads).
- Home: the three cards (Career, Continue, This week) are one legend strip with coloured dots; header status pills stay on one line ("Saved here" hidden, long event names shortened).
- Category screens and phone home: atlas-index rows on hairline rules instead of stacked boxed cards; fixed titles colliding with their icons (the icon was wider than its column); "New" is now a quiet dot in the mode colour.
- Career, Passport and the round recap: stats in one ruled ledger instead of identical boxes; achievements as index rows.
- Calmer pills, chips and buttons (lighter weights, one hairline colour), visible focus rings, reduced motion respected.
- Checked: headless screenshots of home, a category screen, an in-game HUD, round recap, Career and Passport at 1280x800 and 390x844; no console errors; selftest 0 errors. New test page tests/uishot.html (any screen) and e3shot.ps1 -Page option.
- Files: css/design.css (new), index.html, CLAUDE.md (Design rules), tests/uishot.html, tests/e3shot.ps1
- Unfinished: some text from scripts still joins items with middle dots ("9 games · new to try"); the in-game HUD and settings were only lightly touched.

## 2026-11-26: Explore 3D, measure markers and a clearer scale bar
- Measure: the two end points are now small 11 px coral dots with a thin white outline and the line is a 2 px coral line along the ground, all drawn in screen space so they stay the same size at any zoom; the line breaks where it goes behind the horizon. The distance sits in a small pill at the middle (miles or km, following the scale bar setting; feet or meters when short). Each dot has a 44 px invisible grab area and can be dragged with a mouse or finger.
- Scale bar: bolder (dark pill with a soft border, 12 px label, 2 px bar with end ticks), always at the top center just under the toolbar, above labels. It picks the round number whose bar comes closest to 100 px, so it stays about an inch long, and updates every frame. Numbers seen in headless screenshots: far out 1,000 mi at 97 px, mid (765 km up) 50 mi at 102 px, close 500 ft at 77 px, phone 2 mi at 130 px. Nothing covered it at 1280x800 or 390x844 (checked with elementFromPoint).
- Labels now keep clear of the toolbar, search, scale bar, panels and the measure pill, and never get cut off at the screen edge.
- Files: js/features/explore3d-measure.js (new), js/features/explore3d-scale.js, js/features/explore3d-labels.js, js/features/explore3d.js, css/features.css, index.html, tests/e3shot.html
- Unfinished: Pin markers still use the old 3D sphere.

## 2026-11-26: Full polish pass, plan only
- Wrote the plan for re-polishing every screen (12 tasks, design direction, ready-to-paste prompts, extra ideas). Nothing in the game changed yet.
- Files: docs/superpowers/plans/2026-11-26-full-polish-pass.md (new), ROADMAP.md
- Unfinished: the whole plan; the Playwright plugin failed to connect and context7 needs sign-in via /mcp.

## 2026-11-26: Game-building rules in CLAUDE.md
- New "Game-building rules" section: Lucide icons (bundled, not CDN), real TopoJSON/GeoJSON map data, Web Audio synthesized sounds, a vibrant human-made look within the existing palette, and Playwright visual checks after visual changes.
- Files: CLAUDE.md
- Unfinished: Lucide is not added to the project yet; existing custom SVG icons are unchanged.

## 2026-11-26: Explore 3D, scale bar
- A slim scale bar sits just under the top toolbar, about 100 px long, labelled with a round number (1, 2, 5, 10, 25, 50, 100, 250, 500, 1,000...); the bar's length adjusts so the label stays round. It is measured at the middle of the screen (two points 100 px apart cast onto the globe), so it is right for where you are looking even when tilted, and updates every frame as you zoom.
- Miles by default; tap it to switch to kilometers (remembered). Below a mile it shows feet, below a kilometer meters. It hides if the middle of the screen is off the globe.
- Checked: 764 km straight down shows 50 mi at 102 px (screen math gives about 49 mi per 100 px); 2,500 ft over a city; 250 ft / 100 m close to the ground; phone layout sits under the wrapped toolbar.
- Files: js/features/explore3d-scale.js (new), js/features/explore3d.js, css/features.css, index.html, tests/e3shot.html, CLAUDE.md
- Unfinished: nothing known.

## 2026-11-26: Explore 3D, labels that appear as you zoom in
- Countries far out, then states and provinces, then counties and districts, then cities and towns: each label has a distance from the camera within which it can show, bigger places from farther away (a city of 1 million from about 800 km, a town of 1,000 only within about 13 km). The most important labels are placed first and any overlapping label is hidden, with a little stickiness so they do not flicker. Labels sit on the real terrain, face the camera and fade in and out. At most 80 on screen (35 on phones), with smaller text on phones.
- Styles: countries in spaced serif capitals, states in small spaced capitals, counties in italic vellum, cities and towns with a dot (coral for national capitals), mountains as before.
- Layers panel: Labels on its own row with sub-options States & provinces, Counties & districts, Cities & towns and Capitals (dimmed when Labels is off). Cities & towns is now on by default.
- Data (data/labels3d/, see SOURCE.md there), loaded only when needed: states and big cities once, counties in 10-degree tiles and towns in 5-degree tiles only around the camera. Sources: Natural Earth admin-1 (public domain) for states and provinces; GeoNames cities1000 (CC BY 4.0) for cities and towns; US Census 2023 Gazetteer (public domain) for US counties; GeoNames admin-2 names (CC BY 4.0) for other countries' districts, placed at the middle of their towns. All allow commercial use; GeoNames is credited in the Explore 3D credits line.
- Fixed on the way: a block-level function named proj clashed with the global proj and stopped the file loading (renamed).
- Files: js/features/explore3d-labels.js (new), data/labels3d/ (new), js/features/explore3d.js, css/features.css, index.html, tests/e3shot.html, CLAUDE.md
- Unfinished: districts with no town of 1,000+ people have no label; non-US district label points are approximate (mean of their towns).

## 2026-11-26: Explore 3D, sharp and truly 3D up close
- What was wrong: (1) the map layers (borders, coastlines) are one 4096-pixel world image, about 10 km a pixel, and up close a border line smeared into a wide brownish veil over everything (worst at the Matterhorn, which sits on the border, and on coasts); (2) a tile only split after its parent finished loading, coarsest first, so sharp tiles took about a minute to arrive; (3) a 12 km culling margin drew about 500 tiles, many off screen; (4) height dropped to 1x near the ground and lighting came from a coarse 33x33 mesh, so mountains looked painted on. Tile requests were all fine (no CORS or 404 errors; EOX imagery to z16, terrain to z15).
- Sharpness: tiles are picked by screen-space error at the real device pixel ratio, imagery goes to z16 (z14 on phones), all needed zoom levels load in parallel with the middle of the screen first, full anisotropic filtering, and coarse map layers fade out up close.
- Depth: 64x64 meshes (32x32 on phones), terrain to z14 (z12 on phones; deeper tiles share it), height applied in the shader so it changes smoothly, lighting from the real elevation slopes at full terrain detail, skirts sized to each tile's relief so there are no cracks, a 1.5x minimum height adjustable with the new Terrain height slider in Layers (1x to 3x, saved).
- Look: snow only brightens areas already light, sea gets a blue tint and sky reflection toward the horizon, blue sky behind the horizon near the ground, a faint fine grain within a few km so close slopes look less smeared.
- Speed: tight culling, lighter meshes for far and over-deep tiles, a light base globe under the tiles (was 1M triangles), memory limit (420 tiles, 160 on phones) that never drops tiles still needed, and detail that eases off automatically if fps drops while nothing is loading.
- Press D in Explore 3D for a debug overlay: imagery and terrain zoom at the center, tiles, height, altitude, triangles, fps.
- New test page tests/e3shot.html for headless screenshots at any spot.
- Files: js/features/explore3d-tiles.js, js/features/explore3d.js, css/features.css, tests/e3shot.html, tests/e3shot.ps1, CLAUDE.md
- Unfinished: imagery is Sentinel-2 at 10 m a pixel, so ground within about 1-2 km of the camera is still soft (Google Earth uses 0.15-1 m aerial photos there). On this Iris Xe GPU low views run about 40-55 fps rather than a steady 60, with detail easing in. Sea colour changes slightly where EOX tiles of different zoom meet. Cliffs show stretched imagery (draped photos).
## 2026-11-26: Explore 3D, part 2 of the realistic Earth: streamed detail tiles
- The globe now gets sharper as you zoom: real satellite imagery (Sentinel-2 cloudless 2016 by EOX, CC BY 4.0) and real elevation (AWS Terrain Tiles) are streamed only for what is on screen, coarse first, then finer pieces fill in. A coarse piece stays until all its finer pieces are ready, so there are never holes.
- Height is exaggerated a little from high up (up to 6x) and eases to true height below about 20 km. Mountains get sun shading, snow on high gentle slopes (snow line lower toward the poles), ocean glint, haze toward the horizon, city lights at night; clouds, day/night and all map layers (borders, highlights and so on) still draw on top.
- Memory limit: about 360 recently used tiles are kept (140 on phones), older ones are dropped. Phones use coarser meshes and stop at a lower detail level. Offline, or if the tile servers fail, the original globe simply stays.
- Pins and labels sit on the real ground; credits line added at the bottom right.
- Files: js/features/explore3d-tiles.js (new), js/features/explore3d.js, css/features.css, index.html
- Unfinished: tiles are kept in memory only (the browser's own cache handles revisits); no tiles beyond about 85 degrees north or south (the original globe shows there).

## 2026-11-25: Explore 3D, part 1 of the realistic Earth: camera
- The camera now tilts by itself: straight down up high, easing toward the horizon as you get close (about 4 km up it looks across the land). Right-drag, Shift-drag or a two-finger drag still adjusts the tilt.
- You can zoom down to about 1 km, and the camera is kept above the ground so it never clips into mountains.
- Higher depth precision (logarithmic depth buffer) so close-up terrain doesn't flicker.
- Files: js/features/explore3d.js
- Unfinished (next): streamed detail tiles (EOX Sentinel-2 cloudless 2016 imagery, CC BY 4.0; AWS Terrain Tiles elevation, open data with attribution) loaded only for what is on screen and cached, height exaggeration that eases to real height near the ground, realistic shading (haze, snow on peaks, ocean glint), phone detail limits and the credits line. Both tile sources were checked and work from the browser.

## 2026-11-25: Space, easier to understand and navigate
- Level bar along the bottom (Earth, Moon, Planets, Edge, Stars, Night sky, Milky Way, Galaxies): highlights where you are; click one to fly there smoothly.
- "You are here" breadcrumb under the title (for example Milky Way › Solar System › Jupiter › Europa), each part clickable, plus a big Home button that flies back to Earth. A separate × leaves Space.
- Fewer, clearer labels: only the most important names show at each level (planets, galaxies and famous stars first; at most 14, 8 on phones), and more appear as you get closer.
- Click any name or object to fly to it and center it (its card opens too). Back and Escape now step out one level instead of leaving.
- Simpler controls: scroll or pinch to zoom, and zooming in toward something flies to it; drag rotates; on-screen +, − and reset. Time dial, True scale, Powers of Ten, Light pulse, Layers and Photo moved into a "More" menu.
- A one-line caption when you arrive at each level or object, and a skippable 20-second first-time intro, replayable with "?".
- Files: js/features/space-nav.js (new), js/features/space-core.js, js/features/space-explore.js, css/features.css, index.html
- Unfinished: not tried on a real phone.

## 2026-11-25: Space mode, step 3: games and progression
- Ten Space games (Games button in Space): Name the planet, Order the planets, Find the constellation (on a star chart), Moon phase match, Bigger or smaller (streak), Planet builder (distance, size and air sliders with three goals), Light-speed race, Scale shock (the Sun as a football on a pitch: Earth 24 m away, Jupiter past the far goal), Constellation connect (join the stars) and Space Daily (8 questions, the same for everyone each day). Best scores are kept.
- Space Passport (Passport button in Space): bronze stamps for opening a card, silver for a right answer, gold after three. Stamps cover planets, the Sun and Moon, moons, spacecraft, stars, galaxies and all 88 constellations. A Space visa is granted for visiting every planet and also shows in the main Passport.
- 12 Space achievements (First liftoff, Moonwalker, Grand tour, Speed of light, Star hopper, Constellation hunter, Deep field, Powers of Ten, Daily astronaut, Planet architect, Golden passport, Scale shock). Unlocks: 3 achievements add photo filters in Space; 5 make the Milky Way glow in the home sky.
- Files: js/features/space-games.js (new), css/features.css, index.html, PLANNED.md, ROADMAP.md, CLAUDE.md
- Unfinished: Space has not been tried on a real phone; the Space games are not part of the headless self-test.

## 2026-11-25: Space mode, step 2: explore content and info cards
- Info cards for every planet, the Sun, Pluto, every moon (Moon, Io, Europa, Ganymede, Callisto, Titan, Enceladus), the ISS, James Webb, Voyager 1 and 2, Halley's Comet, the belts and clouds, 27 nearby and famous stars, all 88 constellations (with what each name means) and the galaxies. Cards show live distances, how long light or radio takes, and short facts; "Fly here" swoops the camera to the object.
- Nearby exoplanet systems listed on their stars: Proxima Centauri, Barnard's Star, TRAPPIST-1, 55 Cancri, Teegarden's Star, Luyten's Star, Ross 128, Lalande 21185, Epsilon Eridani, Pollux and Tau Ceti (candidates).
- Objects list to jump to anything. "Your sky": the constellations, bright stars, Moon and planets above your location now or at 10 pm tonight, with "Use my location"; click a constellation to see its name.
- Files: js/features/space-explore.js (new), js/features/space-core.js, js/features/space-data.js, css/features.css, index.html
- Unfinished: exoplanets are listed on cards but not drawn as orbiting worlds.

## 2026-11-25: Space mode, step 1: camera and levels
- The Earth–Moon prototype is replaced by a full Space engine (same no-cut start from the home globe). One continuous zoom covers your neighborhood, Earth, Earth and Moon, the inner and outer solar system, the edge of the solar system (Kuiper Belt, heliopause, the Voyagers), the Oort Cloud, nearby stars, the night sky with constellation lines, the Milky Way and nearby galaxies (Magellanic Clouds, Andromeda, Triangulum).
- Cinematic scale (planets and moons enlarged so you can see them) with a True scale toggle, plus a live scale bar.
- Powers of Ten slider from about 10 m to the Local Group, and a Play button that zooms from your house out to the galaxies and back. Your location defaults to your time zone's capital (approximate).
- Real current positions of the planets, Pluto, the Moon and Jupiter's big moons (Astronomy Engine), Halley's Comet from its orbit, and a Time dial to scrub up to 10 years either way or play at 1 or 30 days a second.
- Light pulse from the Sun (shown 900 times faster) with arrival times at each planet. Photo mode hides the controls and saves a picture.
- Stars to magnitude 6 and constellation lines from the d3-celestial data (BSD license), loaded only when Space opens. The camera eases to a view from above the planets when you zoom out.
- Files: js/features/space-data.js and js/features/space-core.js (new), js/features/space.js (removed, replaced), css/features.css, index.html
- Unfinished in this step: info cards, Your sky, games and the Space Passport come next. Titan and Enceladus use simple circular orbits (approximate positions). The ISS position is live from wheretheiss.at when online, otherwise simulated.

## 2026-11-25: Explore 3D layers and tech check
- New layers: Population glow (soft warm light around cities, sized by population) and History borders (any Time Machine year: 1880, 1914, 1938, 1945, 1960 or 1994, drawn as dashed sepia lines).
- Tech check: three.js and the images load only when Explore 3D opens (yes). Phones now get lower detail (fewer globe triangles, smaller textures, lower pixel ratio, fewer labels). Offline: three.js, the images and the map data are kept by the offline cache after the first visit, so it works offline from then on. Reduced motion (Settings) now stops the cloud drift and makes tilting and flights instant.
- Files: js/features/explore3d.js, css/features.css, PLANNED.md
- Unfinished: Explore 3D needs one online visit before it works offline; not tried on a real phone.

## 2026-11-25: Explore 3D
- New Explore 3D (Learn category, and a "3D globe" button in the flat Explore): a real 3D globe in the game's own colors.
  - Look: terrain that rises when you tilt (Tilt button, right-drag or Shift-drag), soft relief shading, the real day/night line right now with city lights on the night side, a slowly drifting cloud layer that fades as you zoom in, ocean shading from shelves to deep trenches, a soft atmosphere, countries glowing on hover, and a fly-in with an info card when you click one.
  - Things to do: fly-to search (countries, capitals, cities, mountain ranges, deserts, seas, lakes, rivers); three guided tours with captions (Rivers of Africa, The Andes, Islands of the Pacific); Pin drop (country, nearest city, elevation from the free Open-Meteo service with an offline estimate, local time); Measure (great-circle distance in km and miles, plus flight time); True size (drag any country, Greenland first, anywhere at its real size); 3D quizzes (fly to the country, find the mountain range, find the river).
  - Layers panel: borders, labels, capitals, cities, rivers, mountains, terrain, time zones, clouds, city lights.
- Fixed while building: going back to the menu now always closes the 3D view.
- Files: js/features/explore3d.js (new), css/features.css, index.html, PLANNED.md, ROADMAP.md, CLAUDE.md
- Unfinished: landmarks are not searchable yet (the country data has landmark names but no coordinates); the Layers list in the request was cut off after "time zones"; heights are exaggerated about 18x so relief is visible; not tried on a real phone. Images: NASA Blue Marble, night lights and topography (public domain), via the three-globe package on jsdelivr.

## 2026-11-25: Capitals for the new maps, UK nations
- Capitals added for France (96 prefectures), Italy (110), Spain (50), South Africa (9) and Indonesia (33, including Banjarbaru, the new capital of South Kalimantan), so Capital Hunt and Capital Quiz now work on those maps.
- New "UK nations" map (England, Scotland, Wales, Northern Ireland with London, Edinburgh, Cardiff and Belfast), built by merging the council areas. The UK council map now groups areas by nation (Name Them All lists them under England, Scotland, Wales and Northern Ireland). UK council areas have no capitals; capital modes point to UK nations instead.
- Fixed misspelled or outdated names in the source data (for example Meurthe-et-Moselle, Crotone, Aosta, Bolzano, Papua Barat, Girona, Lleida, A Coruña, Rhondda Cynon Taf).
- Files: js/features/content.js, data/adm/SOURCE.md
- Unfinished: nothing. (Capital Hunt now says "Click the region whose capital is…" on states and provinces maps.)

## 2026-11-25: Phone hints behind one "?"
- On phones the Pin-mode hint buttons now sit behind one small gold "?" next to Skip, opening as a small panel. The question line is one line (name, score, timer, Skip, ?); the strip went from 172 px to 94 px tall.
- Files: js/features/hud.js, css/slim.css
- Unfinished: nothing.

## 2026-11-25: Ambient music is the default again
- Music style now defaults to Ambient (anyone left on Upbeat from the old default is moved back once). Upbeat and Chill stay as options.
- Three new ambient variations in the same slow pad style, warmer and more hopeful (D major, F major and G major progressions), rotating with the original each cycle on menus. Soft chimes now and then; no drums or beats. In games the pad still follows the region.
- Files: js/sound/ambience.js
- Unfinished: not yet heard by a person.

## 2026-11-25: Phase 5, new content
- Physical Geography (Earth & History, green accent): pick Mixed, Rivers, Mountains, Deserts, Seas or Lakes; a feature lights up on the map (glowing river, filled lake, pulsing ring) and you name it from four. Wrong options for rivers come from at least about 900 km away, so connected river sections never compete.
- Big Cities (Earth & History, amber accent): the 10 biggest cities of a region appear as unlabeled dots; click the one named.
- Time Zones (Earth & History, violet accent): "It is 09:00 in Ouagadougou, what time is it in Muscat?" and "What is the time zone in X today?", using each capital's real offset today (daylight saving included), with the time zone bands from tz.json shaded on the map.
- More country maps: UK counties and council areas (232), France departments (96), Italy provinces (110), Spain provinces (50), South Africa provinces (9) and Indonesia provinces (33), from Natural Earth (public domain). Each loads only when picked; region cards show the country outline until then. Capital modes are not offered for these maps yet.
- Files: js/features/content.js (new), data/adm/*.topo.json and data/adm/SOURCE.md (new), js/features/lazy.js, css/features.css, index.html, ROADMAP.md, CLAUDE.md
- Unfinished: no capitals for the new maps; the UK map is counties (no nation or region grouping); the Indonesia map predates the 2022 Papua splits; Spain's two Canary Islands provinces are left out so the map fits.

## 2026-11-25: Phase 4, faster first load and wording sweep
- Faster first load: state/province maps (admin.json and adminfo.json, about 290 KB) now load only when a states map is opened or played, and time zones (tz.json, about 120 KB) only when the time zone layer is turned on. Startup fetches about 410 KB less. Region pickers start the download as soon as they open, and a short "Loading the … map" note shows if a game has to wait.
- Wording: visible text now uses American spelling throughout (color, neighbors, practice, favorite, traveler, center), including country facts. Button labels aligned: Name It uses "Check" like other typed answers, the results button "Achievements" is now "Progress" to match the home screen, and the event card closes with "Close".
- Files: js/features/lazy.js (new), js/boot.js, index.html, data/info.json, js/explore.js, js/extras.js, js/progress.js, js/settings-history.js, js/menu/menu.js, js/modes/name-it.js, js/game/results.js, js/features/app.js, js/features/modes-new.js, js/features/polish.js, ROADMAP.md
- Unfinished: the offline cache still downloads the states data in the background after the first visit, so offline play keeps working.

## 2026-11-25: Phase 3, fact check
- Capitals: all 197 checked; already current (for example Gitega for Burundi, Astana, Kyiv, Eswatini, Türkiye), so none changed.
- Populations: 215 updated from 2019 figures to World Bank 2024 data (for example India 1.45 billion, China 1.41 billion, United States 340 million, Nigeria 233 million, Japan 124 million).
- Economy (GDP, used by Higher or Lower, Compare and trivia): 208 updated to World Bank 2024 data.
- Facts fixed: Japan (Tokyo is "one of the largest" metro areas; UN 2025 figures now rank Jakarta first), Panama (sunrise over the Pacific and sunset over the Atlantic is possible there, no longer called "the only place"), Portugal ("older than Rome" replaced with "one of the oldest cities in Western Europe"). The other 158 facts with rankings or records were checked and kept.
- Files: data/info.json
- Unfinished: Taiwan, Vatican City and a few territories have no World Bank figures and keep older numbers; capital-city populations were not updated.

## 2026-11-25: Phase 2, bug check
- Started every mode once (40 modes plus Settings, Passport, Progress, Career and Stats) with the self-test in a real browser: all loaded, no console errors.
- Fixed: the new music sequencer could try to play every missed note at once after the audio clock jumped ahead (for example after a laptop wakes from sleep). It now skips missed notes. No design changes.
- Files: js/sound/ambience.js
- Unfinished: nothing; a later headless (no-window) run also passed with 40 modes and no errors.

## 2026-11-25: Phase 1, feedback fixes
- Slimmer UI: about 25-30% less padding, smaller buttons, chips, panels and type, thinner lines and lighter shadows (new css/slim.css, loaded last). Same colours. The globe is bigger on the home and category screens.
- In-game question bar is now one slim strip along the top edge (flag, name, score and timer inline). Answer buttons sit in one row, the map is fitted below the strip, it fades to 40% while you drag or zoom, and the "–" button collapses it to a small pill. On phones the hints scroll in one line. Fixed the logo being hidden on the in-game Terra button on phones.
- Music: new Music style setting (Upbeat / Chill / Ambient / Off) replaces the on/off switch. Upbeat is the default: 4 light, warm loops (plucks, soft bass, gentle kick and hats) that rotate every 8 bars. Chill has 2 soft electric-piano loops. Ambient is the original pad, unchanged.
- Files: css/slim.css (new), js/features/hud.js (new), js/sound/ambience.js, js/map.js, js/globe.js, js/menu/categories.js, index.html
- Unfinished: the new music has not been heard by a person yet, so levels may need a nudge; on phones the strip is still about 4 lines tall in Pin modes because of the hint buttons.

## 2026-11-25: Online plans stored
- Added PLANNED.md with an "Online (later)" section: GitHub Pages hosting then a short .io-style domain, live join-code rooms, weekly Daily leaderboard, friend ghost races, classroom mode, App Store / Google Play via Capacitor. Plan only, nothing built.
- Files: PLANNED.md (new), CHANGELOG.md
- Unfinished: all of it.

## 2026-11-24: Space mode prototype (Earth and Moon)
- New "Space" pill on the home screen. A 3D Earth appears exactly over the home globe (same place, size, turn and shading), then the camera pulls back in one move to Earth and the real Moon: its position, distance, phase and the sunlight are for right now (Astronomy Engine), with its orbit for the next month drawn as a soft line.
- Click the Moon to fly there with a fact card; drag to look around; scroll to zoom; True scale toggle; Back (or Esc) zooms back into the home globe. three.js and Astronomy Engine load only when Space is opened.
- Files: js/features/space.js (new), css/features.css, index.html
- Unfinished: on small windows the Moon close-up can sit partly under the fact card; the Moon has no surface texture yet; the solar system, stars and Milky Way levels and the quizzes aren't built; not checked on a phone; the headless bug check wasn't rerun after this change.
## 2026-11-24: Space mode research
- Researched how to build Space mode and wrote it up in research/space-mode.md: three.js (loaded only for Space mode), one small scene per zoom level instead of one giant scene, Astronomy Engine (MIT) for real planet/Moon positions and phases, d3-celestial data (BSD-3) for stars, constellations and the Milky Way outline, a small HYG (CC BY-SA 4.0) slice for nearby stars, optional Gaia and Solar System Scope images. Includes licenses, risks and a build order.
- Files: research/space-mode.md (new), ROADMAP.md, CHANGELOG.md
- Unfinished: nothing built; licenses for the optional images should be confirmed on their official pages before use.

## 2026-11-24: Space mode planned
- Added a "Space mode (Astronomy)" section to ROADMAP.md: one continuous zoom from the home globe out through Earth and Moon, the solar system, nearby stars, constellations and the Milky Way, with a true-scale toggle, a learn layer and quizzes. Plan only, nothing built.
- Files: ROADMAP.md, CHANGELOG.md
- Unfinished: everything; first step is researching 3D options (e.g. three.js) and real star and planet data.

## 2026-11-24: Bug check
- Ran every mode once in headless Edge (40 modes plus Settings, Passport, Progress, Career and Stats), including a fast click before the first question appears. All loaded; the only real error was in Hot & Cold.
- Fixed: in Hot & Cold, clicking the map in the first half-second, before the question appeared, threw an error. Those early clicks are now ignored. No design changes.
- Added tests/selftest.html, the smoke test used for this. It can be run again any time.
- Files: js/extras.js, tests/selftest.html (new), CLAUDE.md
- Unfinished: the test only starts each mode and answers once; it doesn't play full rounds.
## 2026-11-24: Pin globe logo
- The logo is now the Pin globe (option 3); the name stays Terra Atlas. It's the app icon, the browser-tab icon, and the mark on the in-game Terra button and next to the name on the home screen.
- The little globe inside the pin really spins: hover to speed it up, drag to spin it. Settings > "Spinning logo" turns it off. The big title globe still spins and drags as before, and now coasts a little less after a flick.
- Files: icons/icon.svg, icons/icon-192.png, icons/icon-512.png, js/features/brand.js (new), css/features.css, index.html, js/globe.js, ROADMAP.md
- Unfinished: nothing.

## 2026-11-24: Name and logo options
- Made mockups/name-logo-options.html: 6 logo marks (Orbit globe, Compass T, Pin globe, Passport stamp, Folded map, Engraved meridians), each shown as an app icon, beside the name and at tab size, plus 6 name ideas. It isn't loaded by the game.
- Files: mockups/name-logo-options.html (new)
- Unfinished: Still to do: pick a name and logo; then the icons, title screen and manifest get updated.

## 2026-11-24: Roadmap build-out
- Polish: first-time tips with a "?" button, real pause (P or Esc), Oops undo after a misclick, facts after first-try answers, Easy/Normal/Hard difficulty, separate effects and music volume, vibration on phones, smarter wrong choices, forgiving spelling in Name Them All, bigger click areas around islands, momentum on the globe and map, clearer recap with Replay mistakes, Daily streak calendar, Speed Round timer ring and photo finish, Weak Spots as a mixed round, music that follows the region, new keyboard keys, phone layout fixes.
- New modes: Border Run, Odd One Out, Shape Zoom, Higher or Lower, Satellite Guess, Connect the Capitals, Blind Mode, Country Builder, Hot Seat, Zen, Smart Review, Compare, Border Stories, Memory Tricks, Mini-Docs. Boss stages get twists, Career shows a flight path, Lessons and Mini-Docs get letterbox bars, Explore gets arrow/WASD keys.
- Around the game: installable app and offline play (manifest, service worker, icons), Daily share card, challenge links, feedback notes, seasonal events, My stats, backup and restore.
- Files: js/features/polish.js, js/features/modes-new.js, js/features/app.js, css/features.css, sw.js, manifest.webmanifest, icons/ (all new); small edits in index.html, js/game/engine.js, js/game/results.js, js/modes/pin.js, js/modes/capital-quiz.js, js/map.js, js/globe.js, js/extras.js, js/progress.js, js/settings-history.js, js/sound/tones.js, js/sound/ambience.js, .claude/serve.ps1
- Unfinished: online rooms, leaderboard, ghost races and classroom mode (need a server); more regional maps (need boundary data); final name and logo (placeholder icon for now); App Store (later). Explore has keys and momentum but no 3D camera. Satellite Guess uses a stylised view, not real photos. Not yet played by a real person on a phone.

## 2026-11-24: Restyle decided
- Picked option 1: keep the current look. Marked done in ROADMAP.md.
- Files: ROADMAP.md, CHANGELOG.md
- Unfinished: nothing.

## 2026-11-24: New plans and restyle mockup
- Added to ROADMAP.md (plan only, nothing built): 9 new features, 15 polish items, 10 "around the game" items, and a "Later" note for App Store and Google Play. Items the game already partly has are written as upgrades: Weak Spots mode, the 12 country-region maps (US, Canada, Mexico and more), challenge codes, and some keyboard keys.
- Made mockups/restyle-options.html: 6 dark-family looks for the menu and a game screen, side by side. It isn't loaded by the game.
- Files: ROADMAP.md, mockups/restyle-options.html (new)
- Unfinished: no restyle option picked yet; none of the new items are built.

## 2026-11-24: Changelog habit
- Added the changelog rule and the "summary for Claude" command to CLAUDE.md, and started this file.
- Files: CLAUDE.md, CHANGELOG.md
- Unfinished: nothing.

## 2026-11-24: Git set up
- Installed Git and made the first commit, so any change can be undone.
- Files: .gitignore (new), whole project committed
- Unfinished: nothing is pushed online; the repo is only on this PC.

## 2026-11-24: Project split and docs
- Split index.html into 11 CSS files (css/) and 21 JS files (js/menu, js/game, js/modes, js/sound). Looks and plays the same.
- Added a file map, working rules and the preview command to CLAUDE.md, and copied the plan into ROADMAP.md.
- Added a small PowerShell preview server, since this PC has no Python or Node.
- Files: index.html, css/*, js/*, CLAUDE.md, ROADMAP.md, .claude/serve.ps1, .claude/launch.json
- Unfinished: extras.js, settings-history.js and progress.js are still large; splitting them further would mean renaming their shared helpers.

## 2026-11-24: Softer whoosh
- Made the drag whoosh about 4x quieter, lower pitched, gentler to start and about twice as quick to fade. Ambient pad unchanged.
- Files: js/sound/ambience.js (was index.html)
- Unfinished: not yet checked by ear.
