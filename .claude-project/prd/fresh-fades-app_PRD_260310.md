# Fresh Fades — Product Requirements Document

**Version:** 1.0
**Date:** 2023-10-27
**Status:** Draft

---

## 0. Project Overview

### Product

**Name:** Fresh Fades App
**Type:** Web App (Mobile-First for Clients, Desktop-Optimized for Admin)
**Deadline:** Q1 2024
**Status:** Draft

### Description

Fresh Fades is a custom-built booking and shop management ecosystem designed for a 3-barber shop in Memphis, TN. Moving away from Booksy, this application provides a seamless transition for clients to book appointments, join a real-time walk-in queue, and participate in a localized loyalty program. It empowers the shop owner with direct data ownership, reduced platform fees, and integrated SMS communication.

### Goals

1. **Reduce Overhead:** Eliminate monthly per-barber fees associated with Booksy by moving to a self-hosted custom solution.
2. **Hybrid Queue Management:** Successfully manage both pre-booked appointments and digital walk-in entries to maximize chair occupancy.
3. **Client Retention:** Implement a proprietary loyalty and CRM system to increase visit frequency among the Memphis local clientele.

### Target Audience

| Audience | Description |
|----------|-------------|
| **Primary** | Local clients in Memphis seeking professional grooming services with easy mobile booking. |
| **Secondary** | The 3 shop barbers who need to manage their daily schedules and track earnings. |

### User Types

| Type | DB Value | Description | Key Actions |
|------|----------|-------------|-------------|
| **Client** | `0` | Regular customers | Book appointments, join walk-in queue, track loyalty points. |
| **Barber** | `1` | Service providers (3 total) | Manage personal schedule, view upcoming cuts, mark services as complete. |
| **Admin** | `99` | Shop Owner | Manage all barbers, adjust shop hours, view financial analytics, manage CRM. |

### User Status

| Status | DB Value | Behavior |
|--------|----------|----------|
| **Active** | `0` | Full access to booking and profile features. |
| **Suspended** | `1` | Restricted from booking (used for repeated no-shows). Show: "Please contact the shop to book." |
| **Withdrawn** | `2` | Account deactivated; data anonymized after 30 days for GDPR/Privacy compliance. |

### MVP Scope

**Included:**
- SMS-based Authentication (OTP).
- Appointment Booking Engine (Barber-specific).
- Real-time Walk-in Queue with estimated wait times.
- Automated SMS Reminders (24h and 1h before).
- Basic Loyalty (Digital punch card: 10th cut free).
- Stripe Integration for deposits/full payments.

**Excluded (deferred):**
- Multi-location support (Future expansion).
- Advanced Inventory/Product Sales (Retail).
- In-app Video Consultations.

---

## 1. Terminology

### Core Concepts

| Term | Definition |
|------|------------|
| **Fresh Fades** | The brand and platform name. |
| **The Chair** | Refers to an active service session currently in progress. |
| **Walk-in Queue** | A digital line for clients without appointments, sorted by "First Come, First Served." |
| **No-Show** | A client who misses an appointment without cancelling 2 hours prior. |

### User Roles

| Role | Description |
|------|-------------|
| **Guest** | Can view barber profiles and available time slots but must register to book. |
| **Client** | Authenticated user who can manage their own bookings and loyalty status. |
| **Admin** | The shop owner with full oversight of the 3-barber operation. |

### Status Values

| Enum | Values | Description |
|------|--------|-------------|
| **BookingStatus** | `PENDING`, `CONFIRMED`, `COMPLETED`, `CANCELLED`, `NOSHOW` | Tracks the lifecycle of an appointment. |
| **QueueStatus** | `WAITING`, `NEXT_UP`, `IN_CHAIR`, `FINISHED` | Tracks the real-time status of walk-in clients. |

### Technical Terms

| Term | Definition |
|------|------------|
| **OTP** | One-Time Password sent via SMS for secure, passwordless login. |
| **Webhooks** | Used to receive real-time updates from Stripe (payments) and Twilio (SMS delivery). |

---

## 2. System Modules

### Module 1 — Booking Engine

Handles the complex logic of availability, barber schedules, and service durations.

#### Main Features

1. **Service Catalog** — List of services (Fade, Beard Trim, etc.) with specific durations and prices.
2. **Availability Logic** — Checks barber working hours against existing appointments and buffer times.
3. **Conflict Resolution** — Prevents double-booking a single barber chair.

#### Technical Flow

##### Appointment Creation

1. User selects a service and a specific barber.
2. App fetches available slots from the backend (NestJS) for the selected date.
3. Backend calculates availability by checking `Appointments` table + `BarberSchedules`.
4. User selects a time and proceeds to payment (Stripe).
5. On success:
   - Appointment record created with `CONFIRMED` status.
   - SMS confirmation sent via Twilio.
6. On failure:
   - Slot is released; user shown "Slot no longer available."

---

### Module 2 — Walk-in Queue Management

A real-time "Virtual Line" for the Memphis shop location.

#### Main Features

1. **Digital Check-in** — Clients join the queue via the app or a tablet at the shop front.
2. **Wait Time Estimation** — Algorithm calculates wait time based on average service duration and number of people ahead.
3. **Status Notifications** — SMS sent when the user is "Next Up."

#### Technical Flow

1. User clicks "Join Queue" and selects "Any Barber" or a specific one.
2. Backend adds entry to `Queue` table with a timestamp.
3. Frontend (React) uses a polling or WebSocket mechanism to show live position.
4. When a barber marks a previous client as `FINISHED`, the next person in queue moves to `NEXT_UP`.
5. SMS triggered: "You're next! Please head to the shop."

---

### Module 3 — CRM & Loyalty

Tracks client history and rewards frequent visitors.

#### Main Features

1. **Client Profiles** — Stores hair preferences, last service date, and "no-show" count.
2. **Digital Punch Card** — Automatically increments a counter for every `COMPLETED` appointment.
3. **Automated Re-engagement** — SMS sent to clients who haven't visited in 4 weeks ("Time for a fresh fade?").

---

## 3. User Application

### 3.1 Page Architecture

**Stack:** React (Vite), React Router, Tailwind CSS, Axios.

#### Route Groups

| Group | Access |
|-------|--------|
| Public | Landing page, Barber profiles, Service list |
| Auth | Login (OTP), Registration |
| Protected | Booking, Queue status, Profile, Loyalty card |

#### Page Map

**Public**
| Route | Page |
|-------|------|
| `/` | Home (Shop info, Call to Action) |
| `/barbers` | Meet the 3 Barbers |
| `/services` | Service Menu & Pricing |

**Auth**
| Route | Page |
|-------|------|
| `/auth/login` | Phone Number Input |
| `/auth/verify` | OTP Code Verification |

**Protected**
| Route | Page |
|-------|------|
| `/book` | Booking Flow (Step-by-step) |
| `/queue` | Live Walk-in Queue Status |
| `/profile` | My Appointments & History |
| `/loyalty` | Digital Punch Card |

---

### 3.2 Feature List by Page

#### `/` — Home
- Hero section with "Book Now" and "Join Queue" buttons.
- Shop address (Memphis, TN) with Google Maps integration.
- Current shop status (Open/Closed).

#### `/book` — Booking Flow
- **Step 1:** Select Service (Fade, Taper, Shave, etc.).
- **Step 2:** Select Barber (Barber A, Barber B, Barber C, or "First Available").
- **Step 3:** Date/Time Picker (Calendar view).
- **Step 4:** Payment/Deposit (Stripe Elements).

#### `/queue` — Live Queue
- Current estimated wait time (e.g., "45 mins").
- Number of people currently in line.
- "Join Queue" button (disabled if shop is closed or queue is full).
- Real-time position tracker (e.g., "You are #3 in line").

#### `/loyalty` — Digital Punch Card
- Visual representation of 10 slots.
- Progress bar showing how many cuts until the next free one.
- "Refer a friend" link.

---

## 4. Admin Dashboard

### 4.1 Page Architecture

**Access:** Admin/Barber roles only.

| Route | Page |
|-------|------|
| `/admin` | Daily Overview (The "Today" View) |
| `/admin/calendar` | Master Schedule (All 3 Barbers) |
| `/admin/queue` | Queue Management Console |
| `/admin/clients` | CRM / Client List |
| `/admin/analytics` | Revenue & Booking Stats |
| `/admin/settings` | Shop Hours & Service Config |

---

### 4.2 Feature List by Page

#### `/admin` — Daily Overview
- Today's total appointments count.
- "In the Chair" status for each of the 3 barbers.
- Quick-toggle for "Shop Busy" mode (increases estimated wait times).

#### `/admin/calendar`
- Drag-and-drop calendar (FullCalendar.io).
- View by Barber or View All.
- Manual appointment entry (for phone-in bookings).

#### `/admin/queue` — Queue Management
- List of all walk-ins.
- Buttons to: "Call to Chair," "Mark No-Show," "Remove from Queue."
- Manual "Add to Queue" for walk-ins who walk through the physical door.

#### `/admin/clients` — CRM
- Searchable database of all Memphis clients.
- View individual "Freshness" (visit frequency).
- Flag "Problem Clients" (No-shows).

---

## 5. Tech Stack

### Architecture

The system uses a modern TypeScript-based stack for type safety and scalability.

```
fresh-fades-app/
├── backend/    ← NestJS API (Node.js)
├── frontend/   ← React (Client-facing Mobile Web)
└── admin/      ← React (Admin-facing Dashboard)
```

### Technologies

| Layer | Technology | Version | Purpose |
|-------|------------|---------|---------|
| Backend | NestJS | 10.x | Modular API Framework |
| Language | TypeScript | 5.x | Type safety across stack |
| ORM | TypeORM | 0.3.x | Database mapping |
| Database | PostgreSQL | 15.x | Relational data store |
| Frontend | React | 18.x | UI Library |
| Routing | React Router | 6.x | Navigation |
| State | Zustand | — | Lightweight global state |
| CSS | Tailwind CSS | 3.x | Styling |
| Build | Vite | 4.x | Fast build tool |

### Third-Party Integrations

| Service | Purpose |
|---------|---------|
| **Twilio** | SMS OTP and Appointment Reminders. |
| **Stripe** | Payment processing and deposit handling. |
| **Cloudinary** | Hosting barber profile photos and shop gallery. |

### Key Decisions

| Decision | Rationale |
|----------|-----------|
| **PostgreSQL** | Chosen for robust relational handling of complex booking schedules and ACID compliance for payments. |
| **Zustand** | Preferred over Redux for simplicity in managing UI states like "Current Queue Position." |
| **SMS-only Auth** | Barbershop clients prefer quick access; eliminates "forgot password" friction. |

### Environment Variables

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | Connection string for PostgreSQL. |
| `STRIPE_SECRET_KEY` | API key for payment processing. |
| `TWILIO_AUTH_TOKEN` | Credentials for sending SMS. |
| `FRONTEND_URL` | Used for CORS and callback redirects. |

---

## 6. Open Questions

| # | Question | Context / Impact | Owner | Status |
|:-:|----------|-----------------|-------|--------|
| 1 | **Deposit Amount?** | Do we charge a flat $10 deposit or 50% of the service to prevent no-shows? | Client | ⏳ Open |
| 2 | **Barber Payouts?** | Does the app need to calculate barber commission (e.g., 60/40 split) or just total revenue? | Client | ⏳ Open |
| 3 | **Grace Period?** | How many minutes late can a client be before the barber marks them as a "No-Show"? | Client | ⏳ Open |
| 4 | **SMS Costs?** | Twilio charges per SMS. Should we limit loyalty updates to push notifications or keep all as SMS? | PM | ⏳ Open |