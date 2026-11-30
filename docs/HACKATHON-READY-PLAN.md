# NeuroEarly AI — Hackathon Plan for a Clinically Ready Product

## Important framing

This version assumes, **hypothetically**, that the team has already completed the clinical, technical, regulatory, and operational work needed for the narrowly defined intended use below. It describes how to present and demonstrate that future-state product at a hackathon.

This document does **not** certify that the current NeuroEarly AI repository is ready for real patients. The current repository is a synthetic-data prototype; its capture routes and models are not a validated clinical system. Do not describe the current application as approved, clinically validated, or ready to diagnose or treat people. Only use the real-patient-ready pitch and demo described here after the stated evidence and approvals have actually been obtained and verified.

## Assumed product and intended use

For purposes of this hypothetical plan, assume the product has:

- A precise, regulator-reviewed intended use as a **clinician-supervised screening/triage support tool** for a specified population and care setting.
- Validated input collection for the included modalities, including tested hardware, documented acquisition protocols, and quality checks.
- A locked, externally validated model trained and evaluated with appropriately governed clinical data representative of the intended users and population.
- Demonstrated performance, calibration, limitations, and subgroup performance under a pre-specified clinical/statistical analysis plan.
- All ethics, study, data-use, privacy, cybersecurity, quality-management, and jurisdiction-specific regulatory approvals required for the activity being demonstrated.
- A production-grade deployment with audit trails, access controls, secure storage/transmission, backup/recovery, monitoring, support, and a tested incident/rollback plan.
- Trained clinical users, clear instructions for use, human review, safe fallback behavior, and a post-deployment monitoring process.

Keep the claim narrow. A screening/triage-support claim is not the same as a diagnosis, prognosis, or treatment recommendation. If the intended use differs, the evidence and regulatory requirements may differ substantially.

## Hackathon objective

Present a working clinical workflow, not an AI spectacle. The demo should show how a trained clinician uses approved hardware to collect quality-controlled signals, reviews an appropriately validated output with its limitations, and makes the clinical decision independently under the approved workflow.

The hackathon is a product demonstration and stakeholder-engagement opportunity. It is not a substitute for clinical evidence, regulatory authorization, institutional approval, or a clinical study.

## Suggested pitch

Use this only if every statement is supported by current documents, the exact intended use, and applicable authorization:

> “NeuroEarly AI is a clinician-supervised **[screening/triage support]** system for **[defined population and care setting]**. It combines consented, quality-checked **[validated modalities]** to provide a decision-support summary for clinician review. The system was evaluated on **[named, appropriately governed cohorts]** under a pre-specified protocol and externally validated at **[sites/population]**. It does not replace clinical assessment or make autonomous treatment decisions. Today’s demonstration uses the authorized product version and approved demonstration workflow.”

Replace every bracketed item with verified specifics. If a number is mentioned, state its metric, endpoint, cohort, confidence interval, operating threshold, and source. Do not use a synthetic-data result, internal demo result, or unverified marketing claim as clinical evidence.

If approvals or validations are not complete, say so plainly and use a research-prototype pitch instead.

## Recommended live demonstration

Prepare a non-patient demonstration environment using synthetic or specifically authorized demonstration records. Do not ask a hackathon visitor to undergo a clinical assessment merely to make the pitch more exciting.

1. **Orient the audience.** State the approved intended use, target clinician, target population, and non-intended uses.
2. **Show identity and access controls.** Use a demo account and demonstrate role-based access without exposing real records.
3. **Present consent and privacy.** Explain what each approved sensor collects, why it is needed, retention, withdrawal, and the difference between clinical data and demo data.
4. **Show the validated capture workflow.** Demonstrate only modalities included in the product’s approved intended use, using approved devices and operating procedures. Show quality checks and how the workflow handles an unusable or missing signal.
5. **Show provenance.** Make the model/software version, device, acquisition time, instrument/task version, consent state, signal-quality status, and data source visible to the authorized user.
6. **Show the result with context.** Present the validated output, intended interpretation, operating threshold, evidence summary, uncertainty/limitations, and relevant warnings exactly as specified in the approved instructions for use.
7. **Show human review and fallback.** Demonstrate that the clinician can reject an inadequate result, request a repeat or standard-of-care assessment, and document their own decision. No autonomous diagnosis or treatment action should be implied unless specifically authorized.
8. **Show audit and follow-up.** Demonstrate audit history, report export, escalation route, monitoring/support contact, and the process for reporting a malfunction or safety concern.
9. **Finish with the next milestone.** Depending on the company’s stage, this could be controlled pilot expansion, implementation evaluation, or post-deployment monitoring—not a claim that the hackathon proves clinical utility.

Use a fully synthetic patient identity and data for the stage demo unless the study sponsor, institution, consent, data-use agreement, and event environment explicitly authorize another approach. Avoid public screens, unapproved cloud services, and live production access.

## Hardware and capture station

In a clinically ready product, choose hardware from a documented and validated bill of materials. Consumer availability alone does not make a sensor clinically reliable. The modalities below are options only if they are in the intended use, clinically justified, and validated with the exact acquisition setup.

| Modality | Possible capture hardware | Demo-station preparation | Evidence and safety controls to show |
|---|---|---|---|
| Speech/acoustics | Validated headset or microphone model, controlled room, supported workstation/tablet | Check microphone model, connection, room noise, input level, language/task, and participant comfort | Evidence for repeatability across supported devices, room and language conditions; data minimization, explicit consent, retention/deletion, and validated signal-quality rules |
| Tapping/reaction task | Validated touchscreen/tablet or dedicated response device | Fixed display/input configuration; confirm touch response and task version before a session | Device timing repeatability, supported operating systems, task validation, accessibility accommodations, and safe handling of incomplete tasks |
| Hand movement/tremor | Validated wearable IMU or sensor assembly with specified placement | Calibrated/verified sensor, correct attachment, battery/connection check, placement instructions | Calibration records, sampling-rate and placement tolerances, repeatability, usability, cleaning, and safe seated fallback |
| Gait | Validated inertial sensors or a validated camera system in a defined clinical setup | Clear supervised route, fall-risk screening per approved protocol, staff present where required, stop procedure, accessible alternative | Clinical study evidence, staff training, risk assessment, privacy controls for video, device synchronization, and a clear no-walk fallback |
| Ocular movement | Specified eye tracker or validated camera/lighting assembly | Fixed distance, lighting, calibration check, seating, and glasses/accessibility workflow | Accuracy and failure rates across the intended population, calibration tolerances, privacy controls, and a fallback when tracking is unreliable |
| Imaging | Compatible, validated clinical imaging workflow and authorized image sources | In a hackathon, use a synthetic or authorized de-identified sample in a secure demo tenant; no ad-hoc scanner connection | Modality/protocol/scanner validation, image quality and preprocessing provenance, site generalization, image-data access controls, and approved interpretation claims |

### Example demo kit (only for a previously validated setup)

- Workstation/tablet and the exact supported app/browser version.
- Exact approved microphones, wearables, response devices, or eye tracker required by the intended use.
- Calibration or verification fixture and a documented pre-session checklist, if applicable.
- Cleanable accessories, charging spares, and labelled cables.
- Secure, access-controlled demo environment with synthetic test records.
- Printed operator checklist, quick guide, supported-device list, and safety/stop instructions.

Record device make/model, firmware/software version, calibration status, and maintenance history according to the product’s controlled procedures. A substitute phone, webcam, or sensor is not interchangeable unless equivalence has been established and approved.

## Hackathon run-of-show

### Before the event

1. Obtain organizer/event permission for the demo, confirm no live-patient recruitment or data collection is implied, and review venue privacy/security requirements.
2. Select the authorized product version and intended-use claim; prepare the approved instructions for use and a short limitations statement.
3. Use a demo tenant, synthetic accounts, and authorized demonstration records. Verify that demo activity cannot reach production patient records.
4. Run the exact pre-use hardware verification, calibration, cleaning, and operator training steps that apply.
5. Test the complete workflow, permissions, outages, sensor disconnect, poor-quality signal, incomplete session, user cancellation, report generation, audit, and recovery.
6. Prepare an offline video or synthetic-data fallback. Clearly label it as a fallback and never pass it off as live clinical capture.
7. Confirm who is authorized to answer clinical, privacy, security, and regulatory questions.

### At the event

- Start with intended use and limitations before showing the AI.
- Use a trained operator and synthetic/authorized demo cases.
- Demonstrate successful and failure/fallback paths.
- Do not collect personal health data from attendees or make health claims about them.
- Do not let attendees make care decisions from the demo output.
- Keep evidence statements and metrics traceable to approved reports.
- Stop the demo if a privacy, safety, device, or data-handling issue appears.

### After the event

- Securely dispose of or retain demo data only as specified in the approved demo plan.
- Record questions, usability observations, failures, and follow-up requests without retaining unnecessary personal data.
- Route potential safety issues through the formal quality/incident process.
- Do not treat hackathon feedback as clinical validation or authorization to expand intended use.

## Architecture for the assumed clinical-ready deployment

The production architecture should be the validated and controlled system; a hackathon illustration must match the real implementation and must not imply unbuilt safeguards.

```mermaid
flowchart LR
    Device["Validated, specified sensor hardware"]
    Capture["Controlled capture application<br/>consent, task, quality checks"]
    API["Secure application API<br/>authentication, authorization, audit"]
    Data[("Encrypted, governed clinical data store")]
    Inference["Versioned inference service<br/>validated model and configuration"]
    Review["Clinician review<br/>approved intended use and fallback"]
    Monitor["Safety, performance,<br/>security and drift monitoring"]

    Device --> Capture
    Capture -->|"minimum necessary, quality-checked data"| API
    API --> Data
    API --> Inference
    Inference --> API
    API --> Review
    Review --> Monitor
    Inference --> Monitor
```

In the deployed product, document and control data flow, model/artifact provenance, model version, configuration, approved device list, retention policy, access logs, rollback procedure, and change-control process. Production data must not be sent to a hackathon tool, analytics vendor, or external service unless that transfer is explicitly approved and covered by the applicable agreements and safeguards.

## Readiness checklist for a real-patient-facing demo

Do not present the system as real-patient-ready unless all applicable items are verified by the accountable clinical, quality, security, privacy, and regulatory owners:

- [ ] Intended use, population, users, environment, exclusions, and claims are precise and approved.
- [ ] Required ethics, study, privacy, and regulatory approvals are current and cover this activity.
- [ ] Data and model rights permit the actual development, deployment, and demonstration use.
- [ ] Clinical evidence supports the exact intended use, including appropriate external validation.
- [ ] Performance, calibration, uncertainty, subgroup results, and failure modes are reviewed and disclosed.
- [ ] Hardware, acquisition protocols, software versions, and signal-quality rules are validated and controlled.
- [ ] Product risk management, quality records, cybersecurity testing, and usability validation are current.
- [ ] Access control, MFA as required, encryption, key management, audit, backups, retention/deletion, and incident response are tested.
- [ ] Clinical users are trained and can understand the output and its limitations.
- [ ] The user interface supports missing, poor-quality, out-of-scope, and uncertain results without unsafe success-shaped output.
- [ ] Human review, standard-of-care fallback, safety reporting, support, and rollback are operational.
- [ ] Monitoring, drift detection, change control, and post-deployment responsibilities are assigned.
- [ ] Event demo data, environment, people, and data flows are specifically authorized and isolated from production.

If any applicable item is not met, present the system as a research prototype or development-stage product instead. Do not imply that one successful demo proves these criteria.

## Could a clinically ready project attract funding?

Potentially. A product with documented clinical evidence, a clear need, an experienced team, appropriate authorization, and a credible route to adoption may be more fundable than an early concept. **Funding is never guaranteed**, and “clinically ready” does not guarantee commercial success.

Funders and partners will commonly want a clear, verifiable account of:

1. The unmet clinical/workflow need and independent feedback from intended users.
2. Intended-use claim and regulatory status in each target market.
3. Evidence package: study design, cohort, endpoints, external validation, limitations, and clinical utility where claimed.
4. Quality-management, cybersecurity, privacy, and safety processes.
5. Data rights, IP ownership, licensing, model provenance, and any open-source obligations.
6. Adoption pathway: workflow fit, integration, training, procurement, reimbursement where relevant, support, and unit economics.
7. Market size with credible assumptions, competition, buyer, budget owner, and evidence for willingness to pay.
8. A milestone-based budget, runway, risks, accountable team, and governance.

### Funding routes to investigate

- University incubators, innovation cells, and translational research offices.
- Hospital innovation programs and clinically focused incubators; patient access still requires formal study and institutional approval.
- Biomedical/health research grants for the next evidence milestone.
- Startup accelerators and healthcare/impact investors once the team has defensible evidence and a clear commercial plan.
- Government innovation programs, after checking the current official call, eligibility, allowable use of funds, required company status, and milestone/reporting terms.

For India, [BIRAC's Biotechnology Ignition Grant (BIG)](https://birac.nic.in/big.php) is one program to investigate for eligible proof-of-concept/commercialization-oriented projects. Published funding, call dates, eligibility, and permitted scope can change. Confirm the latest official call directly with BIRAC/BIG Partners; do not assume eligibility or treat a prior call announcement as an active award.

### Funding ask template

> “We are seeking **[amount/type of support]** for **[specific next milestone]** over **[time period]**. The milestone is **[measurable deliverable]**, evaluated using **[pre-specified evidence/acceptance criterion]**. Funds will cover **[staff, study operations, quality/regulatory, deployment/security, hardware, and contingency]**. Current approvals and product status are **[verified status]**; the next regulatory/clinical decision is **[decision]**.”

Back every statement with a source document. Clearly distinguish awarded funding from applications, planned studies from approved studies, and planned commercialization from actual sales.

## Suggested 5-minute pitch sequence

1. **Problem and user (30 seconds):** describe one documented workflow problem and who experiences it.
2. **Intended use and boundaries (30 seconds):** say exactly what the system is authorized and validated to support—and what it is not intended to do.
3. **Workflow demo (2 minutes):** show the specified hardware, quality checks, secure session, result, clinician review, and fallback.
4. **Evidence and safety (1 minute):** cite only verified study evidence and describe limitations, subgroup results, and monitoring.
5. **Deployment and adoption (30 seconds):** explain integration, training, support, and operational requirements.
6. **Funding/partnership ask (30 seconds):** ask for specific resources tied to the next measurable milestone.

## If readiness is hypothetical, not achieved

For the current NeuroEarly AI repository, use the earlier [real-world clinical roadmap](./REAL-WORLD-CLINICAL-ROADMAP.md) as a development plan. Until each relevant readiness criterion is completed and independently reviewed:

- Call the project a **synthetic-data research prototype**.
- Demo only synthetic data or appropriately authorized research/demo materials.
- Keep microphone and MRI capture described as metadata-only in the current implementation.
- Do not claim real-patient diagnostic readiness, regulatory approval, clinical sensitivity, patient benefit, or treatment capability.
- Use the future-state pitch above only as a **target vision**, clearly labeled hypothetical.

## References

- Browser microphone API: https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia
- Browser device motion API: https://developer.mozilla.org/en-US/docs/Web/API/DeviceMotionEvent
- BIRAC Biotechnology Ignition Grant: https://birac.nic.in/big.php
- India CDSCO medical-device software resources: https://cdsco.gov.in/opencms/opencms/en/Medical-Device-Diagnostics/Medical-Device-Diagnostics/
- U.S. FDA Clinical Decision Support Software guidance: https://www.fda.gov/regulatory-information/search-fda-guidance-documents/clinical-decision-support-software
- UK MHRA medical-device software guidance: https://www.gov.uk/government/publications/medical-devices-software-applications-apps

Funding calls and regulatory guidance change. Confirm current requirements with the relevant official source and qualified local experts.
