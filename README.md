# JalAlert — Water Leakage Reporting & Management System

**JalAlert** is a full-stack civic water-protection platform connecting **Citizens**, **Operational Administrators**, and **Municipal Administrators** to report water leakages with photographic proof, manage triage and repair lifecycles, and maintain a synchronized audit trail in MongoDB.

---

## Technology Stack

- **Frontend:** React 19, Vite, React Router v7, Axios, Tailwind CSS v4, Lucide React
- **Backend:** Node.js, Express 5
- **Database:** MongoDB with Mongoose
- **Authentication & Security:** JWT (`jsonwebtoken`), `bcrypt` password hashing, role-based middleware (`protect`, `authorize`), timing-safe bootstrap secret verification
- **File Uploads:** Multer (MIME, extension, 5 MB limit, and image magic-byte validation)

---

## Project Structure

```text
JalAlert Water Leakage Problem/
├── client/
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── components/
│   │   │   ├── AdminComplaintsSection.jsx
│   │   │   ├── ComplaintDetailModal.jsx
│   │   │   ├── EmptyState.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── Layout.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── StatCard.jsx
│   │   │   └── StatusBadge.jsx
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   └── NotificationContext.jsx
│   │   ├── pages/
│   │   │   ├── AdminComplaintManagement.jsx
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── CitizenDashboard.jsx
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── MunicipalAdminDashboard.jsx
│   │   │   ├── MunicipalAdminSetup.jsx
│   │   │   ├── MyComplaints.jsx
│   │   │   ├── Register.jsx
│   │   │   └── ReportLeakage.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── utils/
│   │   │   └── constants.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── .gitignore
│   ├── .oxlintrc.json
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── adminController.js
│   │   ├── authController.js
│   │   ├── complaintController.js
│   │   └── municipalAdminController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── errorHandler.js
│   │   └── uploadMiddleware.js
│   ├── models/
│   │   ├── Complaint.js
│   │   └── User.js
│   ├── routes/
│   │   ├── adminRoutes.js
│   │   ├── authRoutes.js
│   │   ├── complaintRoutes.js
│   │   └── municipalAdminRoutes.js
│   ├── uploads/
│   │   └── .gitkeep
│   ├── utils/
│   │   ├── complaintHelpers.js
│   │   ├── generateComplaintId.js
│   │   ├── generateEmployeeId.js
│   │   ├── generateToken.js
│   │   └── seedAdmin.js
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── server.js
│
├── .gitignore
└── README.md
```

---

## End-to-End Application Workflow (Start to Finish)

### 1. One-Time Municipal Administrator Setup
1. Start MongoDB, the Express backend (`server`), and the Vite frontend (`client`).
2. Visit **`/municipal-admin/setup`** (linked from `/municipal-admin/login`).
3. The backend checks `GET /api/municipal-admin/setup-status` to verify that no `municipal_admin` account exists in MongoDB and that `MUNICIPAL_SETUP_SECRET` is configured in `server/.env`.
4. Submitting the form sends `setupSecret` alongside account details to `POST /api/municipal-admin/setup`.
5. Once the first `municipal_admin` account is created:
   - A signed JWT is returned and the user is redirected to **`/municipal-admin/dashboard`**.
   - Public setup is permanently disabled (`403` on subsequent setup calls).
   - Public citizen signup (`POST /api/auth/register`) strictly rejects elevated roles (`403`).

### 2. Municipal Administrator Provisioning & Oversight
1. The Municipal Administrator signs in at **`/municipal-admin/login`** (`POST /api/municipal-admin/login`, role-restricted to `municipal_admin`).
2. Inside **`/municipal-admin/dashboard`**, five workspace sections are available:
   - **Overview:** City-wide complaint metrics (`Total`, `Pending`, `Assigned`, `In Progress`, `Resolved`), resolution completion percentage, and recent reports.
   - **Create Admin:** Provision operational `admin` accounts (`POST /api/municipal-admin/admins`) with duplicate-email checks (`409`) and automatic collision-safe Employee ID generation (`EMP-YYYY-XXXX` via `generateEmployeeId`) when an Employee ID is not manually provided.
   - **Manage Admins:** Search admin accounts, **Activate / Deactivate** access (`PATCH /api/municipal-admin/admins/:id/status`), or remove admin accounts (`DELETE /api/municipal-admin/admins/:id`). Deactivated accounts are blocked from logging in and using existing tokens (`403`).
   - **All Complaints:** Search and inspect all city complaints in read-only mode (Municipal Admins do not mutate complaint statuses directly).
   - **Logout:** Clears the JWT session and redirects to `/municipal-admin/login`.

### 3. Citizen Registration, Complaint Submission & Tracking
1. Citizens register publicly at **`/register`** (`POST /api/auth/register`, always assigned `role: 'citizen'`) or sign in at **`/login`**.
2. Authenticated citizens are redirected to **`/citizen/dashboard`**.
3. On **`/report`**, a citizen fills out title, leakage category, description, street address, city, and optionally uploads a leakage photograph (`FormData` field `image`, validated by Multer + magic-byte inspection).
4. `POST /api/complaints` generates an atomic unique tracking ID (`JAL-YYYY-XXXX`), saves the complaint in MongoDB with `status: 'Pending'`, and records the initial entry in `statusHistory`.
5. Citizens track only their own reports on **`/citizen/dashboard`** and **`/my-complaints`** (`GET /api/complaints/my`).

### 4. Admin Authentication & Complaint Management
1. Operational Administrators sign in at **`/admin/login`** (`POST /api/auth/login`) using either their **Email Address** or **Employee ID** (`EMP-YYYY-XXXX`) and password.
2. The backend verifies credentials via `bcrypt`, checks `isActive !== false`, reads the database `role`, and redirects `admin` users to **`/admin/dashboard`**.
3. On **`/admin/dashboard`** (and **`/admin/complaints`**):
   - **Overview:** Displays 6 live MongoDB KPI cards: **Total Complaints**, **Pending Complaints**, **Approved Complaints**, **In Progress Complaints**, **Resolved Complaints**, and **Rejected Complaints**.
   - **All Complaints Table:** Displays Complaint ID, Citizen Name, Title & Description, Category, Address, Image thumbnail, Submission Date, and Current Status.
   - **Search & Filters:** Filter simultaneously by **Complaint ID search**, **Status**, **Category**, and **Submission Date**.
   - **Inline Quick Approve:** Admins can click **Approve** directly on `Pending` complaint rows to transition `Pending → Approved`.

### 5. Complaint Status Lifecycle & Audit Trail
Clicking **Full View** opens `ComplaintDetailModal` with all complaint fields, uploaded photographs, and status-flow-enforced actions (`PUT /api/admin/complaints/:id/status`):

```text
Pending ──▶ Approved ──▶ In Progress ──▶ Resolved
   │
   └──▶ Rejected (requires rejectionReason)
```

- **Approve (`Pending → Approved`):** Approves valid reports with optional status remarks.
- **Reject (`Pending → Rejected`):** Requires a non-empty `rejectionReason`, saved in MongoDB and visible to the citizen.
- **Start Repair (`Approved → In Progress`):** Mobilizes repair tracking and optional progress note/remarks.
- **Update Progress (`In Progress`):** Updates `progressNote` in MongoDB.
- **Resolve (`In Progress → Resolved`):** Marks the leakage resolved with optional `resolutionImage` upload (`FormData`) and final remarks.
- **Internal Notes (`POST /api/admin/complaints/:id/notes`):** Private administrative notes visible only to `admin` and `municipal_admin` (excluded from citizen API responses).
- **Status History (`statusHistory`):** Every submission, status transition, and worker assignment appends `{ previousStatus, newStatus, updatedBy, updatedAt, remarks }` in MongoDB.

### 6. Live Citizen Dashboard Synchronization
- **`/citizen/dashboard`** and **`/my-complaints`** automatically re-sync with MongoDB on window focus, tab visibility changes, and a 15-second background interval (in addition to manual **Refresh**).
- Citizens immediately see updated statuses, rejection reasons, latest progress updates, after-repair photographs, and the full **Complaint Status History** timeline in read-only mode.

---

## Role-Based Security Matrix

| Capability / Resource | `citizen` | `admin` | `municipal_admin` |
| --- | :---: | :---: | :---: |
| Public registration (`/api/auth/register`) | Self-only | Blocked (`403`) | Blocked (`403`) |
| Submit & track own complaints (`/api/complaints/*`) | Allowed | Blocked (`403`) | Read via `/api/municipal-admin/complaints` |
| Admin Dashboard & status updates (`/api/admin/*`) | Blocked (`403`) | Allowed | Blocked (`403`) |
| Modify users or manage Admin accounts | Blocked (`403`) | Blocked (`403` / `404`) | Allowed (`/api/municipal-admin/admins*`) |
| Municipal Admin Dashboard (`/api/municipal-admin/*`) | Blocked (`403`) | Blocked (`403`) | Allowed |

---

## Local Setup & Running the Project

### Prerequisites
- Node.js v18+ (tested on Node v22)
- MongoDB running locally on `mongodb://localhost:27017/jalalert` (or a valid `MONGO_URI`)

### 1. Backend Setup (`server`)
```bash
cd server
npm install
```

Create `server/.env` from `server/.env.example`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/jalalert
JWT_SECRET=your_jwt_secret_key_here
CLIENT_URL=http://localhost:5173
ADMIN_EMAIL=admin@jalalert.gov.in
ADMIN_PASSWORD=change_this_strong_admin_password
MUNICIPAL_SETUP_SECRET=your_municipal_setup_secret_here
```

*(Optional CLI seeding for an initial `admin` account)*:
```bash
npm run seed:admin
```

Start the backend server:
```bash
npm run dev
```
The API runs on `http://localhost:5000` (health check: `GET http://localhost:5000/api/health`).

### 2. Frontend Setup (`client`)
```bash
cd client
npm install
```

Create `client/.env` from `client/.env.example`:
```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend dev server:
```bash
npm run dev
```
The app runs on `http://localhost:5173`. *(If a stale `client/node_modules/.vite/lock` triggers a Vite lock error, run `npx vite --bypass-lock` or delete the lock file.)*

---

## Key Scripts & Verification Commands

- **Backend (`server/`):**
  - `npm run dev` — Start Express server with `nodemon`
  - `npm start` — Start Express server with `node server.js`
  - `npm run seed:admin` — Seed an initial `admin` user from `.env`
- **Frontend (`client/`):**
  - `npm run dev` — Start Vite dev server
  - `npm run build` — Build production bundle into `client/dist`
  - `npm run lint` — Run `oxlint`
  - `npm run preview` — Preview production build

---

## API Reference Overview

- **Health:** `GET /api/health`
- **Auth (`/api/auth`):** `POST /register`, `POST /login` (Email or Employee ID), `GET /me`
- **Complaints (`/api/complaints`):** `POST /` (Citizen, multipart `image`), `GET /my` (Citizen), `GET /:id` (Owner Citizen or Admin)
- **Admin (`/api/admin`, `admin` only):** `GET /dashboard`, `GET /complaints`, `PUT /complaints/:id/status` (multipart optional `resolutionImage`), `POST /complaints/:id/notes`, `PUT /complaints/:id/assign`
- **Municipal Admin (`/api/municipal-admin`):**
  - Public bootstrap/auth: `GET /setup-status`, `POST /setup`, `POST /login`
  - Protected (`municipal_admin` only): `GET /dashboard`, `GET /admins`, `POST /admins`, `PATCH /admins/:id/status`, `DELETE /admins/:id`, `GET /complaints`, `GET /complaints/:id`
