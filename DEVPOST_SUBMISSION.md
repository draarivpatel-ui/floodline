# FloodLine Devpost submission

Paste-ready copy for the Devpost form. Every number below comes from the project's own
model on December 3, 2026 and can be re-checked in the app or with `npm test`. Nothing here
describes a forecast, a real city, or a deployed service.

- Live demo: <https://aariv.xyz/floodline/>
- Source code: <https://github.com/draarivpatel-ui/floodline>
- Tagline: Practice the flood decision before the water arrives

Before you paste this, four things still have to happen outside this file.

1. Push `main` and redeploy, so the live demo and the code link show the build described here.
2. Re-record the demo walkthrough. The recorded narration and the rendered video predate the
   storm tiers, the mitigation comparator, the cutoff timeline and the buddy card, and the
   audio still quotes an older test count. The narration text in `video/narration.txt` is
   current. Add the video link once the new recording is uploaded.
3. Read the "Honest scope" section once more against the form's own rules.
4. Read the Inspiration and What we learned sections and add, in your own words, what
   prompted the project and what you took away from it.

## Inspiration

Flood safety advice is short and easy to repeat. Do not drive into flood water. The hard
part is the decision before that. Which road is still dry when the storm peaks, when a
neighborhood loses its safe departure window, and who calls the neighbor who cannot drive.
Those questions are hard to rehearse, because real storms are dangerous and real data are
messy.

The stake is real. The National Weather Service, citing the Centers for Disease Control and
Prevention, reports that over half of all flood-related drownings occur when a vehicle is
driven into hazardous flood water
(<https://www.weather.gov/safety/flood-turn-around-dont-drown>).

FloodLine exists so a class or a family can practice the decision on a storm that is clearly
fake. The water rises on a clock. Roads close and later reopen. The cost of waiting becomes
visible, and nobody has to stand in a real flood to learn it.

## What it does

FloodLine is an offline training workbench for flood-evacuation reasoning on a fictional
basin. You pick one of three invented places (Bayou School District, Coastal Delta Town, or
Impervious Urban Core), a starting point, and a travel mode, then run the storm clock from
minute 0 to 360.

The page opens on the problem, with its two questions printed above the workbench. A
Run 30s Judge Demo button sits beside that problem statement. In half a minute it scrubs
the active basin through its decision point, departure deadline, peak, reopening and
drained tail, then fills a live proof card with values recomputed by the hydrology,
routing, cutoff and mitigation engines. The workbench has seven parts.

- A hydrograph built from rainfall pulses, TR-55 curve-number runoff, and a triangular
  unit-volume kernel.
- A stage curve from Manning's equation, solved by bisection for a trapezoidal channel.
- Two routes side by side. The amber shortest path is dry or wet at the current minute. The
  "verified dry modeled trip" is checked across the whole traversal window, not just the
  snapshot.
- An evacuation cutoff timeline and alert matrix with each zone's first failed and last safe
  departure minute.
- A storm-tier mitigation comparator. Five invented interventions are compared at the run's
  own peak on peak stage drop, passable road-km kept, stranded zones avoided, cutoff
  extension, and households avoided per million dollars.
- A neighborhood buddy check-in that pairs zones and prints who calls whom, and by when, in
  English or Spanish.
- Signed JSON, CSV, and Markdown briefs with SHA-256 tamper detection, and a `#flood=`
  bookmark that replays the whole scenario.

In the Bayou School District at storm minute 75, the channel reads 2.09 m against a 2.06 m
bankfull. The amber shortest route from Cypress School crosses the Canal Underpass, which is
already under 0.79 m of water. The green modeled detour keeps 59 cm of clearance, but the
model puts the road closure at storm minute 84.7 and the departure cutoff at 80.6, so the
answer to "when is it too late" is printed on the page.

Every screen labels the model as a teaching artifact. FloodLine issues no forecasts,
warnings, or evacuation orders.

## How we built it

FloodLine is plain HTML, CSS, and browser ES modules with no dependencies and no build step.
Node runs only the local server and the tests.

The model is split into small pure modules.

- `hydrology.js` partitions each rainfall bin with the TR-55 curve-number relations,
  converts runoff to a volume over the watershed area, and spreads it through a triangular
  lag kernel, so the discharged volume matches the runoff volume up to a floating-point
  residual. Stage comes from inverting Manning's equation.
- `routing.js` keeps three computations apart. One is a snapshot shortest path. One is a trip
  whose legs are checked wet or dry across the whole crossing window. One is a
  departure-window scan.
- `timeline.js` runs an earliest-arrival search for every departure minute and tracks each
  road as a set of wet intervals, so a road that floods and later drains can carry a later
  departure.
- `mitigation.js` scales the storm across tiers and compares five interventions at the run's
  own peak minute.
- `buddy.js` and `card.js` build the bilingual buddy card and family go-card.
- `brief.js`, `exports.js`, and `sha256.js` produce signed briefs, CSV and GeoJSON exports,
  and a pure-JavaScript SHA-256, so verification works without Web Crypto.

Two published sources anchor the model layer. The TR-55 curve-number relations and the
connected-impervious blend toward curve number 98 come from
<https://www.nrc.gov/docs/ML1421/ML14219A437.pdf>, and Manning's equation in SI form comes
from <https://pubs.usgs.gov/of/1988/0707/report.pdf>. The flooded extent on the map is not
from either source. It is a horizontal synthetic surface at the computed stage, and the page
says so.

A scoped service worker precaches the shell, so the workbench runs offline after one first
load. The page sends no data anywhere.

## Challenges we ran into

Each of these is a real fix in the commit history.

- **A route that is dry now can flood mid-trip.** The first version treated a snapshot path
  as a safe trip. The fix checks every leg across its actual crossing window. A test named
  "chosen path can be dry in the snapshot but wet before completing the trip" pins the case,
  and the departure-scan paths are walked leg by leg against the first wet minute in all
  three basins and both travel modes.
- **The cutoff matrix ignored the storm tier.** The matrix was computed from the unscaled
  storm while the comparator used the scaled one, so the two panels disagreed. The matrix now
  runs on the tier-scaled storm, so both panels answer to the same tier.
- **The exported brief printed "minute undefined".** The Markdown renderer read a field name
  the rows did not have. The fix corrected the field and added a test on the rendered text.
- **The comparator note printed "strands undefined of 3 zones".** The baseline run keeps its
  stranded zones in a list, and the note read a count field that only the per-intervention
  rows carry. The note now counts the list, and the browser check asserts the real count.
- **CSV exports could carry a formula.** Spreadsheet programs evaluate cells that start with
  `=`, `+`, `-`, or `@`. The export guard also catches invisible characters placed before
  those symbols, and tests cover it against formula-like prefixes, including fullwidth
  Unicode look-alikes.

## Accomplishments that we're proud of

- 502 tests pass with 0 failures (Node 26.8.1, December 3, 2026), and the page carries nine
  in-page self-tests that re-check the same invariants in the browser.
- Three route ideas are modeled and labeled separately, so a snapshot path is never presented
  as a safe trip.
- Streets reopen. At the 50-yr tier in the default basin, all three zones are cut in the
  second hour, with first failed departures at minutes 80, 81 and 96. Departures verify dry
  again from minutes 122, 135 and 139, inside the third hour, and the matrix shows it.
- The comparator reports an intervention that buys nothing. In the default basin, the
  critical culvert elevation (an invented cost of `$3.1M`) shows zero stage drop and saves no
  zone at the 50-yr, 100-yr, and 500-yr tiers. The table shows that result instead of hiding
  it.
- The go-card and buddy card print on one sheet in English or Spanish, and copy as plain
  text for a message.
- Signed briefs and a scenario bookmark make a run reproducible.

## What we learned

A model earns trust by naming what it is not. FloodLine is not a forecast, not a design
storm, not a surveyed floodplain, and not a reroute planner. Putting those lines in the page
and the README made the project better, because it forced every number to have a stated
basis.

The comparator also has to be allowed to look unflattering. At the 50-yr tier in the default
basin, four of the five interventions keep every zone connected. The cheapest, the `$2.6M`
combined package, also lowers peak stage the most (0.56 m) and reports the most households
avoided per million dollars (36.9). At the 500-yr tier no intervention keeps a zone
connected, and the largest cutoff extension any package buys is 11.2 minutes. Those
household counts and costs are invented constants, and the comparison is still the most
useful thing on the page.

## What's next for FloodLine

- A narrated walkthrough built around the second act, with the mitigation comparator under a
  budget cap, a street that reopens on the cutoff strip, and the buddy card in Spanish.
- A reroute search that can wait and go, instead of only reporting whether one chosen route
  stays dry.
- A teacher packet with a lesson plan and a printable worksheet. The teaching mode stays
  synthetic.

## Verification

These values are visible in the app without changing any setting, unless a step is listed.

| What you see | Value | How to see it |
| --- | --- | --- |
| Channel stage at minute 75 | 2.09 m against a 2.06 m bankfull | Open the app (Bayou School District is the default) |
| Clearance on the dry modeled route | 59 cm | Read the verdict card |
| Water on the Canal Underpass | 79 cm, on the amber shortest route | Read the "worst shortcut depth" row |
| Modeled road closure | storm minute 84.7 | Read the verdict card |
| Departure cutoff by car | storm minute 80.6 | Read the "leave by" row |
| Departure cutoff on foot | storm minute 64.1 | Switch travel mode to "On foot" |
| Peak stage | 3.10 m at storm minute 101 | Press "Peak" |
| Zones cut, 50-yr tier | Cypress School 81, Willow Homes 80, Terrace Homes 96 | Scroll to the cutoff timeline |
| Zones dry again, 50-yr tier | Cypress School 135, Willow Homes 139, Terrace Homes 122 | Scroll to the cutoff timeline |
| Baseline at its peak, 50-yr tier | 2 of 3 zones stranded, 7.02 of 11.41 km of road passable | Read the line under the comparator |
| Best intervention per dollar, 50-yr tier | Combined low-cost package, `$2.6M`, 36.9 households per `$1M` | Scroll to the comparator |
| Automated tests | 502 pass, 0 fail | Run `npm test` |

## Honest scope

The basin, places, roads, storm, tiers, household counts, and costs are invented. Tier names
are planning-model labels, not design return periods. The overtopping rule and the map's
flood spread are illustrative. Travel speeds are fixed comparison constants, not road-speed
estimates. FloodLine does not search for a better plan when the chosen route floods mid-trip.
Exported GeoJSON sits near Null Island and is marked synthetic. Never use it for navigation,
and never enter floodwater.

## Built with

JavaScript (ES modules), HTML, CSS, SVG, a service worker, and an in-repo SHA-256.
Node.js runs the local server and the built-in test runner. There are no packages, no API
keys, and no runtime network requests.

## AI tools used

Coding assistants were used while building, testing, and reviewing this project. The app
makes no model calls and sends no data anywhere.
