# NeuroEarly AI ADNI Model

The ML service loads a locally trained ADNI model to produce an experimental
score for progression from baseline mild cognitive impairment (MCI) to an
Alzheimer's disease (AD) dementia diagnosis within 730 days. The application
API does not load or score with synthetic models.

## Data and training

The training pipeline reads the authorized `ADNIMERGE2.tar.gz` package at:

```text
alzheimer's adni data/ADNIMERGE2.tar.gz
```

Train from the repository root or this directory:

```powershell
python ml-engine/train.py
```

Or specify input/output paths:

```powershell
python ml-engine/train_adni.py --archive "path\to\ADNIMERGE2.tar.gz" --output "ml-engine\models\adni_mci_conversion_24m.joblib"
```

The trainer uses baseline ADAS-Cog 13, CDR Sum of Boxes, FAQ, MMSE, age,
education, and sex when available. Clinical scores are selected from
assessments on or up to 90 days before the baseline MCI diagnosis. A positive
label requires `DXSUM` to record both `DIAGNOSIS = Dementia` and `DXAD = Yes`
within 730 days. A negative label requires a CN or MCI diagnosis at or beyond
730 days and no dementia diagnosis within that horizon. Censored follow-up,
ambiguous dementia diagnoses, and records with no usable cognitive measure
are excluded.

The script reports stratified five-fold cross-validation metrics and saves
`ml-engine/models/adni_mci_conversion_24m.joblib`. The source archive and
trained artifact are git-ignored; keep both local and follow the ADNI Data
Use Agreement. The artifact is required to enable scoring.

## API

Install dependencies and train the model, then run:

```powershell
cd ml-engine
pip install -r requirements.txt
python api.py
```

The service listens at `http://localhost:5001`.

```http
GET /health
POST /adni/assess
Content-Type: application/json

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

At least one cognitive score is required. Other unavailable inputs may be
omitted and are imputed by the training pipeline. The API returns an
uncalibrated model score and applies no classification threshold. If the
artifact is missing, health reports `model_unavailable` and scoring returns
HTTP 503; there is no synthetic fallback.

The clinician dashboard sends documented baseline MCI assessments to this
endpoint through the backend. The score is a research result only—not a
calibrated probability, diagnosis, or clinical decision tool. It has only
internal cross-validation on a modest ADNI cohort, and requires independent
validation before any clinical interpretation.

Tests:

```powershell
python -m unittest discover -s ml-engine -p "test_*.py"
```
