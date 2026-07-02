# MediLavender - Hospital Management & Analytics Platform

MediLavender is a comprehensive hospital management and analytics platform built with React, Node.js, Express, and MongoDB. It offers dedicated portals for patients, doctors, and system administrators to manage records, appointments, and hospital analytics seamlessly.

---

## 🌟 Key Features

- **Patient Portal**: Schedule appointments, view prescriptions, and track medical history.
- **Doctor Portal**: Manage availability, accept/review patient appointments, and write digital prescriptions. (Includes auto-approval upon registration).
- **Admin Dashboard**: Overview of hospital KPIs, statistics, doctor management, and system logs.

---

## 🛠️ Technology Stack

- **Frontend**: React, React Router, Vite, Tailwind CSS, Lucide React, Recharts
- **Backend**: Node.js, Express.js, MongoDB, Mongoose, JWT authentication
- **File Storage**: Multer (profile photos, medical certificates/licenses)

---

## 🚀 Getting Started

### Prerequisites
- Node.js installed
- MongoDB running locally on `mongodb://127.0.0.1:27017`

### 1. Database Seeding
Initialize the default administrator account by running:
```bash
cd backend
npm run seed
```
**Default Admin Credentials:**
- **Email**: `admin@hospital.com`
- **Password**: `adminpassword`

### 2. Start the Backend Server
```bash
cd backend
npm run dev
```
The server will run on `http://localhost:5000`.

### 3. Start the Frontend Application
```bash
cd frontend
npm run dev
```
The client will run on `http://localhost:5173`.
