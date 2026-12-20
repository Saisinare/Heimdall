# Heimdall: full project details

This file explains how every part of Heimdall works and why it was built that way. For a short introduction and setup steps, start with the [README](../README.md).

## Contents

1. [What Heimdall does](#1-what-heimdall-does)
2. [Architecture](#2-architecture)
3. [Technologies](#3-technologies)
4. [Every file](#4-every-file)
5. [Settings](#5-settings)
6. [Database](#6-database)
7. [Submitting a bug](#7-submitting-a-bug)
8. [Choosing the team](#8-choosing-the-team)
9. [Similar reports and duplicates](#9-similar-reports-and-duplicates)
10. [Admin review](#10-admin-review)
11. [Jira](#11-jira)
12. [Checking the status](#12-checking-the-status)
13. [API](#13-api)
14. [Errors](#14-errors)
15. [Security](#15-security)
16. [Frontend](#16-frontend)
17. [Commands](#17-commands)
18. [Tests](#18-tests)
19. [Accuracy](#19-accuracy)
20. [Design decisions](#20-design-decisions)
21. [Known limitations](#21-known-limitations)
22. [Common problems](#22-common-problems)
23. [Words used in this project](#23-words-used-in-this-project)
24. [Putting it online](#24-putting-it-online)

## 1. What Heimdall does

Someone reports a bug. Heimdall suggests which team should fix it, an admin checks the suggestion, and only then is a Jira ticket created. The person who reported the bug can follow its progress with a reference such as `REP-101`.

Many organizations can use Heimdall. Each one signs up, shares its own link such as `/o/acme`, and sees only its own reports, teams and settings.

| Person | What they can do |
|---|---|
| End user | Report a bug with a short form, and check its status |
| Tester | The same, with extra technical fields |
| Admin | Review reports, change the team, link duplicates, reject, retry Jira, manage teams, and connect Jira. Each organization has one admin |

## 2. Architecture

```mermaid
flowchart TD
    User["End user or tester"] --> React
    Admin --> React
    React["Frontend: React"] <-->|"JSON over /api"| Express["Backend: Express"]
    Express <--> Mongo[("MongoDB")]
    Express <--> Model["Local AI model"]
    Express <-->|"only after approval"| Jira["Jira Cloud, or the fake Jira"]
```

- The frontend talks only to the backend. It never contacts MongoDB or Jira.
- The AI model runs inside the backend. Bug text is not sent to an AI service.
- In development, Vite runs on port 5173 and passes every `/api` call to the backend on port 5000.

A request goes through the backend in this order:

```
route -> middleware (limits, login, form checks) -> controller -> services -> models
```

| Layer | Job |
|---|---|
| Routes | Connect a URL to a controller function |
| Middleware | Check the request before the controller runs, and turn errors into replies |
| Controllers | Read the request, call the services, and send the reply |
| Services | The real work: team matching and Jira |
| Models | Describe the data saved in MongoDB |

## 3. Technologies

| Part | Technology | Used for |
|---|---|---|
| Backend | Node.js 22 or newer | Running the server |
| | Express 5 | Routes and middleware |
| | Mongoose 9 | Talking to MongoDB |
| | express-rate-limit 8 | Limiting how often one person can call a route |
| | jsonwebtoken 9 | Login tokens |
| | swagger-ui-express 5 | The API docs page |
| | @huggingface/transformers 4 | Running the AI model on this computer |
| Frontend | React 19 | The pages |
| | React Router 7 | Moving between pages without reloading |
| | Tailwind CSS 4 | Styling |
| | Vite 8 | Development server and build |
| Tests | Node's own test runner | Running the tests |
| | supertest 7 | Calling the API from tests |
| | Vitest 5 | Running the frontend tests |
| | jsdom 29 | A pretend browser page for the frontend tests |
| | Testing Library | Finding, typing and clicking like a person |

The AI model is `Xenova/all-MiniLM-L6-v2`, in its smaller `q8` version. It turns text into 384 numbers.

## 4. Every file

### Backend: `backend/`

| File | What it does |
|---|---|
| `.env.example` | Example settings. Copy it to `.env` |
| `src/server.js` | Connects to the database, starts the server, then loads the AI model |
| `src/app.js` | Builds the Express app: JSON, routes, error handling and limits |
| `src/slug.js` | Turns a name into text for links and Jira labels |
| `src/httpError.js` | Makes an error with a status code and a message that is safe to show |
| `src/config/db.js` | Connects to MongoDB and disconnects |
| `src/config/hosting.js` | Settings used only online: which website may call the backend, and how many proxies to trust |
| `src/downloadModel.js` | Downloads the AI model while the host builds the backend |
| `src/config/matching.js` | The cut-off scores for comparing meanings |
| `src/data/startingTeams.js` | The three teams every new organization starts with |
| `src/security/password.js` | Hashes and checks passwords |
| `src/security/loginToken.js` | Makes and reads login tokens |
| `src/security/encryption.js` | Encrypts and decrypts Jira tokens |
| `src/docs/openapi.js` | Describes every route, for the Swagger page |
| `src/routes/authRoutes.js` | Sign up and login |
| `src/routes/organizationRoutes.js` | Public routes, under an organization's link |
| `src/routes/adminRoutes.js` | Admin routes, all behind the login |
| `src/middleware/rateLimit.js` | The four limits |
| `src/middleware/adminAuth.js` | Checks the login token and finds the admin's organization |
| `src/middleware/findOrganization.js` | Finds the organization in a public link |
| `src/middleware/validateReport.js` | Checks the bug form |
| `src/middleware/errorHandler.js` | Sends every error in the same format |
| `src/controllers/authController.js` | Sign up and login |
| `src/controllers/reportController.js` | Submit a report and read its status |
| `src/controllers/adminReportController.js` | List, open, approve, link, reject and retry |
| `src/controllers/adminTeamController.js` | List, add, edit and delete teams |
| `src/controllers/settingsController.js` | Read the settings, and test and save Jira |
| `src/services/teamChooser.js` | Runs the matching steps: meaning first, then shared words |
| `src/services/teamMatcher.js` | Finds shared words |
| `src/services/semanticMatcher.js` | Compares meanings, and finds similar reports |
| `src/services/embeddingService.js` | Loads the AI model and turns text into numbers |
| `src/services/ticketCreator.js` | Makes sure each approved report gets one ticket, and saves the result |
| `src/services/jiraTicket.js` | Turns a report into the data Jira needs |
| `src/services/jiraService.js` | Calls the real Jira |
| `src/services/demoJiraService.js` | The fake Jira |
| `src/services/jiraForOrganization.js` | Picks the organization's own Jira, or the fake one |
| `src/models/Report.js` | Shape of a bug report |
| `src/models/Team.js` | Shape of a team |
| `src/models/Organization.js` | Shape of an organization, with its admin and Jira settings |
| `accuracy/run.js` | Measures how often matching is right |
| `accuracy/tuningBugs.js` | Sample bugs used to choose the cut-offs |
| `accuracy/testBugs.js` | 30 other bugs, used only to measure |
| `tests/` | The tests, described in [section 18](#18-tests) |

### Frontend: `frontend/`

| File | What it does |
|---|---|
| `index.html` | The single HTML page that React fills |
| `vite.config.js` | Turns on React and Tailwind, and passes `/api` to the backend. Stops a Vercel build that has no `VITE_API_URL` |
| `vercel.json` | Tells Vercel to open the app for every address, such as `/o/acme` |
| `.env.example` | The one frontend setting, used only online |
| `src/main.jsx` | Starts React |
| `src/App.jsx` | The header, the menu and the list of pages |
| `src/index.css` | Loads Tailwind and sets the project's colours |
| `src/useLoad.js` | Loads data for a page, and tracks waiting and errors |
| `src/useForm.js` | Keeps a form's text, and the result of sending it |
| `src/api/client.js` | Every call to the backend goes through here |
| `src/api/reports.js` | Public calls |
| `src/api/admin.js` | Sign up, login, signing out and admin calls |
| `src/pages/HomePage.jsx` | The first page |
| `src/pages/SignUpPage.jsx` | Add an organization |
| `src/pages/LogInPage.jsx` | Admin login |
| `src/pages/AdminSettingsPage.jsx` | The report link and Jira settings |
| `src/pages/ReportPage.jsx` | The bug form and the "Thank you" screen |
| `src/pages/StatusPage.jsx` | Check a reference |
| `src/pages/AdminReportsPage.jsx` | The list of reports, with filters |
| `src/pages/AdminReportPage.jsx` | One report, with the review buttons |
| `src/pages/AdminTeamsPage.jsx` | All teams |
| `src/components/AdminLayout.jsx` | Sends visitors to the login page, or shows the organization's name and the page |
| `src/components/PublicLayout.jsx` | Finds the organization in the link for the public pages |
| `src/components/Menu.jsx` | The menu on every page. Its links depend on who is looking |
| `src/components/Icon.jsx` | The small line icons |
| `src/components/Logo.jsx` | The logo: a close crop for small sizes, and the whole figure |
| `src/assets/` | The two logo images, and the figure alone for the home page. Made from a public domain painting by Emil Doepler |
| `src/components/PageTitle.jsx` | A page heading with an optional grey second line |
| `src/components/landing/` | One file for each part of the home page, such as `Hero.jsx` and `Features.jsx` |
| `src/components/landing/Reveal.jsx` | Adds the class `seen` when its content scrolls into view |
| `src/components/landing/Words.jsx` | Text whose words appear one after another |
| `src/landing.css` | All the home page movement. It is off for people who ask their device for less motion |
| `src/components/NewTeam.jsx` | The form that adds a team |
| `src/components/TeamCard.jsx` | One team in the teams grid, with its edit form |
| `src/components/CardArt.jsx` | The grid lines and paper slips on a team card. Decoration only |
| `src/components/Field.jsx` | A label, input, hint and error |
| `src/components/Button.jsx` | Button styles |
| `src/components/Message.jsx` | Error, warning and success boxes |
| `src/components/ReviewBadge.jsx` | The small label showing where a report is |

### Other

| Path | What it holds |
|---|---|
| `README.md` | Introduction and setup |
| `docs/screenshots/` | Pictures used in the README |
| `docs/heimdall-ad.mp4` | A copy of the 55-second video. The README links to it on Google Drive |
| `render.yaml` | Tells Render how to build and run the backend |
| `.code0/tasks/` | The Code0 task list |
| `.gitignore` | Keeps secrets, packages and build output out of Git |

## 5. Settings

These are in `backend/.env`, which Git ignores. The backend reads them only when it starts, so restart it after a change.

| Name | Meaning | If it is missing |
|---|---|---|
| `PORT` | Backend port | 5000 |
| `MONGODB_URI` | Database address, including `/heimdall_orgs` | MongoDB on this computer |
| `JWT_SECRET` | Signs the login tokens. Changing it logs everyone out | The backend does not start |
| `ENCRYPTION_KEY` | Encrypts the Jira tokens. If it changes, every organization must enter its token again | The backend does not start |
| `FRONTEND_URL` | Online only: the website that may call the backend from another address | No other address may |
| `TRUST_PROXY_HOPS` | Online only: how many proxies the host puts in front of the backend | No proxy is trusted |

The frontend has one setting, `VITE_API_URL`, also only for online. It is the address of the backend, and it is read when the frontend is built.

Jira settings are not here. Each organization enters its own on the Settings page.

If you change `PORT`, change the address in `frontend/vite.config.js` too.

## 6. Database

### `organizations`

| Field | Meaning |
|---|---|
| `name` | Shown on its pages |
| `slug` | Its name in the link, such as `acme`. Unique |
| `adminEmail` | The admin's login. Unique |
| `passwordHash` | The password as a salted hash, never the password itself |
| `lastReportNumber` | The last reference number used. It starts at 100, so the first report is `REP-101` |
| `jira` | Address, email, space key and the encrypted token. Empty until Jira is connected |

### `reports`

| Field | Type | Meaning |
|---|---|---|
| `organizationId` | Id | Which organization it belongs to |
| `reference` | Text | For example `REP-101`. Unique inside one organization |
| `reporterType` | `end-user`, `tester` | Who sent it |
| `title`, `description`, `pageOrDevice` | Text | From the form |
| `stepsToReproduce`, `expectedResult`, `actualResult` | Text | From testers only |
| `environment` | `staging`, `production` | `production` for end users |
| `severity` | `low`, `medium`, `high`, `critical`, `needs-review` | `needs-review` for end users |
| `team` | Text | The suggested or chosen team, or `Needs Triage` |
| `matchMethod` | `description`, `words`, `none` | How the team was suggested |
| `matchReason` | Text | Why the team was suggested, shown to the admin |
| `score` | Number | Similarity or number of shared words, depending on the method |
| `embedding` | 384 numbers | The meaning of the title and description |
| `reviewStatus` | `awaiting-review`, `approved`, `duplicate`, `rejected` | What the admin decided |
| `duplicateOf` | Text | Reference of the original report |
| `jiraStatus` | `pending`, `created` | Whether a ticket exists |
| `jiraKey` | Text | The ticket's key |
| `jiraAttemptAt` | Date | When a ticket was last being created. Stops double clicks |
| `lastKnownStatus` | Text | Shown if Jira cannot be reached |
| `lastError` | Text | Why Jira failed, for admins only |
| `createdAt` | Date | When it was sent |

### `teams`

| Field | Meaning |
|---|---|
| `organizationId` | Which organization it belongs to |
| `name` | Team name |
| `jiraLabel` | The label put on its tickets, made from the name. Unique inside one organization |
| `description` | What the team fixes, one kind of problem in each sentence |
| `descriptionEmbeddings` | 384 numbers for each sentence |

### Starting teams

A new organization gets a copy of Frontend, Backend and Mobile, from `startingTeams.js`. The admin can change their descriptions, delete them and add others.

- The Jira label is made from the name, so "Dev Ops" becomes `team-dev-ops`. Jira creates a new label by itself.
- A team cannot be renamed, because reports remember their team by name.
- A team cannot be deleted while it has reports waiting for review or not yet in Jira.
- Teams are not read from Jira. Jira knows a team's name, but not what kinds of bugs it fixes.

Reports with no clear team get the label `needs-triage`.

## 7. Submitting a bug

1. The frontend sends the form to `POST /api/organizations/:slug/reports`.
2. `limitReports` refuses the request if this person has sent too many.
3. `validateReport` checks every field again, because the API can be called without the form. It copies only known fields, so nobody can set the team or the Jira key.
4. `chooseTeam` suggests a team and works out the report's meaning numbers.
5. The organization's report number goes up by one, and the new number is read in the same step. Two reports sent together never share a reference.
6. The report is saved as `awaiting-review`.
7. The reply holds only the reference.

Jira is not called here.

| Field | Who | Longest |
|---|---|---|
| Title | Everyone | 200 characters |
| Description | Everyone | 5000 |
| Page or device | Everyone | 200 |
| Steps to reproduce | Testers | 5000 |
| Expected result | Testers | 2000 |
| Actual result | Testers | 2000 |
| Environment | Testers | A choice |
| Severity | Testers | A choice |

Every field shown on the form is required.

## 8. Choosing the team

```mermaid
flowchart TD
    Bug["Bug text"] --> Meaning["Compare meaning with each sentence of the team descriptions"]
    Meaning -->|"0.3 or more, and 0.1 ahead"| Team["Suggest that team"]
    Meaning -->|"unclear, or the model failed"| Words["Count the words shared with each description"]
    Words -->|"one clear winner"| Team
    Words -->|"none, or a tie"| Triage["Needs Triage: a person decides"]
```

Only the teams of the same organization are compared. The admin writes one description for each team, and both steps use it.

### Step 1: meaning

- The model turns the title and description into 384 numbers, called an embedding. Texts with similar meanings get similar numbers.
- Each sentence of a team's description has its own embedding. A team's score is its best matching sentence, because a bug is usually about one thing.
- Similarity is the two lists multiplied number by number and added up. It runs from about 0 (unrelated) to 1 (same).

### Step 2: shared words

- The title, description, page or device, steps and actual result are searched. The expected result is left out, because it describes what should have happened.
- Upper and lower case, punctuation and a plural "s" are ignored. Only whole words match, so `app` does not match `happy`.
- Common words such as "the", "problem" and "work" are ignored. So are words used by more than one team, because they do not help to choose.
- Each word counts once. The team with the most words wins.

The reason shown to the admin looks like this: *Closest to "A payment failed or a customer was charged the wrong amount" (0.51). Shared words: charged, order*.

| Cut-off in `config/matching.js` | Value | Meaning |
|---|---|---|
| `MIN_TEAM_SIMILARITY` | 0.3 | The lowest score a team can win with |
| `MIN_TEAM_LEAD` | 0.1 | How far ahead of the second team it must be |
| `MIN_REPORT_SIMILARITY` | 0.4 | The lowest score for a similar report |
| `MAX_SIMILAR_REPORTS` | 5 | How many similar reports are shown |

If the model fails, shared words are used and the report is still saved. It has no embedding, so similar reports cannot be found for it.

## 9. Similar reports and duplicates

When an admin opens a report, its embedding is compared with those of the organization's earlier reports that are waiting or approved. Up to 5 with a similarity of 0.4 or more are shown.

**The admin always decides.** Two bugs can sound alike and still be different.

When a report is linked as a duplicate:

- It gets no ticket of its own.
- Its status page shows the original's status, under its own reference.
- The original's report count goes up.
- Reports already linked to it move to the new original.

A report cannot be linked to itself, to a missing report, or to one that is a duplicate or rejected.

## 10. Admin review

```mermaid
stateDiagram-v2
    [*] --> AwaitingReview
    AwaitingReview --> Approved: approve
    AwaitingReview --> Duplicate: link to original
    AwaitingReview --> Rejected: reject
    Approved --> TicketCreated: Jira works
    Approved --> Pending: Jira fails
    Pending --> TicketCreated: retry
```

- The admin can choose another team, or `Needs Triage`, before approving. The saved reason then says it was chosen by an admin and keeps the first suggestion.
- A report can be reviewed only once. Checking and changing happen in one database step, so two admins cannot both review it.
- A review cannot be undone in the app.

## 11. Jira

### Real and fake

| Organization | What happens |
|---|---|
| Has not connected Jira | Nothing is sent. Tickets are named `DEMO-101`, have no link, and always show `Open` |
| Has connected Jira | Tickets are created in its own Jira Cloud |

Both have the same two functions: `createTicket` and `getTicketStatus`. The rest of the code does not need to know which one is used.

### Connecting Jira

1. The admin enters the address, email, API token and space key on the Settings page.
2. Only `https://` addresses ending in `.atlassian.net` are accepted, so nobody can make the server call another place.
3. The backend reads the space from Jira and checks that it has the `Bug` type. Nothing is saved if this fails.
4. The token is encrypted with AES-256-GCM and saved. The browser is told only that a token exists.
5. Leaving the token empty keeps the saved one, but only for the same address and email.

Reports approved before connecting keep their `DEMO-` ticket.

### What a ticket contains

| Jira field | Value |
|---|---|
| Project | The space key from Settings |
| Type | `Bug` |
| Title | `[REP-101] ` and the report's title, on one line, up to 255 characters |
| Labels | The team's label, and `end-user` or `tester` |
| Description | Description, page or device, steps, expected result, actual result, environment, severity, and why this team was chosen |

Empty sections are left out. Jira wants descriptions as a tree of headings and paragraphs, called Atlassian Document Format, and `jiraTicket.js` builds it.

### One ticket for each report

1. `createTicketFor` claims the report by setting `jiraAttemptAt`, but only if it is approved and has no ticket.
2. A second click finds the report already claimed and does nothing.
3. If Jira works, the key is saved and `jiraStatus` becomes `created`.
4. If Jira fails, the reason is saved, the claim is removed, and the admin can retry.
5. A claim older than 30 seconds is ignored, in case the backend stopped halfway. Jira gets 10 seconds to reply, so a live attempt is never interrupted.

### Jira calls used

| Call | Purpose |
|---|---|
| `POST /rest/api/3/issue` | Create a ticket |
| `GET /rest/api/3/issue/{key}?fields=status` | Read its status |
| `GET /rest/api/3/project/{key}` | Test the settings |

The backend logs in with the organization's email and API token.

## 12. Checking the status

The backend asks Jira each time someone checks. It uses Jira's status category, not the status name, because anyone can rename a status.

| Situation | The user sees |
|---|---|
| Not reviewed, or no ticket yet | Received |
| Jira category `new` | Open |
| Jira category `indeterminate` | In Progress |
| Jira category `done` | Resolved |
| Rejected | Closed |
| Jira cannot be reached | The last known status, with a note that it may be old |

The user never sees the Jira key, the link, an error, or the original's reference.

## 13. API

Swagger shows every route at `http://localhost:5000/api/docs`, where you can also try them. To use the admin routes, run **Log in**, press **Authorize** and paste the token. "Try it out" makes real calls. The same description is at `/api/docs.json`, for tools such as Postman.

The description is written by hand in `src/docs/openapi.js`. A test fails if a route is missing from it.

| Route | Who | Send | Get back |
|---|---|---|---|
| `POST /api/auth/signup` | Anyone | `{ name, adminEmail, password }` | `201` and `{ token, organization }` |
| `POST /api/auth/login` | Anyone | `{ adminEmail, password }` | `{ token, organization }` |
| `GET /api/organizations/:slug` | Anyone | | `{ name }` |
| `POST /api/organizations/:slug/reports` | Anyone | The form | `201` and `{ reference }` |
| `GET /api/organizations/:slug/reports/:reference/status` | Anyone | | `{ reference, status, upToDate }` |
| `GET /api/admin/reports` | Admin | | All reports, newest first |
| `GET /api/admin/reports/:reference` | Admin | | One report and `similarReports` |
| `POST /api/admin/reports/:reference/approve` | Admin | `{ team }`, optional | The updated report |
| `POST /api/admin/reports/:reference/duplicate` | Admin | `{ originalReference }` | The updated report |
| `POST /api/admin/reports/:reference/reject` | Admin | | The updated report |
| `POST /api/admin/reports/:reference/retry` | Admin | | The updated report |
| `GET /api/admin/teams` | Admin | | All teams, by name |
| `POST /api/admin/teams` | Admin | `{ name, description }` | `201` and the new team |
| `PUT /api/admin/teams/:id` | Admin | `{ description }` | The updated team |
| `DELETE /api/admin/teams/:id` | Admin | | `{ deleted }` |
| `GET /api/admin/settings` | Admin | | `{ name, slug, jira }`, without the token |
| `PUT /api/admin/settings/jira` | Admin | `{ baseUrl, email, token, projectKey }` | The saved settings |

`GET /api/health` is for the host, and is not in Swagger. It answers `{ status, yourAddress }`.

Admin calls need the header `Authorization: Bearer` with the login token. Admin replies about reports also include `jiraUrl` and `reportCount`, and never include the embedding.

Example:

```
POST /api/organizations/acme/reports
{
  "reporterType": "end-user",
  "title": "Payment fails at checkout",
  "description": "I press Pay and see a 500 error",
  "pageOrDevice": "Checkout page"
}

201 Created
{ "reference": "REP-101" }
```

Rules for teams: the name is up to 50 characters and cannot be used twice. The description is required, up to 5000 characters. If it changes, its embeddings are worked out again.

## 14. Errors

Every error has the same format. `fields` is there only for form errors.

```json
{
  "error": {
    "message": "Please check the highlighted fields",
    "fields": { "title": "This field is required" }
  }
}
```

| Code | When |
|---|---|
| 400 | A form or choice is not valid |
| 401 | Wrong email or password, or a missing, fake or old login token |
| 404 | No such organization, report, team or route. Also used for another organization's data |
| 409 | The organization name or email is already used, the team has unfinished reports, or the report was already reviewed, or is not approved and cannot be retried |
| 429 | Too many requests |
| 500 | A fault in the server. Details are logged, and the user sees only "Something went wrong" |

A Jira failure during approval is not an error reply. The report comes back as approved and pending, with the reason in `lastError`.

## 15. Security

| Risk | Protection |
|---|---|
| Seeing another organization's data | Every admin query filters by the organization in the login token. A test tries every route with another organization's login |
| Faking a login | Tokens are signed with `JWT_SECRET` and last 8 hours |
| A stolen database | Passwords are salted scrypt hashes. Jira tokens are encrypted, and the key is not in the database |
| Making the server call other addresses | Only `https://*.atlassian.net` is accepted |
| Secrets in Git | `.env` is ignored, and only `.env.example` is committed |
| Jira token reaching the browser | Only the backend calls Jira |
| Jira token sent without encryption | Addresses that do not start with `https://` are refused |
| Guessing a password | 10 wrong passwords every 15 minutes |
| Adding many organizations | 10 sign ups every 15 minutes |
| Using up Jira's limits | 30 status checks a minute |
| Flooding the app with reports | 20 reports every 15 minutes |
| Setting hidden fields through the API | Only known form fields are copied |
| Leaking internal details | Public replies hold only safe fields, and server faults are hidden |

Limits are counted for each IP address and kept in memory, so restarting the backend clears them. Correct passwords do not count, but once the limit is reached, even the right password is refused until the time is up.

The browser keeps the login token only until the tab is closed. The backend checks it on every admin call, so the login page is not the real protection.

Before putting Heimdall online:

- Use HTTPS, because passwords and login tokens are sent to the backend.
- Behind a proxy, set `TRUST_PROXY_HOPS` correctly. Otherwise all visitors look like one person to the limits, or can fake their address. See [section 24](#24-putting-it-online).
- Confirm email addresses, so nobody can sign up with someone else's.

## 16. Frontend

| Address | Page |
|---|---|
| `/` | What Heimdall does |
| `/signup`, `/login` | Add an organization, or log in |
| `/o/:slug` | Report a bug to that organization |
| `/o/:slug/status` | Check a status. Add `?reference=REP-101` to open one directly |
| `/admin` | Goes to `/admin/reports` |
| `/admin/reports` | Reports, filtered by To review, Not in Jira yet, or All |
| `/admin/reports/:reference` | Review one report |
| `/admin/teams` | Manage teams |
| `/admin/settings` | The report link and Jira |

- **Form:** choosing "I test the product" shows the extra fields. If sending fails, the text stays in the form.
- **Loading data:** `useLoad` gives each page its data, a waiting state, an error and a way to load again.
- **Calling the backend:** `callApi` turns every failure into an error with a message, and field errors if there are any.
- **Signing out:** if the backend refuses the login token, the app signs out and shows the login page.
- **Accessibility:** labels, hints and errors are connected to their inputs, and errors are read out by screen readers.

| Colour | Value | Used for |
|---|---|---|
| `ink` | `#16213a` | Main text |
| `muted` | `#55607a` | Less important text |
| `line` | `#d5dbe6` | Borders |
| `paper` | `#f5f7fa` | Background |
| `accent` | `#0b6468` | Buttons and links |
| `accent-dark` | `#084b4e` | Buttons under the mouse |
| `danger` | `#b42318` | Errors and Reject |

## 17. Commands

Run these from the main project folder.

| Command | What it does |
|---|---|
| `npm --prefix backend install` | Installs backend packages |
| `npm --prefix frontend install` | Installs frontend packages |
| `npm --prefix backend run dev` | Starts the backend, and restarts it when code changes |
| `npm --prefix backend start` | Starts the backend without watching for changes |
| `npm --prefix frontend run dev` | Starts the frontend on http://localhost:5173 |
| `npm --prefix frontend run build` | Builds the frontend into `frontend/dist` |
| `npm --prefix frontend run preview` | Shows the built frontend |
| `npm --prefix backend test` | Runs the backend tests |
| `npm --prefix frontend test` | Runs the frontend tests |
| `npm --prefix backend run accuracy` | Measures the matching |

## 18. Tests

There are 100 backend tests and 21 frontend tests.

| File in `backend/tests/` | Tests | What it checks |
|---|---|---|
| `adminReports.test.js` | 16 | Login needed, approve, change team, duplicates, reject, retry, double clicks |
| `jiraService.test.js` | 13 | Ticket content, login, status words, failures, timeouts, testing settings, the fake Jira |
| `organizations.test.js` | 11 | Sign up, login, keeping organizations apart, Jira settings and the token |
| `teamMatcher.test.js` | 10 | Shared words, ties, whole words, the order of the two steps |
| `semanticMatcher.test.js` | 9 | Similarity, cut-offs, similar reports |
| `validateReport.test.js` | 9 | Form checks for both kinds of reporter |
| `adminTeams.test.js` | 8 | Listing, adding, editing and deleting teams |
| `reportStatus.test.js` | 7 | Every status, Jira being down, no Jira details shown, the limit |
| `submitReport.test.js` | 7 | Saving, model failure, references, the limit |
| `apiDocs.test.js` | 5 | Every route is in the API docs, and the page opens |
| `hosting.test.js` | 5 | Only the frontend may call from another address, proxies, the health check |

- `testDatabase.js` is shared code. It stops at once if the database is not `heimdall_test`, because the tests delete data.
- The tests use a fake model and a fake Jira. `app.locals` holds the model, Jira and limits, so a test can replace them.
- The files run one at a time, because they share one database.
- The frontend was also clicked through in a real browser, using the fake Jira.

Real Jira was tested by hand with one ticket, before each organization had its own settings: a refusal followed by a retry, the ticket's content, a duplicate, and the `Open` status. `In Progress` and `Resolved` have been tested only with made-up Jira replies.

| File in `frontend/tests/` | Tests | What it checks |
|---|---|---|
| `adminReview.test.jsx` | 7 | Login, approve, Jira failure and retry, reject, duplicate, old login |
| `reportBug.test.jsx` | 4 | Sending the form, tester fields, form errors, unknown link |
| `reportStatus.test.jsx` | 3 | The status, unknown reference, Jira being down |
| `signUp.test.jsx` | 2 | Adding an organization, and a name that is already used |
| `teams.test.jsx` | 2 | Adding, editing and deleting a team |
| `settings.test.jsx` | 2 | Connecting Jira, and Jira refusing |
| `mainPath.test.jsx` | 1 | Report a bug, log in, approve it, check its status |

- `fakeBackend.jsx` opens the real app and answers its calls. A test fails if the app calls a route that the test did not list.
- `setup.js` cleans up after each test.
- The replies are fakes, so the backend tests must still check the real ones. Layout is not checked.

## 19. Accuracy

| Method, on 30 new bugs | Right team | Left for a person | Wrong team |
|---|---|---|---|
| Shared words alone | 16 | 11 | 3 |
| Meaning alone | 23 | 5 | 2 |
| **Meaning, then shared words** | **24 (80%)** | **3** | **3** |

- The cut-offs were chosen with 15 other bugs, of which 13 were right. That number is not a fair measure, because the cut-offs were chosen to suit them.
- Nothing was changed after the measurement to suit the 30 test bugs. They had also been used once to measure the earlier keyword version.
- That earlier version, with hand-picked keywords and weights, got 24 right, 5 left for a person and 1 wrong. The new version is as often right, but sends 2 more bugs to the wrong team. An admin checks every suggestion.
- This is a small test with made-up bugs. Real reports may do better or worse.

## 20. Design decisions

| Decision | Why |
|---|---|
| An admin approves every report | Wrong or repeated reports never reach Jira |
| Only a description for each team | Every organization would otherwise have to maintain keyword lists and guess weights |
| Meaning before shared words | Meaning was right more often: 23 of 30 against 16 |
| One admin, kept inside the organization | No separate users collection is needed yet |
| Jira settings tested before saving | A typing mistake is found at once, not when the first bug is approved |
| A local model instead of an AI service | No cost, no API key, and bug text stays on the server |
| "Needs Triage" when unsure | Asking a person is better than sending a bug to the wrong team |
| Compare sentence by sentence | One embedding for a whole description mixed its topics. This raised the tuning result from 5 to 13 of 15 |
| Save the report before calling Jira | If Jira is down, nothing is lost |
| Show the last known status | An old answer, marked as old, is better than an error |
| A fake Jira | A new organization can try everything before connecting its own |

## 21. Known limitations

- On Render's free plan the backend sleeps after 15 quiet minutes. The next visitor waits about a minute.
- Each organization has one admin. There is no password reset, and email addresses are not confirmed.
- Signing out forgets the login token in the browser, but a copied token works until its 8 hours are over.
- Anyone with an organization's link who guesses a reference can see that report's status.
- If an organization changes to another Jira site, links and statuses of its older tickets stop working.
- Matching can be wrong, and works best in English.
- If Jira creates a ticket but its reply is lost, a retry can create a second one.
- The report list has no pages, and similar reports are compared one by one, so thousands of reports would be slow.
- The version of the AI model is not fixed, so a new download could differ.
- The backend listens on every network connection of the computer, not only on `localhost`.
- There are no email notifications or file attachments.

## 22. Common problems

| Problem | Likely cause and fix |
|---|---|
| "Could not start the backend" and a MongoDB error | MongoDB is not running, or Atlas does not allow your IP address. Add it under Network Access |
| Data goes into a database called `test` | `/heimdall_orgs` is missing from `MONGODB_URI`, before the `?` |
| "JWT_SECRET is missing in .env" | Add `JWT_SECRET` and `ENCRYPTION_KEY`, as shown in `.env.example` |
| "Too many wrong passwords" | Wait 15 minutes, or restart the backend |
| "Could not compare meanings" in the backend window | The model could not be loaded. The first use needs the internet |
| "Unsupported state or unable to authenticate data" on a report | `ENCRYPTION_KEY` was changed. Enter the Jira token again in Settings |
| "Jira replied with 400" | The project key is wrong, you may not create tickets there, or it has no `Bug` type. The message says more |
| "Jira replied with 401" | The email or API token is wrong |
| "The server is not available" on the page | The backend is not running |

## 23. Words used in this project

| Word | Meaning |
|---|---|
| Reference | The number a user gets, such as `REP-101` |
| Triage | Deciding who should handle a bug |
| Embedding | A list of numbers that represents the meaning of a text |
| Similarity | How alike two embeddings are, from about 0 to 1 |
| Cut-off | The lowest score that counts |
| Organization | A company using Heimdall. Its data is kept apart from the others |
| Slug | A name made safe for a link, such as `acme-shop` |
| Hash | A one-way scramble of a password. It can be checked but not reversed |
| Login token (JWT) | Signed text that proves who is logged in |
| Middleware | Code that runs before a controller |
| Rate limit | How often one person may do something |
| Duplicate | A report about a bug that was already reported |

## 24. Putting it online

The backend runs on Render and the frontend on Vercel, both from the `main` branch. Both give HTTPS.

**1. Backend on Render**

1. Choose **New > Blueprint** and connect this repository. Render reads `render.yaml`. To use a region near your database, add `region` to that file first, because it cannot be changed later.
2. Enter `MONGODB_URI`. Use a new database name, such as `/heimdall_prod`, so your own test data stays apart.
3. For `FRONTEND_URL`, enter `https://example.com` for now. Render makes `JWT_SECRET` and `ENCRYPTION_KEY` itself.
4. In Atlas, under Network Access, add the addresses from **Connect > Outbound** on the Render service. Deploy again if the first try could not reach MongoDB.

**2. Frontend on Vercel**

1. Import the same repository and set **Root Directory** to `frontend`.
2. Add `VITE_API_URL` with the Render address, such as `https://heimdall-backend.onrender.com`, then deploy.

**3. Connect them**

1. In Render, change `FRONTEND_URL` to the Vercel address. Only this address can call the backend, so Vercel's preview addresses cannot.
2. Open `/api/health` on the Render address. `yourAddress` must be your own public IP address. If it is another address, raise `TRUST_PROXY_HOPS` by 1 and look again.
3. Then send a made-up address. `yourAddress` must still be your own. If it is `1.2.3.4`, the number is too high:

   ```
   curl -H "X-Forwarded-For: 1.2.3.4" https://heimdall-backend.onrender.com/api/health
   ```
