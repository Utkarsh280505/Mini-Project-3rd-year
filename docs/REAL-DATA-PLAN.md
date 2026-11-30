# Real-data plan for NeuroEarly AI

## Why synthetic data is not acceptable for the final project

Your mentor is correct: for a project that is supposed to represent a neurological risk screening system, synthetic data is not considered evidence. Synthetic data can be used for:

- prototypes,
- pipeline testing,
- architecture validation,
- model-debugging demos,
- student project setup.

It cannot be the final basis for claiming that the model works for real patients or that a score is clinically meaningful.

For the final presentation, you need either:

- a real dataset with proper access and the right labels, or
- a clearly stated research prototype that does not claim medical performance.

The safest path is: use real data for the final model, even if the project is a student-level scope.

## Best approach for a student project

Do not try to implement all five modalities at once unless you already have a clean real dataset with all of them. Instead, choose one dataset and one research question.

A good student-friendly structure is:

1. Define one target disease/problem.
2. Use one public dataset with approved access.
3. Use one or two modalities only.
4. Train a real model and report real metrics.
5. Build the rest of the system around that data pipeline.

## Recommended dataset choices

### 1) Best starting option: ADNI

Use ADNI if your project is about Alzheimer’s disease / MCI.

Why it is a strong choice:
- It is well known in neuroimaging and cognitive research.
- It has imaging and clinical/cognitive data.
- It has longitudinal data and multiple visits.
- It is suitable for a real student research project.

Good target tasks:
- AD vs CN classification
- MCI vs CN classification
- mild AD vs normal control
- imaging + MMSE / cognitive feature modeling

Website:
- https://adni.loni.usc.edu/data-samples/

Notes:
- Access is controlled and requires the right approval path.
- You must not assume you can download it immediately without following the ADNI data access process.
- You need to inspect the actual files and variables available in the exact release.

### 2) Best public-access alternative: OASIS

Use OASIS if you want a more accessible imaging + clinical research dataset.

Why it is useful:
- It is designed for neuroimaging and cognitive research.
- It includes MRI and clinical/cognitive information.
- It is commonly used in research projects.

Website:
- https://sites.wustl.edu/oasisbrains/

Notes:
- Access still requires review and compliance with the dataset terms.
- It may be easier than ADNI for a student project, depending on your institution.

### 3) If you want speech specifically: DementiaBank

Use DementiaBank if your project is mainly about speech and language biomarkers.

Why it is useful:
- It contains audio-based dementia and MCI data.
- It is a strong fit for language and speech feature research.
- It is easy to explain and demonstrate in a student project.

Website:
- https://talkbank.org/dementia/access/

Notes:
- Each corpus has its own protocol and label set.
- You must check the exact corpus you choose.
- It is not a single uniform dataset; it is a collection of corpora.

### 4) If you want Parkinson’s motor research: PPMI

**Selected for this project:** use PPMI for a Parkinson’s-focused longitudinal motor research experiment. A practical first question is whether baseline clinical and motor-assessment variables can predict the 12-month change in MDS-UPDRS Part III total score among participants with Parkinson’s disease.

**Access status:** The researcher reports receiving an approval email on 12 September 2026. Approval is not the same as confirming successful sign-in, inspecting the available release, or downloading/analyzing data. The next milestone is data inventory and protocol confirmation—not a claim of PPMI results.

Website:
- https://www.ppmi-info.org/access-data-specimens/download-data

Notes:
- Confirm the current release’s data dictionary, assessment visits, score fields, access process, and data-use terms before committing to the exact protocol.
- Do not assume wearable/IMU time-series data are available. The initial plan uses clinical motor assessment data, not sensor-derived gait/tremor measurements.
- This is a separate disease domain and should not be mixed with ADNI/OASIS unless your research question explicitly does so.

## Most realistic recommendation for your current project

For your project, the most realistic and defensible path is:

- Choose one target condition.
- Choose one dataset.
- Use one or two modalities.
- Keep the system focused.

For the Parkinson’s motor direction you selected, the recommendation is:

- **Dataset:** PPMI.
- **Initial research question:** predict 12-month change in MDS-UPDRS Part III among eligible participants with Parkinson’s disease, using baseline variables confirmed in the release.
- **Evaluation:** participant-level holdout with regression metrics such as MAE and RMSE; document cohort, missingness, visit window, and medication/assessment state.
- **Limit:** this is not the existing synthetic binary “at-risk” model and does not establish clinical validity.

Do not use ADNI, OASIS, DementiaBank, or PPMI together for this first experiment. They address different conditions, measurements, and labels.

## What to do if you cannot access a dataset immediately

If your mentor says synthetic data is not acceptable, the safest answer is:

- Do not present synthetic results as final results.
- Present your project as a real-data-ready prototype.
- Explain which dataset you are targeting and how the real-data pipeline will be integrated.

For a faculty presentation, you can say:

> “My request for access to PPMI data was approved. I selected PPMI for a Parkinson’s motor-progression experiment and am checking the available variables and visits. The current prototype still uses synthetic development data; I have not yet trained or evaluated a model on PPMI.”

This is honest and acceptable if you are transparent that the final trained model is pending actual data access.

## Step-by-step plan to replace synthetic data

### Step 1: Finalize one research objective

Pick one outcome:
- AD vs normal control
- MCI vs normal control
- cognitive impairment prediction
- speech-based dementia detection
- For the selected Parkinson’s direction: 12-month change in MDS-UPDRS Part III among eligible participants with Parkinson’s disease

Do not choose “all neuro disorders” or “all neurological risk” as the final outcome. That is too broad.

### Step 2: Choose one real dataset

For a student project, use only one dataset at a time.

For this project’s selected Parkinson’s motor direction, start with **PPMI**. ADNI, OASIS, and DementiaBank are alternatives only if you change the target condition or modality.

### Step 3: Inspect the real variables

For each dataset, document:
- diagnosis labels
- participant count
- modalities available
- cognitive scores
- imaging files
- audio recordings
- device or sensor metadata
- missing data
- age and demographics

### Step 4: Create a real data loader

Build a `dataset_loader.py` or modify the training pipeline so it loads from real files instead of `data_synth.py`.

Your new pipeline should:
- read raw files from the dataset
- select only required variables
- clean missing values
- normalize features
- label each sample according to the disease groups
- store processed data as a proper train/test dataset

### Step 5: Define the label and target

Do not use a synthetic label such as “at-risk” unless you are explicitly defining the dataset’s real label.

Use real labels like:
- CN vs MCI
- CN vs AD
- PD vs control
- preserved vs impaired cognition

### Step 6: Split by patient

This is very important. Use participant-level splitting, not random row splitting.

For example:
- 80% train
- 10% validation
- 10% test

Do not let different samples from the same subject appear in both train and test.

### Step 7: Train on real data and evaluate properly

Report:
- accuracy
- precision
- recall
- F1-score
- ROC-AUC when relevant
- confusion matrix
- class distribution
- train/test size

### Step 8: Write honest limitations

Every real-data result must have a limitations section like:
- dataset access and selection bias
- limited sample size
- class imbalance
- missing modalities
- no clinical validation
- not a diagnosis tool

## Minimum timeline for a student project

If access to a dataset is already granted:

- 1–2 weeks: understand dataset and variables
- 1 week: clean and preprocess data
- 1 week: train baseline model
- 1 week: evaluate and report metrics
- 1 week: integrate into UI/backend if needed

Total: around 4–6 weeks

If you need to first request and await dataset access:

- 4–8 weeks or longer depending on approval

So the realistic expectation is:

- with access granted, you can do it in 1–2 months
- without access, you must present a real-data-ready plan rather than a final real-data result

## What not to do

Do not:
- claim that synthetic output is a real medical score
- mix multiple datasets without a clear rationale
- use different labels from different datasets as if they are equivalent
- present one modality as if it fully represents a neuro disease
- say the model is “clinically validated” based only on synthetic data

## Final recommendation for your faculty presentation

For your mentor/faculty evaluation, use this honest structure:

1. Project goal
2. Real dataset chosen
3. Why this dataset is appropriate
4. Model pipeline and preprocessing
5. Data quality, labels, train/test split
6. Results on real data (if access exists)
7. Limitations and future work

If you do not yet have access to PPMI, say:

> “For the real-data research direction, I selected PPMI to study Parkinson’s motor progression. The proposed experiment is to predict 12-month change in MDS-UPDRS Part III from baseline variables, after confirming the available fields and access terms. The current prototype still uses synthetic development data; I have not trained or evaluated a model on PPMI.”

This is much better than presenting synthetic data as final evidence.

## Best dataset suggestion for your case

For the Parkinson’s motor-research direction you chose, use **PPMI**. Keep the research question limited to motor progression and do not present it as a general neurological screening model.

## Next step

Sign in to the approved PPMI/LONI account. Review the current data-use terms and release documentation, then download the data dictionary or study documentation and inspect whether eligible participants have baseline and 12-month MDS-UPDRS Part III assessments. Record the release/version and permitted storage/analysis conditions without placing restricted participant-level data in this repository. Then finalize the cohort, predictors, medication-state handling, missing-data policy, and participant-level evaluation split before changing the training code.
