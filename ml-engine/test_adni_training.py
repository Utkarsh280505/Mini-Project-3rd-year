import unittest

import pandas as pd

from train_adni import _add_latest_prebaseline_measure, derive_outcomes


class AdniTrainingTests(unittest.TestCase):
    def test_outcomes_use_ad_specific_diagnosis_and_exclude_uncertain_followup(self):
        diagnoses = pd.DataFrame([
            {"RID": 1, "VISCODE": "bl", "EXAMDATE": "2020-01-01", "DIAGNOSIS": "MCI", "DXAD": None},
            {"RID": 1, "VISCODE": "m12", "EXAMDATE": "2020-08-01", "DIAGNOSIS": "Dementia", "DXAD": "Yes"},
            {"RID": 2, "VISCODE": "bl", "EXAMDATE": "2020-01-01", "DIAGNOSIS": "MCI", "DXAD": None},
            {"RID": 2, "VISCODE": "m24", "EXAMDATE": "2022-02-01", "DIAGNOSIS": "MCI", "DXAD": None},
            {"RID": 3, "VISCODE": "bl", "EXAMDATE": "2020-01-01", "DIAGNOSIS": "MCI", "DXAD": None},
            {"RID": 3, "VISCODE": "m12", "EXAMDATE": "2021-01-01", "DIAGNOSIS": "Dementia", "DXAD": None},
            {"RID": 3, "VISCODE": "m36", "EXAMDATE": "2023-01-01", "DIAGNOSIS": "MCI", "DXAD": None},
            {"RID": 4, "VISCODE": "bl", "EXAMDATE": "2020-01-01", "DIAGNOSIS": "MCI", "DXAD": None},
            {"RID": 4, "VISCODE": "m06", "EXAMDATE": "2020-07-01", "DIAGNOSIS": "MCI", "DXAD": None},
            {"RID": 5, "VISCODE": "bl", "EXAMDATE": "2020-01-01", "DIAGNOSIS": "CN", "DXAD": None},
        ])

        outcomes = derive_outcomes(diagnoses).set_index("RID")

        self.assertEqual(outcomes.loc[1, "label"], 1)
        self.assertEqual(outcomes.loc[2, "label"], 0)
        self.assertTrue(pd.isna(outcomes.loc[3, "label"]))
        self.assertTrue(pd.isna(outcomes.loc[4, "label"]))
        self.assertNotIn(5, outcomes.index)

    def test_measurement_after_baseline_is_not_used(self):
        baseline = pd.DataFrame({
            "RID": [1],
            "baseline_date": [pd.Timestamp("2020-02-01")],
            "label": [0],
        })
        measurements = pd.DataFrame({
            "RID": [1, 1],
            "VISDATE": ["2020-01-15", "2020-02-02"],
            "SCORE": [18.0, 29.0],
        })

        result = _add_latest_prebaseline_measure(
            baseline, measurements, "SCORE", "BASELINE_SCORE"
        )

        self.assertEqual(result.loc[0, "BASELINE_SCORE"], 18.0)


if __name__ == "__main__":
    unittest.main()
