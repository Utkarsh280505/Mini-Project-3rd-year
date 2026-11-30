# Roadmap from Prototype to Real-Patient Clinical Use

## Purpose and safety boundary

This document is a planning guide for NeuroEarly AI, not legal, regulatory, clinical, or investment advice. It is not approval to use the current app, database, or model with patients.

The current project is a research prototype. Its active experimental model is trained on ADNI longitudinal clinical data and returns an uncalibrated MCI-to-AD progression score with internal cross-validation only. Other guided activities and capture flows do not analyze uploaded MRI scans or microphone recordings. **Do not use it to diagnose, recommend treatment, make care decisions, or store identifiable patient information.** A disclaimer alone does not make clinical use safe or lawful.

Before any real-patient research or clinical deployment, obtain qualified clinical, ethics, privacy/security, and medical-device regulatory advice in the country where the study or product will be used. Requirements depend on the intended purpose, users, population, claims, risk, and jurisdiction.

## First decision: define the intended use

Agree on one precise use before collecting data or selecting a model:

- **Population:** for example, adults in a specified age range presenting at a memory clinic.
- **Condition and target:** specify whether this concerns Alzheimer’s disease, a broader dementia syndrome, Parkinson’s-related impairment, or a defined outcome. These are not interchangeable labels.
- **Purpose:** research data collection, screening/triage, diagnostic support, diagnosis, prognosis, or treatment recommendation. A “screening aid” is not automatically exempt from medical-device rules.
- **User and setting:** patient, primary-care clinician, neurologist, radiologist; home, clinic, or hospital.
- **Inputs and outputs:** exact validated assessments and signals used; what the output means; what actions a user may take.
- **Reference standard and time horizon:** how the outcome is determined, by whom, and at what follow-up.
- **Out-of-scope uses and fallback:** who must review results, what happens when inputs are missing or low quality, and when the system must not give an output.

Write this as a short intended-purpose statement and have a neurologist, clinical research lead, and regulatory specialist review it. Changing from screening support to diagnosis or treatment advice can change the evidence and regulatory burden substantially.

## Recommended development stages and release gates

Treat these stages as gates: do not advance because a model produces a plausible score. Advance only when the evidence, approvals, and safety controls for that stage are in place.

### 1. Assemble the accountable team

Identify a clinical owner (neurologist or geriatrician), biostatistician, ML/data team, product/software and cybersecurity leads, privacy/data-protection lead, quality/regulatory specialist, and research coordinator. Establish who can stop a study or release and who reviews adverse events and model failures.

**Gate:** named owners, funding, a research/clinical partner, and a documented intended use.

### 2. Obtain ethics, regulatory, and data-governance decisions

- Ask the institution’s ethics committee/IRB/IEC whether the planned work is research, clinical investigation, or both, and obtain required approval before recruitment or identifiable data processing.
- Obtain written consent or another legally valid basis, and approve participant information, withdrawal, retention/deletion, incidental-findings, and escalation procedures.
- Have local counsel/regulatory experts assess medical-device/software classification, quality-system obligations, study authorization, import/export, privacy, and reporting requirements for every target jurisdiction.
- Create data-use agreements, data-processing agreements, access controls, and a data-management plan. Confirm the dataset terms allow the intended research, derived artifacts, model sharing, and any future commercial use.
- If treatment recommendations or interventional care are planned, design a separately governed clinical investigation with clinical oversight; do not treat a public-data model experiment as evidence of treatment benefit.

**Gate:** written approvals and permissions cover the actual protocol, data flows, model development, and intended use.

### 3. Expand from the current ADNI model with governed, clinically meaningful data

- The current model is an initial ADNI clinical-data experiment, not evidence of clinical readiness. For a new modality or expanded population, use only authorized retrospective cohorts with appropriate diagnoses, cognitive assessments, imaging, demographics, longitudinal outcomes, and acquisition/site metadata.
- Build a data dictionary and harmonized labels with clinicians. Record uncertainty, missingness, assessor, instrument version, language, site, scanner/device, and timing.
- Use only necessary data; pseudonymize research identifiers and keep the re-identification key separate under institutional control.
- Build a representative cohort for the intended population and care setting. Public research cohorts often have selection, country, language, and site biases.
- Plan prospective local collection for modalities not present in the retrospective dataset and to validate the actual workflow. NeuroEarly’s current speech-capture route stores metadata only; it is not an acoustic speech-analysis pipeline. Its MRI-capture route also stores metadata only; it does not parse the uploaded scan.

**Gate:** provenance, permissions, label quality, missing data, and cohort suitability have been reviewed by clinical and data-governance owners.

### 4. Specify and validate the model as a medical-product component

- Independently validate the existing model, then evaluate whether each added input is clinically meaningful, reproducible, and available at the intended point of care.
- Pre-register the analysis plan where appropriate. Define inclusion/exclusion criteria, target labels, endpoints, sample-size rationale, clinically relevant thresholds, subgroup analyses, and missing-modality behavior before examining final test results.
- Split data by **participant**, not by image, visit, crop, or recording. Reserve an untouched test set; keep relatives/visits from a participant in one split. Test temporal and external-site generalization to detect leakage and site-specific shortcuts.
- Compare against an appropriate clinical baseline and standard of care. Have qualified clinicians adjudicate reference labels; measure inter-rater agreement and label uncertainty.
- Evaluate calibration, discrimination, sensitivity/specificity at pre-defined operating points, predictive values at realistic prevalence, confidence intervals, missing-input/failure performance, and subgroup performance. Report the full denominators and uncertainty, not a single accuracy figure.
- For multimodal input, evaluate each branch, the fusion model, and the missing-modality cases separately. A modality or feature importance plot does not prove a causal explanation.
- Conduct independent external validation on a separate institution/geography/time period. Keep those data out of model selection and threshold tuning.

**Gate:** pre-specified performance and calibration criteria are met on locked, appropriate external data, with limitations and subgroup gaps understood. The criteria must be set by clinical/statistical owners for the intended use—not chosen after seeing results.

### 5. Design the clinical study and establish clinical utility

- A retrospective test-set result does not show that the tool improves care. Plan the prospective study needed for the intended claim, such as a workflow/feasibility study followed by a prospective diagnostic-accuracy study.
- Define the reference standard, clinical workflow, intended users, comparator, endpoints, sample size, safety monitoring, protocol deviations, and handling of incidental findings before enrolling participants.
- Register the study where required, use a qualified sponsor/investigator, and obtain all ethics and regulatory permissions before enrollment.
- If claiming improved outcomes or recommending treatment, evaluate clinical utility and harms in a study design appropriate to that claim. Diagnosis or treatment guidance typically requires substantially stronger evidence than a research demo or workflow pilot.

**Gate:** the clinical evidence supports the exact intended use and output wording, not a broader claim.

### 6. Re-engineer and verify the software for clinical operations

The existing development app is not a production patient-data system. Establish a controlled software lifecycle and quality system; perform a documented gap assessment against applicable requirements and standards, for example:

- Medical-device risk management (ISO 14971).
- Medical-device quality management (ISO 13485).
- Medical-device software lifecycle (IEC 62304).
- Usability engineering (IEC 62366-1).
- Health-software cybersecurity and lifecycle controls (for example IEC 81001-5-1 where applicable).

Confirm current editions, applicability, and regulatory recognition with a qualified specialist. Standards are not a substitute for regulatory authorization.

Engineering work should include secure hosting, encryption in transit and at rest, key/secrets management, least privilege, staff identity controls and MFA, audit trails, validated backups/restore, retention and deletion, incident response, vulnerability management, dependency/model artifact provenance, disaster recovery, and access reviews. Add clinical-grade validation, traceable requirements/tests, release approval, model/version tracking, accessible UX, safe error states, and a human-review workflow. Verify DICOM/NIfTI handling and medical-device interoperability only if those capabilities are in scope.

**Gate:** release artifacts, risk controls, security verification, clinical workflow, training, and support are auditable and approved.

### 7. Obtain the applicable authorization and deploy in a controlled way

- Submit or register with the relevant national regulator if required. Classification and pathway depend on intended use, risk, claims, and how the output informs decisions.
- Do not market, label, or enable diagnosis/treatment functions until the required authorization is granted.
- Start only in the approved environment and population, with trained users, clinician oversight, clear limitations, monitoring, and a rollback/disable process.
- Monitor input quality, missingness, subgroup performance, calibration, drift, cybersecurity, complaints, and adverse events. Revalidate after material data, model, threshold, workflow, or software changes; follow change-control and regulatory obligations.
- Maintain a post-market or post-deployment surveillance process, corrective actions, incident reporting, and a retirement plan.

**Gate:** the regulator/quality/clinical owners authorize the release and the organization can detect, investigate, and correct harm.

## Indicative minimum schedule

These are **planning ranges, not promises**. They assume an existing prototype, a single narrowly defined indication, one launch jurisdiction, an experienced cross-functional team, timely institutional/data access, and funding. Work can overlap, but ethics, recruitment, data-use agreements, external validation, and regulator review cannot safely be skipped. Access approval, participant recruitment, study outcomes, and regulatory review can extend every estimate.

| Target | Indicative earliest planning range | What that means |
|---|---:|---|
| Improved non-clinical academic prototype using public research data | 2–4 months | Reproducible research demo and retrospective analysis; **not** authorized for patient-care decisions |
| Ethics-approved feasibility research with a clinical partner | About 6–12+ months to begin, then study duration | Approval, contracting, protocol, and study setup may take months; recruitment and follow-up are additional |
| Narrow screening/triage product, from the current prototype to a possible first regulated deployment | Roughly 18–36+ months in a favorable case | Requires data rights, clinical/regulatory plan, quality/security engineering, external validation, prospective evidence, and applicable review; often longer |
| Diagnostic claim or treatment recommendation | Roughly 3–5+ years as an initial planning estimate | Higher evidence, clinical utility/safety, regulatory, and post-deployment burden; may take longer or require multiple studies |

The last two ranges are conservative project-planning estimates, not official regulator timelines or a guarantee of approval. A project may take longer, need more funding/cohorts, or fail its evidence gates. Do not promise a “minimum completion” date before intended use, jurisdiction, team, cohort access, study design, and regulatory pathway are agreed. **The current software should not be used with real patients for diagnosis or treatment during any of these stages.**

## Dataset shortlist for this project

Use these as **research candidates**, subject to each study’s current eligibility, application, consent, data-use, security, and publication terms. “Available” does not mean unrestricted, representative, or permitted for commercial/model deployment. Check each release’s variable dictionary and terms before planning a model.

| Dataset | Most useful for | Limitations and access notes |
|---|---|---|
| [ADNI — Alzheimer’s Disease Neuroimaging Initiative](https://adni.loni.usc.edu/data-samples/) | Alzheimer’s/MCI research; clinical, cognitive, imaging, biofluid, genetic, and longitudinal data. Strong starting candidate for the project’s MRI plus clinical/cognitive research. | Data are shared through the LONI Image and Data Archive with approved researcher access. It is not a ready-made dataset containing every project modality; verify speech, motor, ocular, labels, release, and terms rather than assuming coverage. |
| [OASIS](https://sites.wustl.edu/oasisbrains/) | Open neuroimaging research; OASIS-3 is longitudinal and combines neuroimaging with clinical, cognitive, and biomarker data. Useful for independent imaging/clinical experiments. | Access is requested/reviewed. OASIS-3/-4 terms restrict use to approved purposes, prohibit redistribution, and require safeguards; the access page specifies non-commercial academic research absent explicit permission. Check terms before use or sharing derivatives. |
| [DementiaBank](https://talkbank.org/dementia/access/) | Speech/language research, including audio and task-based recordings from dementia, MCI, and control collections. Closest fit among these options for exploring a speech branch. | Corpora and languages/tasks vary; some content is protected or access-controlled. Review corpus-specific permissions, participant/privacy terms, recording protocol, labels, and whether research/model use is permitted. Do not assume it is representative of Indian languages or clinical speech capture. |
| [PPMI — Parkinson’s Progression Markers Initiative](https://www.ppmi-info.org/access-data-specimens/download-data) | Parkinson’s-related longitudinal research and motor/clinical/biomarker questions; useful for a distinct Parkinson’s-oriented research direction. | Parkinson’s cohort is **not interchangeable with an Alzheimer’s/dementia cohort**. Register and review access guidance, variable definitions, available modalities, and data-use terms. |
| [LASI-DAD](https://lasi-dad.org/) | India-context cognitive/dementia research and culturally relevant assessment research; particularly important when evaluating whether instruments and population assumptions transfer to Indian older adults. | Review the study’s current data-access process, variables, languages, permissions, and any restrictions with the data stewards. Do not assume it includes the imaging, speech, motor, or ocular features needed by the current models. |

### Suggested dataset strategy

1. Pick **one target condition and use case** first. If Alzheimer’s/dementia is the target, begin by evaluating ADNI and OASIS for imaging/clinical/cognitive research and DementiaBank for speech-method research. Consider LASI-DAD for Indian-population relevance where the data-access terms and measured variables fit. Treat PPMI as a separate Parkinson’s-focused cohort or research question.
2. Before downloading, make a modality-by-modality inventory: participants, diagnoses/reference labels, visits, feature definitions, demographics, language, site/device, missingness, access conditions, and permitted use.
3. Do not concatenate datasets and treat unlike diagnoses, tests, collection protocols, or labels as equivalent. Harmonize with clinical/statistical review, retain dataset/site provenance, and test generalization across sources.
4. Keep each participant wholly within a single train/validation/test partition. Reserve a true external cohort and avoid using its labels to select features, thresholds, or models.
5. Budget for prospective, local, consented data collection if existing datasets do not represent the deployment population, language, device, care pathway, or required modalities.
6. Preserve each dataset’s data-use restrictions. In particular, access for academic research does not automatically permit commercial use, patient-care deployment, redistribution, or hosting with a third-party service.

## Jurisdiction-specific starting points

Because the country of development is not necessarily the intended market, obtain local advice for every jurisdiction:

- **India:** Consult the current [CDSCO medical device software guidance and notices](https://cdsco.gov.in/opencms/opencms/en/Medical-Device-Diagnostics/Medical-Device-Diagnostics/) and applicable Medical Devices Rules with Indian regulatory counsel. The CDSCO page lists a 2026 guidance document on medical device software; confirm the latest version and its applicability directly with CDSCO/counsel. Also review applicable Indian privacy/data-protection requirements and institutional ethics procedures.
- **United States:** Review the FDA’s current [Clinical Decision Support Software guidance](https://www.fda.gov/regulatory-information/search-fda-guidance-documents/clinical-decision-support-software) and other applicable device/software guidance. Intended use and how clinicians/patients rely on the output affect whether a function is regulated; do not assume a “decision support” label creates an exemption.
- **United Kingdom:** Review the [MHRA guidance on medical-device software and apps](https://www.gov.uk/government/publications/medical-devices-software-applications-apps) and current UK requirements.

These links are starting points, not a complete regulatory assessment. Guidance and regulations change; confirm current requirements with the competent authority and qualified local specialists before beginning studies or offering a product.

## References and dataset access links

- ADNI data and samples: https://adni.loni.usc.edu/data-samples/
- LONI Image and Data Archive: https://ida.loni.usc.edu/
- OASIS project and dataset descriptions: https://sites.wustl.edu/oasisbrains/
- OASIS data access and data-use terms: https://sites.wustl.edu/oasisbrains/home/access/
- DementiaBank corpus index: https://talkbank.org/dementia/access/
- PPMI data access: https://www.ppmi-info.org/access-data-specimens/download-data
- LASI-DAD: https://lasi-dad.org/
- CDSCO medical device software guidance/notices: https://cdsco.gov.in/opencms/opencms/en/Medical-Device-Diagnostics/Medical-Device-Diagnostics/
- FDA Clinical Decision Support Software guidance: https://www.fda.gov/regulatory-information/search-fda-guidance-documents/clinical-decision-support-software
- UK MHRA medical-device software/app guidance: https://www.gov.uk/government/publications/medical-devices-software-applications-apps
- ISO 14971 medical-device risk management overview: https://www.iso.org/standard/72704.html

**Reviewed:** 28 October 2026. Always check linked sources for current versions, dataset availability, application procedures, and terms before acting.
