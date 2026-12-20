<p align="center">
  <img src="frontend/src/assets/logo.png" alt="Heimdall blowing his horn" width="110">
</p>

<h1 align="center">Heimdall</h1>

<p align="center">
  Reads a bug report, suggests the right team, and creates the Jira ticket once a person approves.
</p>

<p align="center">
  <b>Live app: <a href="https://heimdall-one-flame.vercel.app/">heimdall-one-flame.vercel.app</a></b>
</p>

[![Watch the 55-second video](docs/screenshots/video-cover.png)](https://drive.google.com/file/d/1j62XjYuo2q_uPBwzrYYXWfxbxcE9703s/view?usp=sharing)

## The problem

Someone usually has to read every bug report, work out which team owns it and write the ticket by hand. Heimdall suggests the team, shows why, and points out similar earlier reports. A person still makes the decision.

1. **A user or tester** reports a bug and gets a reference such as `REP-101`.
2. **An admin** checks the suggested team, then approves, links a duplicate or rejects.
3. **A developer** gets a Jira ticket, and the reporter can follow its status.

## Features

- One simple form for end users and testers, with no account needed
- A suggested team for every report, always with the reason
- Similar earlier reports, so one bug gets one ticket
- An admin approves, changes the team, links a duplicate or rejects
- Reports are saved before Jira is called, so nothing is lost if Jira fails
- Reporters follow progress with a reference such as `REP-101`, and never see Jira
- Every organization has its own report link, teams, reports and Jira
- Every form is checked again on the server, and errors say which field to fix

## Screenshots

![An admin reviews a report](docs/screenshots/admin-review.png)

| | |
|---|---|
| **Home page** ![Home page](docs/screenshots/home.png) | **Report a bug** ![Report form](docs/screenshots/report-form.png) |
| **The reference** ![Reference](docs/screenshots/reference.png) | **Check the status** ![Status page](docs/screenshots/status.png) |
| **All reports** ![Report list](docs/screenshots/admin-reports.png) | **Teams** ![Teams](docs/screenshots/admin-teams.png) |
| **Share the link and connect Jira** ![Settings](docs/screenshots/admin-settings.png) | **API docs** ![API docs](docs/screenshots/api-docs.png) |

## Technologies

| Part | Uses |
|---|---|
| Frontend | React, React Router, Vite, Tailwind CSS |
| Backend | Node.js, Express |
| Database | MongoDB with Mongoose |
| Team matching | Transformers.js, running inside the backend |
| Tickets | Jira Cloud REST API |
| Tests | Node's test runner, Supertest, Vitest, Testing Library |

## Architecture

### Main architecture

```mermaid
flowchart TD
    User["End user or tester"] <-->|"bug report / reference and status"| React["React frontend"]
    Admin["Admin"] <-->|"review, approve, reject"| React
    React <-->|"/api"| Express["Express backend"]
    Express <--> Mongo[("MongoDB<br/>organizations, teams, reports")]
    Express <-->|"bug text / meaning as numbers"| Model["Matching model<br/>runs inside the backend"]
    Express <-->|"only after approval"| Jira["The organization's own Jira Cloud"]
```

Everything goes through the backend. The frontend never talks to MongoDB or Jira directly.

### In short

```mermaid
flowchart LR
    User["User or tester"] --> React["React"]
    Admin["Admin"] --> React
    React <--> Express["Express"]
    Express <--> Mongo[("MongoDB")]
    Express <--> Model["Matching model"]
    Express -->|"after approval"| Jira["Jira Cloud"]
```

In the backend, `routes/` pass each request to `controllers/`, and the real work is in `services/`. The frontend has one file per screen in `pages/`.

The team is chosen in three steps:

1. **By meaning.** A small model inside the backend compares the bug with each team's description.
2. **By shared words**, if the meaning is unclear.
3. **By a person**, if neither helps.

On 30 sample bugs, it chose the right team for 24, left 3 for a person and got 3 wrong. This is a small test with made-up bugs.

## Setup

You need Node.js 22 or newer and a MongoDB database.

```
git clone https://github.com/Saisinare/Heimdall.git
cd Heimdall
npm --prefix backend install
npm --prefix frontend install
```

Copy `backend/.env.example` to `backend/.env` and fill it in:

| Setting | What to enter |
|---|---|
| `PORT` | `5000` |
| `MONGODB_URI` | Your connection string, with the database name `heimdall_orgs` |
| `JWT_SECRET` and `ENCRYPTION_KEY` | Two different long random texts |

This makes one random text:

```
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## Run

Run each line in its own terminal, then open http://localhost:5173:

```
npm --prefix backend run dev
npm --prefix frontend run dev
```

To try it:

1. Choose **Add your organization**. Settings opens with your report link.
2. Open the link and report "Payment fails at checkout".
3. Go to **Reports**, open it and approve it. It gets a ticket from a fake Jira, such as `DEMO-101`.
4. Open **Check status** on your report link and enter `REP-101`.

To create real tickets, connect your own Jira in Settings. The API can be tried at http://localhost:5000/api/docs.

## Tests

```
npm --prefix backend test
npm --prefix frontend test
```

- **100 backend tests** cover form checks, API replies, what is saved in MongoDB, team matching, login and Jira errors. They need MongoDB and use a separate database, `heimdall_test`.
- **21 frontend tests** cover the whole path from bug to ticket, login, sign up, teams and settings.

Jira and the model are fake in tests.

## Put it online

The backend runs on Render and the frontend on Vercel. `render.yaml` and `frontend/vercel.json` hold their settings. Follow the steps in [Putting it online](docs/PROJECT_DETAILS.md#24-putting-it-online).

## Known limitations

- Each organization has one admin, with no password reset.
- Matching can pick the wrong team, and works best in English.
- Real Jira was tested with one ticket, before organizations were added. Connecting through Settings is tested only with a fake Jira.
- Email addresses are not confirmed, so anyone can sign up with someone else's.

[Project details](docs/PROJECT_DETAILS.md) covers everything else: every file, the database, the API, security, design decisions and all limitations.

## How I used Code0

I planned and built the first version with Code0, one task at a time. I drew the architecture, made the decisions and approved the plans. Code0 asked questions, wrote the code and tests, and explained each step.

### Five tasks done with Code0

| Task | How Code0 helped | What was verified | Final outcome |
|---|---|---|---|
| **1. Architecture** | Turned my drawing into a plan, and asked about admin approval and AI matching | I answered both questions and approved the plan | 10 tasks, with admin approval and no paid AI service |
| **2. Matching by meaning** | Measured the first version, found only 5 of 15 tuning bugs right, and tried four ways to improve it | Measured on 30 other sample bugs: 24 right | Comparing sentence by sentence got 13 of 15 |
| **3. Review and retry** | Made sure two clicks at the same moment create only one ticket | Tests for double clicks, a failing Jira and retry. Retrying in real Jira did not make a second ticket | One ticket for each approved report |
| **4. Security check** | Found that status checks had no limit, and confirmed that password guesses needed one | Tests go over each limit and expect to be refused | Both now have a limit |
| **5. Frontend tests** | Planned and wrote 21 tests | Broke copies of the app in 12 ways to see if the tests noticed | All 12 were noticed |

I made the decisions and approved the plans. Code0 ran the tests, the measurements and the real Jira check.

Code0 also added the API docs and the logo, and took the screenshots.

### Code0 in pictures

**Planning.** Code0 offered several ways to match teams, and I answered in my own words.

![Code0 asks how teams should be matched](docs/screenshots/code0-planning.png)

**The first version, finished.** All 10 planned tasks are done.

<img src="docs/screenshots/code0-tasks.png" alt="All 10 tasks done in Code0" width="360">

**Team matching and tickets.** Code0's map of the files involved.

![Code0 map of team matching and ticketing](docs/screenshots/code0-matching.png)

**The whole project.** The backend is blue and the frontend is green.

![Code0 graph of the backend and frontend folders](docs/screenshots/code0-graph.png)

**Other AI help.** Claude helped me compare ideas and wrote the first brief. Later it wrote the code and tests for many organizations, restyled the pages and made the video, which uses an ElevenLabs voice. I decided what each change should do.

**Credits.** The look follows [ChronoTask by Outcrowd](https://dribbble.com/shots/25000009-ChronoTask-Landing-Page). The logo is based on Emil Doepler's painting "Heimdall an der Himmelsbrücke" (around 1905, public domain).
