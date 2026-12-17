# Halaqati Quiz | حلقتي

An Arabic, right-to-left educational quiz application for learning circles. Teachers can publish multiple-choice quizzes and share lesson links, while students complete quizzes and receive a score and rank within their own circle.

## Features

- Teacher dashboard protected by a server-side shared secret.
- Quiz creation and lesson-specific shareable links.
- Student entry using a display name and circle name.
- Elapsed-time tracking and browser-session progress recovery.
- Server-side answer validation and scoring.
- Circle-specific ranking by score (descending), then elapsed time (ascending), with shared ranks for ties.
- Responsive Arabic RTL interface and a built-in sample quiz.

## Technology stack

| Layer | Technology |
| --- | --- |
| Frontend | HTML, CSS, vanilla JavaScript |
| Backend | JavaScript, Cloudflare Workers, JSON HTTP API |
| Data | Cloudflare D1 / SQLite, prepared statements, SQL window functions |
| Development | Wrangler, Node.js |

## Screenshots

### Student entry

![Arabic student entry page](screenshots/home.png)

### Teacher dashboard

![Quiz creation dashboard](screenshots/admin.png)

### Quiz interface

![Timed multiple-choice quiz](screenshots/quiz.png)

## Architecture

```mermaid
flowchart LR
    S[Student browser] --> W[Cloudflare Worker]
    T[Teacher browser] --> W
    W --> D[(D1 database)]
```

The Worker serves the UI and browser script, handles JSON API requests, validates teacher authorization, records attempts, and computes rankings from D1. Correct answers are not included in the student start response.

## Project structure

```text
src/worker.js         Exported Worker bundle: UI and backend
schema.sql           Reconstructed database schema (no real data)
wrangler.jsonc       Local example Worker and D1 configuration
.dev.vars.example    Local secret template
.gitignore           Excludes local secrets and database state
package.json         Development and test commands
tests/               Local API smoke tests
```

## Run locally

Requires Node.js 22.13+ and npm. The example D1 identifier is a placeholder for local development; do not use the production database.

1. Install development dependencies:
   ```sh
   npm install
   ```
2. Copy `.dev.vars.example` to `.dev.vars` and replace the value of `TEACHER_KEY` with a local-only test secret. Never commit `.dev.vars`.
3. Initialize the local database:
   ```sh
   npm run db:init
   ```
4. Start the local Worker:
   ```sh
   npm run dev
   ```
5. Open the local address printed by Wrangler. Use fictional student and circle names. To access the teacher dashboard, enter the local test secret.

For a separate cloud deployment, create a new D1 database, replace the placeholder ID, apply the schema to the new database, and configure `TEACHER_KEY` as a Worker secret. Do not connect a public portfolio demonstration to a real student database.

## Tests

```sh
npm test
```

The tests use Node's in-memory SQLite and a small D1-compatible adapter. They exercise route responses, teacher authorization, quiz creation, student attempts, scoring, and ranking. They do not contact Cloudflare or test browser rendering.

## Scope and limitations

This portfolio snapshot preserves the deployed Worker bundle supplied by the project owner, except for removing the reference to an unavailable source map. The SQL schema was reconstructed from the application's queries rather than exported from production. No production student records, account identifiers, database identifiers, or secret values are included.

The current implementation uses a shared teacher key and self-reported student names; it does not implement individual user accounts, attempt limits, or comprehensive abuse protection. Additional authentication, privacy controls, rate limiting, and a review of institutional publishing permissions are recommended before public production use. The local tests are not a complete security audit.
