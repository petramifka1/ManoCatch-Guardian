# Use Case Definition — ManoCatch Guardian

---

## 1. Business Problem Statement

### The problem

Young people — predominantly boys aged 12–18 — are being algorithmically exposed to a pipeline of misogynistic and extremist content known as the **manosphere**: a loosely connected network of online communities that includes pick-up artists (PUA), Men Going Their Own Way (MGTOW), Red Pill ideology, and incel (involuntary celibate) forums. Research by the Institute for Strategic Dialogue (ISD) and Educate Against Hate documents a clear radicalisation pathway: entry-level alpha-male content → Red Pill ideology → incel communities → blackpill nihilism and, in extreme cases, real-world violence.

Parents are the first line of defence — but they face three compounding problems:

1. **Invisibility.** Radicalisation happens in browser tabs, not living rooms. Parents have no visibility into what their child is consuming or producing online.
2. **Language barrier.** The manosphere uses opaque jargon (hypergamy, femoid, going ER, blackpill) that parents cannot decode, so they cannot identify warning signs even when they see them.
3. **Intervention gap.** Even parents who notice something is wrong do not know how to start the conversation. Heavy-handed reactions ("you're banned from the internet") are documented to accelerate rather than prevent radicalisation.

### For whom

**Primary:** Parents and guardians of children aged 12–18 with unsupervised internet access.
**Secondary:** School safeguarding leads, pastoral care teams, and online safety charities working with families.

### Why it matters

The UK's Online Safety Act 2023 places a legal duty of care on platforms, but offers no household-level tools. Existing parental controls block content but provide no educational context and no conversation support. ManoCatch is the first tool designed not to police but to **inform and equip** parents.

---

## 2. Company Profile

| Attribute | Detail |
|---|---|
| **Product name** | ManoCatch Guardian |
| **Stage** | Early-stage startup / MVP |
| **Industry** | EdTech / Online Safety / Safeguarding Technology |
| **Company size** | Pre-seed (1–3 founders) |
| **Operational state** | Working prototype — Chrome extension + n8n automation pipeline |
| **Target market** | UK and US parents of secondary-school-age children |
| **Funding context** | Bootcamp project; designed for accelerator pitch / charity grant pathway |
| **Partnerships (target)** | ISD Global, Educate Against Hate, PAPYRUS, UK Safer Internet Centre |

---

## 3. Proposed AI Solution

### What the AI does

ManoCatch Guardian is a **real-time content classification and parental alert system** delivered as a Chrome MV3 browser extension. It runs silently in the background on a child's browser, samples the text and images they encounter, and uses AI to detect manosphere radicalisation signals before they escalate.

### System architecture

```
Child's browser
    └── content.js (content script)
          ├── Text sampler → extracts page text (consumed) + form submissions (produced)
          ├── Image sampler → fires on sparse-text pages (meme detection)
          └── Engagement detector → fires on flagged community domains
                    │
                    ▼
    background.js (service worker)
          ├── Claude Haiku — text classifier
          │     └── Returns: tier (0–4), clusters, reason, confidence, humor_detected
          ├── Claude Haiku — vision classifier (image/meme POC)
          │     └── Returns: tier, clusters, reason, humor_detected
          ├── Engagement signal handler
          │     └── Auto-escalates tier based on participation type
          ├── Signal log (chrome.storage.local)
          └── Trigger engine → threshold rules per tier
                    │
                    ▼
    n8n cloud workflow
          ├── Parse Alert node
          ├── Build Report HTML node (full styled email)
          ├── Weekly Digest? (boolean router)
          └── Gmail nodes (Tier 4 / Tier 3 / Digest)
                    │
                    ▼
    Parent's inbox
          └── Styled HTML email with:
                – Plain-English explanation
                – "Why this matters" context
                – "What to say" conversation starters
                – ISD + Educate Against Hate resources

    Parent report (parent_report.html)
          └── Opened from extension popup
                – Child name + status pill (green/amber/red)
                – 6-week trend chart
                – Full signal log with 3-layer cards
                – Standalone conversation guide
```

### Type of AI system

| Component | AI type |
|---|---|
| Text classification | **Zero-shot classification** via Claude Haiku (Anthropic) |
| Image/meme classification | **Multimodal classification** via Claude Haiku Vision API |
| Tier escalation | **Rule-based automation** with AI-assigned confidence scores |
| Parent communication | **Structured generation** — AI output drives email + report copy |

### The classification taxonomy

ManoCatch uses a **4-tier severity system** across **26 named clusters**:

| Tier | Label | Trigger |
|---|---|---|
| 0 | Clean | Never logged |
| 1 | Soft (entry-level) | Weekly digest |
| 2 | Moderate (Red Pill ecosystem) | 3 signals / 14 days |
| 3 | High (incel-adjacent / extreme) | 2 signals / 7 days |
| 4 | Critical (violence-adjacent) | Immediate alert |

**Engagement escalation:** When a child actively participates (commenting, creating an account) on flagged community sites, the tier is automatically escalated:
- Typing in a comment box → Tier 2
- Posting a comment → Tier 3 immediate
- Creating an account → Tier 4 immediate

**Humor/irony detection:** Meme and ironic use of manosphere language is flagged but the tier is reduced by 1. The "just joking" pipeline is documented as a normalisation pathway, not a false positive.

---

## 4. Key Stakeholders

| Stakeholder | Role | Relationship to system |
|---|---|---|
| **Parent / guardian** | Primary user | Receives email alerts + reads parent report; configures the extension |
| **Child (monitored)** | Subject | Does not interact with the system directly; privacy is protected by on-device storage |
| **Safeguarding charities** (ISD, EAH, PAPYRUS) | Knowledge partners | Research underpins the taxonomy and educational copy |
| **School safeguarding leads** | Secondary users | May receive reports if child is monitored at school (future feature) |
| **Claude / Anthropic** | AI provider | Provides classification capability via API; usage governed by Anthropic ToS |
| **n8n** | Automation platform | Workflow host; delivers alerts via Gmail |
| **Developer / operator** | System owner | Maintains extension, updates taxonomy, manages API keys |

### Privacy considerations

- All browsing data is processed **on-device** (chrome.storage.local). No data is sent to a third-party server beyond the Claude API classification call and the n8n webhook payload.
- The child's browsing URLs are included in alert payloads so the parent can see what triggered the alert. This is intentional and disclosed in the extension's privacy notice.
- The system is designed for household deployment with parental consent. It is **not** designed for covert surveillance.

---

## 5. Success Criteria

### Criterion 1 — Detection accuracy
**Target:** Claude Haiku classifier achieves ≥ 85% precision on manosphere content (Tier 1–4) and ≥ 90% specificity on clean content (Tier 0), measured against a manually labelled test set of 200 browser sessions.
**Rationale:** False positives (clean content flagged) erode parent trust faster than missed signals. False negatives (dangerous content missed) are the primary safety risk.

### Criterion 2 — Parent engagement rate
**Target:** ≥ 60% of parents who receive a Tier 3 alert open the parent report within 48 hours, measured via a read-receipt pixel in the email or an extension telemetry event.
**Rationale:** An alert that is ignored is worthless. Parent engagement is the proximate goal; behaviour change (conversation with child) is the distal goal.

### Criterion 3 — Conversation initiation
**Target:** In user testing with 20 parents, ≥ 70% report using at least one conversation starter from the report within one week of receiving a Tier 2+ alert.
**Rationale:** This measures whether the tool closes the intervention gap — the core product hypothesis.

### Criterion 4 — False positive rate on excluded domains
**Target:** Zero classification events fired on banking, medical, email, or private messaging domains.
**Rationale:** Trust and safety — accidental interception of sensitive personal data would be a critical failure.

---

## 6. Out-of-Scope Boundaries

The following are explicitly outside the scope of ManoCatch Guardian v1.0:

| Out of scope | Reason |
|---|---|
| **Content blocking / internet restriction** | Research shows blocking accelerates radicalisation. ManoCatch is an education tool, not a firewall. |
| **Monitoring of encrypted messaging apps** (WhatsApp, Signal, iMessage) | Technical and legal constraints; private communications are protected. |
| **Cross-device / mobile monitoring** | Chrome extension only; mobile browsing is not covered in v1. |
| **Monitoring of adult users** | The system is designed for minors under parental supervision. It must not be deployed to monitor adults without their explicit consent. |
| **Real-time content blocking or URL filtering** | Not a parental control; does not intercept or block page loads. |
| **Social media DM monitoring** | Private messages excluded at the exclusion list level. |
| **Automated intervention with the child** | ManoCatch never contacts the child directly. All action is routed through the parent. |
| **Medical or clinical diagnosis** | ManoCatch is a safeguarding awareness tool. It is not a mental health diagnostic instrument and cannot assess a child's psychological state. |
| **Legal evidence collection** | Alert logs are not designed or validated for use as legal evidence. |
| **Generalised extremism detection** | ManoCatch is scoped to manosphere / incel content only. Far-right extremism, jihadist content, and other radicalisation vectors are out of scope for v1. |
