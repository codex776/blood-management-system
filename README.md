# Damu Salama — Blood Donor Management System (BDMS)

A full-stack blood donor management platform connecting Tanzanian donors with hospitals in need. Built with **Next.js 16** (frontend) and **FastAPI** (backend).

---

## Tech Stack

| Layer    | Technology                                      |
| -------- | ----------------------------------------------- |
| Frontend | Next.js 16, React 19, Tailwind CSS v4, next-intl |
| Backend  | FastAPI, SQLAlchemy, SQLite                     |
| Auth     | JWT (python-jose) + bcrypt                      |
| ML       | scikit-learn (Random Forest for demand forecast) |
| SMS      | Africa's Talking / Twilio / Textbelt fallback   |

---

## Project Structure

```
bdms/
├── frontend/                # Next.js 16 application
│   ├── app/                 # App Router pages
│   │   ├── page.tsx         # Landing page
│   │   ├── login/           # Login page
│   │   ├── register/        # Registration page
│   │   ├── donor/           # Donor dashboard
│   │   ├── doctor/          # Doctor dashboard
│   │   ├── lab-manager/     # Lab manager dashboard
│   │   ├── lab-tech/        # Lab technician dashboard
│   │   └── zonal/           # Zonal officer dashboard
│   ├── components/          # Shared components
│   │   ├── AuthContext.tsx   # Auth state management
│   │   ├── Navbar.tsx        # Dashboard navbar
│   │   ├── Slideshow.tsx     # Image carousel
│   │   └── LanguageSwitcher.tsx
│   ├── messages/            # i18n translations (EN/SW)
│   ├── public/              # Static assets
│   └── next.config.ts       # API proxy config
├── backend/                 # FastAPI application
│   ├── main.py              # Entry point
│   ├── models.py            # SQLAlchemy models
│   ├── schemas.py           # Pydantic schemas
│   ├── auth.py              # JWT + password utils
│   ├── database.py          # DB connection
│   ├── seed.py              # Database seeder
│   ├── sms_service.py       # SMS provider abstraction
│   ├── routes/              # API route modules
│   │   ├── auth.py          # /api/auth/*
│   │   ├── donor.py         # /api/donor/*
│   │   ├── doctor.py        # /api/doctor/*
│   │   ├── lab_manager.py   # /api/lab-manager/*
│   │   ├── lab_tech.py      # /api/lab-tech/*
│   │   ├── zonal.py         # /api/zonal/*
│   │   └── prediction.py    # /api/prediction/*
│   └── requirements.txt
├── BDMS_System_Requirements_Document.txt
└── README.md
```

---

## Prerequisites

- **Python 3.10+** (with `venv`)
- **Node.js 20+** and **npm**
- **Git**

---

## Setup Instructions

### 1. Clone the Repository

```bash
git clone <repo-url>
cd bdms
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate (Windows)
venv\Scripts\activate
# Activate (macOS/Linux)
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### 3. Frontend Setup

```bash
cd frontend
npm install
```

---

## Running the Application

### Terminal 1 — Backend (port 8000)

```bash
cd backend
venv\Scripts\activate     # or: source venv/bin/activate
python main.py
```

The API will be available at `http://localhost:8000`.

### Terminal 2 — Frontend (port 3000)

```bash
cd frontend
npm run dev
```

The app will be available at `http://localhost:3000`.

> **Note on Windows + Turbopack:** If the dev server crashes with a `nul` file error, use Webpack instead:
> ```bash
> npx next dev --webpack
> ```

The frontend proxies `/api/*` requests to `http://localhost:8000/api/*` via Next.js rewrites (configured in `next.config.ts`).

---

## Seeding the Database

The backend uses SQLite (`bdms.db`). To populate it with sample data:

```bash
cd backend
venv\Scripts\activate
python seed.py
```

### Seed Users

| Email                     | Password      | Role        | Name                     |
| ------------------------- | ------------- | ----------- | ------------------------ |
| donor@example.com         | password123   | donor       | Juma Rashid              |
| donor2@example.com        | password123   | donor       | Asha Bakari              |
| manager@example.com       | password123   | lab-manager | Dr. Sarah Mason          |
| tech@example.com          | password123   | lab-tech    | Peter John               |
| zonal@example.com         | password123   | zonal       | Chief Officer Mwinyi     |
| augustinomagnus@gmail.com | password123   | zonal       | Super Admin Augustino    |

> **Note:** `augustinomagnus@gmail.com` is the super admin account. All users share password `password123`.

---

## Environment Variables

Optional — the app works with defaults for development.

| Variable       | Purpose                        | Required For              |
| -------------- | ------------------------------ | ------------------------- |
| `AT_API_KEY`   | Africa's Talking API key       | SMS (Tanzania)            |
| `AT_USERNAME`  | Africa's Talking username      | SMS (Tanzania)            |
| `TWILIO_SID`   | Twilio account SID             | SMS (fallback)            |
| `TWILIO_TOKEN` | Twilio auth token              | SMS (fallback)            |
| `TWILIO_FROM`  | Twilio phone number            | SMS (fallback)            |
| `TEXTBELT_KEY` | Textbelt API key               | SMS (last resort)         |

Without any SMS env vars, the app logs messages to the console.

---

## API Overview

All API endpoints are prefixed with `/api/`.

| Endpoint                | Method | Auth Required | Description                |
| ----------------------- | ------ | ------------- | -------------------------- |
| `/api/auth/register`    | POST   | No            | Register new user          |
| `/api/auth/login`       | POST   | No            | Login, returns JWT         |
| `/api/auth/me`          | GET    | Yes           | Current user profile       |
| `/api/donor/*`          | various| Yes (donor)   | Donor dashboard endpoints  |
| `/api/doctor/*`         | various| Yes (doctor)  | Doctor request endpoints   |
| `/api/lab-manager/*`    | various| Yes (manager) | Lab management endpoints   |
| `/api/lab-tech/*`       | various| Yes (tech)    | Screening & testing        |
| `/api/zonal/*`          | various| Yes (zonal)   | Zonal command center       |
| `/api/prediction/*`     | GET    | Yes           | ML demand forecast         |
| `/health`               | GET    | No            | Health check               |

---

## Role-Based Dashboards

| Role         | Dashboard Path | Capabilities                                      |
| ------------ | -------------- | ------------------------------------------------- |
| donor        | `/donor`       | View requests, schedule donation, donation history |
| doctor       | `/doctor`      | Request blood for patients                        |
| lab-manager  | `/lab-manager` | Record donations, manage inventory, fulfill orders |
| lab-tech     | `/lab-tech`    | Screen donations, certify blood units             |
| zonal        | `/zonal`       | Approve transfers, broadcast alerts, ML insights  |

---

## SMS Service

The SMS system uses a 4-provider fallback chain:

1. **Africa's Talking** (best for Tanzania) — set `AT_API_KEY` and `AT_USERNAME`
2. **Twilio** — set `TWILIO_SID`, `TWILIO_TOKEN`, `TWILIO_FROM`
3. **Textbelt** — set `TEXTBELT_KEY` (free tier historically 1 text/day)
4. **Console sandbox** — logs to console when no provider is configured

---

## i18n

The app supports English and Swahili via `next-intl`. Toggle language from the navbar.

- **English:** `frontend/messages/en.json`
- **Swahili:** `frontend/messages/sw.json`

---

## Troubleshooting

| Problem                          | Solution                                        |
| -------------------------------- | ----------------------------------------------- |
| Build fails with `nul` error     | Use `npm run dev -- --webpack`                  |
| Login page keeps refreshing      | Ensure backend is running on port 8000          |
| "Email already registered"       | Re-run `python seed.py` to reset the database   |
| SMS not sending                  | No SMS provider configured — messages log to console |
| CORS errors                      | Backend allows all origins in development (`allow_origins=["*"]`) |

---

## License

Internal project — Damu Salama (BDMS)
