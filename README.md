# Faculty Office Hours Booking System 🎓

A full-stack production-grade web application for scheduling faculty office hour appointments at academic institutions.

**Team 01** | Computer Science Department

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18 + Vite + TailwindCSS + Framer Motion |
| Backend | Node.js + Express.js |
| Database | PostgreSQL |
| Auth | JWT (JSON Web Tokens) + bcrypt |
| Email | Nodemailer (SMTP) |
| State | Zustand + TanStack React Query |

---

## Features

- ✅ Role-based authentication (Student / Faculty / Admin)
- ✅ Faculty creates time slots with overlap prevention
- ✅ Students view available slots and book appointments
- ✅ Real-time slot availability with conflict prevention
- ✅ Email notifications on booking/cancellation
- ✅ Student can cancel bookings (frees the slot)
- ✅ Faculty dashboard with daily/weekly appointment view
- ✅ Admin can manage users (activate/deactivate)
- ✅ Full appointment history with status tracking
- ✅ Responsive dark UI with smooth animations

---

## Project Structure

```
faculty-booking-system/
├── backend/
│   └── src/
│       ├── config/
│       │   └── database.js          # PostgreSQL connection pool
│       ├── controllers/
│       │   ├── authController.js    # Login, register, profile
│       │   ├── slotsController.js   # Slot CRUD
│       │   ├── appointmentsController.js  # Booking logic
│       │   ├── adminController.js   # Admin operations
│       │   └── notificationsController.js
│       ├── middleware/
│       │   ├── auth.js              # JWT middleware
│       │   └── errorHandler.js
│       ├── migrations/
│       │   ├── migrate.js           # Creates all tables
│       │   └── seed.js              # Demo data
│       ├── routes/
│       │   └── index.js             # All API routes
│       ├── services/
│       │   └── emailService.js      # SMTP email
│       └── server.js
├── frontend/
│   └── src/
│       ├── components/shared/
│       │   └── DashboardLayout.jsx  # Sidebar layout
│       ├── hooks/
│       │   └── useForm.js
│       ├── pages/
│       │   ├── LandingPage.jsx
│       │   ├── LoginPage.jsx
│       │   ├── RegisterPage.jsx
│       │   ├── student/
│       │   │   ├── Dashboard.jsx
│       │   │   ├── BookAppointment.jsx
│       │   │   └── MyAppointments.jsx
│       │   ├── faculty/
│       │   │   ├── Dashboard.jsx
│       │   │   ├── ManageSlots.jsx
│       │   │   └── Appointments.jsx
│       │   └── admin/
│       │       ├── Dashboard.jsx
│       │       ├── ManageUsers.jsx
│       │       └── Appointments.jsx
│       ├── services/
│       │   └── api.js               # Axios + all API calls
│       ├── store/
│       │   └── authStore.js         # Zustand auth state
│       └── styles/
│           └── globals.css
└── package.json
```

---

## Setup & Installation

### Prerequisites
- Node.js v18+
- PostgreSQL 14+
- Git

### Step 1: Clone & Install

```bash
git clone <repo-url>
cd faculty-booking-system
npm run install:all
```

### Step 2: Database Setup

```sql
-- In PostgreSQL / pgAdmin
CREATE DATABASE faculty_booking_db;
```

### Step 3: Backend Environment

```bash
cp backend/.env.example backend/.env
# Edit backend/.env with your DB credentials and JWT secret
```

### Step 4: Run Migrations & Seed

```bash
cd backend
npm run migrate   # Creates all tables
npm run seed      # Adds demo data
```

### Step 5: Run Development Servers

```bash
# From root directory
npm run dev
```

This starts:
- Backend: http://localhost:5000
- Frontend: http://localhost:5173

---

## Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Student | bharath@student.edu | Password@123 |
| Faculty | priya.sharma@college.edu | Password@123 |
| Admin | admin@college.edu | Password@123 |

---

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Get current user |

### Slots
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/slots/available | Get available slots |
| GET | /api/slots/my-slots | Faculty's own slots |
| POST | /api/slots | Create slot(s) |
| DELETE | /api/slots/:id | Delete slot |

### Appointments
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/appointments | Book appointment |
| GET | /api/appointments/my | My appointments |
| PUT | /api/appointments/:id/cancel | Cancel appointment |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/admin/users | List all users |
| PUT | /api/admin/users/:id/toggle-active | Toggle user status |
| GET | /api/admin/stats | Dashboard stats |

---

## Production Deployment

### Backend (Render / Railway)
1. Set all environment variables
2. Change `DB_HOST` to cloud DB URL
3. Set `NODE_ENV=production`

### Frontend (Vercel / Netlify)
1. Build: `cd frontend && npm run build`
2. Set `VITE_API_URL` to backend URL
3. Deploy `dist/` folder

---

## Aligned with Project Report

| Report Section | Implementation |
|---------------|----------------|
| FR-01 Login | JWT auth with role detection |
| FR-02 Manage Slots | Faculty slot CRUD with overlap check |
| FR-03 View Available | Real-time slot listing with filters |
| FR-04 Book Appointment | Atomic booking with PostgreSQL transactions |
| FR-05 Prevent Double Booking | DB-level FOR UPDATE lock |
| FR-06 Cancel Appointment | Cancellation with slot release |
| FR-07 View Appointment List | Faculty dashboard with daily view |
| FR-08 Admin Manage Users | Admin user control panel |
| UC-01 User Login | LoginPage.jsx + authController |
| UC-02 Manage Office Hours | ManageSlots.jsx + slotsController |
| UC-03 View Available Slots | BookAppointment.jsx |
| UC-04 Book Appointment | BookAppointment.jsx + appointmentsController |
| UC-05 Cancel Appointment | MyAppointments.jsx |
| UC-06 View Appointment List | FacultyAppointments.jsx |
| UC-07 Manage Users | AdminUsers.jsx + adminController |
