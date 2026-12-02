FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 5001

CMD ["sh", "-c", "if [ -f /etc/secrets/adni_model.b64 ]; then base64 -d /etc/secrets/adni_model.b64 > /tmp/adni_mci_conversion_24m.joblib; export ADNI_MODEL_PATH=/tmp/adni_mci_conversion_24m.joblib; fi; exec gunicorn --bind 0.0.0.0:${PORT:-5001} --workers 1 --threads 4 api:app"]
