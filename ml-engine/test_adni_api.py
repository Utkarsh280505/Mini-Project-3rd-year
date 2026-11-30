import unittest
from unittest.mock import patch

import api


class StubModel:
    def predict_proba(self, features):
        return [[0.65, 0.35]]


class AdniApiTests(unittest.TestCase):
    def setUp(self):
        self.client = api.app.test_client()
        self.artifact = {
            "model": StubModel(),
            "model_version": "test-version",
            "target": "Baseline MCI conversion within 730 days",
        }

    def test_assessment_returns_uncalibrated_score_without_diagnosis(self):
        with patch.object(api, "model_artifact", self.artifact):
            response = self.client.post("/adni/assess", json={
                "ADAS_TOTAL13": 20,
                "MMSE_MMSCORE": 25,
            })

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json["model_score"], 0.35)
        self.assertFalse(response.json["calibrated"])
        self.assertFalse(response.json["threshold_applied"])
        self.assertIn("not a calibrated probability", response.json["interpretation"])

    def test_requires_at_least_one_cognitive_measure(self):
        with patch.object(api, "model_artifact", self.artifact):
            response = self.client.post("/adni/assess", json={"AGE": 70})

        self.assertEqual(response.status_code, 400)
        self.assertIn("cognitive assessment score", response.json["error"])

    def test_rejects_out_of_range_input(self):
        with patch.object(api, "model_artifact", self.artifact):
            response = self.client.post("/adni/assess", json={"MMSE_MMSCORE": 31})

        self.assertEqual(response.status_code, 400)
        self.assertIn("between 0 and 30", response.json["error"])

    def test_does_not_fall_back_when_model_is_unavailable(self):
        with patch.object(api, "model_artifact", None):
            response = self.client.post("/adni/assess", json={"MMSE_MMSCORE": 25})

        self.assertEqual(response.status_code, 503)
        self.assertIn("no screening score was generated", response.json["error"])


if __name__ == "__main__":
    unittest.main()
