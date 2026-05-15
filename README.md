# Sthira Realty 🏡

A production-oriented full-stack real estate marketplace built for an Indian real estate company.

Sthira Realty includes buyer property search, agent onboarding, listing management, admin verification workflows, RERA-aware trust badges, saved properties, inquiries, audit logs, seeded demo data, and role-based dashboards for admins, agents, and buyers.

---

## 🚀 Project Overview

Sthira Realty is designed as a real estate marketplace where:

- Buyers can search, compare, save, and inquire about properties.
- Agents can apply, submit documents, manage listings, and track leads.
- Admins can verify agents, approve listings, feature properties, and monitor platform activity.

The project is built with a production-oriented structure and demonstrates real-world full-stack development concepts such as authentication, authorization, database management, file uploads, admin workflows, and audit logging.

---

## ✨ Key Features

### 👤 Buyer Features

- Browse approved property listings
- Search and filter properties
- Save favorite properties
- Compare multiple properties
- Submit property inquiries
- Request callbacks
- Schedule property visits
- View buyer dashboard history

### 🧑‍💼 Agent Features

- Agent registration and onboarding
- Submit RERA and identity documents
- Create draft property listings
- Submit listings for admin approval
- Manage property listings
- View leads and performance data

### 🛡️ Admin Features

- Approve, reject, or suspend agents
- Verify submitted property listings
- Feature selected listings
- Add internal admin notes
- View platform analytics
- Monitor approval and verification activity
- Track important actions using audit logs

---

## 🛠 Tech Stack

- Next.js App Router
- React
- Next.js API Routes
- Prisma ORM
- PostgreSQL
- JWT Cookie Authentication
- bcrypt Password Hashing
- Local File Uploads under `public/uploads`
- Role-Based Access Control for `ADMIN`, `AGENT`, and `BUYER`

---

## 🔐 Authentication & Authorization

The application supports secure role-based authentication.

### User Roles

- `ADMIN`
- `AGENT`
- `BUYER`

Each role has separate permissions, protected routes, and dashboard access.

Security features include:

- JWT-based cookie authentication
- Password hashing using bcrypt
- Protected API routes
- Role-based access control
- Admin-only approval workflows

---

## 📦 Setup Instructions

### 1. Install Dependencies

```bash
npm install
```