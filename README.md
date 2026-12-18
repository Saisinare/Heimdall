# Heimdall

Heimdall reads a bug report, suggests the right development team and, once an admin approves it, raises a Jira ticket.

> Work in progress. This page describes the agreed design. Parts of it are not built yet.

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

When keywords do not settle it, a small model (`all-MiniLM-L6-v2`) turns the bug into a list of numbers that represents its meaning. Texts with similar meanings get similar numbers. The model runs inside the backend, so there is no API key. It is downloaded once, the first time it is needed.

- The bug is compared with each sentence of a team's description, and the best sentence is the team's score.
- A team is chosen only if its score is high enough and clearly ahead of the second team. The cut-offs are in `backend/src/config/matching.js`.
- The same numbers are used to find earlier reports about the same issue.

Descriptions work best with one kind of problem in each sentence, such as "An email was not sent."

`npm --prefix backend run accuracy` shows the scores for a few sample bugs. Those samples were used to choose the cut-offs, so they are not a fair measure of accuracy.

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

If Jira cannot be reached, the user sees the last known status. Users never see the Jira key or link.

## Folder structure

```
backend/
  src/
    server.js       connects to MongoDB and starts the app
    app.js          builds the Express app
    seed.js         adds the starting teams
    config/         database connection and settings
    models/         the shape of the data in MongoDB
    routes/         which URL goes to which controller
    middleware/     checks and error handling around the controllers
    controllers/    read the request and send the reply
    services/       the real work: team matching and Jira calls
  tests/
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

4. Add the starting teams:

   ```
   npm --prefix backend run seed
   ```

Never commit `backend/.env`. It holds your passwords, and Git already ignores it.

### Jira

`JIRA_MODE` in `backend/.env` chooses which Jira is used:

- `demo` (the default) is a **fake Jira**, so you can run the project without an account. Its tickets are named `DEMO-101`, and nothing leaves your computer.
- `real` creates tickets in Jira Cloud. Fill in `JIRA_BASE_URL`, `JIRA_EMAIL`, `JIRA_API_TOKEN` and `JIRA_PROJECT_KEY`. The project needs the work type `Bug`.

Each ticket is labelled with its team (`team-frontend`, `team-backend`, `team-mobile` or `needs-triage`) and with who reported it (`end-user` or `tester`).

## Run

Use two terminals:

```
npm --prefix backend run dev
npm --prefix frontend run dev
```

Open http://localhost:5173.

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

One person can send 20 reports every 15 minutes.

## Test

```
npm --prefix backend test
```

The tests need MongoDB. They use the server in `MONGODB_URI`, but in a separate database called `heimdall_test`, so your real data is safe. They use a fake model, so nothing is downloaded.
