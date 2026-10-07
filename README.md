# NeuroEarly AI

NeuroEarly AI is a multimodal early neurological risk screening platform designed to combine patient data from several sources into a single explainable risk score. The system is organized into three main layers:

- Frontend web application for patient and clinician interaction
- Backend API and database for authentication, patient data, sessions, and reports
- ML engine for biomedical signal analysis, imaging risk scoring, and fusion logic

This repository is intended as a prototype and proof-of-concept for a healthcare AI workflow focused on early screening and decision support.

## Project overview

The project is designed around a real-world clinical workflow:

1. A patient completes or uploads assessment inputs
2. The backend stores session data and routes it to the ML services
3. The ML engine analyzes modalities such as imaging, speech, motor, and cognitive data
4. A fused risk score is generated with confidence information and clinical context
5. Clinicians can review results through a dashboard or backend reporting layer

## High-level architecture

```text
Frontend (React + Vite)
        |
        v
Backend (Node.js + Express + Prisma)
        |
        +------------------------------+
        |                              |
        v                              v
ML Engine (Python + Flask)      SQLite Database
- imaging model                  - users
- biomarker models               - patient profiles
- fusion engine                  - assessment sessions
- score reporting                - reports
```

## Repository structure

```text
NeuroEarly AI/
├── backend/                  # Express API, Prisma schema, auth, patient flows
│   ├── prisma/
│   ├── src/
│   ├── package.json
│   └── .env.example (if added later)
├── frontend/                 # Vite + React UI
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.js
├── ml-engine/                # Python ML service and model artifacts
│   ├── api.py
│   ├── biomarker_model.py
│   ├── data_synth.py
│   ├── demo.py
│   ├── fusion_engine.py
│   ├── imaging_model.py
│   ├── models/
│   ├── requirements.txt
│   ├── train.py
│   └── README.md
├── docs/                     # presentation and project documentation
│   └── NeuroEarly-AI_Presentation_Script.md
├── README.md                 # project-level overview (this file)
└── .gitignore
```

## Main technology stack

### Frontend
- React
- Vite
- Framer Motion
- Recharts
- Three.js
- Lucide icons

### Backend
- Node.js
- Express.js
- Prisma ORM
- SQLite (development database)
- JWT-based auth flow
- CORS and JSON parsing middleware

### ML engine
- Python
- Flask
- NumPy
- scikit-learn
- joblib
- Matplotlib

## Features implemented

### Frontend
- landing page / hero experience
- authentication UI flow
- clinician-facing dashboard structure
- patient and assessment flow layout
- explainability and analytics card concepts

### Backend
- authentication routes
- patient profile management
- session creation and assessment storage
- report generation endpoints
- Prisma-powered data model for users, risk reports, and sessions

### ML engine
- imaging risk model using handcrafted region-based features
- speech, motor, and cognitive risk classifiers
- logistic fusion layer for final risk estimation
- confidence interval and risk-band mapping
- explainability through saliency heatmaps and top feature importance
- REST API for integration with the backend

## How the system works

### 1. Authentication and patient flow
The backend uses JWT-based auth and Prisma models to manage users and patient profiles. This layer acts as the application core for clinical workflows.

### 2. Assessment session handling
Each session can collect one or more modalities, including:
- imaging
- speech
- motor
- cognitive

These are saved as structured modality data with feature vectors and optional risk values.

### 3. ML inference
The Python service loads trained models and receives input from the backend. It converts raw modality payloads into risk scores and returns fused output.

### 4. Explainable risk output
The final output includes:
- fused risk score
- confidence score
- confidence interval
- modality breakdown
- clinical risk band
- top contributing features
- saliency heatmap (for imaging)

## Quick start

### Prerequisites
- Node.js 18+ recommended
- npm
- Python 3.10+
- pip
- Git

### 1. Install backend dependencies

```bash
cd backend
npm install
```

Set up your environment variables, for example:

```env
DATABASE_URL="file:./dev.db"
PORT=5000
JWT_SECRET="your_secret_key"
```

Initialize Prisma if needed:

```bash
npx prisma db push
npx prisma generate
```

Start the backend:

```bash
npm run dev
```

The backend will run on:

```text
http://localhost:5000
```

### 2. Install frontend dependencies

```bash
cd frontend
npm install
```

Start the frontend:

```bash
npm run dev
```

The frontend usually runs on:

```text
http://localhost:5173
```

### 3. Install ML dependencies

```bash
cd ml-engine
pip install -r requirements.txt
```

Train the models:

```bash
python train.py
```

Run the demo:

```bash
python demo.py
```

Start the ML API:

```bash
python api.py
```

The ML service runs on:

```text
http://localhost:5001
```

## API flow

The backend communicates with the ML engine through HTTP endpoints. The ML API exposes core endpoints such as:

- `GET /health`
- `POST /biomarker/analyze`
- `POST /imaging/analyze`
- `POST /imaging/heatmap`
- `POST /fusion/analyze`
- `POST /assess/full`

These endpoints are designed to support a complete assessment workflow from raw modality data to a fused clinical report.

## Current project status

This repository is a working prototype with:

- a functioning frontend shell
- backend service structure and Prisma models
- working ML training and inference pipeline
- demonstration-level risk scoring and explainability

However, it is not yet a fully production-ready clinical system. The current ML pipeline uses synthetic data and research-oriented modeling logic rather than validated real-world clinical datasets.

## Strengths of the project

- Clear modular architecture across frontend, backend, and ML layers
- Good separation of responsibilities
- Explainability included in the ML layer
- Risk fusion across multiple modalities is a strong concept
- The codebase is easy to extend with real data and better models

## Suggestions to improve the project

### 1. Replace synthetic data with real labeled clinical datasets
The biggest improvement would be to move away from generated data and use real, anonymized clinical datasets with proper IRB and data privacy review. This will improve model reliability and make the system more credible.

### 2. Add proper end-to-end testing
The project would benefit from:
- backend API tests
- frontend component tests
- ML smoke tests
- model performance validation on real holdout data

### 3. Improve environment management
Create a single `docker-compose.yml` file to run:
- backend
- frontend
- ML API
- database

This makes setup easier and reduces "works on my machine" problems.

### 4. Build a more realistic clinician dashboard
Right now the frontend looks like a prototype shell. A stronger dashboard would include:
- patient history timeline
- assessment summary cards
- modality-specific explanations
- physician review actions
- longitudinal trend charts

### 5. Add OpenAPI / Swagger documentation
Document the backend API clearly so both frontend and ML teams know the exact request and response contracts.

### 6. Improve security and deployment readiness
Add:
- environment validation
- rate limiting
- secure password handling
- audit logging
- role-based access control checks
- HTTPS and deployment config

### 7. Upgrade the ML architecture
The current ML engine is a solid prototype, but it can be improved by:
- using real imaging CNN or vision models
- experimenting with tabular models and boosting techniques
- adding calibration and uncertainty estimation
- testing across different patient cohorts
- benchmarking against single-modality candidates

### 8. Add real evaluation metrics
The project should track:
- accuracy
- precision
- recall
- F1-score
- ROC-AUC
- calibration curves
- per-modality contribution analysis

### 9. Better project onboarding
Add:
- `.env.example` files for backend and frontend
- a root setup script
- clearer README instructions for each service
- troubleshooting notes for common errors

### 10. Align idea with product goals
It would help to define the exact target user and use case:
- patient self-screening
- clinician decision support
- remote monitoring
- hospital triage assistance

This clarity will improve design decisions and model outcomes.

## Recommended next steps

1. Make the repo runnable with a single local setup command
2. Add a Docker Compose environment for all services
3. Connect the frontend and backend to real API contracts
4. Replace synthetic data with real anonymized data pipelines
5. Validate the ML models on realistic clinical benchmarks
6. Turn the prototype into a clinician-focused product experience

## Conclusion

NeuroEarly AI has a strong foundation: a modular architecture, a meaningful healthcare problem, explainable ML logic, and a clear path from prototype to product. The most important next step is to move from research-stage synthetic demonstration to a data-backed, validated clinical decision-support system.

If you want, I can also create:

- a root-level setup guide for all three services
- a Docker Compose setup for local running
- a more polished product-style README for presentations
- or an architecture diagram file for the project
