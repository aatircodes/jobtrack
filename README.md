
# JobTrack – Job Application Management System

JobTrack is a MERN stack web application that helps students and job seekers manage and track their job applications.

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

- [Project Status](#project-status)
- [Architecture](#architecture)
- [Getting Started](#getting-started)
- [API Reference](#api-reference)
- [Data Models](#data-models)
- [Business Rules](#business-rules)
- [Security](#security)
- [Error Handling](#error-handling)
- [Testing](#testing)
- [Deployment Notes](#deployment-notes)
- [Known Limitations](#known-limitations)

## Project Status

The backend is complete and tested. It covers authentication, application management and the dashboard summary. The React frontend is still being built, so the feature list above describes the finished project, and this README currently documents the backend only. Frontend setup and screens will be added once that work is done.

## Architecture

### Folder structure

```
jobtrack/
├── client/                      React frontend (in progress)
├── server/
│   ├── config/
│   │   └── db.js                MongoDB connection
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── applicationController.js
│   │   └── dashboardController.js
│   ├── middleware/
│   │   ├── authMiddleware.js    protect: verifies the JWT
│   │   └── errorMiddleware.js   notFound and errorHandler
│   ├── models/
│   │   ├── User.js
│   │   └── Application.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── applicationRoutes.js
│   │   └── dashboardRoutes.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
└── README.md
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

### Setup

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

## Testing

The API was tested manually with Postman against a local server and a MongoDB Atlas database. There are no automated tests yet.

| Area | Coverage |
|---|---|
| Authentication | Register, login and `/auth/me`: valid and invalid input, wrong credentials, missing and wrong-scheme tokens |
| Applications | 48 cases across create, list, get one, update and delete: validation, trimming, defaults, search, filter, sort, malformed ids and malformed JSON |
| Dashboard | 13 cases: empty account, counts, selection rate, recent applications, each follow-up group, the 7-day boundary, invalid `today` values and missing authentication |

Two accounts were used to check user isolation: one user could not read, update or delete the other's applications, and the other's records did not appear in list or dashboard results. A separate run confirmed that a delete attempt by the wrong user leaves the record in place.

Tip for Postman: when the Authorization tab is set to Bearer Token, it overrides a manually typed Authorization header. Set the tab to No Auth when testing a missing or wrong-scheme token.

## Deployment Notes

- Set `NODE_ENV=production` and confirm that a failing request returns only `{ "message": ... }`, with no stack trace.
- Generate a new `JWT_SECRET` locally for production and set `CLIENT_URL` to the deployed frontend origin.
- Install with `npm install --omit=dev` on the server.
- `npm audit` currently reports 2 moderate findings that come from nodemon, which is a development dependency only. Do not run `npm audit fix --force`.

## Known Limitations

- The list endpoint has no pagination. It returns all of a user's applications, which is fine for a personal tracker.
- Follow-up reminders are shown on the dashboard only. There are no emails or browser notifications.
- Tests are manual. Automated tests are not part of this version.
