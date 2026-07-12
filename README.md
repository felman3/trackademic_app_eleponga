# Trackademic Mobile App (Student Side)

Mobile version of the Trackademic System built with **React Native (Expo)** + **Express.js** + **MySQL (XAMPP)**.

**Login account (seeded in the database):**

| Field    | Value         |
| -------- | ------------- |
| SR-Code  | `23-74644`    |
| Password | `password123` |

**Demo tip:** class code `it332` (IT 332 - Integrative Programming and Technologies) is seeded but NOT yet joined — use it to demonstrate the **Join Class** feature live.
If your database already exists, just run [`database/seed_demo_class.sql`](database/seed_demo_class.sql) — no need to re-import the whole schema.

## How to run (3 steps)

### 1. Import the database

1. Open **XAMPP Control Panel** and start **Apache** and **MySQL**.
2. Open phpMyAdmin (`http://localhost/phpmyadmin`) → **SQL** tab.
3. Copy-paste the whole content of [`database/trackademic_db.sql`](database/trackademic_db.sql) and click **Go**.
   (This creates the `trackademic_db` database with all tables and sample data.)

### 2. Set your IP address then start the API server

1. Run `ipconfig` in a terminal and copy your **IPv4 Address** (e.g. `192.168.1.10`).
2. Put that IP in [`api/axiosConfig.ts`](api/axiosConfig.ts) → `const myIP = '...'`.
3. Start the Express server:

   ```bash
   npm run server
   ```

   You should see: `API Server running on port 3000`.
   Quick test in a browser: `http://localhost:3000/api/test`

### 3. Start the Expo app

In a **second** terminal:

```bash
npx expo start
```

Scan the QR code with the **Expo Go** app on your phone.
⚠️ Your phone and PC must be connected to the **same Wi-Fi network**.

## Project structure

```
trackademic_app_eleponga/
├── database/trackademic_db.sql   # MySQL schema + sample data (run in phpMyAdmin)
├── server/server.ts              # Express.js API (mysql2 + MD5 login)
├── api/axiosConfig.ts            # Axios instance (set your IP here!)
├── context/AuthContext.tsx       # Logged-in student state
├── app/
│   ├── index.tsx                 # Login screen
│   ├── notifications.tsx         # Notifications (modal)
│   ├── class/[id].tsx            # Class details: Stream, Materials, Classmates, Attendance
│   └── (tabs)/
│       ├── home.tsx              # Dashboard + announcements
│       ├── classes.tsx           # My Classes + Join Class
│       ├── performance.tsx       # My Performance table
│       └── profile.tsx           # Personal Info + QR Code + Logout
├── components/                   # AppHeader, Dropdown
└── utils/format.ts               # Date/time formatting helpers
```

## API endpoints

| Method | Endpoint                              | Description                    |
| ------ | ------------------------------------- | ------------------------------ |
| POST   | `/api/login`                          | Login with SR-Code + password  |
| GET    | `/api/students/:id`                   | Get student profile            |
| PUT    | `/api/students/:id`                   | Update student profile         |
| GET    | `/api/students/:id/classes`           | Enrolled classes + schedules   |
| GET    | `/api/students/:id/performance`       | Classwork scores + averages    |
| GET    | `/api/announcements`                  | All announcements              |
| GET    | `/api/students/:id/notifications`     | Student notifications          |
| POST   | `/api/students/:id/notifications/read`| Mark all notifications as read |
| POST   | `/api/students/:id/join-class`        | Join a class by class code     |
| GET    | `/api/classes/:id/posts`              | Class stream posts             |
| GET    | `/api/classes/:id/materials`          | Learning materials             |
| GET    | `/api/classes/:id/classmates`         | Students enrolled in the class |
| GET    | `/api/classes/:classId/attendance/:studentId` | Attendance sheet + total points |
