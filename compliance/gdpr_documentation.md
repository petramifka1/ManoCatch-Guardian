# GDPR / UK GDPR Compliance Documentation — ManoCatch Guardian

---

## Document Purpose

This document constitutes ManoCatch Guardian's data protection compliance package under the **UK General Data Protection Regulation (UK GDPR)** and the **Data Protection Act 2018 (DPA 2018)**. It covers the legal basis for processing, data flows, data subject rights, third-party processor obligations, cross-border transfer mechanisms, and a full Data Protection Impact Assessment (DPIA) for the processing of children's browsing data.

**Applicable law:**
- UK GDPR (retained EU law, as amended by DPA 2018)
- Data Protection Act 2018
- Privacy and Electronic Communications Regulations 2003 (PECR) — for cookie-equivalent storage in browser extensions
- Children's Online Privacy Protection Act (COPPA) — noted for any future US market expansion; not currently applicable

**Data Controller:** ManoCatch Guardian (sole trader / limited company — to be incorporated)
**Data Protection Officer (DPO):** To be appointed before commercial launch (required under UK GDPR Article 37 given systematic monitoring of children)
**ICO Registration:** Required before commercial launch; POC stage is pre-commercial and covered by POC exemption

---

## 1. What Data ManoCatch Guardian Processes

### 1A — Data categories and sources

| Data Element | Source | Category | Special Category? |
|---|---|---|---|
| Visited page URLs | Chrome browser via content script | Personal data (browsing history) | No — but sensitive in context |
| Visible page text (up to 3,000 chars) | DOM extraction in content.js | Personal data — content of pages viewed | Potentially (health, political opinion) |
| Text typed by child in text fields | focusout / submit events in content.js | Personal data — content authored by data subject | Potentially (depending on content) |
| Image URLs sampled from pages | DOM extraction in content.js | Personal data — content of pages viewed | Potentially |
| Engagement signals (upvotes, registrations, comment submissions) | DOM event listeners in content.js | Personal data — behavioural | No |
| Domain name of visited pages | Derived from URL in background.js | Personal data — browsing history | No |
| AI classification output (tier, clusters, reason, confidence) | Claude Haiku API response | Derived personal data — inference about the child | Potentially (ideological inference) |
| Parent email address | Provided by parent at setup | Personal data — contact | No |
| Parent's webhook URL | Provided by parent at setup | Personal data — configuration | No |
| Alert timestamp | Generated at trigger | Personal data — behavioural | No |

### 1B — Data subjects

| Data Subject | Role | Age |
|---|---|---|
| **Child** | Primary data subject — browsing data collected from their device | 13–18 (target demographic) |
| **Parent / Guardian** | Secondary data subject — email address and alert history | Adult |

### 1C — Data the system does NOT collect
- Full browsing history (only pages where content script triggers classification)
- Passwords or financial information (excluded domains list)
- Private messages or emails (excluded domains list)
- Video or audio from the device
- Location data
- Precise identity of the child (child name is optional, user-defined label)

---

## 2. Legal Basis for Processing

### 2A — Processing the child's browsing data

Under UK GDPR Article 6, ManoCatch Guardian relies on:

**Article 6(1)(a) — Consent**

The parent (acting as legal guardian) provides explicit, informed consent to the processing of their child's browsing data for the purpose of safeguarding monitoring. This is the most appropriate basis because:

- The processing is not necessary for a contract with the child
- No legitimate interest assessment would satisfy the high bar for monitoring children's behaviour
- Consent can be withdrawn at any time (by uninstalling the extension)

**Consent requirements that must be met at commercial launch:**
- Consent must be granular: separate consent for (1) text classification, (2) image classification, (3) engagement detection
- Consent must be freely given: subscription must not be conditional on all three modules being enabled
- Consent must be recorded: timestamp + version of privacy notice accepted stored per household
- Consent must be withdrawable: uninstall removes all local data; parent dashboard has a "delete all data" function

### 2B — Age of the child and Article 8

UK GDPR Article 8 sets the age of digital consent at **13** in the UK. For children under 13:
- The parent's consent to install ManoCatch on a device used by a child under 13 is valid (parent is the contracting party, not the child)
- The service is marketed to parents of children aged 10–18; for children aged 10–12, parental consent is the applicable mechanism
- No direct offer is made to children; ManoCatch does not have a child-facing service requiring the child's own consent

### 2C — Processing the parent's email address

**Article 6(1)(b) — Performance of a contract**

The parent's email address is processed to deliver alert notifications. This is necessary for the core service. No marketing use without separate consent.

---

## 3. Data Flows

### 3A — Data flow diagram (narrative)

```
CHILD'S BROWSER
     │
     ├─ content.js (content script)
     │    ├── Extracts: page text, typed text, image URLs, engagement events
     │    └── Sends: chrome.runtime.sendMessage() → background.js
     │
     ├─ background.js (service worker)
     │    ├── Receives messages from content.js
     │    ├── Sends text/image to: Anthropic API (HTTPS, US servers)
     │    │    └── Returns: { tier, clusters, reason, confidence }
     │    ├── Stores: signalLog → chrome.storage.local (ON DEVICE ONLY)
     │    └── On trigger: POSTs alert JSON → n8n webhook (HTTPS, EU/US servers)
     │
     └─ chrome.storage.local
          └── Read by: background.js, report.js (parent_report.html)

N8N WORKFLOW (cloud)
     ├── Receives: alert JSON payload via webhook
     ├── Processes: builds HTML email
     └── Sends: HTML email → parent email address (via Gmail SMTP)

PARENT DEVICE
     └── Receives: HTML email alert in Gmail inbox
```

### 3B — Data leaving the device

| Data sent externally | Destination | Protocol | Contains PII? | Basis |
|---|---|---|---|---|
| Page text (up to 3,000 chars) | Anthropic API (US) | HTTPS TLS 1.2+ | Yes — page content | Parent consent |
| Image URLs | Anthropic API (US) | HTTPS TLS 1.2+ | Potentially | Parent consent |
| Alert JSON payload (domain, clusters, reason, timestamp) | n8n webhook (EU/US) | HTTPS TLS 1.2+ | Yes — domain, classification | Parent consent |
| Parent email address (stored in n8n workflow) | n8n cloud | HTTPS | Yes | Contract |
| Alert email | Gmail SMTP → parent inbox | TLS | Yes — domain, classification, keywords | Contract |

### 3C — Data that stays on device

| Data | Storage location | Who can access |
|---|---|---|
| Full signal log (all classifications, all tiers) | chrome.storage.local | Parent (via parent report tab); not accessible to ManoCatch |
| API key | chrome.storage.local (POC) / backend proxy (production) | Parent device only |
| Webhook URL | chrome.storage.local | Parent device only |

---

## 4. Data Protection Impact Assessment (DPIA)

A DPIA is **mandatory** under UK GDPR Article 35 because ManoCatch Guardian involves:
- Systematic monitoring of children (Article 35(3)(b))
- Processing of data that could reveal political opinion or ideology (AI classification inferences)
- Large-scale processing of sensitive behavioural data of a vulnerable group (minors)

### 4A — DPIA summary

| DPIA Element | Assessment |
|---|---|
| **Processing description** | Real-time extraction of browsing text, images, and engagement signals from a child's Chrome browser; AI classification against a radicalisation taxonomy; alert delivery to parent |
| **Necessity and proportionality** | Processing is targeted (not full history); limited to pages where content script activates; capped at 3,000 chars; no biometric, location, or financial data. Proportionate to the safeguarding objective. |
| **Risks identified** | See Section 4B |
| **Measures to address risks** | See Section 4C |
| **Residual risk** | Medium — acceptable with mitigations applied |
| **DPO recommendation** | Proceed with mitigations; do not launch commercially without mitigations completed |
| **Sign-off required** | DPO appointment + ICO consultation (Article 36) recommended given processing of children's data at scale |

### 4B — DPIA risk register

| # | Risk | Severity | Likelihood | Risk Score |
|---|---|---|---|---|
| 1 | Page text includes sensitive content (medical, religious, sexual) sent to third-party AI API | High | High | **Critical** |
| 2 | AI classification creates inferences about child's ideology — a special category data element | High | Medium | **High** |
| 3 | chrome.storage.local accessible to other extensions or via DevTools if device is compromised | Medium | Low | **Medium** |
| 4 | n8n webhook intercepted — alert payload exposes browsing domains and classification | High | Low | **Medium** |
| 5 | Anthropic API stores or uses page content for model training | High | Low | **Medium** |
| 6 | Parent shares alert email — child's browsing data disclosed to third parties | Medium | Medium | **Medium** |
| 7 | Child accesses parent report (stored locally) without parent's knowledge | Low | Medium | **Low** |
| 8 | Subscription cancellation — data not deleted | Medium | Low | **Low** |

### 4C — DPIA mitigations

| Risk # | Mitigation | Status |
|---|---|---|
| 1 | Add excluded domains list (medical, banking, private messaging); add content warning in privacy notice that AI receives text samples | POC: partial (excluded domains exist). Production: full exclusion list required |
| 2 | Do not store AI inference outputs in any cloud database; keep on-device only; include explicit statement in privacy notice that AI-derived inferences are not used for profiling | Production requirement |
| 3 | In production: move signal log to authenticated backend, not chrome.storage.local | POC limitation; documented |
| 4 | Add HMAC-SHA256 signature to webhook; use HTTPS only; rotate webhook URL quarterly | Production requirement; documented as gap |
| 5 | Sign a Data Processing Agreement (DPA) with Anthropic before commercial launch; confirm Anthropic's zero-retention policy for API inputs (Anthropic API does not train on inputs by default — confirm in DPA) | Pre-launch requirement |
| 6 | Add "please do not forward this email" notice to alert email footer; no child's full name in email | Partially mitigated in current template |
| 7 | Parent report stored locally on child's device — documented design limitation; production moves to authenticated parent-only cloud dashboard | Production requirement |
| 8 | Implement data deletion on uninstall (chrome.storage.local.clear() on extension removal) + 30-day deletion guarantee in privacy policy | Production requirement |

---

## 5. Third-Party Processor Register

Under UK GDPR Article 28, ManoCatch Guardian must have a Data Processing Agreement (DPA) with each third-party processor handling personal data on its behalf.

| Processor | Data processed | Basis | DPA required? | Status |
|---|---|---|---|---|
| **Anthropic** (Claude API) | Page text, image URLs | API call per classification | Yes — before commercial launch | Not yet signed (pre-commercial POC) |
| **n8n** (workflow automation, EU cloud) | Alert payload (domain, tier, clusters, reason, timestamp, parent email) | Webhook processing + email delivery | Yes | Not yet signed |
| **Google** (Gmail node in n8n) | Parent email address + alert email content | SMTP delivery | Google Workspace DPA covers standard processing | Review required |
| **Google** (Chrome Web Store — Phase 3) | Extension distribution; no data processing | Distribution agreement | Standard developer agreement | Phase 3 |
| **Stripe** (billing — Phase 3) | Parent name, payment card, email | Payment processing | Stripe DPA standard; auto-applies to Stripe accounts | Phase 3 |

### 5A — Cross-border transfers

Anthropic's API servers are located in the **United States**. Under UK GDPR Chapter V, a transfer mechanism is required for data sent to a third country (US) without UK adequacy decision.

| Transfer mechanism | Assessment |
|---|---|
| **UK-US Data Bridge** (DIFC successor, effective Oct 2023) | Anthropic is a US company. If Anthropic self-certifies under the UK-US Data Bridge, transfers are covered. **Confirm in DPA negotiations.** |
| **UK Standard Contractual Clauses (UK SCCs)** | Fallback if Data Bridge is not confirmed; UK ICO has approved UK Addendum to EU SCCs for use in UK-to-US transfers |
| **Anthropic's API Terms + DPA** | Review Anthropic's published DPA for UK GDPR adequacy statement |

**Action required:** Before commercial launch, confirm transfer mechanism with Anthropic legal team and document in the DPA.

---

## 6. Data Retention Policy

| Data | Retention period | Basis | Deletion mechanism |
|---|---|---|---|
| Signal log (chrome.storage.local) | Rolling 500-entry FIFO; no time-based expiry in POC | Operational — parent access to recent history | Production: configurable retention window (default 90 days); auto-purge older entries |
| Alert email in parent inbox | Controlled by parent (Gmail) | Not within ManoCatch's control | Privacy notice advises parents to delete emails when no longer needed |
| n8n execution log | n8n cloud default: 365 days | n8n platform default | Configure n8n execution log retention to 90 days; document in DPA |
| Google Sheets log (if enabled) | Until parent deletes | Parent controls | Provide "delete all sheet data" instruction in privacy notice |
| Anthropic API — input data | Zero retention (API inputs not stored) | Anthropic API policy | Confirm and document in DPA |
| Parent email address (n8n workflow) | Duration of active subscription | Contract | Delete from n8n workflow on cancellation |
| Subscription data (Stripe — Phase 3) | 7 years post-cancellation | Legal obligation (financial records) | Stripe standard retention |

---

## 7. Data Subject Rights

Under UK GDPR Articles 12–22, ManoCatch Guardian must be able to respond to the following rights requests:

| Right | Who can exercise it | How to submit | Response time | How ManoCatch responds |
|---|---|---|---|---|
| **Right of access (SAR)** | Parent (for child's data as guardian); child (if 13+, with capacity) | Email to DPO | 1 month | Export chrome.storage.local signal log + alert history from n8n execution log |
| **Right to erasure ("right to be forgotten")** | Parent or child | Email to DPO | 1 month | chrome.storage.local.clear(); delete execution history in n8n; request deletion from Anthropic if any retained |
| **Right to rectification** | Parent | Email to DPO | 1 month | Correct parent email address in n8n workflow; correct child name label |
| **Right to restrict processing** | Parent | Email to DPO | 1 month | Pause classification (disable extension without uninstalling) |
| **Right to data portability** | Parent | Email to DPO | 1 month | Export signal log as JSON or CSV |
| **Right to object** | Parent | Uninstall or email to DPO | Immediate (uninstall) | Uninstall removes all local data; remote n8n deletion within 30 days |
| **Rights related to automated decision-making** | Parent or child | Email to DPO | 1 month | ManoCatch alerts are informational only — no automated decisions with legal effect. Human (parent) makes all downstream decisions. Document this clearly in privacy notice. |

**Child's own rights:** A child aged 13+ with sufficient maturity has independent rights under UK GDPR. ManoCatch must have a documented process for handling rights requests directly from children, separate from their parent's account.

---

## 8. Privacy Notice (Summary — Full Version Required at Launch)

The following is the required content structure for the full privacy notice to be published at [www.manocatch.com/privacy] before commercial launch.

| Section | Required content |
|---|---|
| Who we are | Controller identity, contact details, DPO contact |
| What data we collect | Full list matching Section 1A of this document |
| Why we collect it | Safeguarding monitoring; alert delivery; product improvement (with consent) |
| Legal basis | Parental consent (Article 6(1)(a)); contract (Article 6(1)(b)) |
| Who we share it with | Anthropic (AI processing); n8n (workflow automation); Google (email delivery) |
| International transfers | Anthropic US — transfer mechanism (Data Bridge / UK SCCs) |
| How long we keep it | Matching Section 6 of this document |
| Your rights | Full list matching Section 7 of this document |
| Children's privacy | How child data is processed; parental consent mechanism; child's own rights |
| AI and automated processing | Statement that no automated decisions with legal effect are made; AI is advisory |
| How to complain | ICO contact details: ico.org.uk / 0303 123 1113 |
| Cookie and local storage notice | chrome.storage.local is used as equivalent to a cookie — PECR notice required |

---

## 9. PECR Compliance — Browser Extension Storage

The **Privacy and Electronic Communications Regulations 2003 (PECR)** apply to the use of storage on a user's device, including browser extension storage (treated analogously to cookies). ManoCatch Guardian stores data in `chrome.storage.local`, which requires:

- Informing the user what is stored and why (covered in privacy notice)
- Obtaining consent before storing any data beyond what is strictly necessary for the service
- Providing a mechanism to clear stored data

**POC status:** PECR compliance not implemented (no consent UI).
**Production requirement:** Explicit consent obtained during onboarding before content script activates for the first time; storage cleared on consent withdrawal or uninstall.

---

## 10. Pre-Launch Compliance Checklist

| Task | Owner | Deadline | Status |
|---|---|---|---|
| Appoint DPO | Founder / Legal | Before commercial launch | Not started |
| Register with ICO (ZA/annual fee) | DPO | Before commercial launch | Not started |
| Complete and sign DPIA | DPO | Before pilot launch | Not started |
| Submit DPIA to ICO for prior consultation (Article 36) | DPO | 8 weeks before launch | Not started |
| Sign DPA with Anthropic | Legal | Before any paid users | Not started |
| Sign DPA with n8n | Legal | Before any paid users | Not started |
| Confirm UK-US Data Bridge certification for Anthropic | Legal | Before any paid users | Not started |
| Publish full privacy notice | Founder / Legal | Before Chrome Web Store submission | Not started |
| Implement consent UI in extension onboarding | Developer | Before pilot | Not started |
| Implement data deletion on uninstall | Developer | Before pilot | Not started |
| Implement HMAC webhook signature in n8n | Developer | Before pilot | Not started |
| Move API key to backend proxy | Developer | Before pilot | Not started |
| Implement 90-day signal log auto-purge | Developer | Before launch | Not started |
| Draft child-facing disclosure script (for parents to use) | Founder | Before pilot | Not started |
| Train support staff on DSARs and rights requests | Founder | Before launch | Not started |

---

## 11. Incident Response Plan

Under UK GDPR Article 33, a personal data breach must be reported to the ICO within **72 hours** of becoming aware, if it is likely to result in a risk to individuals' rights and freedoms.

Given that ManoCatch processes children's browsing data, any breach is presumed high-risk and reportable.

### Incident categories and response

| Incident type | Severity | Response |
|---|---|---|
| Webhook URL publicly exposed — fake alerts sent or real data intercepted | High | Rotate webhook URL immediately; notify ICO within 72h; notify affected parents within 1 week; assess whether child browsing data was intercepted |
| chrome.storage.local accessed by malicious extension | High | Push extension update to clear storage; notify ICO; notify affected users |
| n8n execution log accessed by unauthorised party | High | Revoke n8n API credentials; assess data exposed; notify ICO; notify parents |
| Anthropic API key exposed in client-side code | Medium | Revoke key immediately; issue new key via backend proxy; no data breach if key was not used by attacker for data retrieval |
| Parent email incorrectly sent to wrong address | Medium | Recall email (if possible); notify correct parent; assess whether child data was disclosed; consider ICO notification |
| Google Sheets signal log accessed without authorisation | High | Revoke Google Sheets access; notify ICO; notify parents |

### Breach notification template (ICO — Article 33)

To be completed in the ICO's online breach notification portal (ico.org.uk/report-a-breach):

1. Nature of the breach
2. Categories and approximate number of data subjects concerned
3. Categories and approximate number of personal data records concerned
4. Name and contact details of DPO
5. Likely consequences of the breach
6. Measures taken or proposed to address the breach

---

*Document version: 1.0 — March 2026. Pre-commercial POC stage. Full legal review required before pilot launch.*
*Next review: Before pilot cohort onboarding (Month 1 of Phase 2).*
