<p align="center">
  <img src="frontend/src/assets/logo.png" alt="Heimdall blowing his horn" width="130">
</p>

<h1 align="center">Heimdall</h1>

<p align="center">
  Reads a bug report, suggests the right team, and creates the Jira ticket once a person approves.
</p>

![Home page](docs/screenshots/home.png)

## Contents

- [The problem](#the-problem)
- [Features](#features)
- [Screenshots](#screenshots)
- [Technologies](#technologies)
- [Architecture](#architecture)
- [Setup](#setup)
- [Run](#run)
- [API](#api)
- [Tests](#tests)
- [Accuracy](#accuracy)
- [Security](#security)
- [Design choices](#design-choices)
- [Known limitations](#known-limitations)
- [How I used Code0](#how-i-used-code0)

## The problem

Testers and end users describe bugs very differently. Testers give technical details, while end users say only what they saw. Someone has to read every report, decide which team owns it and create the ticket by hand. Reports wait, go to the wrong team or get lost.

Heimdall suggests the team, shows why it chose it, points out similar earlier reports and creates the ticket. People still decide whether the bug is real, fix it and test it.

Automatic routing already exists in larger tools. This is a small, simple version that explains its choices.

| Who | What they do | What they see |
|---|---|---|
| End user or tester | Reports a bug and checks its status. No account needed | A reference such as `REP-101` and a simple status. Never Jira details |
| Admin | Reviews reports, manages teams and connects Jira | Everything in their own organization |
| Developer | Works on the ticket | Jira only |

## Features

**For people who report bugs**

- One form for end users and testers. Testers get extra fields
- A reference number to check progress at any time

**For admins**

- A suggested team for every report, always with the reason
- Similar earlier reports, so one bug gets one ticket
- Approve, change the team, link a duplicate or reject
- Retry when Jira fails. The report is always saved first, so it is never lost
- Add, edit and delete teams by describing what they fix, without touching code
- An assistant panel that answers ready-made questions from live data, such as "How many reports?"

**For organizations**

- Anyone can add an organization, which sees only its own reports, teams and settings
- A link to share, such as `/o/acme`
- Its own Jira Cloud, connected in Settings. Until then a fake Jira is used, so everything can be tried without an account

## Screenshots

**An admin reviews a report.** The suggested team, the reason for it and a similar earlier report are shown together.

![An admin reviews a report](docs/screenshots/admin-review.png)

| | |
|---|---|
| **Report a bug, as a tester** ![Report form](docs/screenshots/report-form.png) | **The reference** ![Reference](docs/screenshots/reference.png) |
| **Check the status** ![Status page](docs/screenshots/status.png) | **All reports** ![Report list](docs/screenshots/admin-reports.png) |
| **Teams** ![Teams](docs/screenshots/admin-teams.png) | **Share the link and connect Jira** ![Settings](docs/screenshots/admin-settings.png) |
| **Log in** ![Log in](docs/screenshots/login.png) | **API docs** ![API docs](docs/screenshots/api-docs.png) |

## Technologies

| Part | Uses |
|---|---|
| Frontend | React, React Router, Vite, Tailwind CSS |
| Backend | Node.js, Express, express-rate-limit, jsonwebtoken |
| Database | MongoDB with Mongoose |
| Matching by meaning | Transformers.js with the `all-MiniLM-L6-v2` model, running inside the backend |
| Tickets | Jira Cloud REST API v3 |
| API docs | Swagger UI |
| Backend tests | Node's built-in test runner, Supertest |
| Frontend tests | Vitest, Testing Library, jsdom |

## Architecture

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

### From bug to ticket

```mermaid
flowchart LR
    A["Bug reported"] --> B["Form checked"]
    B --> C["Team suggested"]
    C --> D[("Saved")]
    D --> E{"Admin decides"}
    E -->|Approve| F["Jira ticket"]
    E -->|Duplicate| G["Linked to the original"]
    E -->|Reject| H["Closed, no ticket"]
    F -.->|"Jira fails"| I["Stays pending, can retry"]
    I -.-> F
```

### How a team is chosen

1. **By meaning.** A small model turns the bug into 384 numbers that represent its meaning. Texts with similar meanings get similar numbers. The bug is compared with each sentence of each team's description, and the best sentence is the team's score. A team is chosen only if its score is high enough and clearly ahead of the second team.
2. **By shared words.** If the meaning is unclear, useful words in the bug are compared with the same descriptions. Each shared word counts once, and the team with the most wins. Common words, and words used by more than one team, are ignored. This also works when the model cannot be loaded.
3. **By a person.** If neither helps, the team is `Needs Triage`.

For example, "I was charged but my order never went through" goes to **Backend**. The reason shown is: *Closest to "A payment failed or a customer was charged the wrong amount" (0.48). Shared words: charged, order*.

The same numbers are used to find similar earlier reports. The cut-offs are in `backend/src/config/matching.js`.

### What the reporter sees

| Report | Status |
|---|---|
| Waiting for review, or no ticket yet | `Received` |
| Ticket exists | `Open`, `In Progress` or `Resolved`, read from Jira |
| Duplicate | The status of the original report |
| Rejected | `Closed` |

If Jira cannot be reached, the last known status is shown with a note.

### What is saved

| Collection | What it holds |
|---|---|
| `organizations` | Name, link, admin login, last report number and Jira settings |
| `teams` | Name, Jira label, description and the meaning of each sentence |
| `reports` | The form, the suggested team and reason, the admin's decision and the Jira ticket |

### Folder structure

```
backend/
  src/
    server.js       connects to MongoDB and starts the app
    app.js          builds the Express app
    config/         database connection and matching cut-offs
    data/           the teams every new organization starts with
    docs/           the description of the API that Swagger shows
    models/         the shape of the data in MongoDB
    routes/         which URL goes to which controller
    middleware/     login, form checks, rate limits and errors
    controllers/    read the request and send the reply
    services/       the real work: team matching and Jira calls
    security/       passwords, login tokens and encryption
  tests/
  accuracy/         measures how often the right team is chosen
frontend/
  src/
    pages/          one file per screen
    components/     pieces shared between pages
    api/            functions that call the backend
  tests/
docs/               every detail of the project, and the screenshots
```

[docs/PROJECT_DETAILS.md](docs/PROJECT_DETAILS.md) explains every file.

## Setup

You need [Node.js](https://nodejs.org) 22 or newer and a MongoDB database. A free [MongoDB Atlas](https://cloud.mongodb.com) cluster works, and so does MongoDB on your own computer.

1. Get the code and install the packages:

   ```
   git clone https://github.com/Saisinare/Heimdall.git
   cd Heimdall
   npm --prefix backend install
   npm --prefix frontend install
   ```

2. Copy `backend/.env.example` to `backend/.env` and fill it in:

   | Setting | What to enter |
   |---|---|
   | `PORT` | `5000`. The frontend expects this port |
   | `MONGODB_URI` | Your connection string. Keep the database name `heimdall_orgs` in it |
   | `JWT_SECRET` | A long random text. It protects logins |
   | `ENCRYPTION_KEY` | A different long random text. It protects the saved Jira tokens |

   Run this twice to make the two random texts:

   ```
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

   **Using Atlas?** Create a database user, and add your IP address under Network Access. Copy the connection string, then add `/heimdall_orgs` straight after `.mongodb.net`. Without it, the data goes into a database called `test`.

Never commit `backend/.env`. It holds your secrets, and Git already ignores it.

## Run

Use two terminals:

```
npm --prefix backend run dev
```

```
npm --prefix frontend run dev
```

Open **http://localhost:5173**. The matching model is downloaded once, the first time the backend starts.

### Try it

1. Choose **Add your organization** and fill in the form. Settings opens, with your report link.
2. Open the link and report "Payment fails at checkout".
3. Report the same problem in other words: "I was charged but my order never went through".
4. Go to **Reports** and open the second report. The first one is listed as similar.
5. Approve the first report. It gets a fake ticket such as `DEMO-101`.
6. Open **Check status** on your report link and enter `REP-101`. It now says `Open`.

### Connect a real Jira

In **Settings**, enter your Jira address, email, [API token](https://id.atlassian.com/manage-profile/security/api-tokens) and space key. Heimdall tests them before saving. The space needs the work type `Bug`.

From then on, approving a report creates a real ticket. Each ticket has:

- the reference in its title, such as `[REP-101] Payment fails at checkout`
- the full report and the reason for the team
- two labels: the team (such as `team-backend`, or `needs-triage`) and who reported it (`end-user` or `tester`)

## API

With the backend running, open **http://localhost:5000/api/docs** to read and try every route with Swagger. "Try it out" makes real calls, so approving a report there creates a real ticket if the organization has connected Jira.

<details>
<summary><strong>All 17 routes</strong></summary>

| Route | Who | What it does |
|---|---|---|
| `POST /api/auth/signup` | Anyone | Adds an organization and logs in |
| `POST /api/auth/login` | Anyone | Returns a login token that lasts 8 hours |
| `GET /api/organizations/:slug` | Anyone | Returns the organization's name |
| `POST /api/organizations/:slug/reports` | Anyone | Saves a bug and returns only its reference |
| `GET /api/organizations/:slug/reports/:reference/status` | Anyone | Returns the status. `upToDate` is `false` if Jira could not be reached |
| `GET /api/admin/reports` | Admin | Lists all reports |
| `GET /api/admin/reports/:reference` | Admin | One report, with similar earlier reports |
| `POST /api/admin/reports/:reference/approve` | Admin | Creates the ticket. Send `{ "team": "Mobile" }` to change the team |
| `POST /api/admin/reports/:reference/duplicate` | Admin | Links it to `{ "originalReference": "REP-101" }` |
| `POST /api/admin/reports/:reference/reject` | Admin | Closes it with no ticket |
| `POST /api/admin/reports/:reference/retry` | Admin | Tries Jira again. Does nothing if there is already a ticket |
| `GET /api/admin/teams` | Admin | Lists the teams |
| `POST /api/admin/teams` | Admin | Adds a team |
| `PUT /api/admin/teams/:id` | Admin | Changes a team's description |
| `DELETE /api/admin/teams/:id` | Admin | Deletes a team that has no unfinished reports |
| `GET /api/admin/settings` | Admin | The report link and Jira settings, without the token |
| `PUT /api/admin/settings/jira` | Admin | Tests and saves the Jira settings |

</details>

Admin routes need the login token in the `Authorization: Bearer ...` header.

Every error has the same format. Form errors also say what is wrong with each field:

```json
{
  "error": {
    "message": "Please check the highlighted fields",
    "fields": { "title": "This field is required" }
  }
}
```

## Tests

```
npm --prefix backend test
npm --prefix frontend test
```

| | Tests | What they cover |
|---|---|---|
| Backend | 95 | Matching, form checks, Jira, review, login, keeping organizations apart, limits and the API docs |
| Frontend | 21 | The whole path from bug to ticket, login, sign up, teams and settings |

- **Backend tests need MongoDB.** They use the server in `MONGODB_URI`, but a separate database called `heimdall_test`, so your real data is safe. The model and Jira are fake, so nothing is downloaded and no tickets are created.
- **Frontend tests need nothing else.** They open the real app in a pretend browser page, then type and click like a person. Only the backend's replies are fake. They do not check how the pages look.

## Accuracy

Measured on 30 sample bugs that were never used for tuning the current version:

| Method | Right team | Left for a person | Wrong team |
|---|---|---|---|
| Shared words alone | 16 of 30 | 11 | 3 |
| Meaning alone | 23 of 30 | 5 | 2 |
| **Meaning, then shared words** | **24 of 30 (80%)** | **3** | **3** |

This is a small test with made-up bugs, so real reports may do better or worse. An earlier version with hand-picked keywords and weights also got 24 right, but only 1 wrong.

Measure it yourself with `npm --prefix backend run accuracy`.

## Security

- **Organizations are kept apart.** The organization always comes from the login token, never from the request, so an admin cannot reach another organization's data.
- **The public never sees Jira.** Public replies contain no Jira key, link or internal error.
- **Passwords are never saved**, only a salted hash (scrypt).
- **Jira tokens are encrypted** (AES-256-GCM) and never sent back to the browser. Only the backend calls Jira.
- **The server checks every form again**, because someone can call the API without using the form.
- **Limits for one person:** 20 reports, 10 wrong passwords or 10 new organizations every 15 minutes, and 30 status checks a minute.

## Design choices

| Choice | Why |
|---|---|
| A person approves every ticket | A wrong suggestion never reaches a team's Jira |
| The model runs inside the backend | No AI account, no cost for each report, and bug reports are not sent to an AI service |
| Teams are described in plain sentences | Admins do not have to maintain keyword lists and weights |
| Every suggestion shows its reason | The admin can see when it is wrong |
| The report is saved before Jira is called | If Jira is down, nothing is lost |
| Meanings are stored in MongoDB, with no separate vector database | There are few teams and reports to compare, so one database is enough |

## Known limitations

- Each organization has one admin. There is no password reset, and email addresses are not confirmed.
- Anyone can choose "I test the product".
- Anyone with the link who guesses a reference number can see that report's status.
- Every report waits for an admin, so tickets are not created instantly.
- Matching can pick the wrong team, and works best in English.
- Bugs that sound alike can be different, such as a login failure on Android and on iOS. That is why an admin confirms every duplicate.
- If Jira creates a ticket but its reply times out, a retry can create a second one.
- It is set up to run on your own computer. Before putting it online, add HTTPS, because passwords and login tokens are sent to the backend.
- Real Jira was tested once, before organizations were added: one ticket was created and showed as `Open`. Connecting through Settings, `In Progress` and `Resolved` are tested only with a fake Jira.
- There are no email notifications or file attachments.

**Future work:** more admins for each organization, password reset, email updates, and learning from the teams that admins choose.

## How I used Code0

I used Code0 to plan and build the first version of this project, for one organization, one task at a time. I drew the architecture and made the decisions. Code0 asked questions, wrote the plans for me to approve, wrote the code and tests, and explained each step.

### Five tasks done with Code0

| Task | What I asked for | How Code0 helped | How it was checked | Result |
|---|---|---|---|---|
| **1. Architecture** | Turn my drawing into a plan | Compared it with my brief, and asked about the two differences: admin approval and AI matching | I answered both questions and approved the plan | A plan of 10 tasks, with admin approval and no paid AI service |
| **2. Matching by meaning** | Match bugs to a description of each team | Measured the first version, found it got only 5 of 15 tuning bugs right, and tried four ways to improve it | Measured on 30 other sample bugs: 24 went to the right team | Comparing sentence by sentence got 13 of 15 |
| **3. Review and retry** | Approve reports and create tickets | Made sure that two clicks at the same moment create only one ticket, and tested it | Tests for double clicks, a failing Jira and retry. In real Jira, retrying did not make a second ticket | One ticket for each approved report |
| **4. Security check** | Review the code before finishing | Found that status checks had no limit, and confirmed that password guesses needed one | Tests go over each limit and expect to be refused | Both now have a limit, with tests |
| **5. Frontend tests** | Test the frontend too | Planned and wrote 21 tests, then broke copies of the app in 12 ways to see if the tests noticed | All 21 tests pass on the real app, and each broken copy made at least one test fail | All 12 were noticed, and one command checks the whole path |

Code0 also added the Swagger API docs and the logo, and took the screenshots on this page.

I made the decisions and approved the plans. Code0 ran the tests, the measurements and the real Jira check.

### Code0 in pictures

**Planning.** Code0 offered several ways to match teams, and I answered in my own words. The task list is on the right.

![Code0 asks how teams should be matched](docs/screenshots/code0-planning.png)

**Team matching and tickets.** Code0's map of the files involved, from where a request arrives.

![Code0 map of team matching and ticketing](docs/screenshots/code0-matching.png)

**The whole project.** The backend is blue and the frontend is green. Arrows show which folder uses which.

![Code0 graph of the backend and frontend folders](docs/screenshots/code0-graph.png)

**The first version, finished.** All 10 planned tasks are done.

<img src="docs/screenshots/code0-tasks.png" alt="All 10 tasks done in Code0" width="360">

### Other AI help

I also used Claude. It helped me compare project ideas and wrote the first brief. After the first version, it wrote the code and tests for the change to many organizations: sign up and login, separate data, team management, Jira settings and matching by description only. I decided what that change should do. It also restyled the pages.

### Credits

- The look follows [ChronoTask by Outcrowd](https://dribbble.com/shots/25000009-ChronoTask-Landing-Page), with our own logo, text and code. The home page animations follow a reference video I chose, and use plain CSS.
- The logo was made from Emil Doepler's painting "Heimdall an der Himmelsbrücke" (around 1905, public domain, from Wikimedia Commons). A script turned the painting into black and white strokes.
