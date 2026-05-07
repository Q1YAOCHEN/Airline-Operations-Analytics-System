## BostonAir Operations Control Center

BostonAir is an internal-facing control center built with Next.js 16 and Tailwind CSS 4 that helps operations teams manage passengers, airports, aircraft, employees, reservations, flights, and payments from a single responsive dashboard backed by SQL Server.

## Overview
- Multi-module CRUD experience with contextual Active Module cards and validation.
- Server Actions + REST routes wired to a SQL Server database through the `mssql` driver.
- Responsive layout styled with Tailwind CSS 4 and modern dark-mode gradients.

## Tech Stack
- Next.js 16 (App Router)
- React 19
- Tailwind CSS 4
- MSSQL via `mssql` driver and Connection Pools
- TypeScript

## Getting Started
1. **Install dependencies**
   ```bash
   npm install
   ```
2. **Create your environment file**  
   ```bash
   cp .env.example .env.local
   ```
   Update `.env.local` with your SQL Server credentials (details below).
3. **Run the development server**
   ```bash
   npm run dev
   ```
4. Visit `http://localhost:3000` to explore the dashboard. The Next.js dev server hot-reloads on save.

## Environment Configuration
All sensitive configuration lives in `.env.local` (never commit this file). The app reads every variable below via `process.env` inside `src/lib/db.ts`.

| Variable | Description |
| --- | --- |
| `DB_SERVER` | SQL Server hostname. Supports the `host:port` format; when omitted, `DB_PORT` is used. |
| `DB_PORT` | Optional port override when it is not embedded in `DB_SERVER`. |
| `DB_DATABASE` | Database name that stores BostonAir tables. |
| `DB_USER` | SQL login with read/write access to the database. |
| `DB_PASSWORD` | Password for `DB_USER`. |
| `DB_ENCRYPT` | Set to `true` when the server requires encrypted connections; defaults to disabled. |

Example `.env.local` (also available as `.env.example`):

```bash
DB_SERVER=localhost
DB_PORT=1433
DB_DATABASE=bostonair
DB_USER=app_user
DB_PASSWORD=super-secret-password
DB_ENCRYPT=false
```

## Available Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Next.js dev server with hot reloading. |
| `npm run build` | Compile a production build. |
| `npm run start` | Serve the production build (run `npm run build` first). |

## Screenshots

| Manage Employees | Manage Aircraft (form) |
| --- | --- |
| ![Employees module](public/employees-form.png) | ![Aircraft form](public/aircraft-form.png) |

| Manage Airports | Manage Aircraft (table) |
| --- | --- |
| ![Airports table](public/airports-table.png) | ![Aircraft table view](public/aircraft-table.png) |

| Manage Payments | Manage Passengers |
| --- | --- |
| ![Payments module](public/payments-table.png) | ![Passengers module](public/passengers-table.png) |

## Contributing & Feedback
Open an issue or pull request with suggestions, UI polish, or new modules. Internal stakeholders can also file feedback directly in this repository for rapid iteration.
