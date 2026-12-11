# VoltLane — electric-first planning for mixed truck fleets

**ESCP Business School · Bachelor in Management · Digital Transformation (Dr. David M. Lehmann) · Berlin, 2026**
**Team (Group C7):** Bilegsain Khugjilt · Noélie Girardot Chaffard · Minghongyu (Echo) Li · Angilbert · Yasha · Zack

[![Build, test and publish](https://github.com/bilegsainkhugjilt-sketch/ESCP-2627DT-C7/actions/workflows/ci.yml/badge.svg)](https://github.com/bilegsainkhugjilt-sketch/ESCP-2627DT-C7/actions/workflows/ci.yml)

VoltLane is a prototype web app for **dispatchers at trucking companies that run diesel and electric trucks side by side**. It estimates how far each electric truck can safely go, proposes which jobs should go electric and explains why, and fits charging around the depot and drivers' legal breaks. The dispatcher always approves or changes the plan; the head of operations reads the result in a weekly report.

**Open it in the browser, nothing to install:** [live prototype](https://bilegsainkhugjilt-sketch.github.io/ESCP-2627DT-C7/) · [Storybook (design system)](https://bilegsainkhugjilt-sketch.github.io/ESCP-2627DT-C7/storybook/). Both are rebuilt from this repository on every commit. Sign in with one of the [demo accounts](#demo-accounts).

> **Prototype only.** All trucks, jobs, chargers, drivers, accounts and figures are fictional. The app makes **no external API calls** and uses **no real data**. The "AI" is a transparent rules engine, not a trained model. Sign-in is a demonstration with two fictional accounts, not real security.

![The fleet page: a 3D depot at night with seven trucks, one selected, and its detail panel](docs/screenshots/a1-fleet-truck-selected.png)

---

## Project documents

| File | What it contains |
|---|---|
| [`evidence.md`](evidence.md) | Key insights from user research: 29 evidence items with sources, 5 key insights, personas, and the primary-research method |
| [`research/`](research/) | Primary research with real people: interview guide, prototype test, one note file per conversation, findings |
| [`product.md`](product.md) | Product Requirements Document: 1 Strategy · 2 Scope (10 user stories, 30 functional and 15 non-functional requirements) · 3 Structure · 4 Skeleton · 5 where each requirement is built and checked |
| [`docs/wireframes/`](docs/wireframes/) | The Skeleton wireframes for all seven screens (shown inside product.md §4). Round 1 is in [Figma](https://www.figma.com/design/rUYDqDUAa8etl3w6t6hFu9) |
| [`design.md`](design.md) | Design system: direction, principles, tokens with contrast check, components, Storybook, accessibility |
| [`architecture.md`](architecture.md) | Technology stack, component and data model, rules engine, constants, demo plan |
| [`CLAUDE.md`](CLAUDE.md) | Standing instructions for the AI coding agent (Claude Code) that builds the prototype |

---

## Run the prototype

**Requirements:** [Node.js](https://nodejs.org) 20 or newer (LTS) and npm. Tested with Node 22.

```bash
git clone https://github.com/bilegsainkhugjilt-sketch/ESCP-2627DT-C7.git
cd ESCP-2627DT-C7
npm install          # install dependencies (about 1 minute)
npm run dev          # start the app, then open the address shown (usually http://localhost:5173)
```

Without git: on GitHub choose **Code → Download ZIP**, extract it (the commands do not work inside the ZIP), open a terminal **in the extracted folder that contains `package.json`**, and run the last two commands.

### Demo accounts

The sign-in screen lists them and fills them in with one click.

| Person (fictional) | Role | Email | Password |
|---|---|---|---|
| Stefan Keller | Dispatcher: plans, approves, changes, tests disruptions | `stefan@voltlane.example` | `depot-2026` |
| Claudia Maier | Head of operations: reads everything, starts on the weekly report | `claudia@voltlane.example` | `report-2026` |

### Commands

| Command | What it does |
|---|---|
| `npm run dev` | Starts the app locally |
| `npm test` | Runs the 34 Vitest tests for the planning, charging, report, sign-in and role rules (`src/logic/__tests__`) |
| `npm run storybook` | Opens the component library / design system at http://localhost:6006 |
| `npm run build` | Type-checks and builds a static version into `dist/` |
| `npm run build-storybook` | Builds a static Storybook into `storybook-static/` |

The app keeps the plan, the signed-in user and their preferences in the browser (`localStorage`). **Reset demo** (top right, dispatcher only) restores the starting data.

---

## Screens

| | |
|---|---|
| **A0 Sign in** ![Sign-in screen](docs/screenshots/a0-sign-in.png) | **A1 Fleet: the depot** ![Fleet overview](docs/screenshots/a1-fleet-overview.png) |
| **A2 Jobs** ![Jobs list](docs/screenshots/a2-jobs.png) | **A3 Reassign with a warning** ![Reassign dialog](docs/screenshots/a3-reassign-warning.png) |
| **A6 Profile** ![Profile](docs/screenshots/a6-profile.png) | **Storybook** ![Storybook](docs/screenshots/storybook-tokens.png) |

**A3 Daily plan, the core screen:** the dispatch board (hatched = proposed, solid = approved, the line is the battery through the day) and one decision row per job with its reason.

![Daily plan](docs/screenshots/a3-daily-plan.png)

**A4 Charging** and **A5 Weekly report:**

![Charging schedule](docs/screenshots/a4-charging.png)

![Weekly report](docs/screenshots/a5-weekly-report.png)

---

## Demo script (about 4 minutes)

1. **Sign in** as the dispatcher: click *Fill in* next to Stefan, then *Sign in*. A wrong password gives one clear message.
2. **Fleet:** the depot at night with 7 fictional trucks (5 electric from 2 brands, 2 diesel). Drag to look around, swipe or scroll to slide along the row. Click a truck, or its button under the yard, to see its battery, estimated range, usable energy, today's jobs, charging and this week.
3. **Jobs:** 8 fictional jobs, sortable. Click **Generate plan**.
4. **Daily plan, the dispatch board:** one lane per truck. VoltLane proposes **7 of 8 jobs on electric trucks**. Proposed jobs are *hatched* (pencilled in); on each electric lane a line shows the battery through the day against the dashed reserve. Click a job on the board to jump to its explanation, e.g. *"E-03 can do this: needs 182 kWh, has 236 kWh above the 15% reserve, so it arrives with 28% left."* The 330 km job J-07 goes to a diesel, with the reason.
5. **Approve** J-01 and J-04: their blocks turn solid and the rows say *Approved by Stefan*.
6. **Reassign J-08 to E-03:** the dialog warns that E-03 would end below its reserve and asks you to confirm (*Assign anyway*). Trucks that cannot take the job are disabled with the reason.
7. **Test a disruption:** *New order J-09* adds a job during the day and proposes a truck for it; *Charger outage* re-plans jobs that relied on a break charge; also *Road closure on J-01* and *Cold day, −5 °C*. Approved jobs that still work stay approved.
8. **Charging:** depot charging after the last job; public charging only inside the 45-minute break. E-05's break charge ends after the driver's shift, so it is flagged with a cheaper depot alternative.
9. **Weekly report:** one sentence with the electric share of the week, four figures (electric km, toll saved, energy cost saved, CO₂ avoided) and each e-truck's use.
10. **Profile** (the name at the bottom left): the share of suggestions accepted without changes, your start screen, and what your role may do. **Sign out**, then sign in as Claudia: she lands on the weekly report, and the daily plan is read-only for her.

---

## What is real and what is not

| Part | In this prototype |
|---|---|
| Trucks, jobs, drivers, chargers, customers, history | Invented, in `src/data/` |
| Planning "AI" | Rules in `src/logic/planner.ts` that anyone can read; no language model, no machine learning |
| Range estimate | A simple formula (below), not a validated model |
| Sign-in | Two fictional accounts checked in the browser; passwords are shown on the screen on purpose |
| Maps and routing | None; routes are named, distances are given |
| Network | None. Fonts, the 3D model and all data are bundled with the app |
| Toll rates and energy prices | Real published values, with sources in `evidence.md` |
| Research with real people | In `research/`; only conversations that actually took place are recorded there |

---

## Code structure

```text
src/
  types/domain.ts          data model (architecture.md §5)
  data/                    fictional seed data, one past week, demo accounts, constants with evidence IDs
  logic/                   range estimator, planner + re-planner, charging, KPIs, sign-in and role rules (+ tests)
  state/store.ts           app state, role rules, localStorage, Reset demo
  components/              PlanBoard, RecommendationCard (decision rows + EnergyBar), ReassignDialog, DepotYard3D,
                           heavyTruck, TruckPanel, Navigation, TopBar, basics (+ *.stories.tsx)
  pages/                   A0 SignIn, A1 FleetOverview, A2 Jobs, A3 DailyPlan, A4 Charging, A5 WeeklyReport, A6 Profile
  styles/                  tokens.css (from design.md) + app.css
docs/                      wireframes and screenshots
research/                  interview guide, prototype test, notes, findings
```

Requirement IDs from `product.md` (US-xx, FR-xx, NFR-xx) are referenced in code comments, tests and commit messages. `product.md` §5 lists, for every user story, the files that build it and the tests that check it.

---

## Assumptions in the rules engine

- Energy needed = distance × truck efficiency (kWh/km) × weather factor × load factor (1 + 0.2 × load ÷ capacity).
- Every e-truck keeps a **15% safety reserve**; a job is feasible only if the truck arrives above it.
- A 45-minute break charge adds charger power × 0.75 h (120 kW public charger → 90 kWh); at most one per truck per day.
- Weather factor: 1.00 above 8 °C, 1.05 at 1–8 °C, 1.12 at −4–0 °C, 1.18 at −5 °C and below.
- A truck can do several jobs a day if their time windows are at least 30 min apart; energy is used in driving order.
- Diesel cost comparison (assumption, not from evidence.md): 27 L/100 km over 18 t, 18 L/100 km for 7.5–12 t, 1.45 €/L.
- CO₂ avoided (assumption): the diesel litres above × 2.65 kg CO₂ per litre, tailpipe only. Emissions from generating the electricity are not counted.
- Toll saved uses the German rate for the truck's weight class (34.8 ct/km over 18 t, 17.8 ct/km for 7.5–12 t); e-trucks are toll-free until 30 June 2031.
- Energy prices: depot 0.24 €/kWh, public 0.49 €/kWh.

These are simplifications for a demo, **not a validated range model**. Sources for the numbers are in `evidence.md`.

---

## Quality checks

- **34 automated tests** (`npm test`): feasibility and the safety reserve, longest-first matching, diesel fallback, re-planning without touching approved jobs, the four disruptions, charging rules, report figures, speed (50 jobs in under 2 seconds), sign-in, role rules, preferences and Reset demo.
- **Type-checked build** (`npm run build`) with strict TypeScript.
- **Every commit is tested and built** by a GitHub workflow (`.github/workflows/ci.yml`), which also builds the Storybook.
- **Accessibility:** keyboard-operable controls, labelled form fields, a text label on every status, contrast calculated in `design.md` §3.2, a non-3D equivalent for the depot, and reduced-motion support. Storybook runs an accessibility check on every story.

## Known limits

- The interviews and prototype tests in `research/` are a small number of conversations recruited through our own contacts; they can support or contradict an insight but are not a sample of the industry.
- The range and cost figures come from simple rules and labelled assumptions.
- One depot, one day, one dispatcher at a time; nothing is shared between browsers.
- Desktop only (1280 px and wider).

---

## Credits

- 3D rendering: [three.js](https://threejs.org) with React Three Fiber. The tractor-trailers are built from simple shapes in code (`src/components/heavyTruck.ts`). The medium truck is a model from the **Kenney Car Kit** by Kenney (www.kenney.nl), licensed **CC0** (public domain); the licence file is in `src/assets/models/`.
- Fonts: Barlow and Barlow Semi Condensed (SIL Open Font License), bundled through Fontsource.

## How we used AI

The course asks for a prototype created through agentic coding. This is how we did it:

- **Briefing documents first.** `evidence.md`, `product.md`, `design.md` and `architecture.md` were drafted with Claude and checked by the team against the cited sources; `CLAUDE.md` tells the coding agent to treat them as the source of truth.
- **Prototype:** built with **Claude Code** from those documents, in small steps. Each step is built, tested and committed with the requirement IDs it implements, so the history shows which requirement led to which code.
- **Wireframes:** round 1 was generated in Figma through Claude's Figma connection and reviewed by the team; round 2 was redrawn to match what was built.
- **What AI did not do:** it did not invent research participants or quotes. The notes in `research/interviews/` are written by the team member who held the conversation.
- **Inside the app there is no AI model.** Every suggestion comes from rules that are written down in `architecture.md` §7 and tested.
