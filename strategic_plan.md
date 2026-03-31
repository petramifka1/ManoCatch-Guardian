# Strategic Deployment & Commercialisation Plan — ManoCatch Guardian

---

## Executive Summary

ManoCatch Guardian is a Chrome extension that uses Claude AI to detect manosphere and radicalisation-adjacent content in real time, alert parents with educational context, and equip families with conversation tools. This plan covers the path from the current working POC to a commercially deployed product, including a Phase 4 platform expansion into two adjacent high-priority safeguarding verticals: **online gambling** and **eating disorder content**.

---

## 1. Deployment Phases

---

### Phase 1 — POC (Current State)
**Status: Complete**

| Element | Detail |
|---|---|
| What exists | Chrome MV3 extension, Claude Haiku classification pipeline, n8n webhook workflow, styled HTML email alert, parent report dashboard |
| What it proves | Zero-shot AI classification works for manosphere taxonomy; parent alert pipeline is functional end-to-end; multi-layer parent report is usable |
| What is missing | Authentication, backend database, multi-child support, mobile coverage, HMAC webhook security, production consent flow |
| Audience | Internal demo, course submission, early angel/grant conversations |

---

### Phase 2 — Pilot
**Target: Months 1–6 post-POC**

The pilot validates the core product hypothesis — *that parents will engage with alerts and initiate conversations* — with a controlled cohort of real families.

#### Pilot scope
- 50–150 households recruited via 2–3 UK secondary schools and 1 online safety charity partner (e.g. Educate Against Hate network)
- Families sign a plain-English consent form covering GDPR child data processing
- Chrome browser only (school-issued or home laptop)
- Manual onboarding — white-glove setup with each family

#### What gets built for pilot
| Feature | Reason |
|---|---|
| Backend API proxy for Claude API key | Remove API key from client-side storage — critical security gap |
| HMAC-SHA256 webhook signature | Prevent fake alerts to n8n |
| Basic parent authentication (email magic link) | Parent identity required for hosted report |
| Cloud-hosted parent dashboard (read-only) | Parents can access report from any device |
| Feedback buttons on alert emails | "This was helpful / This was wrong" — feeds taxonomy accuracy data |
| Consent and onboarding UI | GDPR-compliant explicit consent; child disclosure screen |
| Multi-child profile support | Most families have more than one child |

#### Pilot success criteria (see Section 6 for full KPI table)
- ≥70% of parents open a Tier 2+ alert email within 48 hours
- ≥50% of parents report initiating a conversation after receiving an alert
- False positive rate < 15% (parent-reported via feedback button)
- Zero data breaches or regulatory incidents

---

### Phase 3 — Full Deployment (MVP Launch)
**Target: Months 7–14 post-POC**

Public launch of ManoCatch Guardian as a B2C subscription product. Chrome Web Store listing. Direct-to-consumer sales, school partnership distribution, and charity referral channel.

#### What gets built for launch
| Feature | Reason |
|---|---|
| Chrome Web Store listing (MV3, reviewed) | Distribution at scale — no manual installs |
| Subscription billing (Stripe) | €4.99/month SaaS model |
| Mobile browser companion (Safari iOS Content Blocker prototype) | Closes the mobile gap — most teen browsing is mobile |
| Taxonomy v2 (quarterly update #1) | Incorporate pilot feedback + ISD terminology review |
| AI disclosure labels on all alerts | EU AI Act Article 50 compliance |
| ICO registration and DPIA completed | Legal prerequisite for processing child data commercially |
| Self-service onboarding | No white-glove setup; families onboard in < 5 minutes |
| App-store-style school licence portal | Schools can deploy to cohorts; bulk pricing |

#### Launch targets (base scenario)
- 1,500 paying households by end of Month 14
- Chrome Web Store rating ≥ 4.3 stars
- Monthly churn ≤ 2% (24% annualised — above Bark's reported 18%, conservative until brand is established)

---

### Phase 4 — Scale & Platform Expansion
**Target: Year 2–3**

ManoCatch Guardian becomes **ManoCatch Shield** — a unified safeguarding platform covering three content threat vectors for teenagers.

#### Expansion modules

**Module 2 — Gambling Shield**

Online gambling is a rapidly escalating teenage safeguarding issue. The UK Gambling Commission reported in 2024 that 1.7% of 11–16 year-olds meet the criteria for problem gambling; a further 5% are at risk. The AI classification layer already exists — the taxonomy changes.

| What it detects | Signals |
|---|---|
| Gambling platform visits and account creation | Bet365, Stake, Betway and 400+ affiliate domains |
| "Free bet" and bonus hunting content (gateway behaviour) | Tutorial content, Reddit threads, Twitter tipster accounts |
| Escalation language in typed content | "Need to win back", "all in", "one more bet" — emotional distress markers |
| Cryptocurrency gambling platforms | Emerging platform type not covered by standard blockers |

Classification pipeline is identical to manosphere module — Claude Haiku receives text + engagement signals, returns tier + clusters + reason. Taxonomy is new; infrastructure is reused.

---

**Module 3 — Body Image & Eating Disorder Shield**

Pro-eating-disorder communities ("pro-ana", "pro-mia") and body dysmorphia-adjacent content on TikTok/Instagram/Pinterest present severe mental health risk to teenage girls. Instagram's own internal research (2021, leaked) showed the platform worsened body image for 32% of teen girls who felt bad about their bodies. Existing parental controls do not address this content type.

| What it detects | Signals |
|---|---|
| Pro-ana / pro-mia community content | "thinspo", "fasting goals", "body check" content on Tumblr, Reddit, TikTok |
| Calorie restriction community participation | Forum posting, upvoting extreme restriction content |
| Body dysmorphia-escalation language | Typed content referencing extreme dissatisfaction with appearance |
| Diet culture extremes | Content promoting dangerous restriction beyond normal dieting |
| Engagement with weight loss supplement ads | Clickthrough + time-on-page signals on supplement/diet pill sites |

Parent alert design differs from manosphere module: alerts are gentler in tone, emphasise professional support, and include BEAT (UK eating disorder charity) resources by default. The AI prompt is tuned for this domain's sensitivity — a false positive causing parent confrontation could be harmful.

---

#### Platform architecture (Phase 4)
- Single extension with three toggleable modules (parents choose which to activate)
- Unified parent dashboard with per-module signal log and trend charts
- Tiered pricing: Manosphere only (€4.99) / Manosphere + one add-on (€6.99) / Full Shield (€8.99)
- School licences bundle all three modules

---

## 2. Timeline

| Phase | Period | Key Milestones |
|---|---|---|
| **Phase 1 — POC** | Complete | Extension working, n8n pipeline, email alert, parent report, AI classification |
| **Phase 2 — Pilot** | Months 1–6 | M1: Backend API proxy live; M2: Pilot cohort recruited (50 families); M3: DPIA submitted to ICO; M4: First 100 real alerts fired; M5: Pilot survey (parent engagement rate); M6: Taxonomy v1.1 update from pilot feedback |
| **Phase 3 — Launch** | Months 7–14 | M7: Chrome Web Store submission; M8: Stripe billing live; M9: ICO registration confirmed; M10: 500 paying households; M12: First quarterly ISD taxonomy review; M14: 1,500 paying households |
| **Phase 4 — Expansion** | Months 15–30 | M15: Gambling Shield taxonomy built; M18: Gambling module in beta; M20: Eating Disorder Shield in limited beta (school counsellor review panel); M24: Full Shield platform launch; M30: 10,000+ households across all modules |

---

## 3. Go-to-Market Strategy

### 3A — Target Buyers

| Segment | Who | Pain they have | How ManoCatch solves it |
|---|---|---|---|
| **Primary: Direct-to-consumer parents** | UK parents of boys aged 13–18 | Aware of online radicalisation risk; no existing tool gives them early warning | Alert + conversation support before radicalisation takes hold |
| **Secondary: Schools** | UK secondary school safeguarding leads, DSLs (Designated Safeguarding Leads) | Statutory duty to prevent radicalisation (Keeping Children Safe in Education 2024); limited visibility of off-campus online behaviour | Cohort-level deployment; aggregate reporting for DSLs |
| **Tertiary: Charities and intervention programmes** | ISD, Educate Against Hate, PAPYRUS, Childline | Need early identification tools for at-risk youth | API access or referral partnership — ManoCatch data as early triage |
| **Phase 4 expansion: NHS / CAMHS** | Child and Adolescent Mental Health Services | Online content escalating eating disorders and gambling addiction in referral caseload | Eating Disorder and Gambling Shield modules as clinical screening tools |

---

### 3B — Sales Channels

| Channel | Phase | Mechanism |
|---|---|---|
| **Chrome Web Store** | Phase 3 | Organic discovery + keyword optimisation ("parental control manosphere", "teen online safety") |
| **Direct school outreach** | Phase 2–3 | Email to DSLs at secondary schools; Safeguarding CPD event sponsorship |
| **Charity partnership referrals** | Phase 2–3 | ISD/EAH recommend ManoCatch to families they work with; affiliate revenue share or co-branded version |
| **PR and editorial** | Phase 3 | UK parenting press (Mumsnet, The Guardian Family, BBC Newsbeat); NSPCC and Childline social channels |
| **Grant application channel** | Phase 1–2 | DCMS Online Safety Innovation Fund; Nominet Trust; Home Office Prevent grants — zero acquisition cost |
| **App bundle / ISP partner** | Phase 4 | BT Parental Controls, Sky Broadband Shield — ManoCatch as a white-label add-on |

---

### 3C — Pricing Model

ManoCatch is a **B2C SaaS subscription product** with a parallel **B2B school licence** tier.

| Tier | Price | Who it's for |
|---|---|---|
| **ManoCatch Guardian** | €4.99/month or €49/year | Individual family, manosphere module only |
| **ManoCatch Shield (Phase 4)** | €8.99/month or €89/year | Family with all three modules |
| **School Licence — Standard** | €299/year per 100 students | Secondary schools, all modules, DSL aggregate report |
| **School Licence — Enterprise** | Custom | Multi-academy trusts (MATs), LEAs |
| **Charity / Intervention** | Free or subsidised | Organisations with a safeguarding mandate; funded by grants |

*Pricing rationale: Below Bark ($14/month US) and Qustodio (€36/year basic, €96/year premium). Positioned as a premium, mission-aligned product — not the cheapest, but the only one addressing manosphere specifically.*

---

### 3D — Key Differentiators vs. Existing Alternatives

| Competitor | What they do | ManoCatch advantage |
|---|---|---|
| **Bark** (US) | AI monitoring for cyberbullying, sexting, depression signals | No manosphere/radicalisation taxonomy; US-focused; no conversation support |
| **Qustodio** | Screen time + content blocking | Rule-based blocking only; no AI classification; blocks content rather than informing parents |
| **Net Nanny / Circle** | DNS-level content filtering | Network-level blunt instrument; no nuance, no education, no conversation support |
| **Google Family Link** | App/screen time management | No content analysis; no safeguarding signals |
| **None** | Manosphere-specific early warning | ManoCatch is the **only product** with a manosphere taxonomy, cluster education, and conversation starters built specifically for this risk type |

**Core differentiator:** ManoCatch does not block content — it **informs and equips parents**. This is aligned with ISD and Educate Against Hate's evidence-based approach, and avoids the risk of driving radicalisation underground by making content inaccessible.

---

## 4. Stakeholder Communication Plan

### Stakeholder Map

| Stakeholder | Interest | Concern | What they need to know |
|---|---|---|---|
| **Parents (users)** | Protect their child; early warning | Privacy invasion; child trust damage | What ManoCatch monitors, how to use alerts, how to talk to their child |
| **Children (monitored)** | Autonomy, privacy | Surveillance, loss of trust | Age-appropriate: "this is a safety tool, not a spy tool" |
| **Schools / DSLs** | Statutory safeguarding duty | Liability, parent complaints, GDPR | How data is handled; what schools see vs. parents; opt-in only |
| **ISD / EAH (partners)** | Evidence-based safeguarding tools | Taxonomy accuracy; misuse risk | Taxonomy methodology; quarterly review process |
| **ICO** | GDPR / UK GDPR compliance | Child data processing, DPIA | Full DPIA; DPO appointment; processing basis |
| **Anthropic** | API usage compliance | Misuse of API | Terms of service compliance; DPA signed |
| **Investors / Grant funders** | ROI / social impact | Product-market fit; regulatory risk | Financial projections; risk mitigations; social value metrics |
| **Press / Media** | Public interest story | "Spyware" narrative risk | Mission framing: safeguarding, not surveillance |

---

### Communication Matrix

| Message | Audience | Owner | When | Channel |
|---|---|---|---|---|
| Product overview + privacy explanation | Parents | Founder | At onboarding | In-app welcome flow + email |
| "ManoCatch is active on this device" | Child | Parent (guided by ManoCatch) | At installation | Age-appropriate script provided by ManoCatch |
| Pilot invitation + consent form | Pilot families | Founder | Month 1 | Email + school letter |
| Safeguarding briefing | School DSLs | Founder | Month 2 | In-person meeting or Zoom |
| Taxonomy methodology brief | ISD / EAH | Founder | Month 1 | Document share + meeting |
| DPIA submission | ICO | DPO / Legal | Month 3 | ICO formal submission |
| Quarterly accuracy report | ISD / EAH partners | Founder | Quarterly from Month 3 | PDF report + meeting |
| Alert email | Individual parent | Automated (n8n) | On trigger | Styled HTML email |
| Grant application | DCMS / Nominet | Founder | Q2 Year 1 | Grant portal submission |
| Press release — launch | UK parenting + tech press | Founder / PR agency | Month 9 (Web Store launch) | Press release + embargo |
| Annual safeguarding impact report | All stakeholders | Founder | Year 1 close | Public PDF + charity partner distribution |

---

## 5. KPIs Per Phase

### Phase 1 — POC KPIs

| KPI | Target | Measurement |
|---|---|---|
| End-to-end pipeline functional | Yes | Manual test: alert fires, email received within 60 seconds |
| Classification accuracy (manual audit) | ≥80% correct tier on 50 test samples | Manual review of classification output vs. expected tier |
| Taxonomy coverage (26 clusters) | All 26 clusters triggerable | Test samples from each cluster |
| Email open rate (demo) | N/A — single user | — |

---

### Phase 2 — Pilot KPIs

| KPI | Target | Measurement |
|---|---|---|
| Pilot household recruitment | 50–150 families | Sign-up tracker |
| Parent email open rate (Tier 2+) | ≥70% within 48h | n8n execution log + email read receipt |
| Parent conversation initiation rate | ≥50% after Tier 2+ alert | Monthly survey (SurveyMonkey, 5 questions) |
| False positive rate (parent-reported) | ≤15% | Feedback button clicks / total alerts sent |
| False negative rate (pilot-reported) | ≤20% | Parents reporting missed content in survey |
| Data incidents | 0 | Incident log |
| NPS (pilot families) | ≥40 | End-of-pilot survey |
| Extension uninstall rate | ≤20% in 6 months | Chrome Web Store developer analytics (when listed) |

---

### Phase 3 — Launch KPIs

| KPI | Target | Measurement |
|---|---|---|
| Paying households (Month 14) | 1,500 (base) | Stripe MRR dashboard |
| Monthly churn rate | ≤2% | Stripe churn report |
| Chrome Web Store rating | ≥4.3 stars | Web Store developer console |
| Cost per acquisition (CPA) | ≤€15 | Marketing spend / new subscribers |
| Monthly Recurring Revenue (MRR) at Month 14 | ≥€7,485 (base) | Stripe |
| API cost per household per month | ≤€0.12 | Claude API usage / active households |
| ICO registration confirmed | Yes | ICO certificate |
| AI disclosure label compliance rate | 100% of alerts | QA audit of email template + report |

---

### Phase 4 — Expansion KPIs

| KPI | Target | Measurement |
|---|---|---|
| Total households (Year 3) | 10,000+ (all modules) | Stripe |
| Gambling Shield beta households | 500 by Month 20 | Stripe + beta sign-up list |
| Eating Disorder Shield counsellor approval | ≥3 school counsellors validate alert language | Qualitative sign-off |
| Annual Recurring Revenue (ARR) Year 3 | ≥€1.1M (base across all tiers) | Stripe |
| School licence contracts signed | ≥50 schools by Year 3 | CRM |
| Social value — radicalisation cases intercepted | 15–45 per 1,000 active users/year | ISD-validated methodology; annual impact report |

---

## 6. Commercialisation Model

### Model choice: **B2C SaaS product with B2B school licence tier**

ManoCatch Guardian is a **commercial product**, not an internal tool or consulting service. The rationale:

| Option considered | Why rejected |
|---|---|
| **Internal tool** | No user base; problem requires reach at household scale to generate impact |
| **Consulting service** | Non-scalable; founder-dependent; can't reach 10,000+ families without staff scaling |
| **One-time licence** | Taxonomy must update quarterly as manosphere language evolves — requires recurring relationship and revenue |
| **Open source / free** | Infrastructure and taxonomy maintenance costs require revenue; grant funding alone is insufficient at scale |
| **API / B2B only** | Parents, not platforms, are the primary buyer; B2C is the fastest path to proving product-market fit |

**Why SaaS specifically:**
The core value proposition — continuous monitoring + taxonomy updates — requires a recurring relationship with the family. A one-time purchase would leave parents with a degrading product as manosphere language evolves. Monthly or annual subscription aligns commercial model with product value delivery.

**Why also B2B (school licences):**
Schools are a force multiplier. A single DSL adoption decision deploys ManoCatch to hundreds of families simultaneously. School endorsement also reduces the "spy tool" perception risk, as parents trust school safeguarding recommendations. The B2B channel is lower volume but higher contract value and lower churn (schools renew annually on their safeguarding budget cycle).

**Mission alignment:**
The SaaS model allows cross-subsidisation: commercial revenue from direct-to-consumer subscribers funds free or subsidised access for charity partners and intervention programmes. This is the Bark model adapted for the UK safeguarding sector.

---

## 7. Phase 4 Expansion — Strategic Rationale

### Why these two verticals?

Both online gambling and eating disorder content share three properties with the manosphere problem:

1. **AI taxonomy-solvable** — the signal is linguistic and behavioural; Claude Haiku can classify it with a new taxonomy and the same pipeline
2. **Existing safeguarding gap** — no product on the market addresses either with real-time parental alerts and conversation support
3. **UK regulatory tailwind** — Online gambling advertising to under-18s is already restricted (BCAP Code); the UK Gambling Commission is tightening underage access rules. The NHS eating disorder waiting list crisis means CAMHS is under pressure to identify cases earlier

### Unified platform opportunity

A parent who buys ManoCatch for manosphere monitoring and then sees a Gambling Shield option has extremely high conversion likelihood — they've already self-selected as an engaged, safety-conscious parent. Expanding to two additional modules with the same architecture multiplies revenue per household at near-zero marginal infrastructure cost.

The unified **ManoCatch Shield** brand positions the product as the **comprehensive teen online safety platform for serious risks that content blockers miss** — a defensible category that separates it from Qustodio and Net Nanny permanently.

---

## 8. Risk Summary (Deployment-specific)

| Risk | Phase | Mitigation |
|---|---|---|
| Chrome Web Store rejection (privacy policy / child data) | Phase 3 | Engage CWS review team before submission; comply fully with Chrome Web Store Developer Program Policies for sensitive categories |
| Pilot family dropout (engagement fatigue) | Phase 2 | Keep pilot lightweight: 1 survey/month max; provide direct Founder contact for issues |
| Eating Disorder module causes harm (alert triggers confrontation) | Phase 4 | Clinical review of alert language by BEAT and school counsellors before any beta; no module launches without professional sign-off |
| Gambling module misses emerging platforms (crypto gambling, TikTok loot boxes) | Phase 4 | Quarterly taxonomy review covers gambling vertical; Gambling Commission maintains public list of licensed operators |
| Competitor launches manosphere module (Bark UK expansion) | Phase 3–4 | First-mover advantage + ISD partnership creates defensible taxonomy moat; conversation support UX is differentiator beyond classification alone |

---

*Document prepared: March 2026. Next review: Phase 2 close (Month 6).*
