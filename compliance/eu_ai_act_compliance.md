# EU AI Act Compliance Package — ManoCatch Guardian

**Document version:** 1.0
**Date:** March 2026
**Prepared by:** ManoCatch Guardian (Pre-seed)
**System name:** ManoCatch Guardian — AI-Powered Manosphere Radicalisation Detection System
**AI model used:** Claude Haiku (claude-haiku-4-5) via Anthropic API

---

## 1. Risk Classification

**Assigned risk class: LIMITED RISK**

ManoCatch Guardian is classified as a **Limited Risk AI system** under the EU AI Act (Regulation (EU) 2024/1689).

---

## 2. Classification Reasoning — Step by Step

### Step 1 — Screen for Unacceptable Risk (Article 5)

Article 5 prohibits AI systems that:

| Prohibited practice | Applies to ManoCatch? | Reasoning |
|---|---|---|
| Subliminal manipulation of persons | ❌ No | System observes and reports; it does not interact with or influence the monitored child |
| Exploitation of vulnerabilities (age, disability) | ❌ No | System is designed to protect minors, not exploit them; parent is the decision-maker |
| Social scoring by public authorities | ❌ No | Private household tool; no government authority involved |
| Real-time biometric identification in public spaces | ❌ No | No biometric data processed |
| Emotion recognition in workplace/education | ❌ No | Detects ideological content, not emotions |
| Untargeted scraping of facial images | ❌ No | No facial data collected |
| Predicting criminal behaviour from profiling | ❌ No | Classifies content consumed, not predicts individual criminal intent |

**Conclusion:** ManoCatch does not fall under any prohibited practice. Proceed to High Risk screening.

---

### Step 2 — Screen for High Risk (Article 6 + Annex III)

High-risk systems are those listed in Annex III or used as safety components in regulated products. The relevant Annex III categories to assess are:

| Annex III Category | Applies to ManoCatch? | Reasoning |
|---|---|---|
| **Annex III §1** — Biometric identification and categorisation | ❌ No | No biometric data |
| **Annex III §2** — Critical infrastructure | ❌ No | Consumer safeguarding tool |
| **Annex III §3** — Education and vocational training (access/assessment) | ❌ No | Does not determine access to education or assess students |
| **Annex III §4** — Employment and workers management | ❌ No | No employment context |
| **Annex III §5** — Access to essential private/public services | ⚠️ Borderline | System influences parental decisions about a child's internet access. However, it does not directly determine or restrict access — it informs the parent. The parent retains full agency. Not a direct gatekeeping system. **Does not meet the threshold.** |
| **Annex III §6** — Law enforcement | ❌ No | No law enforcement use; explicitly out of scope |
| **Annex III §7** — Migration, asylum, border management | ❌ No | Not applicable |
| **Annex III §8** — Administration of justice / democratic processes | ❌ No | Not applicable |

**Additionally:** Article 6(1) applies to AI systems as safety components of regulated products. ManoCatch is not a component of a regulated product under EU product safety law.

**Conclusion:** ManoCatch does not qualify as High Risk under Annex III. Proceed to Limited Risk assessment.

---

### Step 3 — Limited Risk Assessment (Article 50)

Article 50 imposes transparency obligations on AI systems that:

- **Interact directly with natural persons** (chatbots, virtual assistants) → Article 50(1)
- **Generate synthetic content** (deepfakes, AI-generated text presented as human) → Article 50(4)
- **Make inferences about emotions** → Article 50(3)

ManoCatch Guardian:

| Article 50 trigger | Applies? | Detail |
|---|---|---|
| Interacts with natural persons | ⚠️ **Partially** | The system communicates classification outputs to parents via email and the parent report. The AI-generated `reason` field is presented in plain English in the email — this constitutes AI-generated text communicated to a person. Transparency obligation applies. |
| Generates synthetic audio/video/image | ❌ No | — |
| Emotion recognition | ❌ No | Detects ideological content, not emotions |

**Conclusion: ManoCatch Guardian is a Limited Risk AI system.** The primary obligation is the **transparency obligation** under Article 50: the parent must be informed that the explanation text in the alert email and report is AI-generated.

---

### Step 4 — General Purpose AI (GPAI) Considerations (Title VIII)

Claude Haiku is a General Purpose AI model provided by Anthropic. Under the EU AI Act:

- Anthropic, as the GPAI model provider, bears obligations under Title VIII (Articles 51–56) including technical documentation, copyright transparency, and (for systemic-risk models) additional obligations.
- ManoCatch, as a **downstream deployer** of a GPAI model, must:
  - Use the model within its intended purpose and Anthropic's usage policies
  - Not re-train the model for prohibited purposes
  - Comply with any usage restrictions communicated by Anthropic
  - Implement its own transparency obligations toward end users (parents)

ManoCatch's use of Claude Haiku for zero-shot content classification is within Anthropic's stated intended use cases. No fine-tuning or modification of the model is performed.

---

## 3. Mandatory Requirements Summary (Limited Risk)

### 3.1 Transparency and Information Obligations (Article 50)

**Obligation:** Where an AI system generates text that is presented to a natural person, the person must be informed they are interacting with an AI system, unless this is obvious from context.

**How ManoCatch addresses this:**

| Touchpoint | Current status | Required action |
|---|---|---|
| Email alert — `reason` field | AI-generated; parent may not realise | Add "This explanation was generated by AI" disclosure in email footer ✅ (to be added) |
| Parent report — signal card reason text | AI-generated | Add AI disclosure label on each signal card in report.js |
| Parent report — conversation starters | Human-authored (hardcoded); not AI-generated | No disclosure required |
| Popup overview | No AI-generated text displayed | No action required |

### 3.2 Data and Data Governance

**Applicable provisions:** Articles 10, 17 (High Risk obligations) do not strictly apply at Limited Risk, but good practice and UK GDPR require:

| Requirement | ManoCatch design | Status |
|---|---|---|
| Minimal data collection | Extension samples page text (3,000 char max), no full page capture, no persistent URL logging beyond signal events | ✅ Implemented |
| Data stays on device | chrome.storage.local — no third-party database for browsing data | ✅ Implemented |
| Data sent to API | Page text snippet sent to Anthropic API for classification — covered by Anthropic's data processing agreement | ⚠️ DPA with Anthropic must be signed before production deployment |
| Retention limits | signalLog capped at 500 entries (FIFO); no cloud retention of browsing data | ✅ Implemented |
| Special category data | Browsing data of minors — requires DPIA under UK GDPR | ⚠️ DPIA not yet completed |

### 3.3 Human Oversight Mechanisms

**Applicable provisions:** Article 14 (High Risk). While not strictly mandated at Limited Risk, meaningful human oversight is built into the system architecture:

| Oversight mechanism | Detail |
|---|---|
| Parent is the sole decision-maker | ManoCatch never contacts the child, never blocks content, never takes automated action. All outputs are informational. The parent decides whether and how to act. |
| Confidence scores surfaced | Every classification includes a `confidence` score (0–1). Low-confidence signals are logged but thresholds can be tuned by the operator. |
| Human review of alerts | Parent can dismiss, report incorrect, or escalate any signal. No automated escalation to authorities. |
| Tier cooldowns | Prevents automated spam of the parent — human review is required before re-engagement. |

### 3.4 Accuracy and Robustness

| Requirement | ManoCatch approach |
|---|---|
| Accuracy targets | ≥85% precision on Tier 1–4 content; ≥90% specificity on Tier 0 (clean content). To be validated against labelled test set of 200 sessions before production. |
| Robustness to adversarial input | Humor/irony detection in prompt reduces false positives from ironic use of manosphere language. Exclusion list for sensitive domains prevents false positives on banking/medical/messaging. |
| Monitoring in production | Signal log enables retrospective audit of classification decisions. Parent feedback mechanism (planned) will surface systematic errors. |
| Model degradation | Quarterly taxonomy review scheduled. New slang terms and emerging community language added to prompt on review cycle. |

### 3.5 Cybersecurity Considerations

| Risk | Mitigation |
|---|---|
| API key exposure (client-side) | Known POC limitation. Production architecture moves classification to a backend proxy — API key never stored client-side. |
| Webhook interception | HMAC-SHA256 signature validation on n8n webhook (planned). HTTPS enforced. |
| chrome.storage.local tampering | Extension runs in isolated Chrome context. Storage is not accessible to web pages. |
| Fake alert injection | Webhook authentication prevents external parties from injecting false alerts to the parent. |
| Data in transit | All API calls and webhook payloads over HTTPS/TLS 1.2+. |

---

## 4. Conformity Assessment Summary

---

### CONFORMITY ASSESSMENT SUMMARY
**ManoCatch Guardian — AI Content Classification System**
**Version 1.0 | March 2026**

---

**4.1 System Description**

ManoCatch Guardian is a Chrome browser extension that uses an AI language model (Claude Haiku, Anthropic) to classify web page text and images encountered by a child (aged 12–18) against a 4-tier, 26-cluster manosphere radicalisation taxonomy. When a classification meets a configurable threshold, the system generates a structured alert delivered to a parent or guardian via email. The alert includes: a plain-English AI-generated explanation of what was detected, educational context about the identified content clusters, and conversation guidance for the parent.

The system does not block content, does not contact the child, and does not store browsing data beyond the child's own device. All browsing data is processed locally via chrome.storage.local. Only a text snippet (maximum 3,000 characters) is transmitted externally — to the Anthropic API for classification.

**4.2 Risk Classification and Basis**

| Item | Detail |
|---|---|
| **Assigned class** | Limited Risk |
| **Regulatory basis** | EU AI Act (Regulation (EU) 2024/1689), Article 50 |
| **Classification rationale** | System does not fall within any Annex III High Risk category. It is not a biometric system, does not determine access to essential services, and is not used in law enforcement or judicial contexts. It communicates AI-generated explanatory text to natural persons (parents), triggering Article 50 transparency obligations. |
| **GPAI model used** | Claude Haiku (claude-haiku-4-5), provided by Anthropic. ManoCatch is a downstream deployer. Anthropic bears GPAI provider obligations under Title VIII. |

**4.3 Applicable Obligations and Design Response**

| Obligation | Article | Design response | Status |
|---|---|---|---|
| Inform users that text is AI-generated | Art. 50(1), 50(4) | Add AI disclosure label to email footer and parent report signal cards | ⚠️ Planned — not yet implemented in POC |
| Use GPAI model within intended purpose | Title VIII | Classification use case is within Anthropic's stated intended uses. No model modification. | ✅ Compliant |
| Data minimisation | Art. 10 (good practice) + UK GDPR Art. 5 | Max 3,000-char text samples; no full page capture; no cloud storage of browsing data | ✅ Implemented |
| Human oversight — parent as decision-maker | Art. 14 (good practice) | No automated action; all outputs informational; parent retains full agency | ✅ Implemented |
| Confidence scoring | Art. 13, 14 (good practice) | Confidence score included in every classification output and surfaced in parent report | ✅ Implemented |
| Accuracy validation | Art. 15 (good practice) | Accuracy targets defined; validation test set planned pre-launch | ⚠️ Planned |
| Cybersecurity — API key protection | Art. 15 | Production backend proxy planned; POC stores key in chrome.storage.local (acknowledged limitation) | ⚠️ POC only — to be resolved pre-launch |
| Webhook authentication | Art. 15 | HMAC signature validation planned | ⚠️ Planned |
| DPIA (UK GDPR, not EU AI Act) | ICO guidance | DPIA required for minor browsing data; not yet completed | ⚠️ Required before launch |
| DPA with Anthropic | GDPR Art. 28 | Anthropic DPA must be signed as data processor for API classification calls | ⚠️ Required before launch |

**4.4 Gaps and Resolution Plan**

| Gap | Severity | Resolution | Target |
|---|---|---|---|
| AI disclosure labels missing from email and parent report | Medium | Add "AI-generated" label to email footer and each signal card reason field | Pre-launch |
| No DPIA completed for minor browsing data processing | High | Commission external DPIA; engage ICO Innovation Advice service | Pre-launch |
| API key stored client-side (POC architecture) | High | Build backend proxy service; move all Anthropic API calls server-side | Pre-launch |
| Webhook lacks authentication | Medium | Implement HMAC-SHA256 signature validation in n8n | Pre-launch |
| Accuracy not yet validated on labelled dataset | Medium | Build 200-session labelled test set; run precision/recall evaluation | Pre-launch |
| No formal DPA signed with Anthropic | High | Complete Anthropic data processing agreement | Pre-launch |
| No child consent or disclosure mechanism | Medium | Design age-appropriate disclosure UI; add to onboarding flow | Pre-launch |
| Taxonomy not yet independently audited for bias | Medium | Commission red-team audit with diverse content samples | Pre-MVP |

**4.5 Declaration**

This conformity assessment has been prepared by the ManoCatch Guardian development team as a self-assessment at POC stage. It is not a certification. Prior to commercial deployment, ManoCatch Guardian will:

1. Complete the gaps listed in section 4.4
2. Register as an AI system deployer under Article 49 if required by final national implementing guidance
3. Maintain technical documentation in accordance with Article 11 obligations as they apply to Limited Risk systems
4. Review classification against updated EU AI Act guidance and national implementing measures as they are published

---

## 5. Technical Documentation Outline

The following table of contents represents the full technical documentation package that would be produced prior to production deployment, in accordance with Article 11 and Annex IV of the EU AI Act (adapted for Limited Risk) and UK GDPR Article 30 accountability obligations.

---

### TECHNICAL DOCUMENTATION — ManoCatch Guardian v1.0
#### Table of Contents

---

**Part A — System Overview**

| Section | Content |
|---|---|
| A1 | General description of the AI system — purpose, intended use, deployment context |
| A2 | Version history and change log |
| A3 | Intended users (parents/guardians) and intended subjects (children aged 12–18) |
| A4 | Geographic scope and deployment markets (UK, EU, US) |
| A5 | System architecture diagram — extension → API → n8n → email → parent report |
| A6 | Component inventory — Chrome extension (MV3), Claude Haiku API, n8n cloud, Google Sheets, Gmail |

---

**Part B — AI Model Documentation**

| Section | Content |
|---|---|
| B1 | Model identification — Claude Haiku (claude-haiku-4-5), Anthropic PBC |
| B2 | Model type — large language model, zero-shot text and vision classification |
| B3 | Training data description (as disclosed by Anthropic) |
| B4 | Intended purpose per Anthropic usage policy |
| B5 | Anthropic Data Processing Agreement reference |
| B6 | GPAI provider obligations — summary of Anthropic's Title VIII compliance posture |
| B7 | Prompt engineering documentation — full classification prompt, version history, parameter settings (max tokens, temperature) |
| B8 | Output format specification — JSON schema: `{ tier, clusters, reason, confidence, keywords_detected, humor_detected }` |

---

**Part C — Taxonomy and Classification Framework**

| Section | Content |
|---|---|
| C1 | Tier system definition — Tier 0 (clean) through Tier 4 (critical), with trigger thresholds |
| C2 | 26-cluster taxonomy — definitions, example content, associated keywords per cluster |
| C3 | Taxonomy sources and advisory input — ISD Global, Educate Against Hate, SPLC, ADL |
| C4 | Humor/irony detection — methodology, tier reduction logic |
| C5 | Engagement signal taxonomy — account_created, comment_submitted, comment_typing, upvote, youtube_comment_focus |
| C6 | Taxonomy review process — quarterly review schedule, change control procedure |
| C7 | Known limitations — niche slang coverage, non-English content, image classification scope |

---

**Part D — Data Processing Documentation**

| Section | Content |
|---|---|
| D1 | Data flow diagram — from browser content script to chrome.storage.local to Anthropic API to n8n to parent email |
| D2 | Data categories processed — page text snippets, image URLs, engagement signals, domain names, signal log entries |
| D3 | Data minimisation measures — 3,000-char cap, 500-entry FIFO log, domain-only in alert payloads |
| D4 | Data retention schedule — signal log lifecycle, n8n execution retention, Google Sheets retention |
| D5 | Excluded domains list — banking, medical, private messaging, email providers |
| D6 | Data Processing Impact Assessment (DPIA) — [to be completed pre-launch] |
| D7 | Article 30 Records of Processing Activities |
| D8 | Data subject rights procedure — child and parent rights under UK GDPR/GDPR |

---

**Part E — Performance and Accuracy**

| Section | Content |
|---|---|
| E1 | Accuracy metrics definition — precision, recall, F1 per tier; specificity on Tier 0 |
| E2 | Evaluation methodology — 200-session labelled test set; annotation guidelines |
| E3 | Baseline performance results — [to be completed pre-launch] |
| E4 | False positive analysis — known failure modes, mitigation measures |
| E5 | False negative analysis — known gaps in slang coverage; quarterly update procedure |
| E6 | Confidence calibration — correlation between model confidence score and actual accuracy |
| E7 | Performance monitoring in production — signal log audit; parent feedback mechanism |

---

**Part F — Human Oversight and Governance**

| Section | Content |
|---|---|
| F1 | Human oversight architecture — parent as sole decision-maker; no automated action |
| F2 | Alert routing logic — tier thresholds, cooldown periods, weekly digest routing |
| F3 | Parent dashboard — signal card structure, conversation guide, trend chart |
| F4 | Feedback and correction mechanism — "report incorrect alert" flow [planned] |
| F5 | Operator responsibilities — installation, API key management, child disclosure |
| F6 | Escalation guidance — what parents should do at each tier level; professional referral pathways |

---

**Part G — Security Documentation**

| Section | Content |
|---|---|
| G1 | Threat model — API key exposure, webhook interception, storage tampering, fake alert injection |
| G2 | Security architecture — chrome.storage.local isolation, HTTPS enforcement, HMAC webhook auth |
| G3 | Production security architecture — backend proxy design [planned] |
| G4 | Penetration test report — [to be completed pre-launch] |
| G5 | Incident response procedure — data breach, fake alert, API compromise |
| G6 | Vulnerability disclosure policy |

---

**Part H — Transparency and User Information**

| Section | Content |
|---|---|
| H1 | Privacy notice — full text, compliant with UK GDPR Articles 13–14 |
| H2 | AI disclosure implementation — label placement in email and parent report |
| H3 | Child disclosure guidance — age-appropriate explanation of monitoring |
| H4 | Extension description — Chrome Web Store listing, permissions justification |
| H5 | Terms of service — prohibited uses (adult monitoring), operator responsibilities |
| H6 | Onboarding flow documentation — consent collection, configuration steps |

---

**Part I — Compliance and Legal**

| Section | Content |
|---|---|
| I1 | EU AI Act conformity assessment — this document |
| I2 | UK GDPR compliance summary |
| I3 | ICO registration |
| I4 | COPPA assessment (for US market deployment) |
| I5 | UK Online Safety Act 2023 — operator classification assessment |
| I6 | Anthropic Terms of Service compliance confirmation |
| I7 | Legal counsel review sign-off |

---

**Part J — Change Management**

| Section | Content |
|---|---|
| J1 | Version control policy — when a new conformity assessment is required |
| J2 | Taxonomy change log |
| J3 | Prompt version history |
| J4 | Significant modification assessment — criteria for re-classification under EU AI Act Article 6(3) |

---

*End of Technical Documentation Outline*

---

*This document is prepared for submission as part of a bootcamp final project. It represents a good-faith compliance assessment at POC stage and is not a legal opinion or certified conformity assessment.*
