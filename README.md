# Forge & Flight

This app is two things at once:

1. **A course** — Math Runway, Physics 101, Materials 101, Engineering 101
   and Manufacturing, plus shorter 201/301/401 ladder tracks in each
   subject. Every lesson has reading, a worked example, an interactive
   bench and four check questions.
2. **The Hangar** — a sandbox where you design something and put it through
   a test. One artifact per mission goes through a brief, material and
   process selection, a reduced-order engineering check, manufacturing
   rules, a virtual test and a written tradeoff.

The teaching models are closed-form, and they're listed in
[physics-review.md](physics-review.md). This isn't a certified stress or
flight tool, and every result panel shows the list of assumptions the
solver worked from.

## The course

The audit from `scripts/curriculum-audit.mjs` counted, at its October 1,
2026 baseline, **166 lessons, 664 lesson-check questions, 172 registered
benches and 17 tracks**. The audit script regenerates those counts, and
they change as content is added.

- **Math Runway** comes first: ratios and the factor-label method, algebra
  as a design tool, powers and scientific notation, unit cancellation,
  graphs, vectors and radians. A diagnostic up front assigns only the
  topics that need review. The runway is the one track where you need four
  out of four on its checks; everything else passes at three of four. A
  quiz pass never locks or unlocks anything — every lesson stays open.
- **Physics 101** (lessons W1–W10 in the source tree) — vectors, motion,
  force, energy, momentum, structures, fluids, waves and heat, ending in a
  reference-glider lesson.
- **Materials 101** (W11–W20) — bonding, structure, processing and
  environment: how they control properties and failure. It covers phase
  diagrams, diffusion, elasticity, fracture and strengthening.
- **Engineering 101** (W21–W30) — requirements, loads, joints, tolerances,
  uncertainty, optimization and trade studies, worked as design decisions
  with margins and verification evidence.
- **Manufacturing** — machining, springback, welding, tolerances and cost,
  as its own track plus the ladder extensions.
- **Ladder tracks** — Physics, Materials, Engineering and Manufacturing at
  201, 301 and 401 level: shorter applied extensions (torque, inertia,
  spin, and onward) for topics you want to take further.

Lesson support material

- **Practice** — 163 of 166 lessons include an ungraded exercise with
  worked reasoning in Try. The three closed-book reviews have their own
  correction workflow. `src/course/lesson-practice.ts` combines 107 exercises
  from the enrichment pass with seven introductory exercises and 49
  applied exercises in `src/course/ladder-practice.ts`.
- **Enrichment** — the September 30, 2026 enrichment pass added 228 visible
  additions, 150 contextual explanations and 107 ungraded practice
  exercises across 110 lessons, placed beside the related reading or in
  "Try" with the answer behind "Answer and reasoning." The manifest in
  `docs/course-enrichment-coverage.json` maps every addition to its lesson.
- **Walkthroughs** — materials walkthroughs imported from source documents
  under `docs/lesson-sources/`, tracked in
  `docs/materials-import-manifest.json`.
- **Figures and media** — authored SVG figure sets per subject
  (`src/components/figures/`), eight short concept clips in `public/clips/`
  (stall, yield, creep, quench, resonance, gears, pitch, buckle), and a
  pack of twelve equation-driven animations in `public/learn-media/`
  (GIF, MP4 and PNG still for each), built by the Python pipeline in
  `tools/lesson-animations/`. The animations appear beside the relevant
  reading. Each opens on a still and plays on request.
- **Achievements, analytics and a capstone** — a self-assessed written
  capstone package: sections have to contain real text before they earn a
  self-score, and completion comes from the saved package, never from a
  cached flag (see `docs/capstone-evidence-followup.md`).

Course and Hangar progress stay in the browser's localStorage
(`axiom-progress` for the course, `forge-flight-v1:<mission>` for the Hangar).
The Hangar reads older `forge-flight-v1` saves until each mission is edited.
Tabs can edit different missions independently. If another tab saves the
same mission, the bench warns you. Use **Download draft** to keep a JSON
copy of your unsaved work before choosing **Load saved design**.

## The Hangar

Five missions, each a single artifact with parts, stated loads and
classroom limits:

| Mission | Parts | Notes |
| --- | --- | --- |
| Balsa glider | Wing, fuselage, tail | The drone arm opens after three distinct tested glider designs are sealed with a best reflection score of at least 70% |
| Drone arm | Arm | Bending tip load (thrust) and axial load (landing) |
| Water rocket | Fin | Gust load only — launch pressure and thrust are not simulated, and the brief says so |
| RC half-spar | Spar | Full stated span is used for standalone parts (see the audit note below) |
| Payload plate | Plate | The supplied 6 g factor is the total load factor; the 500 g payload is separate from the plate-only mass budget |

For each design you choose:

- **Material** — six in `src/forge/content/catalog.ts`: Aluminum 6061-T6,
  Nylon 6,6 (dry), printed PLA (with a × 0.6 strength knockdown standing in
  for layer bond), pultruded carbon tube, balsa and Steel 1020. The
  material numbers and their citations live in that file.
- **Process** — five, each with its own classroom manufacturing rules:
  3-axis mill (min wall 0.8 mm, hole depth 4 diameters, no undercuts),
  FDM print (min wall 1.2 mm), injection mold (min wall 1 mm, draft at
  least 1°), composite layup and sheet-metal bend. If you break a rule, you
  get a named warning or error back, not a silent failure.
- **Geometry and loads** — per part, checked by the solver.

Each seal requires the current design's analyses, a cost check, a virtual
test and a reflection of at least 30 characters. Resolve manufacturing
errors or record an override in Make. You can reflect on a failed test.
Changing only the solver fidelity or repeating a design earns no extra
credit. Older saves keep every ledger entry and count each design once.
If an unfinished test has no record of its inputs, run it again before sealing.

### The solver

`src/forge/sim/formulas.ts` is the closed-form library: axial and bending
stress, cantilever and simply-supported deflection, Euler buckling,
torsion, thermal stress, lift and drag with the finite-wing lift slope and
induced drag, static margin, Basquin fatigue life, section properties for
rectangles and tubes, safety factor and unit cost. `src/forge/sim/evaluate.ts`
runs a design through those formulas, quotes the process cost, recommends a
process and hashes its inputs, so a sealed result can be tied to the exact
design that produced it. The simulation runs in a web worker
(`src/workers/sim.worker.ts`); the bench shows the design in a three.js
viewport.

There are two fidelity levels. **L0** is the static reduced-order check.
**L1** adds a first bending-frequency estimate from the cantilever first
eigenvalue (βL = 1.875). L2 input gets rejected by the input screen rather
than faked.

`physics-review.md` is the contract for all of this: every formula, its
validity statement as shown to the learner, and the classroom constants
(CD0, Oswald efficiency, the static-margin band, the PLA knockdown). Don't
add a constant that isn't in that table or the catalog.

## Run it

Requires Node ≥ 22.6 (the test runner uses `--experimental-strip-types`).

```sh
npm install
npm run dev   # port 8092 by default (${PORT:-8092})
```

Other scripts:

```sh
npm run build        # production build, then database migrations
npm run preview      # serve the built output
npm run typecheck    # tsc --noEmit
npm run lint         # ESLint
npm test             # script suites + course and auth tests (below)
npm run check:auth   # auth invariant check
```

## Files

```
src/
├── course/               # lesson content and course logic, one module per
│                         # week (physics-w1…w10, materials-w11…w20,
│                         # engineering-w21…w30), plus math, manufacturing
│                         # and ladder tracks; catalog.ts assembles them
├── components/
│   ├── bench/            # per-lesson interactive benches
│   ├── figures/          # authored SVG figure sets per subject
│   ├── forge/            # Hangar bench, 3D viewport, result summary
│   ├── lesson-view.tsx, quiz.tsx, diagnostic.tsx, calculator.tsx, …
├── forge/
│   ├── content/catalog.ts  # materials, processes + rules, missions
│   ├── sim/              # formulas, evaluation, input validation, hashing
│   └── store.ts          # persisted Hangar state
├── workers/sim.worker.ts # simulation web worker
├── routes/               # home (Hangar), learn/ tracks and lessons,
│                         # diagnostic, job, mission pages
├── lib/auth/, lib/app-data/   # builder scaffold (below)
scripts/                  # curriculum audit, browser acceptance suites,
                          # enrichment/import tooling, launcher and preview
tools/lesson-animations/  # Python pipeline for the learn-media pack
docs/                     # audits, coverage manifests, editorial passes
physics-review.md         # the formula and constants contract
public/clips/, public/learn-media/   # lesson video and animation assets
```

## Checks

`npm test` runs the Node suites under `scripts/` and the TypeScript tests
listed in `package.json`. The curriculum audit workflow also discovers
the full set of course and Hangar tests under `src/course/` and
`src/forge/`.

With the app running locally and Playwright Chromium installed, run these
checks for the media players, closed-book reviews and Hangar progress. Set
`ACCEPTANCE_URL` if the app uses a different loopback port from 8092.

```sh
node --experimental-strip-types scripts/browser-lesson-media.mjs
node --experimental-strip-types scripts/browser-mastery-corrections.mjs
node scripts/browser-hangar-progress.mjs
```

Five GitHub Actions workflows run browser-level regressions against the
built app:

- **Curriculum verification audit** — regenerates the lesson/bench/track
  inventory and screens it.
- **Curveread desktop regression** — curve-reading lesson checks.
- **Lesson clarity regression** — the lesson-givens suite.
- **Manuscript editorial regression** — manuscript edits and multi-tab Hangar progress.
- **Scientific consistency desktop** — cross-lesson consistency of stated
  values and formulas.

The audit's own verdict is worth quoting directly: the October 2026 hangar
audit (`docs/hangar-curriculum-audit.md`) is marked **NOT CERTIFIED** — it's
an editorial pass plus independent closed-form checks of the documented beam
idealizations and an inventory of everything else, not a scientific
correctness certification, and not a safety, airworthiness or manufacturing
approval. That distinction is the house style here: the docs say exactly
what each check does and doesn't establish.

## Scaffold

The repository also carries the Grok App Builder scaffold it was exported
from: Better Auth wiring in `src/lib/auth/` (schema in
`migrations/auth/0001_auth.sql`, applied to Postgres when `DATABASE_URL` is
set, with a local PGLite fallback), per-user app-data helpers in
`src/lib/app-data/`, and the dev launcher / preview / PWA tooling in
`scripts/`. The course and the Hangar run entirely client-side and don't
need the database.
