"""Train an exploratory 24-month MCI-to-AD conversion model from ADNI data."""

import argparse
import os
import tarfile
import tempfile
from datetime import datetime, timezone
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
import pyreadr
import sklearn
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    average_precision_score,
    balanced_accuracy_score,
    brier_score_loss,
    confusion_matrix,
    precision_score,
    recall_score,
    roc_auc_score,
)
from sklearn.model_selection import StratifiedKFold, cross_val_predict
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler


REQUIRED_TABLES = ("DXSUM", "ADAS", "CDR", "FAQ", "MMSE", "PTDEMOG")
CLINICAL_MEASURES = {
    "ADAS_TOTAL13": ("ADAS", "TOTAL13"),
    "CDR_CDRSB": ("CDR", "CDRSB"),
    "FAQ_FAQTOTAL": ("FAQ", "FAQTOTAL"),
    "MMSE_MMSCORE": ("MMSE", "MMSCORE"),
}
NUMERIC_FEATURES = [
    *CLINICAL_MEASURES.keys(),
    "AGE",
    "PTEDUCAT",
]
CATEGORICAL_FEATURES = ["PTGENDER"]
FEATURE_LOOKBACK_DAYS = 90
FOLLOWUP_DAYS = 730
EVALUATION_FOLDS = 5


def load_adni_tables(archive_path):
    """Read only the required R data tables from the ADNI package archive."""
    tables = {}
    with tarfile.open(archive_path, "r:gz") as archive:
        for table_name in REQUIRED_TABLES:
            member_name = f"ADNIMERGE2/data/{table_name}.rda"
            try:
                member = archive.getmember(member_name)
            except KeyError as error:
                raise ValueError(f"ADNI package is missing {member_name}") from error

            if not member.isfile():
                raise ValueError(f"ADNI package entry is not a data file: {member_name}")

            with tempfile.TemporaryDirectory() as temp_dir:
                local_path = Path(temp_dir) / f"{table_name}.rda"
                with archive.extractfile(member) as source, local_path.open("wb") as target:
                    target.write(source.read())
                loaded = pyreadr.read_r(str(local_path))

            if table_name not in loaded:
                raise ValueError(f"Expected R data object {table_name} in {member_name}")
            tables[table_name] = loaded[table_name]
    return tables


def derive_outcomes(diagnoses, followup_days=FOLLOWUP_DAYS):
    """Label baseline-MCI participants using diagnosis data after baseline only."""
    required = {"RID", "VISCODE", "EXAMDATE", "DIAGNOSIS", "DXAD"}
    missing = required - set(diagnoses.columns)
    if missing:
        raise ValueError(f"DXSUM is missing required columns: {', '.join(sorted(missing))}")

    frame = diagnoses.copy()
    frame["EXAMDATE"] = pd.to_datetime(frame["EXAMDATE"], errors="coerce")
    frame["VISCODE_NORMALIZED"] = frame["VISCODE"].astype("string").str.strip().str.lower()
    frame["DIAGNOSIS_NORMALIZED"] = frame["DIAGNOSIS"].astype("string").str.strip().str.upper()
    frame["DXAD_NORMALIZED"] = frame["DXAD"].astype("string").str.strip().str.upper()
    frame = frame.dropna(subset=["RID", "EXAMDATE"])

    baseline = frame[
        (frame["VISCODE_NORMALIZED"] == "bl")
        & (frame["DIAGNOSIS_NORMALIZED"] == "MCI")
    ].sort_values("EXAMDATE").drop_duplicates("RID", keep="first")

    outcomes = []
    for row in baseline[["RID", "EXAMDATE"]].itertuples(index=False):
        baseline_date = row.EXAMDATE
        future = frame[(frame["RID"] == row.RID) & (frame["EXAMDATE"] > baseline_date)]
        horizon_end = baseline_date + pd.Timedelta(days=followup_days)
        within_horizon = future[future["EXAMDATE"] <= horizon_end]

        ad_diagnosis = (
            (within_horizon["DIAGNOSIS_NORMALIZED"] == "DEMENTIA")
            & (within_horizon["DXAD_NORMALIZED"] == "YES")
        ).any()
        ambiguous_dementia = (
            (within_horizon["DIAGNOSIS_NORMALIZED"] == "DEMENTIA")
            & (within_horizon["DXAD_NORMALIZED"].fillna("") != "YES")
        ).any()
        observed_non_dementia_after_horizon = (
            (future["EXAMDATE"] >= horizon_end)
            & future["DIAGNOSIS_NORMALIZED"].isin(["CN", "MCI"])
        ).any()

        if ad_diagnosis:
            label = 1
        elif not ambiguous_dementia and observed_non_dementia_after_horizon:
            label = 0
        else:
            label = pd.NA

        outcomes.append({
            "RID": row.RID,
            "baseline_date": baseline_date,
            "label": label,
        })

    return pd.DataFrame(outcomes, columns=["RID", "baseline_date", "label"])


def _add_latest_prebaseline_measure(baseline, table, source_column, output_column):
    required = {"RID", "VISDATE", source_column}
    missing = required - set(table.columns)
    if missing:
        raise ValueError(f"Clinical table is missing columns: {', '.join(sorted(missing))}")

    measurements = table[["RID", "VISDATE", source_column]].copy()
    measurements["assessment_date"] = pd.to_datetime(
        measurements["VISDATE"], errors="coerce"
    )
    measurements[source_column] = pd.to_numeric(
        measurements[source_column], errors="coerce"
    )
    candidates = baseline[["RID", "baseline_date"]].merge(
        measurements[["RID", "assessment_date", source_column]],
        on="RID",
        how="left",
    )
    candidates = candidates[
        candidates["assessment_date"].notna()
        & candidates[source_column].notna()
        & (candidates["assessment_date"] <= candidates["baseline_date"])
        & (
            candidates["assessment_date"]
            >= candidates["baseline_date"] - pd.Timedelta(days=FEATURE_LOOKBACK_DAYS)
        )
    ]
    latest = (
        candidates.sort_values(["RID", "assessment_date"])
        .drop_duplicates("RID", keep="last")
        .rename(columns={source_column: output_column})
    )
    return baseline.merge(latest[["RID", output_column]], on="RID", how="left", validate="one_to_one")


def _add_demographics(baseline, table):
    required = {"RID", "PTGENDER", "PTEDUCAT", "PTDOB"}
    missing = required - set(table.columns)
    if missing:
        raise ValueError(f"PTDEMOG is missing required columns: {', '.join(sorted(missing))}")

    demographics = table[["RID", "VISDATE", "PTGENDER", "PTEDUCAT", "PTDOB"]].copy()
    demographics["VISDATE"] = pd.to_datetime(demographics["VISDATE"], errors="coerce")
    demographics = demographics.sort_values("VISDATE", na_position="last")
    demographics = demographics.drop_duplicates("RID", keep="first")
    demographics["PTEDUCAT"] = pd.to_numeric(demographics["PTEDUCAT"], errors="coerce")
    demographics["PTGENDER"] = demographics["PTGENDER"].astype("string").str.strip()
    demographics["PTGENDER"] = demographics["PTGENDER"].replace("", pd.NA)
    demographics["birth_date"] = pd.to_datetime(
        demographics["PTDOB"], format="mixed", errors="coerce"
    )

    result = baseline.merge(
        demographics[["RID", "PTGENDER", "PTEDUCAT", "birth_date"]],
        on="RID",
        how="left",
        validate="one_to_one",
    )
    age = (result["baseline_date"] - result["birth_date"]).dt.days / 365.2425
    result["AGE"] = age.where(age.between(40, 110)).round(0)
    return result.drop(columns=["birth_date"])


def build_training_frame(tables, followup_days=FOLLOWUP_DAYS):
    missing = set(REQUIRED_TABLES) - set(tables)
    if missing:
        raise ValueError(f"Missing ADNI tables: {', '.join(sorted(missing))}")

    outcomes = derive_outcomes(tables["DXSUM"], followup_days)
    baseline = outcomes[outcomes["label"].notna()].copy()
    for output_column, (table_name, source_column) in CLINICAL_MEASURES.items():
        baseline = _add_latest_prebaseline_measure(
            baseline, tables[table_name], source_column, output_column
        )
    baseline = _add_demographics(baseline, tables["PTDEMOG"])

    has_cognitive_measure = baseline[list(CLINICAL_MEASURES)].notna().any(axis=1)
    baseline = baseline[has_cognitive_measure].copy()
    baseline["label"] = baseline["label"].astype(int)
    if baseline.empty:
        raise ValueError("No labeled baseline-MCI records have usable baseline measures")

    return baseline.drop(columns=["baseline_date"])


def make_model_pipeline():
    numeric = Pipeline([
        ("imputer", SimpleImputer(strategy="median", keep_empty_features=True)),
        ("scaler", StandardScaler()),
    ])
    categorical = Pipeline([
        ("imputer", SimpleImputer(strategy="most_frequent")),
        ("encoder", OneHotEncoder(handle_unknown="ignore")),
    ])
    preprocessing = ColumnTransformer([
        ("numeric", numeric, NUMERIC_FEATURES),
        ("categorical", categorical, CATEGORICAL_FEATURES),
    ])
    return Pipeline([
        ("preprocessing", preprocessing),
        ("classifier", LogisticRegression(
            class_weight="balanced",
            max_iter=2000,
            random_state=42,
        )),
    ])


def evaluate_model(features, labels):
    positive_count = int((labels == 1).sum())
    negative_count = int((labels == 0).sum())
    if min(positive_count, negative_count) < EVALUATION_FOLDS:
        raise ValueError(
            f"At least {EVALUATION_FOLDS} examples of each class are required "
            "for stratified cross-validation"
        )

    model = make_model_pipeline()
    cv = StratifiedKFold(n_splits=EVALUATION_FOLDS, shuffle=True, random_state=42)
    probabilities = cross_val_predict(model, features, labels, cv=cv, method="predict_proba")[:, 1]
    predictions = (probabilities >= 0.5).astype(int)
    true_negatives, false_positives, false_negatives, true_positives = confusion_matrix(
        labels, predictions, labels=[0, 1]
    ).ravel()

    metrics = {
        "folds": EVALUATION_FOLDS,
        "threshold": 0.5,
        "roc_auc": float(roc_auc_score(labels, probabilities)),
        "average_precision": float(average_precision_score(labels, probabilities)),
        "balanced_accuracy": float(balanced_accuracy_score(labels, predictions)),
        "accuracy": float(accuracy_score(labels, predictions)),
        "sensitivity": float(recall_score(labels, predictions, zero_division=0)),
        "specificity": float(
            true_negatives / (true_negatives + false_positives)
            if true_negatives + false_positives else 0
        ),
        "precision": float(precision_score(labels, predictions, zero_division=0)),
        "brier_score": float(brier_score_loss(labels, probabilities)),
        "confusion_matrix": {
            "true_negative": int(true_negatives),
            "false_positive": int(false_positives),
            "false_negative": int(false_negatives),
            "true_positive": int(true_positives),
        },
    }
    return model, metrics


def train(archive_path, output_path):
    tables = load_adni_tables(archive_path)
    frame = build_training_frame(tables)
    features = frame[NUMERIC_FEATURES + CATEGORICAL_FEATURES]
    labels = frame["label"]
    model, metrics = evaluate_model(features, labels)
    model.fit(features, labels)

    artifact = {
        "model": model,
        "model_version": "adni-mci-conversion-24m-v1",
        "target": "Baseline MCI to AD dementia diagnosis within 730 days",
        "positive_definition": "DXSUM DIAGNOSIS=Dementia and DXAD=Yes within 730 days",
        "negative_definition": (
            "No dementia diagnosis within 730 days and a CN or MCI diagnosis "
            "at or beyond 730 days"
        ),
        "feature_lookback_days": FEATURE_LOOKBACK_DAYS,
        "numeric_features": NUMERIC_FEATURES,
        "categorical_features": CATEGORICAL_FEATURES,
        "n_participants": int(len(frame)),
        "n_positive": int((labels == 1).sum()),
        "n_negative": int((labels == 0).sum()),
        "cross_validation": metrics,
        "training_environment": {
            "scikit_learn": sklearn.__version__,
            "numpy": np.__version__,
            "pandas": pd.__version__,
        },
        "trained_at_utc": datetime.now(timezone.utc).isoformat(),
        "clinical_status": (
            "Research prototype only; internally cross-validated, not externally "
            "validated, calibrated, or intended for diagnosis."
        ),
    }
    os.makedirs(os.path.dirname(os.path.abspath(output_path)), exist_ok=True)
    joblib.dump(artifact, output_path)
    return artifact


def main():
    default_archive = (
        Path(__file__).resolve().parent.parent
        / "alzheimer's adni data"
        / "ADNIMERGE2.tar.gz"
    )
    default_output = Path(__file__).resolve().parent / "models" / "adni_mci_conversion_24m.joblib"
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--archive", type=Path, default=default_archive)
    parser.add_argument("--output", type=Path, default=default_output)
    args = parser.parse_args()

    if not args.archive.is_file():
        parser.error(f"ADNI archive not found: {args.archive}")

    artifact = train(args.archive, args.output)
    print(f"Trained participants: {artifact['n_participants']}")
    print(f"Converters: {artifact['n_positive']}")
    print(f"Non-converters: {artifact['n_negative']}")
    print("Participant-level 5-fold cross-validation:")
    for name, value in artifact["cross_validation"].items():
        print(f"  {name}: {value}")
    print(f"Model saved to: {args.output}")
    print("Research prototype only; not a diagnostic tool.")


if __name__ == "__main__":
    main()
