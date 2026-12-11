# product.md — VoltLane

**Course:** ESCP Business School, Bachelor in Management: Digital Transformation (Dr. David M. Lehmann), Berlin campus
**Team:** Bilegsain Khugjilt · Noélie Girardot Chaffard · Minghongyu (Echo) Li · Angilbert · Yasha · Zack
**Version:** v3, 11 Dec 2026 (change log at the end)

> Product Requirements Document, structured on Jesse James Garrett's *Elements of User Experience*: **1 Strategy → 2 Scope → 3 Structure → 4 Skeleton**, followed by §5, which shows where each requirement is built and checked. Layer 5 (Surface: visual design) is in `design.md`; technology choices are in `architecture.md`.
> IDs used across files: `KI-xx` key insight and `E-xx` evidence (evidence.md) · `UN-xx` user need · `PO-xx` product objective · `US-xx` user story · `FR-xx` functional requirement · `NFR-xx` non-functional requirement · `A1…` screen.

---

## 1. Strategy

### 1.1 Product in one sentence
**VoltLane is a web planning tool for dispatchers at trucking companies that run diesel and electric trucks side by side. It predicts how far each electric truck can safely go, proposes which jobs go electric and explains why, and fits charging around the depot and drivers' breaks, so expensive e-trucks drive as many kilometres as they safely can.**

### 1.2 Problem statement
Electric trucks in Europe go 11–19% further than their makers state (E-10), yet fleets charge them cautiously and buy bigger batteries than they use: 58% of charging sessions start while the battery is still over half full, and the average charging cycle uses only 44% of the battery (E-13). For companies that have run e-trucks for a year or more, the main problem is no longer the truck but **planning**: route-planning restrictions are their most-cited drawback (E-16). How the fleet is planned matters a lot: in a large REWE study, swapping diesels for e-trucks one for one let e-trucks drive 32% of fleet km, while re-planning the whole fleet raised this to 54% (E-18). In Germany, where e-trucks are toll-free until 30 June 2031 and already at cost parity with diesel (E-04, E-06), each kilometre given to a diesel that an e-truck could have driven is money lost.

### 1.3 Target users

| Role | Who | Relationship to product | Source |
|---|---|---|---|
| **Primary user** | Dispatcher ("Stefan") at a regional carrier running roughly 5–50 e-trucks alongside diesels, of more than one brand | Uses VoltLane daily to build and adjust the plan | evidence.md §5 |
| **Buyer** | Head of operations / fleet manager ("Claudia") | Pays; judged on cost per km and on-time delivery; reads the weekly report | evidence.md §5 |
| Secondary (not in prototype) | Drivers | Receive the plan; affected by charging stops and breaks | — |

**Market focus:** Germany first. It is the largest e-truck market, e-trucks there are toll-free until mid-2031, and they are already at cost parity (E-01, E-04, E-06). Netherlands and France next; together with Germany they account for 74% of EU e-truck registrations (E-01).

**First use case:** regional, multi-stop distribution returning to a depot. ICCT measured the largest range surplus here (+19%, E-10), and depot charging covers most energy needs (E-22).

**Honest sizing note:** most adopters run only about 5 e-trucks today (E-26), and e-trucks are ~0.3% of all trucks (E-02). Our target group (5–50 e-trucks, mixed brands) is small now and grows as fleets scale towards 2030.

### 1.4 User needs

| ID | User need | For whom | From insight |
|---|---|---|---|
| UN-01 | Know **how far each e-truck can safely go today** with this load and weather, and **how sure** that estimate is | Dispatcher | KI-01 |
| UN-02 | Get **one plan for the whole mixed fleet**, across truck brands, that puts suitable jobs on e-trucks first | Dispatcher | KI-02 |
| UN-03 | **Understand and override** every suggestion, so he stays responsible and in control | Dispatcher | KI-03 |
| UN-04 | Have **charging fitted into depot time and legal driver breaks**, with no surprise stops | Dispatcher | KI-04 |
| UN-05 | **Re-plan quickly** when an order is added or a delivery runs late, taking remaining range into account | Dispatcher | KI-02 (E-19) |
| UN-06 | **See whether the e-trucks pay off**: e-km driven vs. possible, toll saved, energy cost vs. diesel | Head of ops | KI-05 |

### 1.5 Product objectives (business goals)

| ID | Objective | Why it matters to VoltLane |
|---|---|---|
| PO-01 | **Increase the share of fleet km driven electric** at each customer | This is the value we sell; it drives renewal and growth (we charge per e-truck) |
| PO-02 | **Earn dispatcher trust**, so suggestions get accepted rather than ignored | Expected dispatcher scepticism is a main adoption risk (E-17) |
| PO-03 | **Prove the return** to the buyer within the 90-day trial | The trial has to turn into an annual contract |
| PO-04 | **Fit into the daily routine**, so planning with VoltLane is no slower than without it | Otherwise dispatchers fall back to Excel and phone |

### 1.6 Success metrics

| Metric | Target | Linked to |
|---|---|---|
| Share of fleet km driven electric, vs. the customer's own baseline measured before VoltLane | **+20% relative** within the 90-day trial | PO-01, UN-02 |
| Electric km per e-truck per working day, vs. baseline | **+20%**, with **zero** range-related breakdowns or missed deliveries | PO-01, UN-01 |
| Share of VoltLane suggestions accepted without changes | **≥ 70%** after 4 weeks | PO-02, UN-03 |
| Time to build the next day's plan | **No more than the customer's current time** (measured in week 1) | PO-04 |
| Head of ops opens the weekly report | **At least 3 of 4 weeks** each month | PO-03, UN-06 |
| Trial → annual contract conversion | **≥ 50%** | PO-03 |

*All targets are our assumptions, to be tested in pilots. The +20% matches our pitch deck's 2028 milestone ("trucks drive 20% more electric km").*

### 1.7 Value proposition
- **For the dispatcher:** "Plan the whole fleet at once, know which jobs your e-trucks can safely do, and see why."
- **For the head of operations:** "Get your e-trucks driving as much as they safely can, and see the savings every week."

### 1.8 Positioning vs. alternatives

| Alternative | What it does well | Gap VoltLane targets |
|---|---|---|
| Excel + experience | Flexible, familiar | No range prediction; e-trucks tend to get the "safe" jobs |
| Truck makers' own tools (Volvo Range & Route, Mercedes Fleetboard, MAN) | Accurate data for their own trucks; partly free with a new truck (E-27) | One brand each; no plan for a mixed fleet |
| Route-planning software (PTV, HERE) | Route optimisation, now with e-truck profiles (E-20, E-28) | Built around routes, not around the question "which jobs should go electric?" |
| AI planning platforms (Einride) | Fleet-level planning with proven results (E-18) | Mostly sold with Einride's own trucks and transport service; less aimed at independent carriers' own dispatch |
| E-truck charging coordination (FRYTE Mobility, €5M raised) | Planning and booking of charging stops for dispatchers (E-28) | Focus on charging and booking, less on job assignment and ROI reporting |
| Telematics (Geotab, Webfleet) | Collect data, monitor battery level | Monitor rather than plan; partners and data sources for us |

**Where we differentiate:** the **e-km decision** (which jobs go electric) across **all truck brands**, combined with **explained suggestions** the dispatcher can trust and override, and a **weekly ROI report** for the buyer. Charging *booking* is not our core; we would rather partner with charging-booking platforms.
*Assumption to test:* that Einride's and FRYTE's current offers do not already cover this combination for independent mid-size carriers.

### 1.9 Constraints and scope boundaries
- **Platform:** desktop web app (dispatchers work at a desk). No mobile app in v1.
- **Prototype rules (course):** **no external APIs and no real data**. Trucks, jobs, chargers and drivers are **mock data**. The "AI" is simulated with transparent rules (e.g. a job fits if its distance, adjusted for load and temperature, plus a safety buffer is below the truck's predicted range).
- **Not in scope:** turn-by-turn navigation for drivers, live charger booking, billing, hydrogen trucks, cross-border long-haul.
- **Regulatory:** plans must respect EU driving and rest rules (Reg. 561/2006: 45-minute break after 4.5 h of driving) (E-21).

### 1.10 Key assumptions and risks (Strategy level)

| Risk | Mitigation | Evidence |
|---|---|---|
| Dispatchers ignore suggestions | Explain every suggestion; make override easy; track the acceptance rate | KI-03, E-17 |
| Range prediction wrong → stranded truck | Visible safety buffer; cautious by default; learns per truck | KI-01, E-11 |
| Target market small today (most adopters ~5 e-trucks) | Target fleets that are scaling up; validate the segment in interviews | E-02, E-26 |
| Truck makers' free tools are "good enough" | Focus on mixed-brand fleets; test in interviews (A2) | E-27 |
| Funded competitors (Einride, FRYTE, PTV) move into the same space | Differentiate on e-km decision + explainability + ROI; partner on charging | E-28 |
| Price above category norms (pitch: €180 per e-truck per month vs. typical $20–60 per vehicle) | Test willingness to pay (A4); toll savings alone justify it only for heavy trucks | E-05, E-29, evidence.md §7 |
| Toll advantage shrinks after June 2031 | Lower energy costs still favour e-trucks; EU rules still allow up to a 75% discount | E-04, E-06 |

### 1.11 Traceability (Strategy → Evidence)

| User need | Key insight | Evidence |
|---|---|---|
| UN-01 | KI-01 | E-05, E-10, E-11, E-12, E-13, E-14 |
| UN-02 | KI-02 | E-01, E-02, E-16, E-18, E-20 |
| UN-03 | KI-03 | E-17, E-20, E-25 |
| UN-04 | KI-04 | E-07, E-08, E-15, E-21, E-22, E-23 |
| UN-05 | KI-02 | E-19 |
| UN-06 | KI-05 | E-06, E-24, E-25 |

---

## 2. Scope

The prototype covers **10 user stories** across 7 screens (A0 Sign in, A1–A5, A6 Profile). Everything runs on fictional data with no external APIs (§1.9).

### 2.1 User stories and functional specifications

| # | User story | Functional requirements | Non-functional requirements | Screens |
|---|---|---|---|---|
| US-01 | As a dispatcher, I want to see each truck's battery level, estimated range and safety reserve, so I know which jobs each e-truck can safely do. *(UN-01)* | **FR-01** The system must list all trucks with brand, powertrain, weight class and status. **FR-02** For each e-truck, the system must show battery level (%), usable energy above the reserve (kWh) and estimated range (km). **FR-03** Estimated range must adjust for temperature and load. **FR-22** Selecting a truck must show, in one place, its battery, usable energy, range, driver, today's jobs with their status, its charging and its use this week. **FR-23** The fleet must be shown as a depot the dispatcher can look around (3D), and every truck must also be selectable from a plain list of buttons. | **NFR-01** Range is always labelled as an estimate. **NFR-02** Status is always shown as a text label, never by colour alone. **NFR-13** The 3D depot is never the only way to reach information: with WebGL switched off, the truck buttons, detail panel and table still work, and reduced-motion settings are respected. | A1 |
| US-02 | As a dispatcher, I want to see today's jobs with distance, load and time window, so I can judge what needs planning. *(UN-02)* | **FR-04** The system must list jobs with distance, toll-road km, payload, stops and time window. **FR-05** The dispatcher must be able to sort jobs by distance and time window. | — | A2 |
| US-03 | As a dispatcher, I want one plan for the whole mixed fleet that puts suitable jobs on e-trucks first, so the e-trucks drive as much as they safely can. *(UN-02)* | **FR-06** The system must generate a proposed plan for all jobs with one action. **FR-07** Jobs are matched longest first to the feasible e-truck with the smallest remaining margin (architecture.md §7). **FR-08** Jobs no e-truck can do go to diesel trucks. | **NFR-03** A plan for up to 50 jobs is generated in under 2 seconds. | A3 |
| US-04 | As a dispatcher, I want to see why each truck was suggested, so I can trust or question the plan. *(UN-03)* | **FR-09** Each proposal must show energy needed, energy available and battery reserve on arrival. **FR-10** Each job not given to an e-truck must show the reason (range, payload or availability). | **NFR-04** Explanations are one sentence in plain language, without technical jargon. | A3 |
| US-05 | As a dispatcher, I want to approve or change any suggestion, so I stay in control of the final plan. *(UN-03)* | **FR-11** The dispatcher must be able to approve one proposal or all of them. **FR-12** The dispatcher must be able to reassign a job to another truck. **FR-13** If a reassignment is not feasible, the system must warn and ask for explicit confirmation. | **NFR-05** Proposed and approved assignments always look different. | A3 |
| US-06 | As a dispatcher, I want charging planned in depot time and drivers' legal breaks, so charging doesn't add extra stops. *(UN-04)* | **FR-14** The system must schedule depot charging first. **FR-15** Public charging may only be planned inside a 45-minute driver break. **FR-16** The system must flag any charging that would end after the driver's shift. | **NFR-06** Break rules follow Reg. 561/2006 (45 min after 4.5 h of driving). | A4 |
| US-07 | As a dispatcher, I want to re-plan quickly when an order is added, a route is blocked or a charger fails, so the day stays on track. *(UN-05)* | **FR-17** The dispatcher must be able to trigger a simulated disruption: a new order during the day, a road closure that adds a detour, a public-charger outage, or a cold day. **FR-18** The system must draft a revised plan that again requires approval. | **NFR-07** A re-plan never changes approved assignments without confirmation. | A3, A4 |
| US-08 | As a head of operations, I want a weekly report on e-truck use and savings, so I can see whether the e-trucks pay off. *(UN-06)* | **FR-19** The report must show e-km driven, share of fleet km driven electric, and e-km possible vs. driven. **FR-20** The report must estimate toll saved using the rate for each truck's weight class. **FR-21** The report must compare energy cost with a diesel equivalent. **FR-24** The report must estimate the tailpipe CO₂ avoided on the electric km. | **NFR-08** All figures are labelled as estimates based on fictional data. | A5 |
| US-09 | As a dispatcher or head of operations, I want to sign in with my own account, so I see the screens and actions that belong to my role. *(UN-03, UN-06)* | **FR-25** The system must ask for email and password before showing any screen. **FR-26** A wrong entry must give one clear message that does not say which part was wrong. **FR-27** Only a dispatcher may generate, approve, reassign, test disruptions or reset; a head of operations may read every screen and starts on the weekly report. | **NFR-14** Accounts are fictional demo accounts, checked in the browser only; no credentials are sent or stored on a server, and the demo credentials are shown on the sign-in screen. **NFR-15** The form has labelled fields, works by keyboard, and announces its error to screen readers. | A0 |
| US-10 | As a signed-in user, I want a profile with my account, my preferences and my decisions, so the tool fits how I work and it is clear who decided what. *(UN-03)* | **FR-28** The profile must show name, role, depot and working hours, and let the user change their display name and the screen that opens after sign-in; both are saved per user. **FR-29** The user must be able to sign out from any screen; signing in again restores their preferences. **FR-30** Every approved or changed assignment must record who decided, and the profile must show the share of suggestions accepted without changes (§1.6). | — | A6, A3 |

**Requirements for the whole prototype**
- **NFR-09** No external APIs and no real data; all data comes from local seed files.
- **NFR-10** Desktop-first layout, at least 1280 px wide.
- **NFR-11** Keyboard-operable controls and WCAG AA contrast.
- **NFR-12** Plans persist in the browser; a **Reset demo** button restores the seed data.

Requirement IDs are stable: FR-22 to FR-30 and NFR-13 to NFR-15 were added in v3 (see the change log at the end), so they sit next to the story they belong to rather than in number order.

### 2.2 Content requirements

| Content | Where | Source / owner |
|---|---|---|
| 7 fictional trucks (5 electric across 2 brands, 2 diesel) | A1 | `seedData.ts` |
| 8 fictional jobs for one working day, plus one new order (J-09) for the disruption test | A2, A3 | `seedData.ts` |
| Depot and public chargers with power and price | A4 | `seedData.ts`; prices from E-22 |
| Explanation sentences (feasible, infeasible, overridden) | A3 | Text templates in `planner.ts` |
| One fictional past week of approved assignments | A5 | `seedHistory.ts` |
| Toll rates, energy prices, diesel consumption and CO₂ per litre | A5 | `constants.ts`; values from E-05, E-22; the rest are labelled assumptions |
| 2 fictional demo accounts (dispatcher, head of operations), based on the personas in evidence.md §5 | A0, A6 | `users.ts` |
| Role descriptions: what each role can and cannot do | A6 | `auth.ts` |
| Short glossary: battery level, safety reserve, usable energy, estimated range, break charge, electric share, proposed / approved | Expandable note under A1, A3 and A5 | `ui.tsx` |
| 3D truck shapes: tractor-trailer drawn in code; medium truck model from the Kenney Car Kit (CC0) | A1 | `heavyTruck.ts`, `src/assets/models/` |

### 2.3 Out of scope for the prototype
Real maps and routing, live charger booking, real authentication (single sign-on, password reset, account creation), multiple depots, driver app, billing.

## 3. Structure

### 3.1 Interaction design: daily planning flow

```mermaid
flowchart TD
    S[A0 Sign in] --> R{Role}
    R -->|Dispatcher| A[A1 Fleet overview]
    R -->|Head of operations| L
    A --> T[Select a truck: detail panel]
    A --> B[A2 Today's jobs]
    B --> C[Generate plan]
    C --> D[A3 Proposed plan with explanations]
    D --> E{Dispatcher decision}
    E -->|Approve| F[Approved plan, signed with the dispatcher's name]
    E -->|Reassign| G{Feasible?}
    G -->|Yes| F
    G -->|No| H[Warning: confirm or cancel]
    H -->|Confirm| F
    H -->|Cancel| D
    F --> I[A4 Charging schedule]
    I --> J{Disruption? new order, road closure, charger outage, cold day}
    J -->|Yes| K[Draft revised plan] --> E
    J -->|No| L[A5 Weekly report]
    L --> P[A6 Profile: preferences, decisions, sign out]
    P --> S
```

**Key interaction rules**
- Nothing is visible before sign-in (FR-25). The role decides what a person may do, not what they may see (FR-27).
- The system **proposes**; only the dispatcher **approves** (UN-03, KI-03). The head of operations can read the plan but not change it.
- Every re-plan returns to the decision step; nothing changes silently (NFR-07).
- An infeasible choice is allowed but never hidden: it needs explicit confirmation (FR-13).

### 3.2 Information architecture

**Navigation:** a left sidebar with five items in working order: *Fleet (A1) → Jobs (A2) → Daily plan (A3) → Charging (A4) → Weekly report (A5)*. Below them, an account chip with the user's name and role opens the *Profile (A6)*, with *Sign out* next to it. A top bar shows the depot, the date, the temperature, any active disruption and, for dispatchers, the **Reset demo** button.

**Data model** (matches architecture.md §5):

```mermaid
erDiagram
    TRUCK ||--o{ ASSIGNMENT : "is given"
    JOB ||--o| ASSIGNMENT : "is covered by"
    DRIVER ||--o{ ASSIGNMENT : drives
    CHARGER |o--o{ ASSIGNMENT : "charging stop"
    USER |o--o{ ASSIGNMENT : "decides"
    USER ||--o| PREFERENCES : has
    TRUCK {
        string id
        string brand
        string powertrain
        string weightClass
        number batteryKWh
        number socPercent
        number reservePercent
        number efficiencyKWhPerKm
        number capacityKg
        string status
    }
    JOB {
        string id
        string customer
        number distanceKm
        number tollRoadKm
        number payloadKg
        number stops
        string windowStart
        string windowEnd
    }
    DRIVER {
        string id
        string name
        string shiftStart
        string shiftEnd
    }
    CHARGER {
        string id
        string kind
        number powerKw
        number pricePerKWh
        boolean available
    }
    ASSIGNMENT {
        string jobId
        string truckId
        string driverId
        string status
        string explanation
        number reserveAfterPercent
        string decidedBy
    }
    USER {
        string id
        string name
        string role
        string email
        string depot
        string workingHours
    }
    PREFERENCES {
        string displayName
        string startPage
    }
```

Each job has at most one assignment; a truck and a driver can have several per day; an assignment may include one charging stop. An assignment has no `decidedBy` while it is only proposed; approving or changing it records the dispatcher. Drivers are the people in the trucks; users are the people who sign in to VoltLane.

## 4. Skeleton

Low-fidelity wireframes for the seven screens. They show layout and content only; visual styling (colour, type, components) is in `design.md`. The numbered dots are explained under each wireframe.

The wireframes went through two rounds:

| Round | Where | What it shows |
|---|---|---|
| 1 (5 Nov) | [Figma: VoltLane — Skeleton wireframes](https://www.figma.com/design/rUYDqDUAa8etl3w6t6hFu9) | First layouts for A1–A5: a fleet table, plan cards, report tiles |
| 2 (as built) | The images below, kept in [`docs/wireframes/`](docs/wireframes/) | Changes after the in-class demo and the professor's feedback: the 3D depot and truck panel on A1, the dispatch board on A3, and the new A0 Sign in and A6 Profile |

Screenshots of the finished screens are in the [README](README.md#screens).

### 4.1 Navigation design
- **Sign in (A0)** comes first and has no navigation.
- **Sidebar (always visible after sign-in):** VoltLane wordmark · Fleet (A1) · Jobs (A2) · Daily plan (A3) · Charging (A4) · Weekly report (A5) · account chip (opens A6 Profile) · Sign out.
- **Top bar:** depot · date · temperature · active disruptions · **Reset demo** (dispatcher only).
- **Main route through the app:** A0 → A1 → A2 → A3 (core screen) → A4 → A5. Every screen is also reachable directly from the sidebar. A head of operations lands on A5.

### 4.2 Interface and information design per screen

**A0 Sign in** (US-09)

![Wireframe of the sign-in screen](docs/wireframes/a0-sign-in.svg)

1. Email and password, each with a visible label; the password can be shown or hidden (FR-25, NFR-15).
2. One primary action. A wrong entry shows a single message above it (FR-26).
3. The two demo accounts with their role; *Fill in* copies the credentials into the form, so a tester never has to type them (NFR-14).

**A1 Fleet overview** (US-01)

![Wireframe of the fleet overview](docs/wireframes/a1-fleet.svg)

1. The depot in 3D: one truck per bay with its ID and battery level. Electric trucks are outlined and stand next to a charger; diesel trucks are grey (FR-23).
2. Detail panel for the selected truck: battery dial, estimated range, usable energy, driver, today's jobs (proposed dashed, approved solid), charging, this week (FR-22, NFR-05).
3. The same trucks as buttons, for keyboard users and for browsers without WebGL (NFR-13).
4. The fleet table: every truck with battery, estimated range and usable energy above the reserve (FR-01–FR-03).
5. Glossary.

**A2 Today's jobs** (US-02)

![Wireframe of the jobs list](docs/wireframes/a2-jobs.svg)

1. *Generate plan* is the one primary action; it leads to A3 (FR-06). Only the dispatcher sees it (FR-27).
2. Sort by start time, distance or payload (FR-05).
3. Once a plan exists, each job shows its truck and whether that is proposed or approved (NFR-05).

**A3 Daily plan, core screen** (US-03, US-04, US-05, US-07)

![Wireframe of the daily plan](docs/wireframes/a3-daily-plan.svg)

1. Three figures that sum up the plan: electric share of today's km, jobs on e-trucks, decisions still open.
2. Disruption tests: road closure, new order, charger outage, cold day (FR-17).
3. The dispatch board: one lane per truck, jobs at their real times. Proposed jobs are dashed, approved jobs solid. On electric lanes a line traces the battery through the day against the dashed 15% reserve (FR-09, NFR-05).
4. One row per decision with the reason in one sentence and any warning (FR-09, FR-10, NFR-04).
5. *Approve* and *Reassign* on every open row; *Approve all* at the top (FR-11, FR-12). Approved rows show who approved them (FR-30).
6. After a disruption, a notice says what was re-planned and that approved jobs were not changed without asking (FR-18, NFR-07).

**A3 Reassign dialog** (US-05)

![Wireframe of the reassign dialog](docs/wireframes/a3-reassign-dialog.svg)

1. Every other truck, each with a short verdict (fits, busy, would end below the reserve).
2. If the chosen truck is not a safe choice, a warning explains what would happen (FR-13).
3. The button changes from *Assign* to *Assign anyway*: the dispatcher may overrule, but never by accident.

**A4 Charging** (US-06)

![Wireframe of the charging schedule](docs/wireframes/a4-charging.svg)

1. A timeline per electric truck: depot charging after the last job, public charging only inside the driver's break (FR-14, FR-15).
2. A charge that would end after the driver's shift is tagged on the timeline (FR-16).
3. The same warning in words, with a suggestion.
4. Every session as a table row with energy, price and estimated cost.

**A5 Weekly report** (US-08)

![Wireframe of the weekly report](docs/wireframes/a5-weekly-report.svg)

1. The week in one sentence: the electric share of all km (FR-19).
2. Four figures: electric km, toll saved, energy cost saved, CO₂ avoided (FR-19–FR-21, FR-24).
3. Use per e-truck, driven against possible; under-used trucks are tagged (FR-19).
4. Electric share by day; today counts only approved jobs (NFR-08).
5. How every figure is calculated and which assumptions it uses (NFR-08).

**A6 Profile** (US-10)

![Wireframe of the profile](docs/wireframes/a6-profile.svg)

1. Who is signed in: name, role, depot, working hours (FR-28).
2. Preferences: display name and the screen that opens after sign-in (FR-28).
3. The dispatcher's decisions today and the share accepted without changes, the trust metric from §1.6 (FR-30).
4. What this role can and cannot do (FR-27).
5. Sign out (FR-29).

## 5. Where each requirement is built and checked

| Story | Requirements | Built in | Checked by |
|---|---|---|---|
| US-01 | FR-01–FR-03, FR-22, FR-23, NFR-01, NFR-02, NFR-13 | `pages/FleetOverview.tsx`, `components/DepotYard3D.tsx`, `components/TruckPanel.tsx`, `logic/range.ts` | `planner.test.ts` (range and reserve), `scenarios.test.ts` (cold day), Storybook *TruckPanel* |
| US-02 | FR-04, FR-05 | `pages/Jobs.tsx` | Manual demo script (README) |
| US-03 | FR-06–FR-08, NFR-03 | `logic/planner.ts` | `planner.test.ts`, `scenarios.test.ts` (50 jobs in under 2 s) |
| US-04 | FR-09, FR-10, NFR-04 | `logic/planner.ts` (explanation templates), `components/RecommendationCard.tsx` | `planner.test.ts` (every assignment has an explanation), Storybook *RecommendationCard* |
| US-05 | FR-11–FR-13, NFR-05 | `pages/DailyPlan.tsx`, `components/ReassignDialog.tsx`, `components/PlanBoard.tsx` | `planner.test.ts` (reassign warnings), Storybook *PlanBoard* |
| US-06 | FR-14–FR-16, NFR-06 | `logic/charging.ts`, `pages/Charging.tsx` | `scenarios.test.ts` (45-minute break, depot charge, outage) |
| US-07 | FR-17, FR-18, NFR-07 | `state/store.ts`, `logic/planner.ts` (`replan`) | `planner.test.ts`, `scenarios.test.ts` (new order, road closure) |
| US-08 | FR-19–FR-21, FR-24, NFR-08 | `logic/kpis.ts`, `pages/WeeklyReport.tsx` | `scenarios.test.ts` (toll and CO₂ by weight class, proposals not counted) |
| US-09 | FR-25–FR-27, NFR-14, NFR-15 | `pages/SignIn.tsx`, `logic/auth.ts`, `state/store.ts` | `scenarios.test.ts` (sign-in, roles), Storybook *Account* |
| US-10 | FR-28–FR-30 | `pages/Profile.tsx`, `state/store.ts` | `scenarios.test.ts` (preferences, who decided, acceptance share) |
| All | NFR-09–NFR-12 | No network code anywhere; `styles/tokens.css`; `state/store.ts` | Build runs offline; contrast table in design.md §3.2; `scenarios.test.ts` (Reset demo) |

## Change log

| Version | Date | What changed |
|---|---|---|
| v1 | 5 Nov 2026 | First PRD: Strategy, Scope (US-01–US-08), Structure, Skeleton (text wireframes, Figma round 1) |
| v2 | 5 Nov 2026 | Corrections after a team review of the evidence and numbers |
| v3 | 11 Dec 2026 | After the in-class demo and the professor's feedback: sign-in and roles (US-09), profile (US-10), truck detail panel and 3D depot (FR-22, FR-23, NFR-13), CO₂ in the report (FR-24), new-order disruption (FR-17), glossary; Skeleton redrawn as built (round 2); §5 added |
