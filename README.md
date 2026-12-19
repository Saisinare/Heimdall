<p align="center">
  <img src="frontend/src/assets/logo.png" alt="Heimdall blowing his horn" width="110">
</p>

<h1 align="center">Heimdall</h1>

<p align="center">
  Reads a bug report, suggests the right team, and creates the Jira ticket once a person approves.
</p>

[![Watch the 55-second video](docs/screenshots/video-cover.png)](docs/heimdall-ad.mp4)

Someone usually has to read every bug report, work out which team owns it and write the ticket by hand. Heimdall suggests the team, shows why, and points out similar earlier reports. A person still makes the decision.

## Features

- One simple form for end users and testers, with no account needed
- A suggested team for every report, always with the reason
- Similar earlier reports, so one bug gets one ticket
- An admin approves, changes the team, links a duplicate or rejects
- Reports are saved before Jira is called, so nothing is lost if Jira fails
- Reporters follow progress with a reference such as `REP-101`, and never see Jira
- Every organization has its own report link, teams, reports and Jira

![An admin reviews a report](docs/screenshots/admin-review.png)

<details>
<summary><strong>More screenshots</strong></summary>

| | |
|---|---|
| **Home page** ![Home page](docs/screenshots/home.png) | **Report a bug** ![Report form](docs/screenshots/report-form.png) |
| **The reference** ![Reference](docs/screenshots/reference.png) | **Check the status** ![Status page](docs/screenshots/status.png) |
| **All reports** ![Report list](docs/screenshots/admin-reports.png) | **Teams** ![Teams](docs/screenshots/admin-teams.png) |
| **Share the link and connect Jira** ![Settings](docs/screenshots/admin-settings.png) | **API docs** ![API docs](docs/screenshots/api-docs.png) |

</details>

## How it works

```mermaid
flowchart LR
    User["User or tester"] --> React["React"]
    Admin["Admin"] --> React
    React <--> Express["Express"]
    Express <--> Mongo[("MongoDB")]
    Express <--> Model["Matching model"]
    Express -->|"after approval"| Jira["Jira Cloud"]
```

The team is chosen in three steps:

1. **By meaning.** A small model inside the backend compares the bug with each team's description.
2. **By shared words**, if the meaning is unclear.
3. **By a person**, if neither helps.

On 30 sample bugs, it chose the right team for 24, left 3 for a person and got 3 wrong. This is a small test with made-up bugs.

**Built with** React, Vite, Tailwind CSS, Node.js, Express, MongoDB, Transformers.js and the Jira Cloud API.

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

Then run each line in its own terminal, and open http://localhost:5173:

```
npm --prefix backend run dev
npm --prefix frontend run dev
```

Add an organization, open its report link and report a bug. A fake Jira is used until you connect a real one in Settings. The API can be tried at http://localhost:5000/api/docs.

## Tests

```
npm --prefix backend test
npm --prefix frontend test
```

There are 95 backend tests and 21 frontend tests. Backend tests need MongoDB and use a separate database, `heimdall_test`. Jira and the model are fake in tests.

## Known limitations

- Each organization has one admin, with no password reset.
- Matching can pick the wrong team, and works best in English.
- Real Jira was tested with one ticket, before organizations were added. Connecting through Settings is tested only with a fake Jira.
- It is set up to run on your own computer. Add HTTPS before putting it online.

[Project details](docs/PROJECT_DETAILS.md) covers everything else: every file, the database, the API, security, design decisions and all limitations.

## How I used Code0

I planned and built the first version with Code0, one task at a time. I drew the architecture, made the decisions and approved the plans. Code0 asked questions, wrote the code and tests, and explained each step.

| Task | How Code0 helped | How it was checked |
|---|---|---|
| **Architecture** | Turned my drawing into a plan, and asked about admin approval and AI matching | I answered both questions and approved the plan of 10 tasks |
| **Matching by meaning** | Found the first version got only 5 of 15 tuning bugs right. Comparing sentence by sentence got 13 | Measured on 30 other sample bugs: 24 right |
| **Review and retry** | Made sure two clicks at the same moment create only one ticket | Tests for double clicks, a failing Jira and retry, and one real Jira ticket |
| **Security check** | Found that status checks had no limit, and confirmed that password guesses needed one | Tests go over each limit and expect to be refused |
| **Frontend tests** | Planned and wrote 21 tests | Broke copies of the app in 12 ways. The tests noticed all 12 |

Code0 also added the API docs and the logo, and took the screenshots.

<details>
<summary><strong>Code0 in pictures</strong></summary>

**Planning.** Code0 offered several ways to match teams, and I answered in my own words.

![Code0 asks how teams should be matched](docs/screenshots/code0-planning.png)

**Team matching and tickets.** Code0's map of the files involved.

![Code0 map of team matching and ticketing](docs/screenshots/code0-matching.png)

**The whole project.** The backend is blue and the frontend is green.

![Code0 graph of the backend and frontend folders](docs/screenshots/code0-graph.png)

**The first version, finished.**

<img src="docs/screenshots/code0-tasks.png" alt="All 10 tasks done in Code0" width="360">

</details>

**Other AI help.** Claude helped me compare ideas and wrote the first brief. Later it wrote the code and tests for many organizations, restyled the pages and made the video, which uses an ElevenLabs voice. I decided what each change should do.

**Credits.** The look follows [ChronoTask by Outcrowd](https://dribbble.com/shots/25000009-ChronoTask-Landing-Page). The logo is based on Emil Doepler's painting "Heimdall an der Himmelsbrücke" (around 1905, public domain).
