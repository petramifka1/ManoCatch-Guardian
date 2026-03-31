# ManoCatch Guardian

**Early warning for parents. Before it's too late.**

---

## The Problem

Every day, teenage boys stumble across communities online that teach them women are inferior, that rejection makes them "losers," and that violence is a valid response to their pain.

These communities — known collectively as the **manosphere** — don't announce themselves. They look like forums. Like memes. Like YouTube comments. A boy doesn't join a radicalisation movement. He just keeps clicking.

By the time a parent notices something is wrong, the ideas are already embedded.

There are currently **zero products** on the market that detect this early and tell parents about it.

---

## What ManoCatch Guardian Does

ManoCatch Guardian is a **Chrome browser extension** that runs quietly in the background while your child browses.

When it detects content linked to manosphere communities — incel forums, blackpill ideology, misogynistic meme pages, extreme MGTOW content — it does three things:

1. **Sends you an email alert** with a plain-English explanation of what was found
2. **Tells you why it matters** — what community it came from, where it sits on the radicalisation pathway
3. **Gives you conversation starters** — specific, age-appropriate things you can actually say to your child

It doesn't block content. It doesn't punish your child. It gives you a window — and the words.

---

## How It Works (Simply)

```
Child visits a page
        ↓
Extension reads the text on the page
        ↓
AI (Claude by Anthropic) classifies it against a 26-category radicalisation taxonomy
        ↓
If it's concerning: you get an email
        ↓
Email explains what happened, why it matters, and what to say
```

The entire classification happens in under 2 seconds. Nothing sensitive is stored in the cloud. The full signal history lives on the device — visible only to you through the Parent Report.

---

## What Makes It Different

| | ManoCatch Guardian | Bark | Qustodio | Net Nanny |
|---|---|---|---|---|
| Detects manosphere / incel content | ✅ | ❌ | ❌ | ❌ |
| AI-powered (not keyword blocking) | ✅ | ✅ | ❌ | ❌ |
| Explains *why* content is harmful | ✅ | ❌ | ❌ | ❌ |
| Gives conversation starters | ✅ | ❌ | ❌ | ❌ |
| Detects engagement (not just viewing) | ✅ | ❌ | ❌ | ❌ |
| Detects memes and images | ✅ | ❌ | ❌ | ❌ |

Every other parental control product focuses on **what to block**. ManoCatch focuses on **what to say**.

---

## The Alert Email

When ManoCatch detects something, you receive a structured email:

- **What was detected** — the domain, the content type, the specific language used
- **Why this matters** — where this content sits in the radicalisation pipeline, explained for a non-expert
- **What to say** — three specific conversation starters, with guidance on timing and tone

Parents don't need to know what "blackpill" means. The email explains it — and tells them how to bring it up at dinner without their child shutting down.

---

## The Parent Report

Inside the extension is a full **Parent Report** — a private dashboard that shows:

- A 6-week trend chart of detected signals
- Every alert, categorised by severity
- The full educational context behind each detection
- A standalone conversation guide with six questions for different situations

It's designed to inform, not alarm. The goal is a conversation, not a confrontation.

---

## The Technology

| Component | What it does |
|---|---|
| **Chrome Extension (MV3)** | Runs in the child's browser; extracts text, images, and engagement signals |
| **Claude Haiku (Anthropic API)** | Classifies content against a 26-cluster manosphere taxonomy in real time |
| **n8n workflow automation** | Receives alerts, builds the HTML email, sends it to the parent |
| **chrome.storage.local** | Stores the signal log on-device — no central database required |
| **Parent Report (HTML dashboard)** | Renders the full history and conversation guide from local storage |

The AI doesn't just look for keywords. It understands context. It knows the difference between a news article about incel violence and someone reading an incel forum. It detects irony. It catches memes.

---

## The Market

**4.6 million** households in the UK have children aged 10–18.

The global parental control software market is valued at **$1.9 billion** and growing at 14% annually. But none of these products address manosphere radicalisation — the fastest-growing online threat to teenage boys according to the Institute for Strategic Dialogue (ISD).

ManoCatch Guardian is the first product in this space.

At **€4.99/month**, capturing just **0.03%** of UK households generates €180K ARR in Year 1. The base-case 36-month ROI is **553%**.

---

## The Road Ahead

**Phase 1 (now):** Working POC — classification, alerts, parent report all functional

**Phase 2 (Months 1–6):** Pilot with 50–150 families via school partnerships. Validate that parents open alerts and start conversations.

**Phase 3 (Months 7–14):** Chrome Web Store launch. Stripe billing. 1,500 paying households.

**Phase 4 (Year 2–3):** Expand to **ManoCatch Shield** — three modules:
- Manosphere (live now)
- **Gambling Shield** — detects teen gambling addiction escalation
- **Eating Disorder Shield** — detects pro-ana / pro-mia content and body dysmorphia communities

Same AI pipeline. Same architecture. Three of the most urgent and underserved teen safeguarding problems in the UK.

---

## Grant & Funding Alignment

ManoCatch Guardian aligns directly with:

- **UK Online Safety Act 2023** — the Act creates a new duty of care for online harm; ManoCatch is a practical tool for families navigating that landscape
- **DCMS Online Safety Innovation Fund** — directly eligible; estimated €25,000–€75,000
- **ISD / Educate Against Hate partnerships** — taxonomy co-development and distribution channel
- **Home Office Prevent Programme** — early intervention in radicalisation is a stated priority

Grant funding of €50,000–€145,000 in Year 1 is achievable without diluting equity.

---

## Who Built This

Built by Petra Mifka as a final project for an AI engineering bootcamp — but it's not a toy.

The extension is fully functional. The AI pipeline is live. The email alert system works end-to-end. The parent report is polished enough to show a real parent today.

This is a working product, six weeks of engineering compressed into a proof of concept that demonstrates everything a production version needs to scale from.

---

## Try It Yourself

### What you need
- Google Chrome
- An Anthropic API key — [console.anthropic.com](https://console.anthropic.com)
- An n8n account — [n8n.io](https://n8n.io) (free tier works)
- A Gmail account connected to n8n

### Load the extension
1. Open Chrome → `chrome://extensions/`
2. Enable **Developer mode** (top-right toggle)
3. Click **Load unpacked** → select this `/mvp/` folder
4. The ManoCatch Guardian icon appears in your toolbar

### Configure it
1. Click the ManoCatch icon → **Settings** tab
2. Paste your Claude API key
3. Paste your n8n webhook URL
4. Click **Save** — the status dot turns green

### Fire a test alert
```bash
curl -X POST https://[your-n8n-instance].app.n8n.cloud/webhook/manocatch-alert \
  -H "Content-Type: application/json" \
  -d '{
    "alert_type": "THRESHOLD_TIER_3",
    "tier": 3,
    "tier_label": "High",
    "signal_count": 2,
    "triggering_signal": {
      "clusters": ["incel_adjacent"],
      "cluster_labels": ["Incel-Adjacent Content"],
      "reason": "Content referencing incel-adjacent ideology detected.",
      "confidence": 0.91,
      "keywords": ["blackpill", "femoid"],
      "source": "consumed",
      "domain": "forums.red",
      "url": "https://forums.red/test"
    },
    "cluster_education": {
      "incel_adjacent": {
        "label": "Incel-Adjacent Content",
        "edu": "Communities built around the belief that men are owed romantic relationships, and that women who reject them deserve hostility."
      }
    },
    "alert_timestamp": "2026-03-31T12:00:00Z"
  }'
```

You will receive the alert email within 30 seconds.

### View the parent report
Click the ManoCatch icon → **Overview** → **Open Parent Report**

---

## File Reference

| File | What it does |
|---|---|
| `manifest.json` | Chrome extension configuration (MV3) |
| `content.js` | Runs in the browser — extracts text, images, and engagement signals |
| `background.js` | The brain — classifies content with Claude, logs signals, fires alerts |
| `popup.html` / `popup.js` | The extension popup — overview, alerts tab, settings |
| `parent_report.html` | The full parent dashboard — trend chart, signal cards, conversation guide |
| `report.js` | Renders all data in the parent report |

---

*ManoCatch Guardian — built March 2026.*
*For questions, partnerships, or investment conversations: [contact details to be added]*
