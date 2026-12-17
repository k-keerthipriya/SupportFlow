# SupportFlow — Support Ticket Management Dashboard

SupportFlow is a full-stack help-desk application for creating, tracking, filtering, and managing customer support tickets.

## Features
- Dashboard with ticket totals, open tickets, in-progress tickets, and resolved tickets
- Create, view, update, and delete support tickets
- Search by customer, subject, or ticket ID
- Filter by status and priority
- Priority and status badges
- Persistent storage using a local JSON file (no MongoDB account required)
- Responsive React interface
- REST API built with Node.js and Express

## Tech stack
- Frontend: React, Vite, plain CSS
- Backend: Node.js, Express
- Storage: JSON file (`backend/data/tickets.json`)

## Requirements
- Node.js 20.19+ (or a compatible newer version)
- npm

## Run locally

Open a terminal in the `SupportFlow` folder:

```bash
npm install
npm run install:all
npm run dev
```

The frontend runs at `http://localhost:5173` and the API runs at `http://localhost:5000`.

> The root install command installs the development runner. `npm run install:all` installs frontend and backend dependencies.

## API endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | API health check |
| GET | `/api/tickets` | List tickets; supports `?status=Open`, `?priority=High`, `?search=login` |
| GET | `/api/tickets/:id` | Get one ticket |
| POST | `/api/tickets` | Create a ticket |
| PATCH | `/api/tickets/:id` | Update ticket fields |
| DELETE | `/api/tickets/:id` | Delete a ticket |

### Example ticket body

```json
{
  "customer": "Aarav Sharma",
  "email": "aarav@example.com",
  "subject": "Unable to access my account",
  "description": "The password reset link is not working.",
  "priority": "High",
  "status": "Open",
  "category": "Account"
}
```

## Project structure

```text
SupportFlow/
├── backend/
│   ├── data/tickets.json
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── package.json
└── .gitignore
```

## GitHub upload
1. Extract the ZIP file.
2. Open the extracted `SupportFlow` folder.
3. Create a new GitHub repository named `SupportFlow`.
4. Upload the contents of the extracted folder (not the ZIP itself).
5. Do not upload `node_modules`.

## Notes
- Ticket data is stored in `backend/data/tickets.json`.
- This is a portfolio/demo project. It does not include production authentication, role-based access control, email notifications, or deployment configuration.
