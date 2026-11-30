# NeuroEarly AI — Mentor Presentation Guide

## 1. Project in one minute

**NeuroEarly AI** is a research-stage prototype for an ADNI-based MCI-to-AD progression experiment. It combines a React web interface, a Node.js/Express API, a SQLite database accessed through Prisma, and a separate Python machine-learning service. Clinicians can submit documented baseline cognitive scores to the ADNI-trained model; patient activities remain non-scoring demonstrations.

The project demonstrates a software architecture and an end-to-end integration workflow. The ADNI model has internal cross-validation only and returns an uncalibrated research score. It is **not a clinically validated diagnostic tool**.

## 2. Architecture at a glance

```mermaid
flowchart LR
    Browser["Web browser<br/>React + Vite"]
    API["Application API<br/>Node.js + Express"]
    DB[("SQLite<br/>Prisma ORM")]
    ML["ML API<br/>Python + Flask"]
    Models["Saved scikit-learn models<br/>joblib artifacts"]

    Browser -->|"REST / JSON; JWT for protected routes"| API
    API -->|"Prisma Client"| DB
    API -->|"HTTP / JSON"| ML
    ML --> Models
```

### Main components

| Component | Technology | Responsibility |
|---|---|---|
| Frontend | React 19, JavaScript/JSX, Vite, CSS, Tailwind CSS | Landing page, sign-in, patient assessment flow, clinician workspace, visualizations, and API calls |
| Backend | Node.js, JavaScript (CommonJS), Express 4 | REST API, authentication and authorization, input validation, assessment workflow, and report/session management |
| Database | SQLite, Prisma ORM 5 | Persistent user, patient, organization/access, assessment, modality, and report records |
| ML service | Python, Flask, NumPy, scikit-learn, joblib, Matplotlib | Modality scoring, risk fusion, and an image occlusion heatmap |
| Local orchestration | Dockerfiles and Docker Compose | Optional containerized deployment of frontend, backend, and ML service |

### Languages and data formats

- **JavaScript and JSX** are used by the React frontend and Node.js backend.
- **CSS** styles the interface; HTML is used for the Vite entry page and API documentation page.
- **Python** implements the data generator, model pipeline, and ML HTTP API.
- **Prisma Schema Language** defines database entities and relations. SQLite is the database engine.
- **JSON** is the principal API format; JSON-serialized fields are also used for flexible modality details.

## 3. Assessment and inference flow

1. A user works in the browser-based app. The frontend calls the Express API at `/api`.
2. The backend verifies JWT authentication, role, patient/session access, and request validation on protected operations.
3. Session state, modality records, provenance, and reports are persisted with Prisma in SQLite.
4. For supported inference requests, the backend sends only inputs explicitly marked **`measured`** to the Python service.
5. The ML service returns per-modality and fused outputs. The backend can store a report and move the session to clinician review.
6. The clinician workspace can display session/report data and record externally sourced measurements for review.

Session statuses represented in the Prisma schema include `CREATED`, `CAPTURING`, `PROCESSING`, `FUSED`, `UNDER_REVIEW`, and `COMPLETED`.

### Important distinction: collection is not inference

- The optional speech-capture route requires consent and accepts a short recording, but stores capture metadata only. The audio is handled in memory for the request and discarded; this flow does **not** extract speech features or score the recording.
- The optional research MRI-capture route accepts a single DICOM or NIfTI file with consent and stores metadata only. The file is not retained or analyzed by that route.
- Clinician-entered clinical measurements are saved as collected data and do not by themselves generate a score.
- The assessment flow excludes simulated and merely collected inputs from inference. If no eligible measured features are supplied, the backend returns an insufficient-data outcome instead of a screening score.

## 4. Machine-learning model

The active Flask API loads the local ADNI model for an experimental 24-month
progression score from baseline MCI to an AD dementia diagnosis. It uses
baseline ADAS-Cog 13, CDR Sum of Boxes, FAQ, MMSE, age, education, and sex
when available. The score is uncalibrated; no clinical threshold or category
is applied. The model has internal cross-validation only and is not a
diagnostic tool.

The ADNI trainer derives labels from ADNI longitudinal diagnoses, excludes
censored/ambiguous cases, and only uses assessments at or before baseline.
Participant-level five-fold cross-validation is reported during training.
The source archive and model artifact are local and git-ignored; deployers
must train the artifact using authorized ADNI data.
## 5. Database design

The database is **SQLite**, using Prisma Client for data access. The development database is in `backend/prisma/dev.db`; `DATABASE_URL` configures the connection.

Core Prisma models:

- **`User`** — email, password hash, role, and related profile/access records.
- **`PatientProfile`** — patient account details and associated sessions.
- **`Organization`, `OrganizationMembership`, `OrganizationPatient`** — organization and affiliation records.
- **`CareAssignment`** — clinician-to-patient assignment with grant/revocation metadata.
- **`AssessmentSession`** — patient session, workflow status, clinician association, and modality provenance.
- **`ModalityData`** — modality input or capture metadata, source label, optional score, and timestamps.
- **`RiskReport`** — model score, optional confidence interval bounds, model version, serialized inputs and prediction metadata, and review fields.

Some flexible values, such as provenance and modality feature data, are stored as JSON strings in SQLite columns rather than normalized child fields.

## 6. REST API inventory

Base URLs in local development:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5000`
- ML service: `http://localhost:5001`

### Backend API

The backend API prefix is `/api`. Routes marked **JWT** require authentication; role and patient/session access checks also apply where noted.

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/health` | Backend health and ML-service health status |
| `GET` | `/api/docs` | Interactive Swagger UI page |
| `GET` | `/api/swagger.json` | OpenAPI document |
| `POST` | `/api/auth/register` | Register a patient account |
| `POST` | `/api/auth/login` | Authenticate and obtain a JWT |
| `GET` | `/api/auth/me` | Return the authenticated user's profile (**JWT**) |
| `GET` | `/api/patients` | Clinician patient roster (**JWT, clinician role**) |
| `GET` | `/api/patients/:id` | Read a patient profile (**JWT, access-checked**) |
| `POST` | `/api/sessions` | Create an assessment session (**JWT**) |
| `GET` | `/api/sessions/:id` | Read a session (**JWT, access-checked**) |
| `GET` | `/api/sessions/patient/:patientId` | List a patient's sessions (**JWT, access-checked**) |
| `PATCH` | `/api/sessions/:id/status` | Update a session status (**JWT, access-checked**) |
| `POST` | `/api/sessions/:id/review` | Submit clinician review (**JWT, clinician role**) |
| `POST` | `/api/assessments/biomarker` | Submit a validated biomarker record for inference (**JWT, access-checked**) |
| `POST` | `/api/assessments/imaging` | Submit a measured image for scoring and heatmap (**JWT, access-checked**) |
| `POST` | `/api/assessments/full` | Run inference on explicitly measured modalities and persist a report (**JWT, access-checked**) |
| `POST` | `/api/assessments/speech-capture` | Consent-based speech metadata capture; audio discarded (**JWT, access-checked**) |
| `POST` | `/api/assessments/mri-capture` | Consent-based single-file scan metadata capture; scan not analyzed or retained (**JWT, patient role**) |
| `POST` | `/api/assessments/clinical-measurements` | Save externally sourced clinician measurements without scoring (**JWT, clinician role**) |
| `GET` | `/api/reports/session/:sessionId` | Retrieve a session report (**JWT, access-checked**) |
| `GET` | `/api/reports/patient/:patientId/longitudinal` | Retrieve longitudinal reports (**JWT, access-checked**) |

The backend uses JWT authentication, role checks, session/patient authorization middleware, request validation, Helmet security headers, and rate limiting on login and registration. Organization/staff/assignment provisioning and staff MFA are not implemented.

### ML service API

The Flask service is called by the backend and is also reachable directly in local development:

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/health` | ADNI model service and artifact status |
| `POST` | `/adni/assess` | Return the uncalibrated ADNI MCI-to-AD research score |

Example request:

```json
{
  "ADAS_TOTAL13": 20,
  "CDR_CDRSB": 4,
  "FAQ_FAQTOTAL": 8,
  "MMSE_MMSCORE": 24,
  "AGE": 70,
  "PTEDUCAT": 16,
  "PTGENDER": "Female"
}
```

At least one cognitive score is required; unavailable inputs can be omitted.
The application’s patient-guided activities, speech, motor tasks, and MRI
capture are not inputs to this model and do not produce a score.

## 7. A short presentation script

> “NeuroEarly AI is a research prototype for an ADNI-based MCI-to-Alzheimer’s progression experiment. The React frontend talks to an Express API, which handles authentication, authorization, session management, and Prisma persistence. A clinician-only assessment sends documented baseline MCI cognitive scores to a Python Flask service that loads an ADNI-trained model. Its score is uncalibrated, has only internal cross-validation, and is not a diagnosis or clinical decision tool. The patient activities, MRI capture, and other demonstration flows are not model inputs and do not produce a score.”

## 8. Suggested live demo

1. Open the landing page and show the patient and clinician entry points.
2. Show the sign-in flow and explain that API access is protected by JWT and role/access checks.
3. Open an assessment session and point out that patient demo activities are excluded from ADNI inference.
4. Explain that microphone and MRI capture are consent-based metadata collection only in this prototype; neither is analyzed by those capture routes.
5. Show the clinician workspace and explain the session/report data flow.
6. If demonstrating the ML API directly, use de-identified example values only and explain that the score is uncalibrated and not clinically validated.
7. Optionally show `/api/docs` and the backend `/health` endpoint.

Use the setup instructions in the repository [README](../README.md) to start the local services. Do not use real patient information in the demo.

## 9. Limitations and responsible-use statement

- This is an educational/research prototype, **not** a diagnostic or treatment system.
- The ADNI model has internal cross-validation only; its score is uncalibrated and not independently validated.
- The app does not apply a decision threshold, assign clinical risk bands, or estimate MMSE/MoCA scores from the model output.
- The imaging pipeline uses engineered features on a grayscale matrix; the MRI upload flow itself does not parse or analyze the uploaded file.
- Patient speech capture records metadata only and does not run speech recognition or acoustic feature extraction.
- The prototype lacks production-grade provisioning workflows, staff MFA, and the broader privacy, security, clinical validation, and regulatory controls necessary for real patient data.
- For any mentor presentation or evaluation, describe it as a **prototype** and avoid claiming approval, diagnostic accuracy, or clinical effectiveness.
