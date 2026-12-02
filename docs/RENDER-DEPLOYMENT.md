# Render Demo Deployment

This is a free-tier demonstration setup, not a production or clinical deployment. Do not enter real patient information. The backend uses SQLite on the free service filesystem, which is ephemeral; demo records can be lost when the service restarts or redeploys.

The deployment uses three services in the same Render region:

1. **Frontend static site** from branch `industry-ready-upgrade`, root directory `frontend`, build command `npm ci && npm run build`, publish directory `dist`. Set build-time `VITE_API_URL` to the backend's public URL plus `/api`, and add a catch-all rewrite to `/index.html` for client-side routes.
2. **Backend web service** from the same branch, Docker runtime, root directory `backend`, Dockerfile `Dockerfile`. The container pushes the Prisma schema to its demo SQLite database at startup. Set `NODE_ENV=production`, `PORT=10000`, `DATABASE_URL=file:/tmp/dev.db`, a newly generated `JWT_SECRET`, `ML_ENGINE_URL` to the private ML service's internal address (including `http://` and port `5001`), and `CORS_ORIGIN` to the frontend's exact HTTPS origin.
3. **ML private service** from the same branch, Docker runtime, root directory `ml-engine`, Dockerfile `Dockerfile`, port `5001`. Keep this service private; only the backend should call it.

The trained model artifact is not stored in Git. After confirming that the ADNI terms permit hosting the trained artifact, add a Render secret file named `adni_model.b64` to the ML service. Its contents must be the base64 encoding of the local `adni_mci_conversion_24m.joblib` file. The Docker startup command decodes it into temporary storage and points the API at that file. Do not upload the ADNI source archive or commit the model artifact to a public repository. Without this secret file, the ML health endpoint reports `model_unavailable` and scoring returns HTTP 503.

All three services must use the free plan for this setup. Do not attach paid persistent storage; the database is intentionally disposable for this demo. Review the current Render plan and pricing before creating services.
