# Dataset Recommendations for NeuroEarly AI

## Short answer

There is **not one obvious public dataset that supplies all five modalities** in NeuroEarly AI's prototype (imaging, speech, motor, cognitive, and ocular) with compatible measurements and labels. For a student research project, choose one target condition and use datasets for the modalities they actually contain:

**Chosen direction for this project: Parkinson’s motor research using PPMI.** Treat this as a separate Parkinson’s-focused study, not as the current general neurological-risk model. A feasible initial question is whether baseline clinical and motor-assessment variables can predict the 12-month change in the MDS-UPDRS Part III motor examination score among participants with Parkinson’s disease. Confirm that the selected PPMI release contains the required variables and visits before fixing the protocol.

**Access status:** The researcher reports receiving PPMI access approval by email on 12 September 2026. This confirms approval, but does not by itself confirm successful LONI sign-in, which files are available, or that data have been downloaded or analyzed. Do not describe the project as having PPMI results until the approved data have been inspected and the experiment completed.

### Recommended PPMI subcategory to select

Start with **Clinical Data / Clinical Assessments → MDS-UPDRS → Part III (motor examination)**. Portal wording and file names may differ by release; use the current PPMI data dictionary to identify the matching form/table and score fields.

- **Cohort:** participants with Parkinson’s disease (PD). For the first project, do not mix PD, healthy-control, prodromal, and genetic-carrier cohorts. A progression study can be limited to PD participants with the required repeated assessments.
- **Visits:** baseline and the closest documented 12-month follow-up. Add a 24-month visit only if the release and participant counts support it.
- **Outcome:** change in Part III total score (`follow-up score - baseline score`), if the fields and visit windows support this. Higher Part III scores generally indicate greater motor impairment; confirm the scoring and visit definitions in the release documentation.
- **Keep as covariates/metadata:** participant identifier (for grouping/splitting only), visit, age, sex, disease duration if available, and the assessment/medication state associated with the motor exam. Select analysis variables only after checking definitions and use permissions.
- **Do not select first:** imaging, genetics, biospecimens, or digital/wearable sensor subcategories. They are outside this first clinical motor-assessment question. Consider a digital-health/sensor branch only if your specific approved release contains usable motor time series and your project is intentionally about sensor-derived gait/tremor.

This is the best first choice because it matches the Parkinson’s motor question without pretending that PPMI clinical scale scores are equivalent to the prototype’s synthetic `stride_var`, `tremor_amp`, `reaction_time_ms`, or `gait_speed` features. If the portal does not show “Clinical Assessments” or “MDS-UPDRS Part III” with those exact labels, search its data dictionary for “MDS-UPDRS” and confirm the form, item/total score fields, visit codes, and medication state before downloading.

Other dataset options, if the research direction changes:

1. **For an Alzheimer’s disease/MCI imaging-and-clinical project:** investigate **ADNI** first. Its approved researcher data includes imaging and clinical, biofluid, genetic, and neuropathology results. Check the current data dictionary for the exact cognitive measures, labels, visits, and imaging sequences you need.
2. **For a second imaging/clinical cohort or a smaller imaging experiment:** investigate **OASIS**, especially OASIS-3 for longitudinal neuroimaging, clinical, cognitive, and biomarker data. Access and use terms apply.
3. **For a separate speech/language experiment:** investigate **DementiaBank**. Its corpus index includes audio collections for dementia, MCI, and controls, but protocols, language, size, labels, and access conditions differ by corpus.
4. **For this project's selected Parkinson’s-focused motor study:** use **PPMI** as the first dataset to investigate. Parkinson’s labels are not interchangeable with Alzheimer’s or general dementia labels; keep this as a separate research question.
5. **For Indian-population cognitive/dementia relevance:** explore **LASI-DAD** and verify its current data access, measured variables, and terms. It may help investigate population and instrument relevance, but do not assume it includes this project’s imaging, audio, motor-sensor, or eye-tracking inputs.

**Practical student recommendation for the selected direction:** use the approved PPMI access to inspect the available release and confirm fields for the defined motor-progression question. Do not merge unrelated cohorts just to make the demo appear multimodal.

## Dataset comparison

| Dataset | Best fit for this project | What the source describes | Important limitations |
|---|---|---|---|
| [ADNI](https://adni.loni.usc.edu/data-samples/) | Alzheimer’s/MCI imaging and clinical research; potential core dataset if researcher access is approved | Clinical, biofluid, genetic, imaging, and neuropathology data are shared with approved researchers through LONI IDA. | Approved-access research resource, not unrestricted download. Verify actual measures, diagnosis definitions, visit availability, cohort restrictions, and agreements. Do not presume it contains the speech, motor, or ocular feature vectors used by the current prototype. |
| [OASIS](https://sites.wustl.edu/oasisbrains/) | Brain imaging plus clinical/cognitive research; possible independent imaging cohort | OASIS-3 is described as longitudinal and includes neuroimaging, clinical, cognitive, and biomarker data. The project also lists distinct cross-sectional and longitudinal collections. | Request/review process and dataset-specific terms apply. OASIS access terms restrict redistribution and describe safeguards and academic/non-commercial use for specified collections. Confirm the applicable terms for the exact release and intended use before downloading, publishing derivatives, or sharing a model. |
| [DementiaBank](https://talkbank.org/dementia/access/) | Speech/language feature research | The corpus index lists multiple task-, language-, and contributor-specific collections, including audio involving dementia, MCI, and controls. | It is a collection of distinct corpora, not one uniform dataset. Some data require signed forms or have additional access controls. Verify participant-level labels, protocol, permissions, language, and sample size for the selected corpus. |
| [PPMI](https://www.ppmi-info.org/access-data-specimens/download-data) | **Chosen dataset:** longitudinal Parkinson’s motor research using clinical motor assessments | PPMI follows participants with varied connections to Parkinson’s disease and provides study data and user guidance. MDS-UPDRS Part III is a candidate motor outcome; verify its exact fields, visit schedule, scoring, and protocol in the release you access. | Access and data-use terms apply. Do not assume wearable/IMU time-series data are available. Parkinson’s motor scales are not equivalent to this prototype’s synthetic gait/tremor features. |
| [LASI-DAD](https://lasi-dad.org/) | Indian-context dementia and cognitive assessment research | A harmonized diagnostic assessment project for the Longitudinal Aging Study in India. | Verify data access, participant variables, assessment language/instrument, permissions, and release terms with the project. Do not infer the presence of MRI/audio/wearable/ocular data from the project title. |

These are research candidates, not endorsements, guarantees of access, or authorization for clinical deployment. The dataset owner’s current application, ethics, consent, data-use, security, publication, and commercial terms govern.

## Match datasets to the current model inputs

The current synthetic generator is [data_synth.py](../ml-engine/data_synth.py). It creates artificial examples for:

- **Imaging:** generated 64 × 64 grayscale MRI-like arrays.
- **Speech:** `jitter`, `shimmer`, `pause_ratio`, `pitch_var`, and `speech_rate`.
- **Motor:** `stride_var`, `tremor_amp`, `reaction_time_ms`, and `gait_speed`.
- **Cognitive:** `mmse_score`, `moca_score`, `recall_score`, and `attention_score`.
- **Ocular:** `saccade_velocity`, `fixation_duration_ms`, `gaze_deviation`, and `blink_rate`.

The existing model expects those engineered numeric inputs. A research dataset is not directly compatible just because it concerns a neurological condition:

- Raw T1 MRI volumes are not the same input as the generated 2D grayscale matrices. A validated preprocessing and feature-definition pipeline is required before training/testing on real images.
- Real speech recordings do not arrive as the five speech numbers expected by the prototype. Define and validate a reproducible extraction pipeline, language/task protocol, quality controls, and feature units.
- Cognitive questionnaires and subscales differ across studies. Map variables only after clinician/statistician review; do not rename a different assessment as MMSE or MoCA.
- Clinical gait measurements, wearable IMU time series, and hand-tapping results are different modalities. Confirm that the dataset actually records the measures needed; derive features under a documented protocol.
- Eye-tracking datasets are specialized. Do not claim ocular coverage without confirming compatible recorded tasks, devices, labels, and access rights.
- The model’s `at-risk` synthetic label is not a clinical ground-truth diagnosis. Select a documented endpoint (for example a study-defined diagnostic group at a specified visit) with clinical and statistical guidance.

Therefore, a realistic first research milestone is likely **one modality or a small compatible set**, not full five-modality fusion. Add fusion only when participants have sufficiently aligned, correctly labelled measurements across modalities.

## Recommended project plan

### Option A — Most practical first model experiment

1. Select one target: Alzheimer’s disease versus cognitively normal, MCI progression, or another explicitly defined endpoint. Do not mix different endpoints.
2. Apply for ADNI or OASIS access and confirm that the relevant imaging/clinical variables, labels, and visits exist in the exact data release.
3. Start with one feasible task, such as a cognitive/clinical baseline or an imaging-only retrospective experiment.
4. Define the outcome, inclusion/exclusion rules, preprocessing, missing-data policy, and evaluation plan before fitting the model.
5. Split by participant (not scan, visit, crop, or image slice); reserve a locked test set. For longitudinal data, keep every visit from a participant in the same split.
6. Report class counts, demographics, site/scanner, missingness, metrics, and confidence intervals. Use external validation only if permitted and kept separate from tuning.
7. Label the result as research evaluation on the named cohort; it is not clinical validation or a patient diagnosis.

### Option B — Speech research branch

1. Choose one DementiaBank corpus with an appropriate language, task, and participant-level labels.
2. Read and comply with the corpus-specific access and contribution terms before retrieving or processing audio.
3. Establish audio quality checks and a reproducible speech-feature pipeline; document sample rate, segmentation, task, and feature units.
4. Split participants before creating derived segments. Keep recordings/segments from a person in one partition.
5. Evaluate whether the study cohort and language match the intended research question. Do not generalize to another language or microphone without evidence.
6. Keep this branch separate from the current speech-capture route: that route stores metadata and discards audio; it does not calculate the model features.

### Option C — Parkinson’s motor branch

1. Use **PPMI** and state explicitly that this is a Parkinson’s-focused research experiment, not an Alzheimer’s/dementia model or a diagnostic tool.
2. Proposed first question: among participants with Parkinson’s disease who have eligible baseline and 12-month assessments, can baseline clinical/motor variables predict change in MDS-UPDRS Part III total score at 12 months?
3. Define change as `12-month Part III total - baseline Part III total`; higher Part III scores indicate worse motor impairment. Confirm exact visit windows, scoring fields, and medication/assessment state in the selected PPMI release, since these can affect score interpretation.
4. Use only predictors available at baseline and approved for the project. Start with a simple regression baseline, then compare with one tree-based regressor if sample size supports it. Report MAE and RMSE on a participant-level holdout; keep all records from one participant in one split.
5. Document inclusion/exclusion criteria, missing-data handling, sample counts, visit window, and medication-state handling before training. Do not treat repeated visits as independent participants.
6. Do not claim this is sensor-based gait or tremor analysis unless the exact PPMI release provides suitable device time-series data and its terms permit the proposed analysis.
7. Keep this study’s target and results isolated from the Alzheimer’s/MCI branch. The current model's synthetic binary `at-risk` target and synthetic motor fields are not the PPMI endpoint.

#### PPMI-specific first milestone

- **Dataset:** Parkinson’s Progression Markers Initiative (PPMI), using an approved/current release.
- **Population:** participants with Parkinson’s disease who have eligible baseline and approximately 12-month motor assessments.
- **Candidate outcome:** change in MDS-UPDRS Part III total score from baseline to 12 months.
- **Candidate predictors:** baseline Part III score and baseline demographic/clinical variables available in the data dictionary. Select final variables only after inspecting the actual release.
- **Evaluation:** participant-level train/test split; regression metrics such as MAE and RMSE; report the number of participants and outcome distribution for every split.
- **Boundary:** retrospective research model only. It does not diagnose Parkinson’s disease, provide treatment advice, or establish clinical utility.

The current NeuroEarly AI motor model expects synthetic `stride_var`, `tremor_amp`, `reaction_time_ms`, and `gait_speed` inputs and predicts a synthetic binary label. These cannot be relabeled as PPMI data. A PPMI-based model requires a separate data loader, feature definition, outcome, training/evaluation pipeline, and an app/API contract that displays an estimated motor-score change rather than implying an individual clinical risk probability.

## Before applying for or using any dataset

Create a one-page data inventory with:

- Dataset, release/version, owner, application status, and access contact.
- Approved research question and intended use.
- Required ethics review or institutional sponsor, if applicable.
- Data-use agreement, consent constraints, and whether derived features/model weights may be retained or shared.
- Participant count by diagnosis/outcome and by train/validation/test plan.
- Variables, definitions, units, instruments, language, device, site, visit, and reference standard.
- Missingness, repeated measures, and known selection/demographic limitations.
- Storage location, access roles, retention/deletion date, and security plan.
- Required acknowledgement, citation, publication review, and restrictions on commercial use.

Do not upload restricted research data to public GitHub, consumer AI tools, unapproved cloud storage, or a hackathon demo service. Do not put participant data or derived records in this repository. A public research-data agreement does not automatically permit commercial use, patient-care deployment, redistribution, or public release of trained weights.

## How to describe the dataset to faculty

### Accurate statement for the project as it exists now

> “The app’s active research model was trained locally on authorized ADNI longitudinal clinical tables. It estimates an uncalibrated 24-month progression score for participants with baseline MCI, using an internally cross-validated cohort. It is not independently validated or a diagnostic tool. The patient demonstration activities are not model inputs.”

### Historical Parkinson’s planning note

This earlier project direction has been superseded by the ADNI MCI-to-AD
research experiment described above. Do not use the historical PPMI statement
as a description of the current application.

### After completing a separately documented research experiment

Use a statement such as:

> “For a separate retrospective research experiment, I used **[exact dataset and release]**, accessed under **[approved research/data-use terms]**, to study **[precise endpoint]** using **[variables/modalities actually present]**. The cohort contained **[participant count]** participants and was split by participant into **[split design]**. Results are **[internal/external]** research findings and do not establish clinical readiness.”

Only fill in details that you can substantiate from the access approval, data inventory, experiment code, and results.

## Source links

- ADNI data and samples: https://adni.loni.usc.edu/data-samples/
- LONI Image and Data Archive: https://ida.loni.usc.edu/
- OASIS project/dataset descriptions: https://sites.wustl.edu/oasisbrains/
- OASIS access and terms: https://sites.wustl.edu/oasisbrains/home/access/
- DementiaBank corpus index: https://talkbank.org/dementia/access/
- PPMI data access resources: https://www.ppmi-info.org/access-data-specimens/download-data
- LASI-DAD project: https://lasi-dad.org/

Dataset pages and policies can change. Verify the exact version, access requirements, variables, permitted use, and citation instructions directly with each data owner before starting.
