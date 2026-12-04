# NeuroEarly AI

NeuroEarly AI is a research prototype for estimating 24-month progression from baseline mild cognitive impairment (MCI) to an Alzheimer’s disease (AD) dementia diagnosis using an ADNI-trained clinical model.

The project is designed to support early screening use cases with a modular architecture, including:

- frontend patient and clinician experience
- backend API and data layer
- ADNI-based MCI-to-AD model inference
- separate non-scoring patient demonstration activities

## Project goals

This repository demonstrates an end-to-end concept for:

1. collecting patient and assessment data
2. storing session state in a backend data store
3. running an ADNI-trained model on clinician-entered baseline measures
4. returning an uncalibrated research score to a clinician-facing UI
5. providing a foundation for further ADNI research and independent validation

## Architecture overview

```text
Frontend (React + Vite)
        |
        v
Backend (Node.js + Express + Prisma)
        |
        +------------------------------+
        |                              |
        v                              v
ADNI model service (Python + Flask)   SQLite database
- MCI-to-AD research score             - users
- no synthetic inference fallback      - patient records
                                       - assessments / reports
```

## Repository layout

```text
NeuroEarly AI/
├── backend/                  # API service and data access layer
│   ├── prisma/               # Prisma schema and local SQLite database
│   ├── src/                  # Express app, routes, controllers, and services
│   ├── test/
│   ├── .env.example
│   ├── Dockerfile
│   ├── package.json
│   └── package-lock.json
├── frontend/                 # React + Vite user interface
│   ├── public/
│   ├── src/                  # Pages, components, and API clients
│   ├── .env.example
│   ├── Dockerfile
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js
│   └── tailwind.config.js
├── ml-engine/                # ADNI MCI-to-AD research scoring service
│   ├── models/               # Trained model artifacts
│   ├── api.py
│   ├── requirements.txt
│   ├── train.py
│   ├── README.md
│   └── demo_heatmap.png
├── docs/                     # presentation and design assets
│   ├── NeuroEarly_AI_Project_Synopsis.docx
│   ├── neuroearly_system_architecture.png
│   └── neuroearly_use_case_diagram.png
├── docker-compose.yml        # local orchestration for all services
├── README.md                 # project overview and setup docs
├── package-lock.json
└── .gitignore
```

## Tech stack

### Frontend
- React 19
- Vite
- Framer Motion
- Recharts
- Three.js
- Tailwind CSS

### Backend
- Node.js
- Express.js
- Prisma ORM
- SQLite (development database)
- JWT auth
- CORS and security middleware

### ML engine
- Python 3.10+
- Flask
- scikit-learn
- NumPy
- joblib
- Matplotlib

## Core functionality

### Frontend
- landing page / product hero
- authentication flow UI
- clinician dashboard concept
- patient assessment flow interface
- explainability and analytics cards

### Backend
- authentication routes
- patient profile management
- session handling and report storage
- Prisma-based schema and service layer
- integration with the ML service

### ML engine
- research score for ADNI MCI-to-AD progression within 24 months
- baseline cognitive measures with explicit missing-value handling
- no synthetic inference fallback, diagnostic threshold, or clinical category

## How the system works

1. A clinician confirms documented baseline MCI and enters authorized cognitive assessment scores.
2. The backend validates the session, clinician access, and supported score ranges.
3. The ML service applies the local ADNI-trained model and returns an uncalibrated score.
4. The backend stores the model version, input provenance, and research score.
5. The clinician dashboard labels the output as experimental and non-diagnostic.

## Prerequisites

- Node.js 20.19+ (or 22.12+)
- npm
- Python 3.10+
- pip
- Docker and Docker Compose (optional, for full local orchestration)
- Git

## Quick start

### Option 1: local development without Docker

Run each service in a separate terminal.

#### 1) Backend

```bash
cd backend
cp .env.example .env
npm install
npm run db:push
npm run db:generate
npm run dev
```

On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp .env.example .env`.

Backend default URL:

```text
http://localhost:5000
```

#### 2) Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend uses `VITE_API_URL` from [frontend/.env.example](frontend/.env.example), which defaults to `http://localhost:5000/api`.

Frontend default URL:

```text
http://localhost:5173
```

#### 3) ML engine

```bash
cd ml-engine
python -m venv .venv
# Windows PowerShell
.\.venv\Scripts\Activate.ps1
# macOS/Linux
# source .venv/bin/activate
pip install -r requirements.txt
python api.py
```

The ML API uses only the local ADNI MCI-to-AD model artifact. If that artifact is missing, scoring is unavailable; the service does not fall back to synthetic data. See [ml-engine/README.md](ml-engine/README.md) for training instructions.

ML API default URL:

```text
http://localhost:5001
```

### Option 2: full stack with Docker Compose

First create the backend environment file. In Docker Compose, the backend must reach the ML service by its service name, not `localhost`:

```powershell
Copy-Item backend/.env.example backend/.env
```

On macOS/Linux, use `cp backend/.env.example backend/.env`.

Set `ML_ENGINE_URL` in `backend/.env` to `http://ml-engine:5001`, then run from the repository root:

```bash
docker compose up --build
```

This starts the backend, frontend, and ML engine using [docker-compose.yml](docker-compose.yml). The frontend is available at `http://localhost:5173`, the backend at `http://localhost:5000`, and the ML API at `http://localhost:5001`.

## Demo deployment (Vercel + Render)

The demo is split across hosting providers:

| Service | Host | Demo URL |
|---|---|---|
| Frontend | Vercel | <https://mini-project-3rd-year-iota.vercel.app/> |
| Backend API | Render | <https://mini-project-3rd-year-backend.onrender.com> |
| ADNI ML service | Render | <https://neuroearly-adni-ml-cb3482c.onrender.com> |

Configure these production settings in the respective dashboards:

- **Vercel frontend:** set the build-time variable `VITE_API_URL` to `https://mini-project-3rd-year-backend.onrender.com/api`, then redeploy. Vite variables are included in the public frontend bundle; never put tokens or other secrets in `VITE_` variables.
- **Vercel client-side routes:** if refreshing a nested route returns a 404, configure a rewrite from `/(.*)` to `/index.html`.
- **Render backend:** set `CORS_ORIGIN` to `https://mini-project-3rd-year-iota.vercel.app` (exact origin, without a trailing slash or `/api`). Set `ML_ENGINE_URL` to the ML service URL above and `ML_ENGINE_TOKEN` to the same secret configured on the ML service.
- **Render ML service:** keep the trained model in a Render secret file and protect the service with `ML_ENGINE_TOKEN`. Do not commit the model or token to Git.

The backend health endpoint is <https://mini-project-3rd-year-backend.onrender.com/health>. A healthy response reports the backend and ML service statuses. The free-tier demo database uses SQLite on an ephemeral filesystem, so records may be lost after a restart or redeploy. This setup is for demonstration only; do not enter real patient information.

The frontend URL and backend/ML services have been deployed, but deployment alone does not confirm that the frontend is connected to the API. In the last checked frontend build, `VITE_API_URL` had not yet been set to the Render API URL. Verify the production build and an authorized demo request before presenting the workflow as end-to-end live.

## Environment variables

The backend uses a local `.env` file based on the template in [backend/.env.example](backend/.env.example):

```env
PORT=5000
DATABASE_URL="file:./dev.db"
JWT_SECRET="replace-with-a-long-random-secret"
ML_ENGINE_URL="http://localhost:5001"
NODE_ENV="development"
```

For local development, the ML engine URL uses `localhost`. When running the backend in Docker Compose, use `http://ml-engine:5001` instead. Keep real secrets out of source control and use a unique `JWT_SECRET` outside local development.

## API and ML flow

The backend exposes API documentation at `http://localhost:5000/api/docs` and a health check at `http://localhost:5000/health`. It communicates with the ML service over HTTP. The active ML endpoints include:

- `GET /health`
- `POST /adni/assess` (through backend route `POST /api/assessments/adni-conversion`)

The ADNI model estimates a research score for progression from documented baseline MCI to an AD dementia diagnosis within 730 days. In the clinician dashboard, authorized clinicians can enter baseline scores from an authorized source. At least one baseline cognitive score is required; unavailable inputs can be omitted. This score is uncalibrated, no classification threshold or clinical category is applied, and it is not a diagnosis.

The general patient-flow assessment is still a non-scoring demonstration; its activities are not model inputs. The ADNI assessment is a separate clinician-only flow and does not use generated demo values. The patient speech flow supports an explicit-consent microphone recording of up to 30 seconds. `POST /api/assessments/speech-capture` requires an authenticated patient and their own session. The recording is processed in backend memory for the request, then discarded; only its format, size, duration, and consent timestamp are saved. It is marked `collected`, not `measured`, and is not analyzed or scored.

The patient flow also allows an optional single-file DICOM (`.dcm`) or NIfTI (`.nii`, `.nii.gz`) research upload up to 64 MB through `POST /api/assessments/mri-capture`. Explicit consent and an authenticated patient's own session are required. The raw scan is held temporarily in backend memory and is not written to disk or the database; only the file type, size, and consent timestamp are recorded. MRI files are not parsed for clinical findings, analyzed, or scored. Multi-file DICOM series are not supported. Use de-identified research files only; this prototype is not approved for real patient information.

If the ADNI artifact is unavailable, the ML service reports `model_unavailable` and returns HTTP 503 for scoring. There is no synthetic-model fallback in the active API. The old synthetic model modules and artifacts are not used by the app's inference service.

Clinicians can enter motor/gait values, scores from an authorized cognitive assessment, or numeric findings transcribed from an imaging report in the clinician dashboard. `POST /api/assessments/clinical-measurements` is restricted to clinician accounts and stores the named source, values, and collection provenance separately from model inputs. These records are not analyzed and do not generate a risk score. The prototype does not interpret MRI scans or imaging report findings.

The authorization prototype now models organizations, organization memberships, patient affiliations, and explicit clinician-to-patient assignments. Patient access is restricted to the patient's own profile; clinician access requires an active assignment and active membership/affiliation in the same organization. Administrators are not granted chart access, and public registration is patient-only. Organization, staff membership, and assignment provisioning workflows are not implemented; because staff MFA is also absent, do not use this prototype's authorization model with real patient information.

These collection flows are development prototypes, not production patient-data services. Do not enter real patient information in this deployment. Production use requires independently verified access controls and provisioning, staff MFA, secure transport and storage, tamper-evident audit logging, privacy and retention policies, consent workflows, clinical validation, and regulatory review. Do not send real patient recordings over an untrusted or non-HTTPS connection.

## Project status

This is a working prototype and research-oriented proof of concept. It includes a frontend shell, backend service structure, Prisma models, and a local ADNI model inference path.

Important note: the ADNI model has only internal cross-validation on a modest cohort. Its output is uncalibrated and not clinically validated; it is not suitable for clinical diagnosis or patient-care decisions.

## Current strengths

- modular separation between app layers
- research-only ADNI MCI-to-AD assessment path
- explicit separation between non-scoring demo activities and clinician-entered model inputs
- clear project structure for future extension
- suitable as a prototype or internal demo platform

## License and usage note

This repository is intended for demonstration, education, and research prototype purposes. It should not be treated as a validated clinical tool without additional review and regulatory safeguards.

## Conclusion

NeuroEarly AI demonstrates an ADNI-based MCI-to-AD research workflow across frontend, backend, and ML layers. Its score is experimental and uncalibrated; it is not a diagnosis or a production clinical tool.
