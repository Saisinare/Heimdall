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

## 1. What Heimdall does

Someone reports a bug. Heimdall suggests which team should fix it, an admin checks the suggestion, and only then is a Jira ticket created. The person who reported the bug can follow its progress with a reference such as `REP-101`.

| Person | What they can do |
|---|---|
| End user | Report a bug with a short form, and check its status |
| Tester | The same, with extra technical fields |
| Admin | Review reports, change the team, link duplicates, reject, retry Jira, and edit teams |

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
route -> middleware (limits, password, form checks) -> controller -> services -> models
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
| | @huggingface/transformers 4 | Running the AI model on this computer |
| Frontend | React 19 | The pages |
| | React Router 7 | Moving between pages without reloading |
| | Tailwind CSS 4 | Styling |
| | Vite 8 | Development server and build |
| Tests | Node's own test runner | Running the tests |
| | supertest 7 | Calling the API from tests |

The AI model is `Xenova/all-MiniLM-L6-v2`, in its smaller `q8` version. It turns text into 384 numbers.

## 4. Every file

### Backend: `backend/`

| File | What it does |
|---|---|
| `.env.example` | Example settings. Copy it to `.env` |
| `src/server.js` | Connects to the database, starts the server, then loads the AI model |
| `src/app.js` | Builds the Express app: JSON, routes, error handling, limits, and which Jira to use |
| `src/seed.js` | Adds the starting teams and the counter. Safe to run again |
| `src/httpError.js` | Makes an error with a status code and a message that is safe to show |
| `src/config/db.js` | Connects to MongoDB and disconnects |
| `src/config/matching.js` | The cut-off scores for comparing meanings |
| `src/data/startingTeams.js` | The three teams added by the seed script |
| `src/routes/reportRoutes.js` | Public routes |
| `src/routes/adminRoutes.js` | Admin routes, all behind the password |
| `src/middleware/rateLimit.js` | The three limits |
| `src/middleware/adminAuth.js` | Checks the admin password |
| `src/middleware/validateReport.js` | Checks the bug form |
| `src/middleware/errorHandler.js` | Sends every error in the same format |
| `src/controllers/reportController.js` | Submit a report and read its status |
| `src/controllers/adminReportController.js` | List, open, approve, link, reject and retry |
| `src/controllers/adminTeamController.js` | List and edit teams |
| `src/services/teamChooser.js` | Runs the matching steps: keywords first, then meaning |
| `src/services/teamMatcher.js` | Keyword matching |
| `src/services/semanticMatcher.js` | Compares meanings, and finds similar reports |
| `src/services/embeddingService.js` | Loads the AI model and turns text into numbers |
| `src/services/ticketCreator.js` | Makes sure each approved report gets one ticket, and saves the result |
| `src/services/jiraTicket.js` | Turns a report into the data Jira needs |
| `src/services/jiraService.js` | Calls the real Jira |
| `src/services/demoJiraService.js` | The fake Jira |
| `src/services/chooseJira.js` | Picks the real or the fake Jira |
| `src/models/Report.js` | Shape of a bug report |
| `src/models/Team.js` | Shape of a team |
| `src/models/Counter.js` | Remembers the last reference number |
| `accuracy/run.js` | Measures how often matching is right |
| `accuracy/tuningBugs.js` | Sample bugs used to choose the cut-offs |
| `accuracy/testBugs.js` | 30 other bugs, used only to measure |
| `tests/` | The tests, described in [section 18](#18-tests) |

### Frontend: `frontend/`

| File | What it does |
|---|---|
| `index.html` | The single HTML page that React fills |
| `vite.config.js` | Turns on React and Tailwind, and passes `/api` to the backend |
| `src/main.jsx` | Starts React |
| `src/App.jsx` | The header, the menu and the list of pages |
| `src/index.css` | Loads Tailwind and sets the project's colours |
| `src/useLoad.js` | Loads data for a page, and tracks waiting and errors |
| `src/api/client.js` | Every call to the backend goes through here |
| `src/api/reports.js` | Public calls |
| `src/api/admin.js` | Admin calls, signing in and signing out |
| `src/pages/ReportPage.jsx` | The bug form and the "Thank you" screen |
| `src/pages/StatusPage.jsx` | Check a reference |
| `src/pages/AdminReportsPage.jsx` | The list of reports, with filters |
| `src/pages/AdminReportPage.jsx` | One report, with the review buttons |
| `src/pages/AdminTeamsPage.jsx` | All teams |
| `src/components/AdminLayout.jsx` | Asks for the password, then shows the admin menu |
| `src/components/TeamEditor.jsx` | The form for one team |
| `src/components/Field.jsx` | A label, input, hint and error |
| `src/components/Button.jsx` | Button styles |
| `src/components/Message.jsx` | Error, warning and success boxes |
| `src/components/ReviewBadge.jsx` | The small label showing where a report is |

### Other

| Path | What it holds |
|---|---|
| `README.md` | Introduction and setup |
| `docs/screenshots/` | Pictures used in the README |
| `.code0/tasks/` | The Code0 task list |
| `.gitignore` | Keeps secrets, packages and build output out of Git |

## 5. Settings

These are in `backend/.env`, which Git ignores. The backend reads them only when it starts, so restart it after a change.

| Name | Meaning | If it is missing |
|---|---|---|
| `PORT` | Backend port | 5000 |
| `MONGODB_URI` | Database address, including `/heimdall` | MongoDB on this computer |
| `ADMIN_PASSWORD` | The password shared by all admins | Nobody can use the admin pages |
| `JIRA_MODE` | `demo` or `real` | `demo` |
| `JIRA_BASE_URL` | Your Jira site. It must start with `https://` | Real tickets fail, with the reason shown to the admin |
| `JIRA_EMAIL` | The email of the Jira account | The same |
| `JIRA_API_TOKEN` | The API token of that account | The same |
| `JIRA_PROJECT_KEY` | The short code at the start of the project's ticket names | The same |

If you change `PORT`, change the address in `frontend/vite.config.js` too.

## 6. Database

### `reports`

| Field | Type | Meaning |
|---|---|---|
| `reference` | Text, unique | For example `REP-101` |
| `reporterType` | `end-user`, `tester` | Who sent it |
| `title`, `description`, `pageOrDevice` | Text | From the form |
| `stepsToReproduce`, `expectedResult`, `actualResult` | Text | From testers only |
| `environment` | `staging`, `production` | `production` for end users |
| `severity` | `low`, `medium`, `high`, `critical`, `needs-review` | `needs-review` for end users |
| `team` | Text | The suggested or chosen team, or `Needs Triage` |
| `matchMethod` | `keywords`, `description`, `none` | How the team was suggested |
| `matchReason` | Text | Why the team was suggested, shown to the admin |
| `score` | Number | Keyword points or similarity, depending on the method |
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
| `name` | Unique team name |
| `jiraLabel` | The label put on its tickets |
| `keywords` | A list of words, each with a weight |
| `description` | What the team fixes, one kind of problem in each sentence |
| `descriptionEmbeddings` | 384 numbers for each sentence |

### `counters`

One item named `report`, with the last number used. It starts at 100, so the first report is `REP-101`.

### Starting teams

| Team | Jira label | Keywords and weights |
|---|---|---|
| Frontend | `team-frontend` | button 3, layout 3, css 3, browser 2, menu 2, font 2, image 2 |
| Backend | `team-backend` | payment 3, 500 3, api 3, database 3, server 3, timeout 2, login 2, data 1 |
| Mobile | `team-mobile` | android 3, ios 3, iphone 3, app 2, crash 2, notification 2, phone 2, tablet 2 |

Reports with no clear team get the label `needs-triage`. Admins can change keywords and descriptions in the app. To add a team, add it to `startingTeams.js` and run the seed script again. Existing teams are not overwritten.

## 7. Submitting a bug

1. The frontend sends the form to `POST /api/reports`.
2. `limitReports` refuses the request if this person has sent too many.
3. `validateReport` checks every field again, because the API can be called without the form. It copies only known fields, so nobody can set the team or the Jira key.
4. `chooseTeam` suggests a team and works out the report's meaning numbers.
5. The counter goes up by one, and the new number is read in the same step. Two reports sent together never share a reference.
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
    Bug["Bug text"] --> Words["Add up keyword weights for each team"]
    Words -->|"one clear winner"| Team["Suggest that team"]
    Words -->|"no match, or a tie"| Meaning["Compare meaning with each team's description"]
    Meaning -->|"0.3 or more, and 0.1 ahead"| Team
    Meaning -->|"otherwise"| Triage["Needs Triage: a person decides"]
```

### Step 1: keywords

- The title, description, page or device, steps and actual result are searched. The expected result is left out, because it describes what should have happened.
- Upper and lower case and punctuation are ignored.
- Only whole words match, so `app` does not match `happy`. `crash` does not match `crashes` either.
- Each keyword counts once, however often it appears.
- The team with the most points wins. A tie goes to step 2.

Example: "Payment fails with a 500 error" gives Backend 3 + 3 = 6 points, and the other teams 0.

### Step 2: meaning

- The model turns the title and description into 384 numbers, called an embedding. Texts with similar meanings get similar numbers.
- Each sentence of a team's description has its own embedding. A team's score is its best matching sentence, because a bug is usually about one thing.
- Similarity is the two lists multiplied number by number and added up. It runs from about 0 (unrelated) to 1 (same).

| Cut-off in `config/matching.js` | Value | Meaning |
|---|---|---|
| `MIN_TEAM_SIMILARITY` | 0.3 | The lowest score a team can win with |
| `MIN_TEAM_LEAD` | 0.1 | How far ahead of the second team it must be |
| `MIN_REPORT_SIMILARITY` | 0.4 | The lowest score for a similar report |
| `MAX_SIMILAR_REPORTS` | 5 | How many similar reports are shown |

If the model fails, the keyword result is used and the report is still saved. It has no embedding, so similar reports cannot be found for it.

## 9. Similar reports and duplicates

When an admin opens a report, its embedding is compared with those of earlier reports that are waiting or approved. Up to 5 with a similarity of 0.4 or more are shown.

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

| `JIRA_MODE` | What happens |
|---|---|
| `demo` | Nothing is sent. Tickets are named `DEMO-101`, have no link, and always show `Open` |
| `real` | Tickets are created in Jira Cloud |

Both have the same three functions: `createTicket`, `getTicketStatus` and `ticketUrl`. The rest of the code does not need to know which one is used.

### What a ticket contains

| Jira field | Value |
|---|---|
| Project | `JIRA_PROJECT_KEY` |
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

The backend logs in with the email and API token.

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

| Route | Who | Send | Get back |
|---|---|---|---|
| `POST /api/reports` | Anyone | The form | `201` and `{ reference }` |
| `GET /api/reports/:reference/status` | Anyone | | `{ reference, status, upToDate }` |
| `GET /api/admin/reports` | Admin | | All reports, newest first |
| `GET /api/admin/reports/:reference` | Admin | | One report and `similarReports` |
| `POST /api/admin/reports/:reference/approve` | Admin | `{ team }`, optional | The updated report |
| `POST /api/admin/reports/:reference/duplicate` | Admin | `{ originalReference }` | The updated report |
| `POST /api/admin/reports/:reference/reject` | Admin | | The updated report |
| `POST /api/admin/reports/:reference/retry` | Admin | | The updated report |
| `GET /api/admin/teams` | Admin | | All teams, by name |
| `PUT /api/admin/teams/:id` | Admin | `{ description, keywords }` | The updated team |

Admin calls need the header `x-admin-password`. Admin replies about reports also include `jiraUrl` and `reportCount`, and never include the embedding.

Example:

```
POST /api/reports
{
  "reporterType": "end-user",
  "title": "Payment fails at checkout",
  "description": "I press Pay and see a 500 error",
  "pageOrDevice": "Checkout page"
}

201 Created
{ "reference": "REP-101" }
```

Rules for editing a team: the description is required, up to 5000 characters. Each keyword needs a word of up to 50 characters and a whole-number weight from 1 to 10, with no word listed twice. The name and the Jira label cannot be changed. If the description changed, its embeddings are worked out again.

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
| 401 | Wrong or missing admin password |
| 404 | No such report, team or route |
| 409 | The report was already reviewed, or is not approved and cannot be retried |
| 429 | Too many requests |
| 500 | A fault in the server. Details are logged, and the user sees only "Something went wrong" |

A Jira failure during approval is not an error reply. The report comes back as approved and pending, with the reason in `lastError`.

## 15. Security

| Risk | Protection |
|---|---|
| Secrets in Git | `.env` is ignored, and only `.env.example` is committed |
| Jira token reaching the browser | Only the backend calls Jira |
| Jira token sent without encryption | Addresses that do not start with `https://` are refused |
| Guessing the admin password | 10 wrong passwords every 15 minutes |
| Measuring reply time to guess the password | The comparison always takes the same time |
| Using up Jira's limits | 30 status checks a minute |
| Flooding the app with reports | 20 reports every 15 minutes |
| Setting hidden fields through the API | Only known form fields are copied |
| Leaking internal details | Public replies hold only safe fields, and server faults are hidden |

Limits are counted for each IP address and kept in memory, so restarting the backend clears them. Correct passwords do not count towards the password limit, but once it is reached, even the right password is refused until the time is up.

The browser keeps the admin password only until the tab is closed. The backend checks it on every admin call, so the sign-in screen is not the real protection.

Before putting Heimdall online:

- Use HTTPS, because the password is sent with every admin request.
- If it runs behind a proxy, set Express's `trust proxy`. Otherwise all visitors look like one person to the limits.
- Use a long `ADMIN_PASSWORD`.

## 16. Frontend

| Address | Page |
|---|---|
| `/` | Report a bug |
| `/status` | Check a status. `/status?reference=REP-101` opens one directly |
| `/admin` | Goes to `/admin/reports` |
| `/admin/reports` | Reports, filtered by To review, Not in Jira yet, or All |
| `/admin/reports/:reference` | Review one report |
| `/admin/teams` | Edit teams |

- **Form:** choosing "I test the product" shows the extra fields. If sending fails, the text stays in the form.
- **Loading data:** `useLoad` gives each page its data, a waiting state, an error and a way to load again.
- **Calling the backend:** `callApi` turns every failure into an error with a message, and field errors if there are any.
- **Signing out:** if the backend refuses the password, the app signs out and asks again.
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
| `npm --prefix backend run seed` | Adds the starting teams |
| `npm --prefix backend run dev` | Starts the backend, and restarts it when code changes |
| `npm --prefix backend start` | Starts the backend without watching for changes |
| `npm --prefix frontend run dev` | Starts the frontend on http://localhost:5173 |
| `npm --prefix frontend run build` | Builds the frontend into `frontend/dist` |
| `npm --prefix frontend run preview` | Shows the built frontend |
| `npm --prefix backend test` | Runs the tests |
| `npm --prefix backend run accuracy` | Measures the matching |

## 18. Tests

There are 84 tests.

| File in `backend/tests/` | Tests | What it checks |
|---|---|---|
| `adminReports.test.js` | 19 | Password, limits, approve, change team, duplicates, reject, retry, double clicks |
| `jiraService.test.js` | 16 | Ticket content, login, status words, failures, timeouts, the fake Jira |
| `teamMatcher.test.js` | 11 | Keywords, ties, whole words, punctuation |
| `semanticMatcher.test.js` | 9 | Similarity, cut-offs, similar reports |
| `validateReport.test.js` | 9 | Form checks for both kinds of reporter |
| `reportStatus.test.js` | 7 | Every status, Jira being down, no Jira details shown, the limit |
| `submitReport.test.js` | 7 | Saving, model failure, references, the limit |
| `adminTeams.test.js` | 6 | Listing and editing teams |

- `testDatabase.js` is shared code. It stops at once if the database is not `heimdall_test`, because the tests delete data.
- The tests use a fake model and a fake Jira. `app.locals` holds the model, Jira and limits, so a test can replace them.
- The files run one at a time, because they share one database.
- The frontend has no automated tests. It was clicked through in a real browser, using the fake Jira.

Real Jira was also tested by hand with one ticket: a refusal followed by a retry, the ticket's content, a duplicate, and the `Open` status. `In Progress` and `Resolved` have been tested only with made-up Jira replies.

## 19. Accuracy

| Method, on 30 new bugs | Right team | Left for a person | Wrong team |
|---|---|---|---|
| Keywords alone | 11 | 18 | 1 |
| **Keywords, then meaning** | **24 (80%)** | **5** | **1** |

- The cut-offs were chosen with 15 other bugs, of which 13 were right. That number is not a fair measure, because the cut-offs were chosen to suit them.
- The 30 test bugs were written before the measurement, and nothing was changed afterwards to suit them.
- This is a small test with made-up bugs. Real reports may do better or worse.
- The one wrong team was "I cannot type in the phone number box", sent to Mobile because of the keyword `phone`.

## 20. Design decisions

| Decision | Why |
|---|---|
| An admin approves every report | Wrong or repeated reports never reach Jira |
| Keywords before meaning | Keywords are simple, and the reason is easy to see |
| A local model instead of an AI service | No cost, no API key, and bug text stays on the server |
| "Needs Triage" when unsure | Asking a person is better than sending a bug to the wrong team |
| Compare sentence by sentence | One embedding for a whole description mixed its topics. This raised the tuning result from 5 to 13 of 15 |
| Save the report before calling Jira | If Jira is down, nothing is lost |
| Show the last known status | An old answer, marked as old, is better than an error |
| A fake Jira | Anyone can try the project without an account |
| No keyword `page` | The form asks for a page, so it matched almost any bug and sent payment bugs to Frontend |

## 21. Known limitations

- It is set up to run on your own computer and is not deployed.
- There are no user accounts. All admins share one password.
- Anyone who guesses a reference can see that report's status.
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
| Data goes into a database called `test` | `/heimdall` is missing from `MONGODB_URI`, before the `?` |
| The Teams page is empty | Run the seed script |
| "Wrong admin password" with the right password | Restart the backend after changing `.env` |
| "Too many wrong passwords" | Wait 15 minutes, or restart the backend |
| "Could not compare meanings" in the backend window | The model could not be loaded. The first use needs the internet |
| "Missing in .env: ..." on a report | Fill in those settings, restart, and press "Try Jira again" |
| "Jira replied with 400" | The project key is wrong, you may not create tickets there, or it has no `Bug` type. The message says more |
| "Jira replied with 401" | The email or API token is wrong |
| Old `DEMO-` reports show an old status in `real` mode | Those tickets do not exist in the real Jira |
| "The server is not available" on the page | The backend is not running |

## 23. Words used in this project

| Word | Meaning |
|---|---|
| Reference | The number a user gets, such as `REP-101` |
| Triage | Deciding who should handle a bug |
| Embedding | A list of numbers that represents the meaning of a text |
| Similarity | How alike two embeddings are, from about 0 to 1 |
| Cut-off | The lowest score that counts |
| Seed | Adding the starting data |
| Middleware | Code that runs before a controller |
| Rate limit | How often one person may do something |
| Duplicate | A report about a bug that was already reported |
