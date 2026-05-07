# BostonAir Data Visualization

BostonAir Data Visualization is a repository package that combines two deliverables for an airline operations database project:

- A web-based management dashboard built with Next.js and TypeScript
- A Power BI report for interactive analytics and reporting

The project is designed around a SQL Server-backed airline dataset and focuses on managing operational entities such as passengers, airports, aircraft, employees, flights, reservations, and payments.

## Repository Contents

- `frontend/` - Next.js application for operational data management
- `powerbi/BostonAir_PowerBI.pbix` - Power BI report file

## Features

- Multi-module CRUD interface for airline operations data
- API routes for core business entities
- SQL Server integration through the `mssql` driver
- Responsive frontend built with the Next.js App Router
- Power BI report for dashboard-style visualization

## Managed Entities

The frontend includes interfaces and API support for:

- Passengers
- Airports
- Aircraft
- Employees
- Flights
- Reservations
- Payments

The code also references dependent payment and reservation-related tables such as:

- `CreditCardPayment`
- `WalletPayment`
- `BankTransferPayment`
- `BoardingPass`

## Tech Stack

### Frontend

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- SQL Server access via `mssql`

### Analytics

- Microsoft Power BI Desktop (`.pbix`)

## Project Structure

```text
BostonAir-Data-Visualization/
├── README.md
├── frontend/
│   ├── package.json
│   ├── public/
│   ├── src/
│   └── .env.example
└── powerbi/
    └── BostonAir_PowerBI.pbix
```

## Frontend Setup

### Prerequisites

- Node.js 20 or newer
- npm
- Microsoft SQL Server with a database that matches the application tables

### Installation

1. Open a terminal in `frontend/`.
2. Install dependencies:

```bash
npm install
```

3. Create a local environment file:

```bash
cp .env.example .env.local
```

4. Update `.env.local` with your SQL Server connection settings.
5. Start the development server:

```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000).

## Environment Variables

The frontend expects the following variables in `frontend/.env.local`:

| Variable | Description |
| --- | --- |
| `DB_SERVER` | SQL Server hostname, with optional `host:port` format |
| `DB_PORT` | SQL Server port when not included in `DB_SERVER` |
| `DB_DATABASE` | Target database name |
| `DB_USER` | SQL Server login username |
| `DB_PASSWORD` | SQL Server login password |
| `DB_ENCRYPT` | Set to `true` if the server requires encryption |

Example:

```bash
DB_SERVER=localhost
DB_PORT=1433
DB_DATABASE=bostonair
DB_USER=app_user
DB_PASSWORD=super-secret-password
DB_ENCRYPT=false
```

## Frontend Scripts

Run the following commands inside `frontend/`:

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Start the production server |

## Power BI Report

The Power BI file is located at:

- `powerbi/BostonAir_PowerBI.pbix`

Open it with Microsoft Power BI Desktop to review the analytics dashboard. Depending on your environment, you may need to reconnect or refresh the report data source before it renders correctly.

## Screenshots

| Employees | Aircraft Form |
| --- | --- |
| ![Employees module](frontend/public/employees-form.png) | ![Aircraft form](frontend/public/aircraft-form.png) |

| Airports | Aircraft Table |
| --- | --- |
| ![Airports table](frontend/public/airports-table.png) | ![Aircraft table](frontend/public/aircraft-table.png) |

| Payments | Passengers |
| --- | --- |
| ![Payments module](frontend/public/payments-table.png) | ![Passengers module](frontend/public/passengers-table.png) |

## Notes and Limitations

- This package does not include SQL schema creation scripts or seed data.
- A working SQL Server database is required for the frontend to function.
- No automated test suite is included in the current project files.
- The Power BI report may require local data-source reconfiguration.

## Suggested GitHub Repository Description

If you want to create a GitHub repository page for this project, a concise description could be:

`Airline operations dashboard and Power BI analytics project built with Next.js, TypeScript, SQL Server, and Power BI.`
