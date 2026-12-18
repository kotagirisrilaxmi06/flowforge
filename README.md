# ⚡ FlowForge — Approval Workflow & State-Machine Engine

FlowForge lets teams define reusable multi-step approval workflows — purchase requests, leave approvals, deploy sign-offs — and submit live requests that move through a validated state machine with a full immutable audit trail.

> Built with React 18 + Node.js/Express + MongoDB

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Application Architecture](#application-architecture)
- [State Machine](#state-machine)
- [Setup & Installation](#setup--installation)
- [Running the Application](#running-the-application)
- [API Reference](#api-reference)
- [Screenshots](#screenshots)
- [AI Development Experience (Code0)](#ai-development-experience-code0)

---

## Features

- **Workflow Templates** — Create reusable templates with ordered stages and role owners; edit or delete at any time
- **Live Requests** — Submit requests against any template with title, description, priority, due date, and tags
- **State Machine** — Express middleware validates every transition: `Pending → Approved / Rejected / Changes Requested`
- **Multi-Stage Progression** — Approving a stage advances to the next; final-stage approval marks the request complete
- **Immutable Audit Trail** — Every action is logged in MongoDB with actor, role, stage name, comment, and timestamps; logs cannot be modified after creation
- **Visual Stepper** — Color-coded progress indicator showing done / active / pending stages at a glance
- **Role-Based Actions** — Each stage declares the expected approver role; shown in the action panel
- **Dashboard** — Live stats (total, pending, approved, rejected, overdue), donut chart, priority breakdown, and recent activity feed
- **Search & Filter** — Filter requests by status, priority, or free-text search with 300 ms debounce
- **Overdue Alerts** — Requests past their due date are flagged on both the dashboard and the requests list
- **Comments** — Threaded comments on any request, separate from the audit trail
- **Priority Levels** — Low / Medium / High / Critical with color-coded badges throughout the UI
- **Tags** — Attach free-form tags to requests for categorisation

---

## Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | React 18, React Router v6, Vite     |
| Backend    | Node.js 18+, Express 4              |
| Database   | MongoDB, Mongoose 8                 |
| Styling    | Plain CSS (Inter font, CSS variables)|
| HTTP       | Axios                               |
| Toasts     | react-hot-toast                     |
| Dev server | Nodemon                             |

---

## Application Architecture

```
flowforge/
├── server/
│   ├── models/
│   │   ├── Template.js            # Workflow template with ordered stages
│   │   ├── Request.js             # Live request instance + current stage/status
│   │   └── AuditLog.js            # Immutable transition log (pre-save hook blocks updates)
│   ├── routes/
│   │   ├── templates.js           # CRUD for templates
│   │   ├── requests.js            # Submit, filter, transition, comments, stats
│   │   └── audit.js               # Read-only audit trail per request
│   ├── middleware/
│   │   └── validateTransition.js  # State machine enforcement
│   ├── server.js
│   └── package.json
└── client/
    └── src/
        ├── api/
        │   └── index.js           # Axios API calls
        ├── components/
        │   ├── Logo.jsx           # SVG brand mark
        │   ├── StatusBadge.jsx    # Colored status pill
        │   ├── Stepper.jsx        # Visual stage progress bar
        │   └── TemplateForm.jsx   # Create/edit template form
        ├── pages/
        │   ├── DashboardPage.jsx  # Stats, donut chart, recent activity
        │   ├── TemplatesPage.jsx  # Template list + inline create/edit
        │   ├── RequestsPage.jsx   # Filterable request list
        │   ├── NewRequestPage.jsx # Submit a new request
        │   └── RequestDetailPage.jsx  # Stepper + action panel + audit + comments
        ├── App.jsx
        ├── index.css
        └── main.jsx
```

---

## State Machine

```
              ┌──────────────────────────────────┐
              │                                  ▼
[Submit] → Pending → Approved (next stage or final complete)
                   → Rejected  (terminal)
                   → Changes Requested → Pending
                                       → Rejected
```

Transitions are enforced server-side in `validateTransition.js`. Terminal states (`Approved`, `Rejected`) accept no further transitions.

---

## Setup & Installation

### Prerequisites

- **Node.js** v18 or higher
- **MongoDB** — either a local instance on port `27017`, or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster

### 1. Clone the repository

```bash
git clone https://github.com/<your-username>/flowforge.git
cd flowforge
```

### 2. Configure environment variables

Create `server/.env`:

```env
MONGO_URI=mongodb://localhost:27017/flowforge
PORT=5000
```

> For Atlas, replace `MONGO_URI` with your connection string.

### 3. Install server dependencies

```bash
cd server
npm install
```

### 4. Install client dependencies

```bash
cd ../client
npm install
```

---

## Running the Application

### Start the backend

```bash
cd server
npm run dev        # uses nodemon — auto-restarts on changes
# Server runs on http://localhost:5000
```

### Start the frontend

```bash
cd client
npm start          # Vite dev server
# Client runs on http://localhost:3000
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

> The Vite dev server proxies all `/api` requests to `http://localhost:5000`, so no CORS configuration is needed during development.

---

## API Reference

| Method | Endpoint                       | Description                          |
|--------|--------------------------------|--------------------------------------|
| GET    | /api/templates                 | List all templates                   |
| POST   | /api/templates                 | Create a template                    |
| PUT    | /api/templates/:id             | Update a template                    |
| DELETE | /api/templates/:id             | Delete a template                    |
| GET    | /api/requests                  | List requests (supports `status`, `priority`, `search`, `tag` query params) |
| POST   | /api/requests                  | Submit a new request                 |
| GET    | /api/requests/stats/summary    | Dashboard stats                      |
| GET    | /api/requests/:id              | Get a single request (populated)     |
| POST   | /api/requests/:id/transition   | Drive a state transition             |
| POST   | /api/requests/:id/comments     | Add a comment to a request           |
| GET    | /api/audit/:requestId          | Get the full audit trail             |

---

## Screenshots

### Dashboard
![Dashboard](docs/screenshots/dashboard.png)

### Workflow Templates
![Templates](docs/screenshots/templates.png)

### Requests List
![Requests](docs/screenshots/requests.png)

### Request Detail — Stepper + Action Panel
![Request Detail](docs/screenshots/request-detail.png)

### Audit Trail
![Audit Trail](docs/screenshots/audit-trail.png)

> **To add screenshots:** create a `docs/screenshots/` folder in the repo root and drop in PNG files matching the names above, or replace the paths with your own hosted image URLs.

---

## Known Limitations

- No authentication — actor name and role are entered manually per action
- Templates used by active requests can still be deleted (no FK guard)
- No pagination on the requests list

---

## AI Development Experience (Code0)

FlowForge was built with Code0 as a pair-programming assistant throughout the entire development cycle — from data modelling to UI polish. Below are five specific tasks where Code0 made a direct, measurable difference.

---

### Task 1 — State Machine Design

**Problem:** I needed a clean, server-side way to validate workflow transitions without scattering `if/else` logic across every route.

**How Code0 helped:** Code0 suggested modelling the allowed transitions as a plain object map:

```js
const TRANSITIONS = {
  Pending: ['Approved', 'Rejected', 'Changes Requested'],
  'Changes Requested': ['Pending', 'Rejected'],
  Approved: [],
  Rejected: [],
};
```

It then proposed extracting the lookup into a dedicated Express middleware (`validateTransition.js`) that attaches the loaded request to `req.workflowRequest` before the route handler runs — keeping the route itself clean.

**Verification:** Manually traced every valid and invalid transition path and confirmed correct 400 responses with Postman.

**Outcome:** Centralized, zero-duplication validation with clear error messages on every bad transition attempt.

---

### Task 2 — Mongoose AuditLog Immutability

**Problem:** Audit logs must never be edited after creation — a standard compliance requirement.

**How Code0 helped:** Code0 proposed a Mongoose `pre('save')` hook that throws if the document is not new:

```js
AuditLogSchema.pre('save', function (next) {
  if (!this.isNew) return next(new Error('Audit logs are immutable'));
  next();
});
```

**Verification:** Fetched an existing log document and called `.save()` on it directly — the hook correctly threw the error.

**Outcome:** Immutability enforced at the model layer, not just by convention.

---

### Task 3 — Multi-Stage Progression Logic

**Problem:** The transition route needed to distinguish between "approve and advance to next stage" vs. "approve and complete the request" — a subtle conditional that's easy to get wrong.

**How Code0 helped:** Code0 walked through the index-boundary condition and produced the minimal branching logic:

```js
if (action === 'Approved') {
  if (request.currentStageIndex < template.stages.length - 1) {
    nextStageIndex = request.currentStageIndex + 1;
    request.status = 'Pending';          // reset for next stage
  } else {
    request.status = 'Approved';         // final stage — complete
  }
}
```

**Verification:** Traced a 3-stage template manually through all action sequences (approve all, reject mid-way, request changes then approve).

**Outcome:** Correct stage advancement and terminal approval with no off-by-one errors.

---

### Task 4 — Stepper Component

**Problem:** I needed a visual progress indicator that correctly reflects done / active / todo states, including the edge case where the entire request is finally approved.

**How Code0 helped:** Code0 generated the initial JSX structure with the three-state class logic:

```jsx
const isDone = status === 'Approved' ? true : i < currentIndex;
const isActive = i === currentIndex && status !== 'Approved';
```

It also suggested the connecting line between steps and the CSS `pulse` animation for the active circle.

**Verification:** Rendered the stepper at each stage index and both terminal states in the browser.

**Outcome:** Accurate, animated visual representation of workflow progress with no extra state needed.

---

### Task 5 — React Data Flow on RequestDetailPage

**Problem:** After a transition, both the request status and the audit trail needed to refresh atomically — fetching them sequentially risked showing stale data.

**How Code0 helped:** Code0 suggested wrapping both fetches in a single `useCallback` with `Promise.all`, then calling that callback from both `useEffect` and the transition handler:

```js
const load = useCallback(async () => {
  const [{ data: req }, { data: auditLogs }] = await Promise.all([
    getRequest(id),
    getAuditLogs(id),
  ]);
  setRequest(req);
  setLogs(auditLogs);
}, [id]);
```

**Verification:** Triggered multiple transitions in quick succession and confirmed the stepper, status badge, and audit trail all updated together with no stale renders.

**Outcome:** Atomic UI refresh after every action — no inconsistent intermediate states visible to the user.
