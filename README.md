
# JobTrack – Job Application Management System

JobTrack is a MERN stack web application that helps students and job seekers manage and track their job applications.

## Live Demo

- Frontend: https://jobtrack-chi-kohl.vercel.app
- API: https://jobtrack-tdox.onrender.com/api (health check: https://jobtrack-tdox.onrender.com/api/health)

The API runs on a Render free instance, which goes to sleep after a period of inactivity. The first request after that can take about a minute, so open the frontend a few minutes before using it.

## Project Documents

The project report, the cover page and the presentation slides are in the `docs/` folder.

- `docs/Project_Report.pdf`: the project report
- `docs/Project_Presentation.pptx`: the presentation slides

## Features

- User registration and login
- Add, edit, view, and delete job applications
- Track application status
- Dashboard with application statistics
- Search and filter applications
- Follow-up reminders

## Tech Stack

- Frontend: React.js, React Router, Tailwind CSS
- Backend: Node.js, Express.js
- Database: MongoDB, Mongoose
- Authentication: JWT, bcryptjs
- API: REST APIs, Axios

## Contents

- [Live Demo](#live-demo)
- [Architecture](#architecture)
- [Getting Started](#getting-started)
- [API Reference](#api-reference)
- [Data Models](#data-models)
- [Business Rules](#business-rules)
- [Security](#security)
- [Error Handling](#error-handling)
- [Frontend](#frontend)
- [Testing](#testing)
- [Deployment Notes](#deployment-notes)
- [Known Limitations](#known-limitations)

## Architecture

### Folder structure

```
jobtrack/
├── client/       React frontend: pages, components, routes and API service (Vite, Tailwind CSS)
├── server/       Express API: models, controllers, routes and middleware (MongoDB, Mongoose)
└── README.md     Project documentation
```

### How a request is handled

1. `server.js` applies CORS (limited to `CLIENT_URL`) and JSON body parsing.
2. The request goes to the matching router under `/api/auth`, `/api/applications` or `/api/dashboard`.
3. On private routes, `protect` reads the Bearer token, verifies it, loads the user and sets `req.user`.
4. The controller runs the request. Every database query for applications includes `userId: req.user._id`.
5. If anything throws, the controller passes the error to `next(error)`. Unknown routes go to `notFound`, and `errorHandler` turns every error into a consistent JSON response.

The server starts listening only after the database connection succeeds.

## Getting Started

### Prerequisites

- Node.js (the project was developed on Node.js 24)
- A MongoDB Atlas cluster and its connection string
- Postman or a similar tool for trying the API

### Server setup

Run these commands inside the `server/` folder:

```
cd server
npm install
Copy-Item .env.example .env
```

The `Copy-Item` command is for PowerShell. On macOS or Linux, use `cp .env.example .env`.

Open `.env` and fill in the values below.

| Variable | Description |
|---|---|
| `PORT` | Port the API listens on. Default is 5000. |
| `MONGO_URI` | MongoDB Atlas connection string. The project uses a database named `jobtrack`. |
| `JWT_SECRET` | Long random string used to sign tokens. |
| `CLIENT_URL` | Frontend origin allowed by CORS. For local development: `http://localhost:5173`. |

Generate the secret locally instead of using a website:

```
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### Running the server

| Command | Purpose |
|---|---|
| `npm run dev` | Starts the server with nodemon and restarts on file changes |
| `npm start` | Starts the server with Node |

To check that it is running, open `http://localhost:5000/api/health`. It returns `{ "message": "JobTrack API is running" }`.

### Client setup

Start the server first. Then run these commands inside the `client/` folder:

```
cd client
npm install
Copy-Item .env.example .env
```

Use `cp .env.example .env` on macOS or Linux. The client needs one variable:

| Variable | Description |
|---|---|
| `VITE_API_URL` | Base URL of the API, including `/api`. For local development: `http://localhost:5000/api`. |

| Command | Purpose |
|---|---|
| `npm run dev` | Starts the Vite dev server at `http://localhost:5173` |
| `npm run build` | Creates a production build in `dist/` |
| `npm run lint` | Runs ESLint |

The address `http://localhost:5173` must match `CLIENT_URL` in the server's `.env`, otherwise the browser blocks the requests through CORS.

## API Reference

The base URL is `http://localhost:5000/api`. Request and response bodies are JSON.

Private routes need this header:

```
Authorization: Bearer <token>
```

Successful responses follow the shape `{ "message": "...", ...data }`. Dates are sent and returned in `YYYY-MM-DD` form, and stored at UTC midnight.

### Authentication

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/auth/register` | Public | Create an account |
| POST | `/auth/login` | Public | Log in and receive a token |
| GET | `/auth/me` | Private | Get the logged-in user |

**Register**

```json
{ "name": "Test User", "email": "test@example.com", "password": "secret123" }
```

Returns 201 `User registered successfully` with `user: { id, name, email }`. Returns 400 if a field is missing or invalid, and 409 `Email is already registered` for a duplicate email. Passwords must be at least 6 characters.

**Login**

```json
{ "email": "test@example.com", "password": "secret123" }
```

Returns 200 `Login successful` with a `token` (valid for 7 days) and the same `user` object. An unknown email and a wrong password both return 401 `Invalid email or password`.

**Current user**

`GET /auth/me` returns 200 `User fetched successfully` with the `user` object.

### Applications

All application routes are private, and each user can only reach their own records.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/applications` | Create an application |
| GET | `/applications` | List applications, with search, filter and sort |
| GET | `/applications/:id` | Get one application |
| PUT | `/applications/:id` | Update an application |
| DELETE | `/applications/:id` | Delete an application |

**Fields**

| Field | Required | Notes |
|---|---|---|
| `company` | Yes | Trimmed, cannot be empty |
| `position` | Yes | Trimmed, cannot be empty |
| `appliedDate` | Yes | Valid date |
| `status` | No | `Applied`, `Interview`, `Selected` or `Rejected`. Defaults to `Applied`. |
| `location` | No | Free text |
| `jobType` | No | `On-site`, `Hybrid` or `Remote` |
| `followUpDate` | No | Valid date |

**Create**

```json
{
  "company": "Example Technologies",
  "position": "Java Developer",
  "location": "Noida",
  "jobType": "Hybrid",
  "appliedDate": "2026-12-01",
  "status": "Applied",
  "followUpDate": "2026-12-10"
}
```

Returns 201 `Application created successfully` with the saved `application`. Optional fields sent as empty strings are ignored, and any `userId` in the body is ignored. The owner is always the logged-in user.

**List**

`GET /applications?search=java&status=Interview&sort=newest`

| Parameter | Values | Behaviour |
|---|---|---|
| `search` | Any text | Case-insensitive match on company or position |
| `status` | One of the four statuses | Returns only that status |
| `sort` | `newest` (default) or `oldest` | Sorts by applied date |

Returns 200 `Applications fetched successfully` with an `applications` array. An unknown `status` or `sort` value returns 400 (`Invalid status filter` or `Invalid sort value`). Empty parameters are ignored.

**Get one**

Returns 200 `Application fetched successfully` with the `application`.

**Update**

Only `company`, `position`, `appliedDate`, `status`, `location`, `jobType` and `followUpDate` can be changed. A field left out of the body stays as it is. An optional field sent as an empty string (`location`, `jobType`, `followUpDate`) is removed from the record. Returns 200 `Application updated successfully` with the updated `application`.

**Delete**

Permanent. Returns 200 `Application deleted successfully`.

For get, update and delete, a record that does not exist and a record that belongs to another user both return 404 `Application not found`. A malformed id returns 404 `Resource not found`.

### Dashboard

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/dashboard/summary` | Private | Statistics, recent applications and follow-up reminders |

Optional query parameter: `today=YYYY-MM-DD`. The client sends its local date so reminders match the user's own calendar. If it is left out, the server uses its own current date. An invalid value returns 400 `Invalid today date`.

Response (200):

```json
{
  "message": "Dashboard summary fetched successfully",
  "total": 9,
  "byStatus": { "Applied": 5, "Interview": 2, "Selected": 1, "Rejected": 1 },
  "selectionRate": 11.1,
  "recentApplications": [],
  "followUps": { "overdue": [], "today": [], "upcoming": [] }
}
```

`recentApplications` holds the latest 5 by applied date. The arrays in the example are empty only to keep it short.

## Data Models

### User (`users`)

| Field | Type | Rules |
|---|---|---|
| `name` | String | Required, trimmed |
| `email` | String | Required, unique, lowercase, trimmed, must match an email pattern |
| `password` | String | Required, minimum 6 characters, stored as a bcrypt hash, excluded from queries by default |
| `createdAt`, `updatedAt` | Date | Added by Mongoose |

### Application (`applications`)

| Field | Type | Rules |
|---|---|---|
| `userId` | ObjectId | Required, references `User` |
| `company` | String | Required, trimmed |
| `position` | String | Required, trimmed |
| `location` | String | Optional, trimmed |
| `jobType` | String | Optional, one of `On-site`, `Hybrid`, `Remote` |
| `appliedDate` | Date | Required |
| `status` | String | One of `Applied`, `Interview`, `Selected`, `Rejected`. Default `Applied`. |
| `followUpDate` | Date | Optional |
| `createdAt`, `updatedAt` | Date | Added by Mongoose |

There is one compound index on `{ userId: 1, appliedDate: -1 }`. Most reads are for one user and sorted by applied date, and the index also serves lookups by `userId` alone.

## Business Rules

- **Ownership.** Every application read, update, delete and dashboard calculation is limited to the logged-in user's records.
- **Selection rate.** Selected applications divided by all applications, as a percentage rounded to one decimal place. It is 0 when the user has no applications.
- **Follow-up reminders.** They apply only to applications with status Applied or Interview, and only to records that have a follow-up date.
  - Overdue: the follow-up date is before today.
  - Due today: the follow-up date is today.
  - Upcoming: the follow-up date is after today and up to and including 7 days from today.
  - Each group is sorted with the earliest date first.
- **Dates.** Dates are stored as date-only values at UTC midnight, so comparing against `today` is an exact match with no time-of-day issues.
- **Statuses.** Only the four statuses above are accepted, in the same spelling everywhere.

## Security

- Passwords are hashed with bcryptjs (10 salt rounds) before they are saved. The password field is excluded from queries by default, and user objects in responses are built by hand, so a hash is never returned.
- Login returns the same error for an unknown email and a wrong password, so the API does not reveal which emails are registered.
- Tokens are JWTs signed with `JWT_SECRET`, carrying the user id, and expire after 7 days.
- Private routes use the `protect` middleware. A missing token, an invalid token, or a token for a user who no longer exists returns 401.
- Application queries always include the owner's id. Another user's record behaves exactly like a missing one, so ids are not exposed.
- The update endpoint only accepts a fixed list of fields, so `userId` cannot be changed through a request body.
- Search text is escaped before it is used in a regular expression, so characters such as `(` or `+` are matched literally.
- Query parameters are validated and rejected with a 400 when they are not recognised.
- CORS only allows the origin set in `CLIENT_URL`.

## Error Handling

Errors return JSON in this shape:

```json
{ "message": "Application not found" }
```

Validation errors also include an `errors` array that lists each problem. Stack traces are included only when `NODE_ENV` is not `production`.

| Situation | Status |
|---|---|
| Mongoose validation error | 400, with an `errors` list |
| Malformed JSON body | 400 |
| Invalid value for another field (cast error) | 400 |
| Invalid `_id` in the URL | 404, `Resource not found` |
| Missing, invalid or expired token | 401 |
| Duplicate key (for example a registered email) | 409 |
| Unexpected server error | 500, message is `Server error` in production |

## Frontend

The client is built with React 19, Vite, Tailwind CSS v4, React Router and axios.

### Screens and routes

| Route | Page | Access |
|---|---|---|
| `/register` | Register | Public |
| `/login` | Login | Public |
| `/dashboard` | Dashboard | Private |
| `/applications` | Application list | Private |
| `/applications/new` | Add application | Private |
| `/applications/:id/edit` | Edit application | Private |

Any other address redirects to `/dashboard`, and a user who is not logged in is then sent on to `/login`.

- **Register and Login.** Registration checks required fields, the 6-character minimum and matching passwords, then redirects to Login with a confirmation message. Server errors, such as a duplicate email or a wrong password, are shown above the form.
- **Dashboard.** Cards for the total and for each status, the selection rate with a simple progress bar, a follow-up panel (overdue, due today, and upcoming within 7 days), the five most recent applications, and an Add application button.
- **Application list.** A table with search by company or position, a status filter, and sorting by applied date. The search box waits 400 ms after typing stops before it sends a request. Each row has an Edit link and a Delete action that asks for confirmation inside the row before anything is sent.
- **Add and edit.** One form component serves both pages. When adding, the applied date defaults to today and the status to Applied. When editing, the page loads the record first and fills the form with its current values. After a successful save, the list shows the server's confirmation message.

### How the client works

- **Session.** After login the token is stored in `localStorage` under the key `token`, and an axios request interceptor adds it to every request as `Authorization: Bearer <token>`. On page load, `AuthContext` restores the session by calling `GET /auth/me`. The `ProtectedRoute` component waits for that check before deciding whether to show a page or redirect to Login.
- **Expired or invalid sessions.** If a request returns 401 while a token is stored, a response interceptor removes the token and sends the user to `/login`. A failed login has no stored token, so its error message reaches the form instead.
- **Dates.** Dates are sent to the API as `YYYY-MM-DD` and shown as, for example, `9 Dec 2026`. They are read from the stored text and never converted through a time zone, so a date cannot shift by a day. Today's date, used for form defaults and for follow-up reminders, comes from the browser's local calendar.
- **States.** Loading, error and empty states are shown on the dashboard and the application list, and save and delete confirmations appear as short messages above the content.
- **Design.** Inter is installed through the `@fontsource-variable/inter` package, so no external font request is made. The page and text colours are neutral stone shades. A single indigo accent is used for the main buttons, links, the active navigation item, the progress bar and the edge of the statistic cards. The four status badges and the error and success messages keep their own colours.

## Testing

Both parts of the project were tested manually. There are no automated tests yet.

### Backend

The API was tested with Postman against a local server and a MongoDB Atlas database.

| Area | Coverage |
|---|---|
| Authentication | Register, login and `/auth/me`: valid and invalid input, wrong credentials, missing and wrong-scheme tokens |
| Applications | 48 cases across create, list, get one, update and delete: validation, trimming, defaults, search, filter, sort, malformed ids and malformed JSON |
| Dashboard | 13 cases: empty account, counts, selection rate, recent applications, each follow-up group, the 7-day boundary, invalid `today` values and missing authentication |

Two accounts were used to check user isolation: one user could not read, update or delete the other's applications, and the other's records did not appear in list or dashboard results. A separate run confirmed that a delete attempt by the wrong user leaves the record in place.

Tip for Postman: when the Authorization tab is set to Bearer Token, it overrides a manually typed Authorization header. Set the tab to No Auth when testing a missing or wrong-scheme token.

### Frontend

The client was tested in the browser against the running API, using a checklist for each page.

| Area | Coverage |
|---|---|
| Register and login | Empty and invalid input, mismatched passwords, duplicate email, wrong password, redirect after login, redirect away from the login page when already logged in |
| Session | Refresh keeps the user logged in, logout removes the token, private pages redirect to Login without a token, direct URLs load correctly |
| Application list | Empty state, search, status filter, sort, no-match state with Clear filters, inline delete confirmation and cancel, save and delete messages, error state when the API is stopped and recovery when it returns |
| Add and edit | Required-field messages, default date and status, prefilled values on edit, status change, clearing optional fields, unknown and malformed ids |
| Dashboard | Empty account, status counts, selection rate, each follow-up group, links to the edit page, five most recent applications, error state when the API is stopped |
| Layout | Pages checked at a 375 px width with no horizontal page scroll |

Two accounts were used in separate browser sessions to check user isolation. One user's applications did not appear in the other user's list or dashboard, opening another user's edit address showed "Application not found", the owner's records were unchanged afterwards, and switching accounts in one window showed no leftover data.

`npm run lint` reports no problems, and `npm run build` completes successfully.

## Deployment Notes

- `NODE_ENV=production` is set on the deployed server. On the live API, a request without a token returned 401 with only `{ "message": "Not authorized, token missing" }`, and an unknown route returned 404 with only `{ "message": ... }`. Neither response contained a stack trace.
- The client reads `VITE_API_URL` when it is built, so set it to the deployed API address before running `npm run build`. The server's `CLIENT_URL` must match the address the client is served from.
- The client uses browser routing, so the host must send every path to `index.html`. Otherwise, refreshing a page such as `/applications` returns a 404 from the host.
- Generate a new `JWT_SECRET` locally for production and set `CLIENT_URL` to the deployed frontend origin.
- Install with `npm install --omit=dev` on the server.
- `npm audit` currently reports 2 moderate findings that come from nodemon, which is a development dependency only. Do not run `npm audit fix --force`. The install on Render uses `npm install --omit=dev`, and its build log reported 0 vulnerabilities.
- The API runs on a Render free web service with the root directory set to `server`, the build command `npm install --omit=dev` and the start command `npm start`. Render supplies `PORT`, and the server listens on `0.0.0.0`.
- The client runs on Vercel with the root directory set to `client`. `VITE_API_URL` is the Render API address ending in `/api`, and `client/vercel.json` rewrites every path to `index.html`.
- The live API's `CLIENT_URL` is the exact Vercel production address with no trailing slash. A CORS preflight request from that origin returned 204 with the same origin in the response header. A request from another origin still received the Vercel address in that header, so the browser blocks it.
- MongoDB Atlas allows access from `0.0.0.0/0`, because Render's free tier has no fixed outbound address. Access therefore depends on the database credentials. The password is generated by Atlas and kept out of the repository. A production system would use fixed outbound addresses or private networking.
- On the deployed site, registration, login, logout, adding, editing and deleting an application, and a refresh on `/applications` and on an edit address were checked manually in the browser.
- The two-account user isolation test was repeated on the deployed site in the browser and gave the same results as the local tests. The layout was checked again at a 375 px width after the interface restyle.

## Known Limitations

- The list endpoint has no pagination. It returns all of a user's applications, which is fine for a personal tracker.
- Follow-up reminders are shown on the dashboard only. There are no emails or browser notifications.
- The login token is kept in `localStorage`. This is simple and survives a refresh, but script injected into the page could read it, so the client avoids rendering unescaped user content. Using an HTTP-only cookie would be the alternative.
- In development, React's StrictMode mounts components twice, so the browser shows two `GET /auth/me` requests on page load. A production build sends one.
- If the API cannot be reached when the page loads, the session cannot be verified and the user is sent to the login page without an error message.
- The dashboard works out follow-up groups when it loads. A page left open past midnight shows the previous day's groups until it is reloaded.
- While the application list refetches after a search, filter or sort change, the previous results stay on screen and no loading text is shown.
- After logging in, the user always lands on the dashboard, not on the page they first asked for, and an unknown address redirects to the dashboard instead of showing a not-found page.
