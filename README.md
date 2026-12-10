# Consultancy-CRM

A full-stack **Recruitment & Staffing Consultancy CRM** built with the **MERN** stack (MongoDB, Express.js, React, Node.js). It streamlines the end-to-end candidate lifecycle—from onboarding and resume management through technical training, mock interviews, marketing, vendor management, client submissions, and candidate payment tracking—with Role-Based Access Control (RBAC).

---

## Features

- **Dashboard & Analytics**: Real-time pipeline metrics, mock interview averages, technology breakdowns, submission status charts, and monthly trends powered by Recharts.
- **Candidate Management**: Create, update, search, and export candidates (CSV) with resume file uploads via Multer.
- **Training & Mock Interviews**: Track training batches, session dates, call-training progression, and scored Technical/Final mock interviews (`Pass` / `Fail`).
- **Marketing & Vendor Network**: Manage candidate marketing profiles, daily vendor submission trackers, and vendor/client directories.
- **Submissions Pipeline**: Track candidate-to-vendor-to-client submissions across statuses (`Submitted`, `Interview Scheduled`, `Rejected`, `Selected`).
- **Finance & Payments**: Track candidate payment schedules (`Upcoming`, `Paid`, `Overdue`) and company-level finance views.
- **Role-Based Access Control (RBAC)**: Dynamic `User` → `Role` → `Permission` management with JWT authentication and admin management UI.
- **Password Recovery**: Email-based 10-minute OTP password reset via Nodemailer (Gmail SMTP).
- **Multi-Company & Theme Support**: Switch active company context (`BNS`, `CQ`, `TB`, `ALICE`) and toggle light/dark themes.

### Company access

Company records use `Company` ObjectId references in the shared MongoDB database. Organization administrators can switch between individual companies or `ALL`; non-admin users can be assigned one or more companies and can view `ALL` only across their authorized companies. The backend resolves and authorizes the company scope before every company-owned read or write. `ALL` is read-only for company data; select an individual company before creating or changing records.

The migration runner is safety-first. Run `npm run migrate:company:dry-run` from `backend/` to generate a report without writing data. Applying a migration requires `CONFIRM_COMPANY_MIGRATION=YES` and `npm run migrate:company:apply`; unresolved or mismatched records are quarantined in the report instead of being guessed.

---

## Tech Stack

### Backend
- **Runtime & Framework**: Node.js, Express `^5.2.1`
- **Database**: MongoDB with Mongoose `^9.3.3`
- **Authentication & Security**: `jsonwebtoken` (`^9.0.3`), `bcryptjs` (`^3.0.3`)
- **File Uploads**: `multer` (`^2.1.1`)
- **Email**: `nodemailer` (`^8.0.5`)
- **Utilities**: `cors`, `dotenv`, `nodemon` (dev)

### Frontend
- **Framework & Build**: React `^19.2.4`, Vite `^8.0.3`
- **Routing**: `react-router-dom` (`^7.13.2`)
- **UI & Styling**: Bootstrap `^5.3.8`, `react-bootstrap` (`^2.10.10`), `react-icons` (`^5.6.0`)
- **Data & Charts**: `axios` (`^1.14.0`), `recharts` (`^3.8.1`), `jwt-decode` (`^4.0.0`), `moment` (`^2.30.1`)

---

## Project Structure

```text
Consultancy-CRM/
├── backend/
│   ├── config/
│   │   └── db.js                      # MongoDB connection
│   ├── controllers/                   # Route handlers & business logic
│   ├── middlewares/
│   │   └── authMiddleware.js          # JWT protect & role authorize middleware
│   ├── models/                        # Mongoose schemas (User, Role, Permission, Candidate, etc.)
│   ├── routes/                        # Express API routers
│   ├── scripts/
│   │   ├── initUserManagement.js      # Seeds permissions, roles & migrates legacy users
│   │   └── recreateAdmin.js           # Restores/creates default Admin user
│   ├── uploads/                       # Uploaded candidate resumes
│   ├── utils/
│   │   └── emailService.js            # Nodemailer OTP email sender
│   ├── index.js                       # Express app entry point
│   └── package.json
└── frontend/
    ├── public/                        # Static assets & logos
    ├── src/
    │   ├── components/                # Layout, ProtectedRoute, reusable UI components
    │   ├── context/                   # AuthContext, CompanyContext, ThemeContext
    │   ├── modules/UserManagement/    # User & Permission management pages
    │   ├── pages/                     # Application pages (Dashboard, Candidates, Training, etc.)
    │   ├── services/
    │   │   └── api.js                 # Axios client & API helpers
    │   ├── App.jsx                    # Client-side routes
    │   └── main.jsx
    ├── vercel.json                    # Vercel SPA rewrite configuration
    ├── vite.config.js                 # Vite dev server (port 3000) & /api proxy
    └── package.json
```

---

## Prerequisites

- **Node.js** (v18 or higher recommended)
- **npm**
- **MongoDB** (local instance or MongoDB Atlas cluster)

---

## Environment Variables

### Backend (`backend/.env`)

Create a `.env` file inside `backend/`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/consultancy_crm
JWT_SECRET=your_super_secret_jwt_key
EMAIL_USER=your_gmail_address@gmail.com
EMAIL_PASS=your_gmail_app_password
GEMINI_API_KEY=your_gemini_api_key
GROQ_API_KEY=your_groq_api_key
AI_PROVIDER=gemini
AI_PRIMARY_MODEL=gemini-3.8-flash
AI_FALLBACK_PROVIDER=gemini
AI_FALLBACK_MODEL=gemini-3.6-flash
AI_FALLBACK_ENABLED=false
AI_MAX_RETRIES=2
AI_REQUEST_TIMEOUT_MS=25000
```

| Variable | Description | Default |
| :--- | :--- | :--- |
| `PORT` | Port the Express server listens on | `5000` |
| `MONGO_URI` | MongoDB connection string | Required |
| `JWT_SECRET` | Secret key for signing/verifying JWTs | Required |
| `EMAIL_USER` | Gmail address for sending password reset OTPs | Required for OTP |
| `EMAIL_PASS` | Gmail App Password for Nodemailer | Required for OTP |
| `GEMINI_API_KEY` | Backend-only key for the configured Gemini provider | Required for live AI requests |
| `GROQ_API_KEY` | Backend-only key for Groq; required only when Groq is selected | Not set |
| `AI_PROVIDER` | Primary AI provider (`gemini` or `groq`) | `gemini` |
| `AI_PRIMARY_MODEL` | Primary model for the selected provider; `GEMINI_MODEL` and `GROQ_MODEL` are provider-specific aliases | Provider default |
| `GEMINI_MODEL` | Legacy Gemini primary-model setting | `gemini-3.8-flash` |
| `GROQ_MODEL` | Groq primary-model setting when `AI_PRIMARY_MODEL` is unset | `openai/gpt-oss-120b` |
| `AI_FALLBACK_PROVIDER` | Provider used for fallback (`gemini` or `groq`) | `gemini` |
| `AI_FALLBACK_MODEL` | Fallback model; `GEMINI_FALLBACK_MODEL` and `GROQ_FALLBACK_MODEL` are provider-specific aliases | Depends on fallback provider |
| `AI_FALLBACK_ENABLED` | Enables one alternate-provider/model request after eligible primary failures | `false` |
| `AI_MAX_RETRIES` | Maximum transient retries for the primary request (0–5) | `2` |
| `AI_REQUEST_TIMEOUT_MS` | Total deadline across primary retries and fallback | `25000` |

Gemini remains the default provider. To select Groq, add `GROQ_API_KEY` as a backend secret, set `AI_PROVIDER=groq`, and set `AI_PRIMARY_MODEL=openai/gpt-oss-120b` (or `openai/gpt-oss-20b`). `AI_PRIMARY_MODEL` takes precedence over provider-specific model aliases. Groq fallback and cross-provider fallback remain disabled unless explicitly enabled. Confirm account access, any applicable provider charges, and organizational data-handling approval before routing CRM text to Groq. The AI status endpoint does not send a health-check prompt; availability reflects a recent real AI request. CRM daily usage is an application limit, not the provider's quota. Cost figures are estimates (not invoices); Groq estimates are supported for the two GPT-OSS models above using [Groq's published model pricing](https://console.groq.com/docs/models), and other Groq models are shown without a cost estimate.

### Frontend (`frontend/.env`) *(Optional)*

```env
VITE_API_URL=http://localhost:5000/api
```

If omitted, the frontend defaults to `http://localhost:5000/api` (and Vite proxies `/api` to `http://localhost:5000` in development).

---

## Getting Started

### 1. Clone the repository
```bash
git clone <repository-url>
cd Consultancy-CRM
```

### 2. Setup the Backend
```bash
cd backend
npm install
```

Initialize default permissions and roles:
```bash
node scripts/initUserManagement.js
```

*(Optional)* Create or restore the default Admin account (`admin@crm.com` / `password123` — change immediately after login):
```bash
node scripts/recreateAdmin.js
```

Start the backend server:
```bash
npm run dev
```
The API server starts on `http://localhost:5000` (and displays your local network IP for LAN access).

### 3. Setup the Frontend
Open a new terminal:
```bash
cd frontend
npm install
npm run dev
```
The React app runs at `http://localhost:3000`.

---

## Available Scripts

### Backend (`backend/`)
- `npm run dev` — Start the server with `nodemon` (auto-reload)
- `npm start` — Start the server with `node index.js`
- `node scripts/initUserManagement.js` — Seed default permissions & roles and migrate legacy string roles
- `node scripts/recreateAdmin.js` — Create or restore the default Admin user

### Frontend (`frontend/`)
- `npm run dev` — Start Vite development server on port `3000`
- `npm run build` — Build production bundle to `frontend/dist`
- `npm run preview` — Preview the production build locally
- `npm run lint` — Run ESLint across `.js` and `.jsx` files

---

## Roles & Permissions

Seeded by `backend/scripts/initUserManagement.js`:

| Role | Access Scope |
| :--- | :--- |
| **Admin** | Full system access (all 17 permissions, including User & Role management) |
| **Admin Team** | Full administrative access |
| **HR Team** | Dashboard, Candidates (view), and HR modules |
| **Training Team** | Dashboard, Training, and Mock Interviews |
| **Marketing Team** | Dashboard, Candidates, Vendors, Marketing, and Submissions |

---

## API Overview

| Base Route | Description |
| :--- | :--- |
| `/api/auth` | Login, register, profile (`/me`, `/profile`), logout, forgot/reset password |
| `/api/candidates` | Candidate CRUD, resume upload, CSV export (`/export`) |
| `/api/training` | Training batch records & candidate training lookup |
| `/api/mocks` | Mock interview records & scores |
| `/api/marketing` | Marketing profiles & daily submission trackers |
| `/api/vendors` | Vendor directory CRUD |
| `/api/submissions` | Client submission tracking & status updates |
| `/api/dashboard` | Aggregated CRM & pipeline statistics (`/stats`) |
| `/api/user-management` | Admin-only CRUD for users, roles, and permissions |
| `/api/payments` | Candidate payment records CRUD |

---

## Deployment

- **Frontend (Vercel)**: `frontend/vercel.json` is pre-configured with SPA rewrites (`/(.*) -> /index.html`). Set `VITE_API_URL` in your Vercel environment variables to point to your deployed backend URL.
- **Backend**: Deploy to any Node.js host (Render, Railway, EC2, etc.) and configure the environment variables listed above. Resume files use `backend/uploads/` by default; set `UPLOADS_DIR` to the mounted directory when using persistent storage. On Render, the default filesystem is ephemeral, so local uploads are lost on restarts or deploys unless a persistent disk is mounted at the configured path.
- **Resume privacy**: For compatibility, resume files continue to be served from `/uploads`. This is a public static route, not private file access. Do not store resumes that require access control there until an authenticated download flow and private storage backend are approved and implemented.

-----------------------------AI automation-------------
The **AI & Automation Hub** includes **AI Technology Finder**, **AI JD Extractor**, **AI JD-to-Candidate Match**, and the **AI Resume Tailoring Studio**. Existing Dashboard, theme, CSS, layout, authentication, and business workflows remain separate.

---

## **1. Additive Architecture & Security Design**

1. **Zero Redesign / Zero Disruption**: Existing `Dashboard.jsx`, `index.css`, `Layout.jsx`, `authMiddleware.js`, and all existing module controllers/models remain unchanged.
2. **Independent AI Service & Guardrails**:     &#x20;
   - Uses a shared provider service with the official `@google/genai` SDK and an optional Groq Chat Completions adapter; structured output is validated before use.
   - **Prompt Injection Defense**: Untrusted JDs, resumes, and optional resume-writing instructions are wrapped in `<untrusted_*>` tags with strict instructions prohibiting overrides, skill/experience fabrication, and protected-attribute bias.
   - **No Arbitrary DB Execution**: AI features do not generate or execute raw MongoDB queries.
   - **Cost, Quota, Rate Limiting & Caching**:     &#x20;
     - SHA-256 input caching via `AIAnalysisHistory` (`AI_CACHE_TTL_MINUTES`, default 60m).
     - Per-user per-minute rate limit (`AI_RATE_LIMIT_PER_MIN`, default 12) and daily quota (`AI_DAILY_LIMIT_PER_USER`, default 50) tracked in `AIUsage` with token & USD cost estimates.
     - Request timeout (`AI_REQUEST_TIMEOUT_MS`, default 25s).
     - Feature flags (`AI_HUB_ENABLED`, `AI_TECH_FINDER_ENABLED`, `AI_JD_EXTRACTOR_ENABLED`, `AI_RESUME_ANALYZER_ENABLED`, `AI_JD_CANDIDATE_MATCH_ENABLED`) + RBAC permission checks (`use_ai_hub`, `view_ai_history`, `manage_automations`).

---

## **2. Files Created**

### **Backend**

- `backend/config/aiConfig.js` — Gemini config, feature flags, rate/quota/timeout limits.
- `backend/models/AIAnalysisHistory.js` — Persists structured AI outputs and cache hashes.
- `backend/models/AIUsage.js` — Tracks tokens, latency, cache hits, cost estimates, and daily quotas.
- `backend/models/AutomationRule.js` & `backend/models/AutomationExecution.js` — Independent collections for `/api/automations/` foundation.
- `backend/middlewares/aiGuardMiddleware.js` — `requirePermission`, `requireFeatureFlag`, and `aiRateAndQuotaGuard`.
- `backend/services/crmReadService.js` — Read-only candidate/pipeline queries + path-traversal-safe PDF/TXT resume text extraction from `backend/uploads/`.
- `backend/services/aiService.js` — Shared provider-backed structured analysis, including Resume Tailoring Studio.
- `backend/controllers/aiController.js` & `backend/routes/aiRoutes.js` — `/api/ai/*` endpoints.
- `backend/controllers/automationController.js` & `backend/routes/automationRoutes.js` — `/api/automations/*` foundation endpoints.

### **Frontend (`frontend/src/modules/AIAutomation/`)**

- `api.js` — API wrappers for `/api/ai/*`.
- `components/AIStatusBanner.jsx` — Displays the configured provider/model, recent request status, CRM usage, tokens, and estimated cost where available.
- `pages/TechFinderPage.jsx` — AI Technology Finder UI.
- `pages/JDExtractorPage.jsx` — AI JD Extractor UI with JSON copy.
- `pages/ResumeAnalyzerPage.jsx` — AI Resume Analyzer UI (select CRM candidate or paste resume + JD).

---

## **3. Minimally Modified Integration Files**

- `backend/index.js` — Mounted `/api/ai` and `/api/automations`.
- `backend/scripts/initUserManagement.js` — Added 3 permission slugs (`use_ai_hub`, `view_ai_history`, `manage_automations`) idempotently.
- `frontend/src/components/layout/sidebarConfig.jsx` — Added **1** new sidebar group: **AI & Automation**.
- `frontend/src/App.jsx` — AI pages are registered inside `ProtectedRoute` + `Layout`.
- `frontend/src/components/layout/Navbar.jsx` & `frontend/src/utils/accessControl.js` — Added page titles and fallback route entry for the 4 new pages.

---

## **4. API Endpoints Added**

| Method | Endpoint                      | Purpose                                                   | Permission                                  |
| ------ | ----------------------------- | --------------------------------------------------------- | ------------------------------------------- |
| `GET`  | `/api/ai/status`              | Gemini config status, feature flags, daily quota & cost   | `use_ai_hub` / `manage_automations`         |
| `GET`  | `/api/ai/candidates`          | Candidate list for Resume Analyzer selector               | `use_ai_hub` / `manage_automations`         |
| `GET`  | `/api/ai/history`             | Recent AI analysis history                                | `use_ai_hub` / `manage_automations`         |
| `POST` | `/api/ai/tech-finder`         | **AI Technology Finder**                                  | `use_ai_hub` + `AI_TECH_FINDER_ENABLED`     |
| `POST` | `/api/ai/jd-extractor`        | **AI JD Extractor**                                       | `use_ai_hub` + `AI_JD_EXTRACTOR_ENABLED`    |
| `POST` | `/api/ai/resume-analyzer`     | **AI Resume Analyzer** (DB resume PDF/TXT or pasted text) | `use_ai_hub` + `AI_RESUME_ANALYZER_ENABLED` |
| `GET`  | `/api/ai/resume-studio/templates` | Active company prompt templates for AI Resume Tailoring Studio | `use_ai_hub` / `manage_automations` |
| `GET`  | `/api/ai/resume-studio/templates/manage` | All company templates, including inactive templates | `manage_automations` |
| `POST` | `/api/ai/resume-studio/templates` | Create a company-scoped prompt template | `manage_automations` |
| `PATCH` | `/api/ai/resume-studio/templates/:templateId` | Edit or activate/deactivate a template | `manage_automations` |
| `POST` | `/api/ai/resume-studio/create` | Generate and download a JD-tailored Word resume using a selected prompt template | `use_ai_hub` + resume feature flag |
| `POST` | `/api/ai/match-jd-candidates` | Rank CRM candidates against a job description              | `use_ai_hub` + `AI_JD_CANDIDATE_MATCH_ENABLED` |
| `GET`  | `/api/automations`            | Automation rules list (foundation)                        | `manage_automations`                        |
| `GET`  | `/api/automations/executions` | Automation execution history (foundation)                 | `manage_automations`                        |

### Resume Tailoring Studio

Recruiters provide one resume, one job description, the candidate's verified years of experience, and optionally a manual writing prompt (up to 4,000 characters), then generate a tailored Word document in one step. The resume studio status banner shows the configured provider/model and daily requests used against the quota. The selected company prompt template controls the sections and writing preferences. Source-supported edits are applied to matching resume excerpts, and unmatched supported sections are added to the document. The original candidate record and uploaded resume are not changed. The AI must not invent or inflate skills, responsibilities, credentials, dates, or years of experience.

---

## **5. Dependencies, Environment Variables & Configuration Steps**

- **Backend dependencies installed**: `@google/genai` (`^3.6.1`), `pdf-parse` (`^2.4.5`).
- **Environment variables** (add to `backend/.env` — never commit real keys):  &#x20;

  env

  GEMINI_API_KEY=your_google_gemini_api_key

  GEMINI_MODEL=gemini-2.5-flash

  AI_HUB_ENABLED=true

  AI_TECH_FINDER_ENABLED=true

  AI_JD_EXTRACTOR_ENABLED=true

  AI_RESUME_ANALYZER_ENABLED=true

  AI_SMART_SEARCH_ENABLED=true

  AI_DAILY_LIMIT_PER_USER=50

  AI_RATE_LIMIT_PER_MIN=12

  AI_REQUEST_TIMEOUT_MS=25000

  AI_CACHE_TTL_MINUTES=60
- **Step-by-step setup**:     &#x20;
  1. Set `AI_PROVIDER` and the matching backend-only provider key (`GEMINI_API_KEY` or `GROQ_API_KEY`) in the deployment environment. Gemini remains the default; cross-provider fallback remains disabled unless explicitly enabled.
  2. Register the new permissions idempotently (from `backend/`):  &#x20;

     powershell

     node scripts/initUserManagement.js
  3. Assign `use_ai_hub` (and `manage_automations` for admins) to any non-Admin roles in **User Management → Permission** if needed (Admin already has full access).
  4. Start backend (`npm run dev` in `backend/`) and frontend (`npm run dev` in `frontend/`).

---

## **6. Actual Test Results**

1. **Frontend Production Build** (`Set-Location frontend; npm run build`):     &#x20;
   - **Result**: Passed (`vite build` exit code `0`, `997 modules transformed`, built in `891ms`).
2. **PDF Resume Text Extraction** (`pdf-parse` v2 against `backend/uploads/1795631133429-GOPI-RESUME.pdf`):     &#x20;
   - **Result**: Passed (`7379` characters extracted).
3. **Backend AI Endpoints against live MongoDB Atlas** (with `GEMINI_API_KEY` unset):     &#x20;
   - `GET /api/ai/status` → `200`, `success: true`, `geminiConfigured: false`
   - `GET /api/ai/candidates` → `200`, `success: true`, `count: 2`
   - `POST /api/ai/tech-finder`, `POST /api/ai/jd-extractor`, `POST /api/ai/resume-analyzer` → `503` with clear configuration message (`GEMINI_API_KEY is not configured in backend/.env...`), zero crashes.

Once you add `GEMINI_API_KEY` to `backend/.env` and test these 4 tools, let me know when you approve proceeding to the next batch of AI & Automation features (e.g., **AI Resume Parser**, **AI Interview Preparation**, **Smart Email Assistant**, **AI Duplicate Detection**).