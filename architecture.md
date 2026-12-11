# architecture.md — VoltLane

**Course:** ESCP Business School, Bachelor in Management: Digital Transformation (Dr. David M. Lehmann), Berlin campus
**Team:** Bilegsain Khugjilt · Noélie Girardot Chaffard · Minghongyu (Echo) Li · Angilbert · Yasha · Zack
**Version:** v3, 11 Dec 2026 (changes: sign-in and roles, 3D depot, folder structure and data model brought in line with the code)

> Technical architecture for the VoltLane prototype. All records are fictional. No external APIs and no real data, as required by the workshop. Requirement IDs (`UN-xx`, `FR-xx`, screens `A0–A6`) refer to `product.md`; evidence IDs (`E-xx`) refer to `evidence.md`.

## 1. Architectural objective
Build a functional, desktop-first web prototype in which a dispatcher can sign in, look at the fleet, and generate, inspect, approve, override and revise electric-first job assignments for a mixed diesel/electric fleet, and in which a head of operations can read the result. Prioritise a demonstrable end-to-end workflow over production integrations.

## 2. Technology stack

| Layer | Choice | Reason |
|---|---|---|
| UI | React 19 + TypeScript | Component-based, type-safe screens and forms |
| Build | Vite | Lightweight local development and build; relative asset paths so the build runs from any folder |
| Styling | Plain CSS with CSS custom properties (`tokens.css`) | Tokens defined once in `design.md` and reused by every component, the 3D scene and Storybook |
| Fonts | Barlow and Barlow Semi Condensed via `@fontsource` | Bundled with the app, so no font is fetched from the internet |
| Component library | **Storybook** (`@storybook/react-vite`, with the accessibility add-on) | **Required by the workshop:** `design.md` must include a design system with a storybook |
| 3D depot (A1) | three.js through `@react-three/fiber`, `@react-three/drei` (camera controls, grid) and `@react-three/postprocessing` (glow) | Renders the fleet in the browser. Heavy trucks are built from simple shapes in code; the medium truck is one small CC0 model compiled into the bundle. Nothing is downloaded at run time |
| Navigation | A `page` value in app state (no router) | Seven screens, A0–A6; no URLs are needed for a single-user demo |
| State | One `useReducer` store (`state/store.ts`) | All changes go through one function, which is where role rules are enforced and what the tests exercise |
| Sign-in | Local check against two fictional accounts (`logic/auth.ts`, `data/users.ts`) | Shows roles and the sign-in flow without a server; see §10 for why this is not real security |
| Persistence | `localStorage`, with a **Reset demo** button | Plans, the signed-in user and preferences survive a page refresh; reviewers can restore the start state |
| Data | Local TypeScript seed objects | Meets the no-real-data / no-API rule |
| Planning logic | Deterministic TypeScript functions | Repeatable, explainable simulated agent workflow |
| Testing | Vitest for `src/logic/` and the store (34 tests) | Verifies the feasibility, re-planning, charging, KPI, sign-in and role rules that AI coding tools generate |
| Continuous checks | GitHub Actions (`.github/workflows/ci.yml`) | Every commit is tested and built; the app and Storybook are published to GitHub Pages |
| Deployment | Local browser (`npm run dev`); static build (`npm run build`) | No backend or cloud account needed |

## 3. Component architecture

```text
Dispatcher or head of operations (browser)
        |
        v
A0 Sign in  -->  Auth rules: check the demo account, look up what the role may do
        |
        v
React UI: A1 Fleet (3D depot + truck panel) / A2 Jobs / A3 Daily plan / A4 Charging / A5 Weekly report / A6 Profile
        |
        v
App state (one reducer): signed-in user, preferences, page, scenario,
                         assignments (proposed | approved | overridden, decided by whom)
        |      every plan-changing action is refused unless the role is "dispatcher"
        |
        +--> Range estimator: usable energy vs. energy needed per job (+ safety reserve)
        |
        +--> Planner: rank jobs -> match to feasible e-trucks first -> diesel for the rest
        |               -> attach a plain-language explanation to every proposal
        |
        +--> Charging planner: depot first; public charging only inside a 45-min driver break
        |
        +--> Scenario handling: new order / road closure / charger outage / cold day -> draft revised plan
        |
        +--> KPI calculator: approved e-km, e-km share, toll, energy and CO2 savings (sourced constants)
        |
        v
Local seed data (fictional) + one week of fictional history for the report; no network calls
```

### Traceability: component → user need → screen

| Component | User need (product.md) | Screen |
|---|---|---|
| Range estimator | UN-01 safe range with confidence | A1, A3 |
| Planner | UN-02 one plan for the mixed fleet | A3 |
| RecommendationCard (explanation + override) | UN-03 understand and override | A3 |
| Charging planner | UN-04 charging in depot time and breaks | A4 |
| Scenario engine | UN-05 re-plan quickly | A3 |
| KPI calculator | UN-06 see whether e-trucks pay off | A5 |
| 3D depot and truck panel | UN-01 (the state of each truck at a glance) | A1 |
| Auth rules and store | UN-03 (only the dispatcher decides; who decided is recorded), UN-06 (the head of operations has their own entry point) | A0, A6 |

## 4. Folder structure

```text
ESCP-2627DT-C7/
  README.md                  # install, run, test, Storybook, demo script, assumptions, AI use
  evidence.md                # key insights from research
  product.md                 # Strategy, Scope, Structure, Skeleton
  design.md                  # design system
  architecture.md            # this file
  CLAUDE.md                  # standing instructions for the coding agent
  docs/wireframes/           # Skeleton wireframes (product.md §4)
  docs/screenshots/          # screenshots of the built screens (README)
  research/                  # interview guide, prototype test, notes from real conversations
  .github/workflows/ci.yml   # test, build and publish on every commit
  .storybook/                # Storybook config
  src/
    main.tsx  App.tsx
    types/domain.ts          # Truck, Job, Driver, Charger, Assignment, Scenario, User
    data/seedData.ts         # trucks, jobs, chargers, drivers, the new order J-09 (fictional)
    data/seedHistory.ts      # one fictional past week, so the weekly report is not empty
    data/constants.ts        # toll rates, energy prices, assumptions; evidence IDs in comments
    data/users.ts            # two fictional demo accounts
    logic/range.ts           # energy needed, usable energy, estimated range
    logic/planner.ts         # plan, re-plan, approve, reassign, explanations
    logic/charging.ts        # depot and break charging, late-charge warning
    logic/kpis.ts            # plan summary and weekly report
    logic/auth.ts            # sign-in check, role permissions, acceptance share
    logic/time.ts
    logic/__tests__/         # planner.test.ts, scenarios.test.ts
    state/store.ts           # reducer, role rules, localStorage, Reset demo
    components/              # Navigation, TopBar, PlanBoard, RecommendationCard, ReassignDialog,
                             # DepotYard3D, heavyTruck, TruckPanel, ui (Button, StatusBadge, …)
    components/*.stories.tsx # one story per component state
    pages/SignIn.tsx         # A0
    pages/FleetOverview.tsx  # A1
    pages/Jobs.tsx           # A2
    pages/DailyPlan.tsx      # A3
    pages/Charging.tsx       # A4
    pages/WeeklyReport.tsx   # A5
    pages/Profile.tsx        # A6
    assets/models/           # one CC0 truck model and its licence
    styles/tokens.css  styles/app.css
```

## 5. Data model (`types/domain.ts`)

| Entity | Key fields |
|---|---|
| Truck | id, name, **brand** (mixed brands is our differentiator), powertrain (`electric` / `diesel`), weightClass (`medium` 7.5–12 t / `heavy` over 18 t), batteryKWh, socPercent, reservePercent, efficiencyKWhPerKm, capacityKg, status, driverId |
| Job | id, customer (fictional), route, distanceKm, tollRoadKm, payloadKg, stops, windowStart, windowEnd |
| Charger | id, name, kind (`depot` / `public`), powerKw, pricePerKWh |
| Driver | id, name (fictional), shiftStart, shiftEnd |
| Assignment | jobId, truckId, driverId, status (`proposed` / `approved` / `overridden`), reason, explanation, energyKWh, reserveAfterPercent, breakCharge?, acceptedDespiteWarning?, replaces?, **decidedBy?** (user id, set on approve or reassign) |
| Scenario | temperatureC, delayedJobId (road closure), chargerOutage, rushOrder (new order J-09) |
| User | id, name, role (`dispatcher` / `operations`), email, password (demo only), depot, workingHours |
| Preferences (per user, in app state) | displayName, startPage |

Seed values should stay realistic: heavy e-trucks use about **0.9–1.5 kWh/km** (E-10/ICCT: 92–150 kWh/100 km).

## 6. Data flow and user control
0. The user signs in with a demo account; the role is looked up and the start screen opens (dispatcher: Fleet; head of operations: Weekly report; or the screen saved in the profile).
1. Load seed records (or the saved state from `localStorage`) into app state.
2. Dispatcher requests a plan.
3. Planner creates *proposed* assignments with feasibility checks and explanations.
4. UI shows proposals separately from approved assignments.
5. Dispatcher approves or overrides; only then is the approved state updated, and the assignment records who decided. The same actions sent by any other role are ignored by the reducer.
6. A simulated event triggers re-planning; the changes are proposals again and need confirmation.
7. KPI calculator works only from approved assignments and history; it never invents live results.

## 7. Rules engine (illustrative, not real routing)

```ts
// Energy needed: heavier loads and colder weather use more energy (simple assumption)
const loadRatio = job.payloadKg / truck.capacityKg;
const payloadFactor = 1 + 0.2 * loadRatio;                 // assumption, documented in README
const requiredEnergy = job.distanceKm * truck.efficiencyKWhPerKm
  * scenario.weatherFactor * payloadFactor;

// Energy available above the safety reserve
const usableEnergy = truck.batteryKWh
  * (truck.socPercent - truck.reservePercent) / 100;

// Optional top-up during the legal 45-min break (Reg. 561/2006, E-21), if a charger is free
const breakTopUp = charger?.available ? charger.powerKw * 0.75 : 0;

const fitsDirectly = requiredEnergy <= usableEnergy;
const fitsWithBreakCharge = !fitsDirectly && requiredEnergy <= usableEnergy + breakTopUp;

const feasible = truck.powertrain === 'electric'
  && truck.status === 'available'
  && job.payloadKg <= truck.capacityKg
  && (fitsDirectly || fitsWithBreakCharge);
```

**Planner rule (fleet-level, KI-02):** sort jobs by distance, longest first. Give each job to the feasible e-truck that has the **smallest energy margin left above the reserve** (best fit), so short jobs don't use up e-trucks that could do long ones. Jobs no e-truck can do go to diesels. A re-plan keeps approved jobs, books them in time order, and re-plans only what is still open or no longer works (NFR-07). Every proposal carries an explanation, e.g. *"E-03 can do this: needs 182 kWh, has 236 kWh above the 15% reserve, so it arrives with 28% left."*

The simple calculation is not a validated range prediction. A production model would need full routes, elevation, charging curves, driver hours, vehicle-specific behaviour and data-quality checks.

## 8. KPI constants (`data/constants.ts`)

| Constant | Value | Source |
|---|---|---|
| Diesel toll, >18 t, Euro VI, CO₂ class 1 | 0.348 €/km | E-05 |
| Diesel toll, 7.5–12 t, Euro VI, CO₂ class 1 | 0.178 €/km | E-05 |
| E-truck toll in Germany until 30 Jun 2031 | 0 €/km | E-04 |
| Depot electricity | 0.24 €/kWh | E-22 |
| Public charging | 0.49 €/kWh | E-22 |
| Diesel consumption, heavy / medium | 27 / 18 L per 100 km | Assumption |
| Diesel price | 1.45 €/L | Assumption |
| Tailpipe CO₂ per litre of diesel | 2.65 kg | Assumption (tailpipe only; making the electricity is not counted) |

Toll savings = approved e-km on toll roads × toll rate for the truck's weight class. CO₂ avoided = approved e-km × diesel consumption of that weight class × CO₂ per litre. The report labels all savings as *estimates based on fictional data*.

## 9. Simulated agentic workflow
**Observe:** local battery, job, charger and scenario state.
**Reason:** evaluate each job's feasibility for each e-truck.
**Propose:** recommend electric assignments and charging stops, with explanations.
**Confirm:** ask the dispatcher to approve proposed changes.
**Act:** update only approved local plans.
**Re-evaluate:** rerun when a simulated disruption is triggered.

No language model runs inside the app. AI coding tools are used to build the prototype; the app itself uses transparent rules.

## 10. Quality, privacy and safety
- No customer records, driver personal data, real coordinates, live APIs or operational routing claims.
- **Sign-in is a demonstration, not security.** The two accounts are fictional, their passwords are in the source code and shown on the sign-in screen, and the check runs in the browser. It shows the flow and the roles; a real product needs a server, hashed passwords or single sign-on, and server-side permission checks.
- Role rules are applied twice: the interface hides what a role may not do, and the reducer refuses the action anyway.
- The 3D depot is an extra view, not the only one: every truck is also a button, and all its numbers are in the panel and the table. If WebGL is unavailable the page says so and the rest keeps working. Camera flights and spinning wheels are switched off for users who ask their system for reduced motion.
- Every recommendation shows its assumptions and the estimated battery reserve on arrival.
- A failed feasibility check looks clearly different and cannot be confirmed as safe automatically; overriding it requires an explicit warning.
- Approved plans and draft suggestions must always look different.
- **Reset demo** restores the seed data so reviewers can reproduce scenarios.
- Semantic labels, keyboard-operable controls and legible contrast (WCAG AA).

## 11. Demo plan and verification
1. A0: sign in as the dispatcher (the demo account can be filled in with one click).
2. A1: look around the 3D depot with 7 trucks (5 electric across 2 brands, 2 diesel) and click a truck to open its panel.
3. A2 → A3: generate a plan for the 8 jobs; e-trucks are chosen only when feasible (7 of 8 jobs).
4. A3: read why J-07 was not given to an e-truck (not enough range).
5. A3: approve some proposals, then reassign J-08 to E-03; the app warns that this is not safe and asks for confirmation.
6. A3: trigger a disruption (new order, road closure, charger outage or cold day); replacement proposals appear and need approval, approved jobs stay.
7. A4: see depot and break charging, and the warning for a charge that ends after the driver's shift.
8. A5: review the weekly report (e-km share, toll saved, energy cost vs. diesel, CO₂ avoided).
9. A6: open the profile (decisions accepted without changes), sign out, and sign in as the head of operations: the plan is now read-only.

**Automated verification:** `npm test` runs 34 tests on the rules above, including speed (50 jobs in under 2 seconds), role rules and Reset demo. `npm run build` type-checks the whole app. product.md §5 maps every requirement to the code and the test that checks it.

## 12. Future production integrations (explicitly excluded)
Truck telematics via rFMS, route and map services, real charger availability and booking, energy prices, transport management systems, real authentication (single sign-on) with server-side permissions and audit logs, and predictive battery models.
