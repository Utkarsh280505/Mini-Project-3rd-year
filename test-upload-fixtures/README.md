# Synthetic upload fixtures

These files are synthetic testing examples only. They do not contain real patient data and must not be used for clinical decisions.

- `healthy-preset.json`: healthy-style values in JSON format.
- `at-risk-preset.csv`: at-risk-style values in CSV format.

Upload either file through the speech, motor, ocular, or cognitive upload control while testing the file-upload flow. The current backend records upload metadata and does not parse uploaded file contents into the model score.
