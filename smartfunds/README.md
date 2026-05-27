# 💼 SmartFunds — Expense Tracking System (MERN Stack)

A full-stack MERN application for group expense tracking and management.

---

## 🗂 Project Structure

```
smartfunds/
├── server/                    # Node.js + Express backend
│   ├── index.js               # Entry point
│   ├── .env                   # Environment variables
│   ├── package.json
│   ├── config/
│   │   ├── db.js              # MongoDB connection
│   │   └── email.js           # Nodemailer email utility
│   ├── middleware/
│   │   ├── auth.js            # JWT protect + adminOnly
│   │   └── errorHandler.js    # Central error handler
│   ├── models/
│   │   ├── User.js            # User schema
│   │   ├── Expense.js         # Expense schema
│   │   └── Notification.js    # Notification schema
│   └── routes/
│       ├── auth.js            # /api/auth/*
│       ├── users.js           # /api/users/*
│       ├── expenses.js        # /api/expenses/*
│       └── notifications.js   # /api/notifications/*
│
├── client/                    # React frontend
│   ├── public/
│   │   └── index.html         # HTML shell
│   └── src/
│       ├── index.js           # React entry point
│       ├── index.css          # Global CSS variables & resets
│       ├── App.js             # Router + layout shell
│       ├── App.css            # All component styles
│       ├── context/
│       │   ├── AuthContext.js # Login/logout/session state
│       │   └── ToastContext.js# Toast notifications
│       ├── components/
│       │   ├── Sidebar.js     # Navigation sidebar
│       │   ├── Avatar.js      # User avatar component
│       │   ├── Modal.js       # Reusable modal wrapper
│       │   ├── ProgressBar.js # Expense progress bar
│       │   ├── StatCard.js    # Dashboard stat card
│       │   └── ProtectedRoute.js # Auth guard
│       ├── pages/
│       │   ├── LoginPage.js   # Sign in + Register
│       │   ├── Dashboard.js   # Stats + recent expenses
│       │   ├── ExpensesPage.js# Full expense management
│       │   ├── UsersPage.js   # Team + Group Leaders CRUD
│       │   ├── NotificationsPage.js
│       │   └── ProfilePage.js # Edit profile + password
│       └── utils/
│           ├── api.js         # Axios instance with JWT
│           └── helpers.js     # Formatting & utility fns
│
├── seed.js                    # Database seeder script
├── package.json               # Root scripts (runs both)
└── README.md
```

---

## ⚙️ Prerequisites

- **Node.js** v18+ — https://nodejs.org
- **MongoDB** (local or Atlas) — https://www.mongodb.com
- **npm** v9+

---

## 🚀 Setup & Run

### 1. Install dependencies

```bash
# From the smartfunds/ root folder:
npm run install-all
```

This installs root, server, and client dependencies in one command.

### 2. Configure environment

Edit `server/.env`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/smartfunds
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRE=7d

# Optional: for email notifications
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
FROM_EMAIL=noreply@smartfunds.io
CLIENT_URL=http://localhost:3000
```

### 3. Seed the database (demo data)

```bash
cd smartfunds
node seed.js
```

Demo accounts created:

| Role         | Email              | Password   |
|--------------|--------------------|------------|
| Group Leader | alex@demo.com      | Admin@123  |
| Group Leader | priya@demo.com     | Admin@123  |
| Member       | jordan@demo.com    | User@123   |
| Member       | sam@demo.com       | User@123   |
| Member       | morgan@demo.com    | User@123   |

### 4. Run the application

```bash
# From smartfunds/ root — runs both server + client:
npm run dev
```

Or separately:

```bash
# Terminal 1 — Backend (port 5000):
npm run server

# Terminal 2 — Frontend (port 3000):
npm run client
```

Open **http://localhost:3000** in your browser.

---

## 🔑 Features

### Group Leader (Admin)
- Create, edit, delete expenses and assign to any user
- Add new Group Leaders and Members
- Edit/remove any user
- View all expenses, dashboard stats, and team overview

### Member (User)
- View their own assigned expenses
- Update progress percentage (0–100%)
- View their notifications
- Edit their own profile and password

---

## 🔌 API Endpoints

| Method | Endpoint                          | Access       | Description                    |
|--------|-----------------------------------|--------------|--------------------------------|
| POST   | /api/auth/register                | Public       | Create account                 |
| POST   | /api/auth/login                   | Public       | Login, returns JWT             |
| GET    | /api/auth/me                      | Private      | Current user info              |
| PUT    | /api/auth/update-profile          | Private      | Update name/email/password     |
| GET    | /api/users                        | Private      | All users (admin) / own (user) |
| POST   | /api/users                        | Admin        | Add new user                   |
| PUT    | /api/users/:id                    | Admin        | Edit user                      |
| DELETE | /api/users/:id                    | Admin        | Remove user                    |
| GET    | /api/expenses                     | Private      | Fetch expenses                 |
| GET    | /api/expenses/stats               | Private      | Dashboard stats                |
| POST   | /api/expenses                     | Admin        | Create expense                 |
| PUT    | /api/expenses/:id                 | Admin        | Edit expense                   |
| PATCH  | /api/expenses/:id/progress        | Private      | Update progress                |
| DELETE | /api/expenses/:id                 | Admin        | Delete expense                 |
| GET    | /api/notifications                | Private      | Get notifications              |
| PATCH  | /api/notifications/mark-all-read  | Private      | Mark all read                  |
| DELETE | /api/notifications/:id            | Private      | Remove notification            |
