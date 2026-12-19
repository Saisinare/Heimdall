<img src="frontend/src/assets/logo.png" alt="Heimdall blowing his horn" width="120">

# Heimdall

Heimdall reads a bug report, suggests the right development team and, once an admin approves it, raises a Jira ticket. Many organizations can use it, each with its own report link, teams and Jira.

Testers and end users describe bugs very differently, and someone usually has to read every report, pick a team and create the ticket by hand. Heimdall suggests the team, shows why it chose it, points out similar earlier reports and creates the ticket. People still decide whether the bug is real. Automatic routing already exists in larger tools. This is a small, simple version that explains its choices.

![An admin reviews a report. A similar earlier report is shown next to it](docs/screenshots/admin-review.png)

## Features

- Any organization can sign up, and sees only its own reports, teams and settings
- Each organization gets a link to share, such as `/o/acme`
- One form for end users and testers. Testers get extra fields
- Suggests a team from plain descriptions, by meaning and then by shared words, and always says why
- Finds earlier reports about the same issue, so one bug gets one ticket
- An admin approves, changes the team, links a duplicate or rejects
- Each organization connects its own Jira Cloud in Settings. Until then, a fake Jira is used
- Saves every report before calling Jira. If Jira fails, an admin can retry
- Users check progress with a reference such as `REP-101`, and never see Jira details
- Admins can add, edit and delete teams without touching code

## Technologies

| Part | Uses |
|---|---|
| Frontend | React, React Router, Vite, Tailwind CSS |
| Backend | Node.js, Express, express-rate-limit, jsonwebtoken, Swagger UI |
| Database | MongoDB with Mongoose |
| Meaning matching | Transformers.js with the `all-MiniLM-L6-v2` model, running inside the backend |
| Tickets | Jira Cloud REST API v3 |
| Tests | Node's built-in test runner, Supertest |

## Architecture

```mermaid
flowchart TD
    User["End user or tester"] <-->|"bug report / reference and status"| React["React frontend"]
    Admin["Admin"] <-->|"review, approve, reject"| React
    React <-->|"/api"| Express["Express backend"]
    Express <--> Mongo[("MongoDB<br/>organizations, teams, reports")]
    Express <-->|"bug text / meaning as numbers"| Model["Semantic model<br/>runs inside the backend"]
    Express <-->|"only after approval"| Jira["The organization's own Jira Cloud"]
```

Everything goes through the backend. The frontend never talks to MongoDB or Jira directly.

### 1. Submitting a bug

1. The organization comes from the link, and the backend checks the form.
2. It compares the meaning of the bug with each team's description. A team that is clearly closest is suggested.
3. If the meaning is unclear, it counts the words the bug shares with each description.
4. If that does not help either, the team is `Needs Triage`.
5. The report is saved as `awaiting-review`, and the user gets a reference such as `REP-101`.

Admins write only a description for each team. There are no keyword lists or weights to maintain.

#### How meaning matching works

A small model turns the bug into a list of numbers that represents its meaning. Texts with similar meanings get similar numbers. The model runs inside the backend, so there is no API key. It is downloaded once, the first time it is needed.

- The bug is compared with each sentence of a team's description, and the best sentence is the team's score.
- A team is chosen only if its score is high enough and clearly ahead of the second team. The cut-offs are in `backend/src/config/matching.js`.
- The same numbers are used to find earlier reports about the same issue.

Descriptions work best with one kind of problem in each sentence, such as "An email was not sent."

#### How shared words work

Useful words are taken from the same descriptions. Common words such as "the" and "problem" are ignored, and so are words used by more than one team. Each remaining word counts once, and the team with the most wins. This also keeps matching working if the model cannot be loaded.

### 2. Admin review

The admin sees the suggested team, the reason for it and similar earlier reports, then chooses one:

| Choice | Result |
|---|---|
| Approve | A Jira ticket is created. The admin can change the team first |
| Mark as duplicate | The report is linked to the original. No second ticket |
| Reject | No ticket |

If Jira fails, the approved report stays `pending` and the admin can retry it.

### 3. Checking the status

| Report | The user sees |
|---|---|
| Waiting for review, or no ticket yet | `Received` |
| Ticket exists | `Open`, `In Progress` or `Resolved` |
| Duplicate | The status of the original report |
| Rejected | `Closed` |

If Jira cannot be reached, the user sees the last known status.

### Folder structure

```
backend/
  src/
    server.js       connects to MongoDB and starts the app
    app.js          builds the Express app
    slug.js         turns a name into text for links and labels
    config/         database connection and matching cut-offs
    data/           the teams every new organization starts with
    docs/           the description of the API that Swagger shows
    models/         the shape of the data in MongoDB
    routes/         which URL goes to which controller
    middleware/     login, form checks, rate limits and errors
    security/       passwords, login tokens and encryption
    controllers/    read the request and send the reply
    services/       the real work: team matching and Jira calls
  tests/
  accuracy/         measures how often the right team is chosen
frontend/
  src/
    pages/          one file per screen
    components/     pieces shared between pages
    api/            functions that call the backend
```

## Setup

You need Node.js 22 or newer, and a MongoDB database. This project uses a free [MongoDB Atlas](https://cloud.mongodb.com) cluster, but MongoDB on your own computer works too.

1. Install the packages:

   ```
   npm --prefix backend install
   npm --prefix frontend install
   ```

2. Copy `backend/.env.example` to `backend/.env`.

3. Set `MONGODB_URI` in `backend/.env`. For Atlas:
   - Create a database user, and add your IP address under Network Access.
   - Copy the connection string from Connect > Drivers.
   - Add `/heimdall_orgs` straight after `.mongodb.net`. Without it, the data goes into a database called `test`.

4. Set `JWT_SECRET` and `ENCRYPTION_KEY` to two different random texts. Run this once for each:

   ```
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

Never commit `backend/.env`. It holds your secrets, and Git already ignores it.

### Jira

Every organization starts with a **fake Jira**, so you can try everything without an account. Its tickets are named `DEMO-101`, and nothing is sent to Jira.

To use a real one, open **Admin > Settings** and enter the Jira address, email, API token and space key. Heimdall tests them before saving, and the space needs the work type `Bug`. The token is stored encrypted and is never sent back to the browser.

Each ticket is labelled with its team (such as `team-backend`, or `needs-triage`) and with who reported it (`end-user` or `tester`).

## Run

Use two terminals:

```
npm --prefix backend run dev
npm --prefix frontend run dev
```

Open http://localhost:5173. To try it:

1. Choose **Sign up** and add an organization.
2. Open your report link from the Settings page, and report "Payment fails at checkout".
3. Report the same problem in other words: "I was charged but my order never went through".
4. Open **Admin**, then the second report. The first one is listed as similar.

## Screenshots

| | |
|---|---|
| **Home page** ![Home page](docs/screenshots/home.png) | **Log in** ![Log in](docs/screenshots/login.png) |
| **Report a bug, as a tester** ![Report form](docs/screenshots/report-form.png) | **The reference** ![Reference](docs/screenshots/reference.png) |
| **Check status** ![Status page](docs/screenshots/status.png) | **Admin: reports to review** ![Report list](docs/screenshots/admin-reports.png) |
| **Admin: connect Jira** ![Settings](docs/screenshots/admin-settings.png) | **Admin: edit teams** ![Team editor](docs/screenshots/admin-teams.png) |

## Accuracy

Measured on 30 sample bugs that were written before the measurement and never used for tuning:

| Method | Right team | Left for a person | Wrong team |
|---|---|---|---|
| Shared words alone | 16 of 30 | 11 | 3 |
| Meaning alone | 23 of 30 | 5 | 2 |
| **Meaning, then shared words** | **24 of 30 (80%)** | **3** | **3** |

This is a small test with made-up bugs, so real reports may do better or worse. An earlier version with hand-picked keywords and weights also got 24 right, but only 1 wrong. We chose the simpler version because every organization would otherwise have to maintain its own keyword list.

Run it yourself with `npm --prefix backend run accuracy`.

## API

With the backend running, open **http://localhost:5000/api/docs** to read and try every route with Swagger. "Try it out" makes real calls, so approving a report there creates a real Jira ticket if the organization has connected Jira.

| Route | Who | What it does |
|---|---|---|
| `POST /api/auth/signup` | Anyone | Adds an organization and logs in |
| `POST /api/auth/login` | Anyone | Returns a login token that lasts 8 hours |
| `GET /api/organizations/:slug` | Anyone | Returns the organization's name |
| `POST /api/organizations/:slug/reports` | Anyone | Submits a bug and returns `{ "reference": "REP-101" }` |
| `GET /api/organizations/:slug/reports/:reference/status` | Anyone | Returns the reference, the status and `upToDate`, which is `false` if Jira could not be reached |
| `GET /api/admin/reports` | Admin | Lists all reports |
| `GET /api/admin/reports/:reference` | Admin | One report, with similar earlier reports |
| `POST /api/admin/reports/:reference/approve` | Admin | Creates the Jira ticket. Send `{ "team": "Mobile" }` to change the team |
| `POST /api/admin/reports/:reference/duplicate` | Admin | Links it to `{ "originalReference": "REP-101" }` |
| `POST /api/admin/reports/:reference/reject` | Admin | Closes it with no ticket |
| `POST /api/admin/reports/:reference/retry` | Admin | Tries Jira again. Does nothing if there is already a ticket |
| `GET /api/admin/teams` | Admin | Lists the teams |
| `POST /api/admin/teams` | Admin | Adds a team |
| `PUT /api/admin/teams/:id` | Admin | Changes a team's description |
| `DELETE /api/admin/teams/:id` | Admin | Deletes a team that has no unfinished reports |
| `GET /api/admin/settings` | Admin | The report link and Jira settings, without the token |
| `PUT /api/admin/settings/jira` | Admin | Tests and saves the Jira settings |

Admin routes need the login token in the `Authorization: Bearer ...` header. The organization always comes from that token, so an admin cannot reach another organization's data.

Every error has the same format. Form errors also say what is wrong with each field:

```json
{
  "error": {
    "message": "Please check the highlighted fields",
    "fields": { "title": "This field is required" }
  }
}
```

To prevent abuse, one person can send 20 reports every 15 minutes, check a status 30 times a minute, enter 10 wrong passwords every 15 minutes and add 10 organizations every 15 minutes.

## Test

```
npm --prefix backend test
npm --prefix frontend test
```

The backend tests need MongoDB. They use the server in `MONGODB_URI`, but in a separate database called `heimdall_test`, so your real data is safe. They use a fake model and a fake Jira, so nothing is downloaded and no tickets are created.

The frontend tests open the real app in a pretend browser page (jsdom), and type and click like a person: report a bug, approve it and check its status. They also cover signing up, managing teams and connecting Jira. The backend is fake, so they need no database. They do not check how the pages look.

## Known limitations

- Each organization has one admin. There is no password reset, and email addresses are not confirmed.
- Anyone can choose "I test the product".
- Anyone with the link who guesses a reference number can see that report's status.
- Every report waits for an admin, so tickets are not created instantly.
- Matching can pick the wrong team, and works best in English.
- Bugs that sound alike can be different, such as a login failure on Android and on iOS. That is why an admin confirms every duplicate.
- If Jira creates a ticket but its reply times out, a retry can create a second one.
- It has been set up to run on your own computer. Before putting it online, add HTTPS, because passwords and login tokens are sent to the backend.
- There are no email notifications or file attachments.

Future work: more admins for each organization, password reset, email updates and learning from the teams that admins choose.

## How I used Code0

I used Code0 to plan and build the first version of this project, for one organization, one task at a time. I drew the architecture and made the decisions. Code0 asked questions, wrote the plan for me to approve, wrote the code and tests, and explained each step.

| Task | What I asked for | How Code0 helped | Result |
|---|---|---|---|
| Architecture | Turn my drawing into a plan | Compared it with my brief, and asked about the two differences: admin approval and AI matching | A plan of 10 tasks, with admin approval and no paid AI service |
| Meaning matching | Match bugs to a description of each team | Measured the first version, found it got 5 of 15 tuning bugs right, and tried four ways to improve it | Comparing sentence by sentence got 13 of 15 |
| Submit route | Accept and save bug reports | Tried realistic reports and found that the keyword `page` sent payment bugs to Frontend | I had the keyword removed |
| Review and retry | Approve reports and create tickets | Made sure that two clicks at the same moment create only one ticket, and tested it | One ticket for each approved report |
| Security check | Review the code before finishing | Found that status checks had no limit, and confirmed that password guesses needed one | Both now have a limit, with tests |
| Frontend | Build the pages with Tailwind CSS | Built them, then clicked through every page in a real browser | Working pages on desktop and phone |

Some of these details changed later: team keywords were replaced by shared words, and the single admin password by a login for each organization.

### Other AI help

I also used Claude. It helped me compare project ideas and wrote the first brief. After the Code0 tasks above, it wrote the code and tests for the change to many organizations: sign up and login, separate data, team management, Jira settings and matching by description only. I decided what that change should do. It also restyled the pages. The look follows [ChronoTask by Outcrowd](https://dribbble.com/shots/25000009-ChronoTask-Landing-Page), with our own logo, text and code. The home page animations follow a reference video I chose, and use plain CSS with no animation library.

The logo was made with Code0 from Emil Doepler's painting "Heimdall an der Himmelsbrücke" (around 1905, public domain, from Wikimedia Commons). A script turned the painting into black and white strokes.
