# FloodLine

FloodLine is a small, offline, dependency-free training workbench for flood-evacuation
reasoning. It is citable through canonical, OpenGraph, and educational JSON-LD metadata while keeping the project's deliberate noindex policy. It lets a class or a family watch a synthetic storm raise water in a fictional
basin, compare a shortest route against a route that stays dry, weigh five invented
mitigation interventions across severity tiers, see when each neighborhood's verified
departure window closes and reopens, pair zones into a mutual-aid buddy plan, and print
bilingual (English/Spanish) go-cards and buddy cards.
Everything on screen is a teaching artifact: the basin, the places, the roads, the storm,
the tiers, the household counts, and the intervention costs are invented, and the app
issues no forecasts, warnings, or evacuation orders.

It exists so a class or a family can rehearse two questions: when is it too late to leave,
and which way stays dry? The basin is invented, but the stake is real. The National Weather
Service, citing the Centers for Disease Control and Prevention, reports that over half of
all flood-related drownings occur when a vehicle is driven into hazardous flood water
(<https://www.weather.gov/safety/flood-turn-around-dont-drown>).

The first screen also carries a Run 30s Judge Demo control. It uses the active basin and
advances the real hydrology, routing, cutoff and mitigation engines through a decision
point, deadline, peak, reopening and comparator proof, with every number recomputed live.

**Live demo:** [https://aariv.xyz/floodline/](https://aariv.xyz/floodline/)

**Devpost write-up:** [`DEVPOST_SUBMISSION.md`](DEVPOST_SUBMISSION.md)

## Run

```
npm start
```

serves the app at `http://127.0.0.1:4173/` (plain `node:http`, allowlisted paths only,
also handles a `/floodline/` base path).

```
npm test
```

runs the Node test suite (`node --test`). Node 20 or newer is required; there are no
package dependencies. Verified count: 502 tests ran and 502 passed on Node 26.8.1 on
December 3, 2026.

## What the model does, in plain terms

- **Rainfall to runoff.** Each entered rainfall bin is treated as a synthetic pulse that
  lands at the end of its 15-minute interval. Cumulative rainfall is partitioned into
  initial abstraction, continuing storage, and runoff excess using the TR-55 curve-number
  relations (Eq. 2-1 through 2-4) audited in
  <https://www.nrc.gov/docs/ML1421/ML14219A437.pdf>; a connected-impervious percentage is
  blended toward curve number 98 as in that document. Runoff depth (mm) is converted to a
  volume over the watershed area (mm x km² x 1000 = m³) and spread through a unit-volume
  triangular pulse kernel, producing a discharge value at every integer minute with linear
  interpolation between minutes.
- **Discharge to stage.** Stage comes from Manning's equation in SI form, audited in
  <https://pubs.usgs.gov/of/1988/0707/report.pdf>, solved by bisection for a trapezoidal
  channel; the channel keeps its own bed slope for that flow computation. The flooded
  extent is a different thing entirely: not a sloped water surface and not a flat-slope
  channel spread, but a horizontal synthetic surface at the computed stage, measured
  over one shared reference datum that every road and floor elevation in the fictional
  basin is also measured against. When discharge exceeds bankfull, that same horizontal
  stage value is used as a synthetic overtopping depth against each road's floor. This
  is an illustrative extension, not a surveyed or hydraulically modeled floodplain, and
  the map's widening spread around the channel is a stylized, capped visual rather than
  a modeled inundation boundary.
- **Roughness.** The blockage slider multiplies Manning's n by (1 + blockage). It is an
  illustrative sensitivity knob, not culvert or bridge hydraulics. "Clear drains"
  restores the clean-channel n, "permeable pavement" subtracts 8 from the curve number,
  and "raise bridge" lifts only the road segment flagged as a bridge by 0.65 m.
- **No design recurrence.** The storms are invented pulses for training; no return period
  or design-storm status is established or claimed.
- **Routing.** Three different route computations are shown and should not be conflated:
  (1) a snapshot Dijkstra shortest path at the scrubbed minute, drawn as the amber dashed
  "shortest route"; (2) a dry-at-this-instant shortest path whose chosen legs are then
  checked for wetness across the actual traversal window, which is what "verified dry
  modeled trip" means; (3) a best initial continuous-window departure cutoff computed over
  all routes that open dry at minute zero, reported in the metrics as the departure
  window. A route that is dry in a snapshot can still flood mid-trip, and the UI says so.
  What the workbench does not do is search for a better plan when the chosen shortest
  path floods mid-trip: it does not explore wait-and-go departures or routes that reopen
  later; the departure-window metrics are the closest thing to a reroute search it
  performs. Travel speeds are fixed model constants for comparing scenarios (80 m/min
  on foot, 400 m/min by car), not road-speed estimates.
- **Cutoff timeline.** Separate from the snapshot routing above, the timeline panel runs
  an earliest-arrival search per departure minute: every road is tracked as a set of
  wet intervals, so a road that floods and later drains can carry a later departure.
  A trip is flagged feasible only when every leg stays dry for its whole crossing window;
  the flag is conservative (it does not explore waiting mid-trip) but never optimistic.
  The alert matrix reports each zone's first failed and last safe departure minute plus
  an hour-by-hour dry/cut strip, which is where pre-evacuation alerts would have to land.
- **Storm tiers and interventions.** Four named tiers scale the invented storm's rain
  bins (10-yr, 50-yr, 100-yr, 500-yr labels are planning-model names, not design return
  periods) and a slider covers a custom scale. Five deterministic interventions
  (permeable pavement and bioswales, retention basin expansion, culvert elevation,
  floodwall and pump station, and a combined low-cost package) are compared against the
  baseline at each run's own peak minute: peak stage drop, passable road-km preserved,
  stranded-zone reduction, cutoff extension, and households avoided per million dollars.
  Costs, household counts, and the 0.30 m vehicle impassability reference are disclosed
  invented unit rates; every intervention is checked to be non-worsening.
- **Neighborhood buddy check-in.** The buddy panel pairs each vulnerable zone with one
  other zone (nearest by map distance, editable per row) and reads each zone's first-cut
  and last-safe minutes straight off the live cutoff matrix. The buddy card renders one
  checklist block per pair in English or Spanish: who calls whom first (the longer-window
  zone calls the earlier-cut one), the call-by minute before each zone's first failed
  departure, the shelter-in-place fallback when a zone has no verified dry departure, and
  the invented household counts. A plain-text export copies clean into SMS or WhatsApp
  and the dialog prints on one sheet.
- **Methodology and lessons drawer.** A collapsed panel under the workbench states the
  SCS curve-number accounting, the triangular lag kernel, the Manning inversion, the
  road-overtopping rule, the minute-scanned departure feasibility, and the disclosed
  invented constants, then lists what the exercise is meant to teach: alerts must beat a
  zone's first cut minute, the shortest route is not the dry one, streets can reopen,
  cheap packages punch above their cost, and a buddy plan turns the matrix into people.
- **Signed brief and bookmarking.** The brief panel exports a signed JSON/CSV/Markdown
  resilience brief: the payload is canonically serialized and hashed with a built-in
  SHA-256, so a pasted document can be re-verified in-page and any edit fails the check.
  A bookmark button encodes the whole scenario (preset, edits, mitigations, tier, mode,
  minute, budget) into a `#flood=` URL fragment that replays on load.
- **Volume bookkeeping.** The exported CSV carries the full simulated hydrograph,
  including the tail beyond the 360-minute workbench horizon, and evaluates its route
  columns at each row's own minute. It is per-minute synthetic telemetry, never
  navigation data. The metrics panel reports discharged volume against runoff volume;
  the small nonzero difference is a floating-point and trapezoid-integration residual,
  shown as the numerical tolerance it is.
- **Safety wording.** In-app references (15 cm walking, 30 cm car) are comparison depths
  for the exercise, not clearance thresholds. The National Weather Service warns never to
  enter floodwater: the 6-inch and 12-inch figures in its materials describe water that is
  already dangerous, not depths that are safe to cross. Source:
  <https://www.weather.gov/safety/flood-turn-around-dont-drown>.

## Files

- `index.html`, `styles.css`: the single-page workbench and the printable go-card. The
  wordmark stands alone in the masthead; a problem statement between the masthead and the
  safety notice states the two questions the exercise rehearses and one sourced statistic.
- `DEVPOST_SUBMISSION.md`: the Devpost write-up (inspiration, build notes, challenges,
  and the numbers a judge can re-check).
- `src/hydrology.js`, `src/routing.js`, `src/presets.js`: model, routing, and scenario data.
- `src/mitigation.js`, `src/timeline.js`: the tier/intervention comparator and the
  per-minute departure-feasibility timeline.
- `src/sha256.js`: pure-JavaScript FIPS 180-4 SHA-256 (no Web Crypto dependency).
- `src/brief.js`: signed resilience briefs, CSV/Markdown renderers, and `#flood=` hash
  bookmarking with strict decode.
- `src/selftest.js`: the in-page self-test suite behind "Run self-tests".
- `src/viz.js`: the dark survey-sheet map, the hydrograph, and the cutoff strip chart,
  drawn as SVG.
- `src/exports.js`: CSV telemetry, GeoJSON route snapshot, and a SHA-256 audit bundle with
  canonical (key-sorted, deterministic) JSON serialization.
- `src/card.js`: the bilingual go-card model, renderer, dialog localization, and plain-text export.
- `src/buddy.js`: the bilingual buddy-card model, nearest-zone pairing suggestion, and
  plain-text checklist export.
- `src/controls.js`: opt-in keyboard shortcuts (P for play, G for the go-card).
- `sw.js`: scoped service worker that precaches the local shell, including the social image, for offline use.
- `og-image.png`: local 1200x630 social-preview image referenced by the page metadata.
- `tools/serve.mjs`: the zero-dependency dev server.
- `tools/browser-check.mjs`: optional end-to-end verifier (requires Chrome and Node 22+).

## Offline and security notes

Offline use needs one first load on the same origin so the scoped service worker can
precache the shell; bump the version in `sw.js` after shell changes so the next load
refreshes the cache. The page's `connect-src 'none'` CSP blocks data network calls from
the app; the initial static file download still happens over HTTP before the worker can
serve anything.

All coordinates, place names, and road names are fictional. Exported GeoJSON is anchored
near Null Island, marked `synthetic_coordinates`, and must never be used for navigation.
