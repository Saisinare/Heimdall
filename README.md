# Heimdall

Heimdall reads a bug report, suggests the right development team and, once an admin approves it, raises a Jira ticket.

Testers and end users describe bugs very differently, and someone usually has to read every report, pick a team and create the ticket by hand. Heimdall suggests the team, shows why it chose it, points out similar earlier reports and creates the ticket. People still decide whether the bug is real. Automatic routing already exists in larger tools. This is a small, simple version that explains its choices.

![An admin reviews a report. A similar earlier report is shown next to it](docs/screenshots/admin-review.png)

## Features

- One form for end users and testers. Testers get extra fields
- Suggests a team by keywords, then by meaning, and always says why
- Finds earlier reports about the same issue, so one bug gets one ticket
- An admin approves, changes the team, links a duplicate or rejects
- Creates labelled tickets in Jira Cloud, or in a fake Jira for trying it out
- Saves every report before calling Jira. If Jira fails, an admin can retry
- Users check progress with a reference such as `REP-101`, and never see Jira details
- Admins can change a team's keywords and description without touching code

## Technologies

| Part | Uses |
|---|---|
| Frontend | React, React Router, Vite, Tailwind CSS |
| Backend | Node.js, Express, express-rate-limit |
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
    Express <--> Mongo[("MongoDB<br/>teams, reports, counters")]
    Express <-->|"bug text / meaning as numbers"| Model["Semantic model<br/>runs inside the backend"]
    Express <-->|"only after approval"| Jira["Jira Cloud"]
```

Everything goes through the backend. The frontend never talks to MongoDB or Jira directly.

### 1. Submitting a bug

1. The backend checks the form.
2. It scores the text against each team's keywords. A single highest score picks the team.
3. If no keyword matches, or the top teams tie, it compares the meaning of the bug with each team's description.
4. If no description is close enough, the team is `Needs Triage`.
5. The report is saved as `awaiting-review`, and the user gets a reference such as `REP-101`.

#### How keyword matching works

Each team has keywords with points. "Payment fails with a 500 error" matches Backend on `payment` (3) and `500` (3), so Backend wins with 6.

- Upper and lower case do not matter.
- Only whole words count, so `app` does not match "happened". It also means `payment` does not match "payments".
- Each keyword counts once per report.

#### How meaning matching works

A small model turns the bug into a list of numbers that represents its meaning. Texts with similar meanings get similar numbers. The model runs inside the backend, so there is no API key. It is downloaded once, the first time it is needed.

- The bug is compared with each sentence of a team's description, and the best sentence is the team's score.
- A team is chosen only if its score is high enough and clearly ahead of the second team. The cut-offs are in `backend/src/config/matching.js`.
- The same numbers are used to find earlier reports about the same issue.

Descriptions work best with one kind of problem in each sentence, such as "An email was not sent."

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
    seed.js         adds the starting teams
    config/         database connection and matching cut-offs
    data/           the starting teams
    models/         the shape of the data in MongoDB
    routes/         which URL goes to which controller
    middleware/     password, form checks, rate limits and errors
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
   - Add `/heimdall` straight after `.mongodb.net`. Without it, the data goes into a database called `test`.

4. Set `ADMIN_PASSWORD` in `backend/.env` to a long password you make up.

5. Add the starting teams:

   ```
   npm --prefix backend run seed
   ```

Never commit `backend/.env`. It holds your passwords, and Git already ignores it.

### Jira

`JIRA_MODE` in `backend/.env` chooses which Jira is used:

- `demo` (the default) is a **fake Jira**, so you can run the project without an account. Its tickets are named `DEMO-101`, and nothing is sent to Jira.
- `real` creates tickets in Jira Cloud. Fill in `JIRA_BASE_URL`, `JIRA_EMAIL`, `JIRA_API_TOKEN` and `JIRA_PROJECT_KEY`. The project needs the work type `Bug`.

Each ticket is labelled with its team (`team-frontend`, `team-backend`, `team-mobile` or `needs-triage`) and with who reported it (`end-user` or `tester`).

## Run

Use two terminals:

```
npm --prefix backend run dev
npm --prefix frontend run dev
```

Open http://localhost:5173. To try it:

1. Report "Payment fails at checkout".
2. Report the same problem in other words: "I was charged but my order never went through".
3. Open **Admin**, sign in with your `ADMIN_PASSWORD`, and open the second report. The first one is listed as similar.

## Screenshots

| | |
|---|---|
| **Report a bug, as a tester** ![Report form](docs/screenshots/report-form.png) | **The reference** ![Reference](docs/screenshots/reference.png) |
| **Check status** ![Status page](docs/screenshots/status.png) | **Admin: reports to review** ![Report list](docs/screenshots/admin-reports.png) |
| **Admin: Jira failed, so retry** ![Jira failed](docs/screenshots/jira-failed.png) | **Admin: edit a team** ![Team editor](docs/screenshots/admin-teams.png) |

## Accuracy

Measured on 30 sample bugs that were written before the measurement and never used for tuning:

| Method | Right team | Left for a person | Wrong team |
|---|---|---|---|
| Keywords alone | 11 of 30 | 18 | 1 |
| **Keywords, then descriptions** | **24 of 30 (80%)** | **5** | **1** |

This is a small test with made-up bugs, so real reports may do better or worse. The one wrong team was "I cannot type in the phone number box", which went to Mobile because of the keyword `phone`.

Run it yourself with `npm --prefix backend run accuracy`.

## API

| Route | Who | What it does |
|---|---|---|
| `POST /api/reports` | Anyone | Submits a bug and returns `{ "reference": "REP-101" }` |
| `GET /api/reports/:reference/status` | Anyone | Returns the reference, the status and `upToDate`, which is `false` if Jira could not be reached |
| `GET /api/admin/reports` | Admin | Lists all reports |
| `GET /api/admin/reports/:reference` | Admin | One report, with similar earlier reports |
| `POST /api/admin/reports/:reference/approve` | Admin | Creates the Jira ticket. Send `{ "team": "Mobile" }` to change the team |
| `POST /api/admin/reports/:reference/duplicate` | Admin | Links it to `{ "originalReference": "REP-101" }` |
| `POST /api/admin/reports/:reference/reject` | Admin | Closes it with no ticket |
| `POST /api/admin/reports/:reference/retry` | Admin | Tries Jira again. Does nothing if there is already a ticket |
| `GET /api/admin/teams` | Admin | Lists the teams |
| `PUT /api/admin/teams/:id` | Admin | Changes a team's keywords and description |

Admin routes need the password from `ADMIN_PASSWORD`, sent in the `x-admin-password` header. If it is not set, nobody can use them.

Every error has the same format. Form errors also say what is wrong with each field:

```json
{
  "error": {
    "message": "Please check the highlighted fields",
    "fields": { "title": "This field is required" }
  }
}
```

To prevent abuse, one person can send 20 reports every 15 minutes, check a status 30 times a minute, and enter 10 wrong admin passwords every 15 minutes.

## Test

```
npm --prefix backend test
```

The tests need MongoDB. They use the server in `MONGODB_URI`, but in a separate database called `heimdall_test`, so your real data is safe. They use a fake model and a fake Jira, so nothing is downloaded and no tickets are created.

## Known limitations

- There are no user accounts. All admins share one password, and anyone can choose "I test the product".
- Anyone who guesses a reference number can see that report's status.
- Every report waits for an admin, so tickets are not created instantly.
- Matching can pick the wrong team, and works best in English.
- Bugs that sound alike can be different, such as a login failure on Android and on iOS. That is why an admin confirms every duplicate.
- If Jira creates a ticket but its reply times out, a retry can create a second one.
- It has been set up to run on your own computer. Before putting it online, add HTTPS, because the admin password is sent with every admin request.
- There are no email notifications or file attachments.

Future work: logins, email updates and learning from the teams that admins choose.

## How I used Code0

I used Code0 to plan and build this project one task at a time. I drew the architecture and made the decisions. Code0 asked questions, wrote the plan for me to approve, wrote the code and tests, and explained each step.

| Task | What I asked for | How Code0 helped | Result |
|---|---|---|---|
| Architecture | Turn my drawing into a plan | Compared it with my brief, and asked about the two differences: admin approval and AI matching | A plan of 10 tasks, with admin approval and no paid AI service |
| Meaning matching | Match bugs to a description of each team | Measured the first version, found it got 5 of 15 tuning bugs right, and tried four ways to improve it | Comparing sentence by sentence got 13 of 15 |
| Submit route | Accept and save bug reports | Tried realistic reports and found that the keyword `page` sent payment bugs to Frontend | I had the keyword removed |
| Review and retry | Approve reports and create tickets | Made sure that two clicks at the same moment create only one ticket, and tested it | One ticket for each approved report |
| Security check | Review the code before finishing | Found that status checks had no limit, and confirmed that password guesses needed one | Both now have a limit, with tests |
| Frontend | Build the pages with Tailwind CSS | Built them, then clicked through every page in a real browser | Working pages on desktop and phone |
