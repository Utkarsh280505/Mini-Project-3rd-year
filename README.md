<div align="center">

<img src="docs/neuroearly_poster.svg" alt="NeuroEarly AI poster" width="100%"/>

<br/>

# 🧠 NeuroEarly AI

**A prototype multimodal screening platform for early neurological risk assessment, with explainable risk scoring.**

<p>
  <img alt="Status" src="https://img.shields.io/badge/status-research%20prototype-orange?style=for-the-badge"/>
  <img alt="Data" src="https://img.shields.io/badge/ML%20data-synthetic-blueviolet?style=for-the-badge"/>
  <img alt="Clinical" src="https://img.shields.io/badge/clinical%20use-not%20validated-red?style=for-the-badge"/>
</p>

<p>
  <img alt="React" src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white"/>
  <img alt="Vite" src="https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white"/>
  <img alt="Node.js" src="https://img.shields.io/badge/Node.js-20.19%2B-339933?logo=nodedotjs&logoColor=white"/>
  <img alt="Express" src="https://img.shields.io/badge/Express-000000?logo=express&logoColor=white"/>
  <img alt="Prisma" src="https://img.shields.io/badge/Prisma-2D3748?logo=prisma&logoColor=white"/>
  <img alt="Python" src="https://img.shields.io/badge/Python-3.10%2B-3776AB?logo=python&logoColor=white"/>
  <img alt="Flask" src="https://img.shields.io/badge/Flask-000000?logo=flask&logoColor=white"/>
  <img alt="scikit-learn" src="https://img.shields.io/badge/scikit--learn-F7931E?logo=scikitlearn&logoColor=white"/>
  <img alt="Docker" src="https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white"/>
</p>

[Overview](#-overview) ·
[Architecture](#-architecture) ·
[Quick start](#-quick-start) ·
[API](#-api-reference) ·
[Safety notice](#%EF%B8%8F-safety-and-privacy-notice) ·
[Roadmap](#-roadmap)

</div>

---

> [!WARNING]
> **This is a research prototype.** The ML models are trained on **synthetic data** and are **not validated for clinical use**. Do **not** enter real patient information. See the [safety and privacy notice](#%EF%B8%8F-safety-and-privacy-notice).

## ✨ Overview

NeuroEarly AI models a clinical workflow in which patient inputs, assessment data and explainable risk scoring can be reviewed in a single system. It combines a frontend, a backend and an ML inference engine in a modular architecture.

| | Capability |
|---|---|
| 🖥️ | Patient and clinician experience in a React frontend |
| 🗄️ | Backend API and data layer for sessions, assessments and reports |
| 🤖 | ML inference engine for fused multimodal risk estimation |
| 🔍 | Explainability through feature importance and heatmap-style output |

### 🎯 Project goals

1. Collect patient and assessment data
2. Store session state in a backend data store
3. Run multimodal risk analysis
4. Return explainable risk summaries to a clinician-facing UI
5. Provide a foundation for expansion into real clinical datasets and production-grade deployment

### 🧩 Modalities

| Modality | What it represents |
|---|---|
| 🩻 **Imaging** | Risk estimation from image-like features, with heatmap output |
| 🎙️ **Speech** | Speech biomarker risk model |
| 🚶 **Motor** | Movement and gait risk model |
| 🧠 **Cognitive** | Cognitive assessment risk model |
| 👁️ **Ocular** | Eye-based risk model |

All five are fused into a final risk score with a confidence value and a clinical risk band.

---

## 🏗️ Architecture

```mermaid
flowchart TD
    FE["🖥️ Frontend<br/>React + Vite"] --> BE["⚙️ Backend<br/>Node.js + Express + Prisma"]
    BE --> DB[("🗄️ SQLite<br/>users · patients · assessments · sessions · reports")]
    BE --> ML["🤖 ML Engine<br/>Python + Flask"]
    ML --> IMG["Imaging model"]
    ML --> BIO["Biomarker models"]
    ML --> FUS["Fusion engine"]
    ML --> XAI["Explainability"]
```

### 🔄 How it works

1. A patient or clinician submits assessment inputs through the frontend.
2. The backend stores session and patient data and forwards structured payloads to the ML engine.
3. The ML service analyzes each modality and produces a risk estimate.
4. Results are combined into a fused risk score with confidence and explainability details.
5. The UI presents the combined assessment summary and clinician-oriented outputs.

### 🛠️ Tech stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, Vite, Framer Motion, Recharts, Three.js, Tailwind CSS |
| **Backend** | Node.js, Express.js, Prisma ORM, SQLite (development), JWT auth, CORS and security middleware |
| **ML engine** | Python 3.10+, Flask, scikit-learn, NumPy, joblib, Matplotlib |
| **Tooling** | Docker, Docker Compose |

### 📦 Core functionality

<details open>
<summary><b>Frontend</b></summary>

- Landing page and product hero
- Authentication flow UI
- Clinician dashboard concept
- Patient assessment flow interface
- Explainability and analytics cards
</details>

<details open>
<summary><b>Backend</b></summary>

- Authentication routes
- Patient profile management
- Session handling and report storage
- Prisma-based schema and service layer
- Integration with the ML service
</details>

<details open>
<summary><b>ML engine</b></summary>

- Imaging risk estimation from image-like features
- Speech, motor, cognitive and ocular risk models
- Modality fusion into a final risk score
- Confidence and clinical risk-band outputs
- Explainability via feature importance and heatmap-style output
</details>

---

## 📁 Repository layout

```text
NeuroEarly AI/
├── backend/                  # API service and data access layer
│   ├── prisma/               # Prisma schema and local SQLite database
│   ├── src/                  # Express app, routes, controllers, and services
│   ├── test/
│   ├── .env.example
│   ├── Dockerfile
│   └── package.json
├── frontend/                 # React + Vite user interface
│   ├── public/
│   ├── src/                  # Pages, components, and API clients
│   ├── .env.example
│   ├── Dockerfile
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
├── ml-engine/                # Synthetic multimodal ML pipeline
│   ├── models/               # Trained model artifacts
│   ├── api.py
│   ├── biomarker_model.py
│   ├── data_synth.py
│   ├── demo.py
│   ├── fusion_engine.py
│   ├── imaging_model.py
│   ├── requirements.txt
│   ├── train.py
│   ├── README.md
│   └── demo_heatmap.png
├── docs/                     # Presentation and design assets
│   ├── NeuroEarly_AI_Project_Synopsis.docx
│   ├── neuroearly_poster.svg
│   ├── neuroearly_system_architecture.png
│   └── neuroearly_use_case_diagram.png
├── docker-compose.yml        # Local orchestration for all services
└── README.md
```

---

## 🚀 Quick start

### Prerequisites

- Node.js 20.19+ (or 22.12+) and npm
- Python 3.10+ and pip
- Docker and Docker Compose (optional, for full orchestration)
- Git

### Service URLs

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:5000 |
| API docs | http://localhost:5000/api/docs |
| Backend health | http://localhost:5000/health |
| ML engine | http://localhost:5001 |

### Option 1: local development (no Docker)

Run each service in its own terminal.

<details open>
<summary><b>1️⃣ Backend</b></summary>

```bash
cd backend
cp .env.example .env
npm install
npm run db:push
npm run db:generate
npm run dev
```

On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp .env.example .env`.
</details>

<details open>
<summary><b>2️⃣ Frontend</b></summary>

```bash
cd frontend
npm install
npm run dev
```

The frontend reads `VITE_API_URL` from [`frontend/.env.example`](frontend/.env.example), which defaults to `http://localhost:5000/api`.
</details>

<details open>
<summary><b>3️⃣ ML engine</b></summary>

```bash
cd ml-engine
python -m venv .venv

# Windows PowerShell
.\.venv\Scripts\Activate.ps1
# macOS / Linux
# source .venv/bin/activate

pip install -r requirements.txt
python api.py
```

Trained model artifacts are included in `ml-engine/models/`, so training is not required to start the API. To regenerate them from the synthetic data, run `python train.py` before starting the service.
</details>

### Option 2: full stack with Docker Compose

In Docker Compose, the backend must reach the ML service by its **service name**, not `localhost`.

```bash
# macOS / Linux
cp backend/.env.example backend/.env
# Windows PowerShell
# Copy-Item backend/.env.example backend/.env
```

Set `ML_ENGINE_URL` in `backend/.env` to `http://ml-engine:5001`, then run from the repository root:

```bash
docker compose up --build
```

This starts the backend, frontend and ML engine using [`docker-compose.yml`](docker-compose.yml).

### 🔐 Environment variables

The backend reads a local `.env` file based on [`backend/.env.example`](backend/.env.example):

```env
PORT=5000
DATABASE_URL="file:./dev.db"
JWT_SECRET="replace-with-a-long-random-secret"
ML_ENGINE_URL="http://localhost:5001"
NODE_ENV="development"
```

| Variable | Notes |
|---|---|
| `PORT` | Backend port |
| `DATABASE_URL` | SQLite file for development |
| `JWT_SECRET` | Use a unique, long random value outside local development |
| `ML_ENGINE_URL` | `http://localhost:5001` locally, `http://ml-engine:5001` in Docker Compose |
| `NODE_ENV` | Runtime environment |

Keep real secrets out of source control.

---

## 📡 API reference

The backend documents its API at `http://localhost:5000/api/docs` and communicates with the ML service over HTTP.

### ML engine endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/health` | Service health check |
| `POST` | `/biomarker/analyze` | Biomarker modality analysis |
| `POST` | `/imaging/analyze` | Imaging risk analysis |
| `POST` | `/imaging/heatmap` | Imaging heatmap output |
| `POST` | `/fusion/analyze` | Fuse modality results |
| `POST` | `/assess/full` | Full assessment from raw modality data to fused risk summary |

### Input provenance

Every modality in an assessment request must carry a source status:

| Status | Meaning |
|---|---|
| `measured` | Real measured input. **Only these are forwarded to inference.** |
| `simulated` | Generated demo value, excluded from inference |
| `collected` | Collected but not analyzed (for example MRI files and speech recordings) |
| `not_provided` | No input supplied |

With no measured feature inputs, the API records provenance and **returns no risk score**. The guided patient activities remain demonstrations or unvalidated questions and do not produce supported measured inputs, so the patient flow does not currently generate a score.

### Collection flows

<details>
<summary><b>🎙️ Patient speech capture</b></summary>

- Endpoint: `POST /api/assessments/speech-capture`
- Requires an authenticated patient and their own session
- Explicit-consent microphone recording of up to 30 seconds
- Processed in backend memory for the request, then discarded
- Only format, size, duration and consent timestamp are saved
- Marked `collected`, not `measured`, and is not analyzed or scored
</details>

<details>
<summary><b>🩻 Patient MRI upload</b></summary>

- Endpoint: `POST /api/assessments/mri-capture`
- Optional single-file DICOM (`.dcm`) or NIfTI (`.nii`, `.nii.gz`) research upload, up to 64 MB
- Requires explicit consent and an authenticated patient's own session
- Held temporarily in backend memory, never written to disk or the database
- Only file type, size and consent timestamp are recorded
- Not parsed for clinical findings, analyzed or scored
- Multi-file DICOM series are not supported
- Use de-identified research files only
</details>

<details>
<summary><b>🩺 Clinician measurements</b></summary>

- Endpoint: `POST /api/assessments/clinical-measurements`, restricted to clinician accounts
- Clinicians can enter motor/gait values, scores from an authorized cognitive assessment, or numeric findings transcribed from an imaging report
- Stores the named source, values and collection provenance separately from model inputs
- Records are not analyzed and do not generate a risk score
- The prototype does not interpret MRI scans or imaging report findings
</details>

### Authorization model

The prototype models organizations, organization memberships, patient affiliations and explicit clinician-to-patient assignments.

- Patients can access only their own profile.
- Clinicians need an active assignment and an active membership/affiliation in the same organization.
- Administrators are not granted chart access.
- Public registration is patient-only.
- Organization, staff membership and assignment provisioning workflows are **not implemented**, and staff MFA is absent.

---

## ⚠️ Safety and privacy notice

> [!CAUTION]
> These collection flows are development prototypes, not production patient-data services. **Do not enter real patient information in this deployment.** Do not use this authorization model with real patient information, and do not send real patient recordings over an untrusted or non-HTTPS connection.

Production use would require, at a minimum:

- Independently verified access controls and provisioning
- Staff MFA
- Secure transport and storage
- Tamper-evident audit logging
- Privacy and retention policies
- Consent workflows
- Clinical validation
- Regulatory review

---

## 📊 Project status

This is a working prototype and research-oriented proof of concept. It includes a functioning frontend shell, a backend service structure, Prisma models and a multimodal ML pipeline that runs end to end.

The current ML system uses **synthetic clinical-style data** rather than validated real-world patient data. It is not production-ready for clinical diagnosis or patient-facing decision support without additional validation, regulatory review and model benchmarking.

### 💪 Current strengths

- Modular separation between application layers
- Explainable risk scoring concept
- Multimodal fusion of imaging, speech, motor, cognitive and ocular signals
- Clear project structure for future extension
- Suitable as a prototype or internal demo platform

## 🗺️ Roadmap

- [x] Frontend, backend and ML engine running end to end
- [x] Provenance tracking for every modality input
- [x] Consent-based speech and MRI capture (collected, not scored)
- [x] Organization-aware authorization prototype
- [ ] Validation on real, de-identified clinical datasets
- [ ] Analysis pipelines for collected speech and imaging data
- [ ] Provisioning workflows for organizations, staff and assignments
- [ ] Staff MFA and tamper-evident audit logging
- [ ] Production-grade deployment, consent, privacy and retention policies
- [ ] Clinical validation and regulatory review

## 🤝 Contributing

Contributions, issues and ideas are welcome. Please open an issue to discuss significant changes before submitting a pull request.

## 📄 License and usage note

This repository is intended for demonstration, education and research prototype purposes. It should not be treated as a validated clinical tool without additional review and regulatory safeguards.

---

<div align="center">

**NeuroEarly AI** · an explainable healthcare AI pipeline across frontend, backend and ML layers

<sub>Research prototype · Synthetic data · Not for clinical use</sub>

</div>
