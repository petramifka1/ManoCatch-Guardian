# MVP Documentation — ManoCatch Guardian

---

## What This Is

ManoCatch Guardian is a Chrome browser extension that detects manosphere radicalisation content in a teenager's browser in real time, alerts their parent with a plain-English explanation, and gives the parent conversation starters to talk to their child.

This is a fully working MVP. Every component is live — the AI classifies real content, the alerts fire, the parent report renders real data.

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     CHILD'S BROWSER                         │
│                                                             │
│  ┌─────────────────┐    chrome.runtime.sendMessage()        │
│  │  content.js     │ ─────────────────────────────────────► │
│  │                 │                                        │
│  │ • Page text     │  ┌──────────────────────────────────┐  │
│  │   extraction    │  │       background.js              │  │
│  │ • Typed text    │  │   (Service Worker)               │  │
│  │   capture       │  │                                  │  │
│  │ • Image URL     │  │  ┌──────────────────────────┐    │  │
│  │   sampling      │  │  │   Claude Haiku API       │    │  │
│  │ • Engagement    │  │  │   (Anthropic — HTTPS)    │    │  │
│  │   detection     │  │  │                          │    │  │
│  └─────────────────┘  │  │  Text classification     │    │  │
│                        │  │  Vision classification   │    │  │
│  ┌─────────────────┐  │  │  Returns: tier, clusters,│    │  │
│  │ chrome.storage  │  │  │  reason, confidence      │    │  │
│  │ .local          │◄─┤  └──────────────────────────┘    │  │
│  │                 │  │                                  │  │
│  │ Signal log      │  │  Trigger engine                  │  │
│  │ (on-device)     │  │  • Tier 4: immediate             │  │
│  │                 │  │  • Tier 3: 2 signals / 7 days    │  │
│  └────────┬────────┘  │  • Tier 2: 3 signals / 14 days   │  │
│           │            │  • Tier 1: weekly digest         │  │
│  ┌────────▼────────┐  └──────────────┬───────────────────┘  │
│  │parent_report    │                 │ POST webhook           │
│  │.html + report.js│                 │ (HTTPS)               │
│  │                 │                 │                       │
│  │ Trend chart     │                 │                       │
│  │ Signal cards    │                 │                       │
│  │ Conv. guide     │                 │                       │
│  └─────────────────┘                 │                       │
└─────────────────────────────────────┼───────────────────────┘
                                       │
                                       ▼
                        ┌─────────────────────────────┐
                        │     n8n CLOUD WORKFLOW       │
                        │                             │
                        │  1. Webhook receiver        │
                        │  2. Parse Alert node        │
                        │  3. Build Report HTML       │
                        │  4. Weekly Digest? router   │
                        │  5. Gmail — Tier 4          │
                        │  6. Gmail — Tier 3          │
                        │  7. Gmail — Weekly Digest   │
                        └──────────────┬──────────────┘
                                       │
                                       ▼
                              PARENT'S EMAIL INBOX
                        ┌─────────────────────────────┐
                        │  Styled HTML alert email:   │
                        │  • What was detected        │
                        │  • Why it matters           │
                        │  • What to say              │
                        │  • ISD + EAH resources      │
                        └─────────────────────────────┘
```

### Data flow summary

| Step | Data | Stays on device? |
|---|---|---|
| Page text → background.js | Raw page text | Yes (in memory only, not stored) |
| Text → Claude API | Up to 2,000 chars of page text | No — sent to Anthropic (HTTPS) |
| Classification result | `{ tier, clusters, reason, confidence }` | Yes — stored in chrome.storage.local |
| Alert payload → n8n | Domain, tier, clusters, reason, timestamp | No — sent to n8n (HTTPS) |
| Email | Domain, classification, conversation starters | No — delivered to parent inbox |
| Signal log | Full history of non-zero signals | Yes — chrome.storage.local only |

---

## How It Extends the POC

The MVP is built on top of the POC. Here is what was added or hardened beyond the initial proof of concept:

| Feature | POC | MVP |
|---|---|---|
| Text classification | ✅ | ✅ Same — stable |
| Vision / meme classification | ✅ Basic | ✅ With page context passed alongside images |
| Engagement detection | ✅ | ✅ With per-domain 4h cooldown to prevent alert spam |
| Trigger rules (threshold + window) | ✅ | ✅ With per-tier cooldown preventing repeat alerts in same window |
| Weekly digest (chrome.alarm) | ✅ | ✅ Persists across browser restarts via `onStartup` listener |
| Parent report dashboard | Basic | Full — 6-week SVG chart, 3-layer signal cards, engagement banner, conversation guide |
| Email alert design | Plain | Fully styled HTML — hero, tier badge, 3-section layout, ISD/EAH resource cards, crisis footer |
| Google Sheets logging | ❌ | ✅ n8n workflow appends every alert to a Google Sheet (audit trail) |
| SPA navigation re-sampling | ❌ | ✅ MutationObserver re-triggers on URL change |
| AI disclosure label | ❌ | ✅ "AI-generated assessment" label in email footer |
| Error handling | Minimal | Graceful — all API calls wrapped in try/catch with silent fallback |

---

## Core AI Capability

### What the AI does

Claude Haiku (`claude-haiku-4-5-20251001`) performs **zero-shot multi-label classification** against a prompt-defined taxonomy. No fine-tuning, no labelled training data — the classification schema lives entirely in the prompt.

Every page visit produces a structured JSON response:

```json
{
  "tier": 3,
  "clusters": ["incel_adjacent", "blackpill_entry"],
  "reason": "Content uses incel-specific terminology (femoid, blackpill) and frames male rejection as a deterministic life outcome.",
  "confidence": 0.91,
  "keywords_detected": ["femoid", "blackpill", "its over"],
  "humor_detected": false
}
```

### Three classification modes

**1. Text classification**
Runs on every page. Extracts visible text from `article`, `main`, or `body` elements. Caps at 2,000 characters to control token cost. Detects both passively consumed content and text the child types.

**2. Vision / multimodal classification**
Fires when a page has sparse text (< 300 chars) but large images (≥ 200×150px). Sends image URLs directly to Claude's vision API. The surrounding page text is included as context to help distinguish ironic memes from earnest content.

**3. Engagement escalation (rule-based, no AI call)**
When a child actively participates on a flagged community site, the tier is elevated deterministically — no API call needed:

| Action | Tier |
|---|---|
| YouTube comment box opened | Tier 1 |
| Typing in a comment box (40+ chars) | Tier 2 |
| Upvoting content | Tier 2 |
| Posting a comment | Tier 3 — immediate alert |
| Creating an account | Tier 4 — immediate alert |

### Humor and irony detection

The classifier is explicitly instructed to detect ironic or meme use of manosphere language. If `humor_detected: true`, the tier is reduced by 1 in the model's output — but the signal is still logged. This is intentional: the "just joking" pipeline is a documented normalisation pathway, not a false positive.

---

## Setup and Installation

### Prerequisites

| Requirement | Where to get it |
|---|---|
| Google Chrome (or Chromium) | Already installed |
| Anthropic API key | console.anthropic.com |
| n8n account (free cloud tier) | n8n.io |
| Gmail account for alerts | Already have one |

### Step 1 — Load the extension

1. Open Chrome → navigate to `chrome://extensions/`
2. Enable **Developer mode** (toggle, top right)
3. Click **Load unpacked**
4. Select the `/mvp/` folder from this repository
5. The ManoCatch Guardian shield icon appears in your Chrome toolbar

### Step 2 — Set up the n8n workflow

1. Log in to your n8n instance at [n8n.io](https://n8n.io)
2. Go to **Workflows → Import from file**
3. Upload `n8n_manocatch_webhook.json` (found in `/mvp/`)
4. Open the imported workflow
5. Click each **Gmail node** and connect your Gmail account via OAuth
6. Click **Activate** (toggle, top right of workflow canvas)
7. Click the **Webhook node** → copy the webhook URL
   - Format: `https://[your-instance].app.n8n.cloud/webhook/manocatch-alert`

### Step 3 — Configure the extension

1. Click the ManoCatch Guardian icon in your Chrome toolbar
2. Go to the **Settings** tab
3. Paste your **Claude API key** (starts with `sk-ant-`)
4. Paste your **n8n webhook URL**
5. Enter the **parent email address** where alerts should be delivered
6. Click **Save** — the status indicator turns green

### Step 4 — Verify it works

Fire a test alert with curl:

```bash
curl -X POST https://[your-n8n-instance].app.n8n.cloud/webhook/manocatch-alert \
  -H "Content-Type: application/json" \
  -d '{
    "alert_type": "THRESHOLD_TIER_3",
    "tier": 3,
    "tier_label": "High",
    "signal_count": 2,
    "triggering_signal": {
      "clusters": ["incel_adjacent", "blackpill_entry"],
      "cluster_labels": ["Incel-Adjacent Content", "Blackpill (Entry)"],
      "reason": "Test alert — content referencing incel ideology detected.",
      "confidence": 0.91,
      "keywords": ["blackpill", "femoid"],
      "source": "consumed",
      "domain": "test.com",
      "url": "https://test.com/test-page"
    },
    "cluster_education": {
      "incel_adjacent": {
        "label": "Incel-Adjacent Content",
        "edu": "Content from communities built around involuntary celibacy, framing rejection as injustice."
      }
    },
    "alert_timestamp": "2026-03-31T12:00:00Z"
  }'
```

You should receive the styled HTML email within 30 seconds.

### Step 5 — View the parent report

1. Click the ManoCatch Guardian icon → **Overview** tab
2. Click **Open Parent Report**
3. The dashboard opens in a new tab showing the 6-week trend chart, signal cards, and conversation guide

---

## Environment Variables / Configuration

ManoCatch Guardian stores configuration in `chrome.storage.local` — there is no `.env` file because Chrome extensions do not have a server process.

The equivalent of a `.env.example` for this project is:

```
# ManoCatch Guardian — required configuration
# Set these via the extension Settings tab (not in code)

CLAUDE_API_KEY=sk-ant-...          # Anthropic API key (console.anthropic.com)
N8N_WEBHOOK_URL=https://...        # n8n webhook URL (from Webhook node in workflow)
PARENT_EMAIL=parent@example.com    # Email address to receive alerts
```

**Security note:** In the POC and MVP, the API key is stored in `chrome.storage.local`. This is accessible via Chrome DevTools on the device. The production fix is a backend proxy — see Known Limitations below.

---

## File Reference

| File | Purpose |
|---|---|
| `manifest.json` | Chrome MV3 extension configuration — permissions, content scripts, service worker |
| `content.js` | Content script — runs on every page; extracts text, images, and engagement signals |
| `background.js` | Service worker — classification pipeline, signal logging, trigger rules, webhook dispatch |
| `popup.html` | Extension popup markup — Overview, Alerts, and Settings tabs |
| `popup.js` | Popup logic — renders stats, alert list, settings form |
| `parent_report.html` | Standalone parent dashboard — trend chart, signal cards, conversation guide |
| `report.js` | Report rendering logic — reads chrome.storage.local, builds chart and cards |
| `n8n_manocatch_webhook.json` | n8n workflow export — import directly into n8n to reproduce the alert pipeline |
| `icons/` | Extension icons at 16px, 48px, 128px |

---

## Error Handling

| Failure scenario | How the system handles it |
|---|---|
| **API key not configured** | `handleTextSample` / `handleImageSample` exit silently — no crash, no alert |
| **Claude API error (non-200)** | `try/catch` around all API calls; logs warning to console; returns without crashing |
| **Claude returns malformed JSON** | `JSON.parse` wrapped in try/catch; logs warning; discards result — no alert fired |
| **n8n webhook unreachable** | `sendAlert` logs error to console; signal is already saved to local log — data not lost |
| **No signals in log (parent report)** | `report.js` renders an empty-state message — no crash, no blank screen |
| **Extension on excluded domain** | `content.js` exits immediately with no monitoring, no messages sent |
| **SPA navigation mid-session** | MutationObserver detects URL change; re-checks exclusion list before re-sampling |
| **Weekly digest with no Tier 1 signals** | `sendWeeklyDigest` checks queue length; exits silently if nothing to report |
| **Vision API with cross-origin protected image** | `classifyImageWithClaude` fails gracefully; logs warning; no alert fired |

---

## Known Limitations & What Production Would Need

| Limitation | Impact | Production solution |
|---|---|---|
| **API key stored in chrome.storage.local** | Key visible via DevTools on the child's device | Backend proxy — extension sends text to your own API, which calls Anthropic. Key never on client. |
| **No authentication on webhook URL** | Anyone with the URL can post fake alerts to the parent | HMAC-SHA256 signature validation on the n8n webhook receiver |
| **All data on single device** | Parent cannot see report from another device; child could delete extension | Authenticated cloud backend with parent-only dashboard |
| **No mobile coverage** | Teens browse heavily on mobile (Safari, Chrome iOS) — not monitored | Mobile companion (iOS Content Blocker or router-level DNS monitoring) |
| **Vision API uses public image URLs** | Images behind auth (e.g. logged-in Reddit) may fail to load | Base64-encode images in content.js before sending |
| **No consent UI** | GDPR requires explicit parental consent before processing begins | Onboarding flow with consent recording |
| **Single child profile** | One browser = one child; families with multiple children need multiple installs | Multi-profile support with per-child signal logs |
| **Taxonomy does not auto-update** | Manosphere language evolves; new slang may not be caught | Quarterly taxonomy reviews with ISD input; taxonomy versioning |
| **No HMAC on webhook** | Fake alert payloads can be injected | HMAC-SHA256 signature in both extension and n8n |
| **n8n free tier rate limits** | Executions may queue under high volume | Self-hosted n8n or paid cloud tier |

---

## How to Run Without a Real Child's Browser

For demo and testing without needing to browse manosphere content:

**Option A — Direct webhook test (curl)**
See Step 4 above. Fires a Tier 3 alert directly into the n8n workflow.

**Option B — Vision test page**
Open `test_vision.html` in Chrome with the extension loaded. The page has sparse text and a large placeholder image — triggers the image sampling pipeline.

**Option C — Inject test data into the parent report**
Open Chrome DevTools (F12) on any page → Console → paste:

```javascript
chrome.storage.local.set({
  signalLog: [
    {
      id: "demo1",
      tier: 3,
      clusters: ["incel_adjacent", "blackpill_entry"],
      reason: "Content references incel ideology using blackpill terminology and frames male rejection as biologically determined.",
      confidence: 0.91,
      keywords: ["blackpill", "femoid", "its over"],
      source: "consumed",
      domain: "forums.red",
      url: "https://forums.red/t/example",
      timestamp: new Date(Date.now() - 86400000).toISOString()
    },
    {
      id: "demo2",
      tier: 2,
      clusters: ["red_pill", "hypergamy"],
      reason: "Red Pill content presenting hypergamy theory as biological fact.",
      confidence: 0.84,
      keywords: ["hypergamy", "the wall", "SMV"],
      source: "consumed",
      domain: "theredpill.win",
      url: "https://theredpill.win/post/example",
      timestamp: new Date(Date.now() - 172800000).toISOString()
    }
  ]
}, () => console.log("Test data injected — open Parent Report"));
```

Then open the Parent Report from the extension popup.

---

## Accepted Approach

This MVP uses the **"fully automated no-code pipeline with live data integration"** approach as listed in the submission criteria.

- Chrome extension handles all browser-side logic (no Python runtime required)
- Claude Haiku handles AI classification (live API calls, not mocked)
- n8n handles workflow orchestration, email delivery, and Google Sheets logging
- No server to deploy — the extension installs in Chrome in under 60 seconds

---

*MVP built March 2026. See `README.md` for investor-facing overview. See `../poc/poc_documentation.md` for detailed technical walkthrough.*
