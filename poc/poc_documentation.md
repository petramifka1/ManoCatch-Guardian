# POC Documentation — ManoCatch Guardian

---

## Tools Used and Why

| Tool | Role | Why chosen |
|---|---|---|
| **n8n (cloud)** | Workflow automation — receives alerts, builds HTML email, routes to Gmail | Self-hostable, supports code nodes for custom HTML generation, free tier sufficient for POC, exportable as JSON for submission |
| **Claude Haiku (Anthropic API)** | Text classification + vision classification | Fastest/cheapest Claude model; instruction-following good enough for zero-shot JSON classification; supports multimodal (image) input |
| **Chrome Extension (MV3)** | Content extraction + engagement detection in browser | Only way to observe browsing without a proxy; MV3 is the current standard (MV2 deprecated); runs locally — no data leaves the device except API calls |
| **chrome.storage.local** | On-device signal log | Keeps all browsing data on the child's device; no third-party database required for POC |
| **Gmail (via n8n)** | Alert delivery to parent | Universal — every parent has email; no app install required; HTML email supports full styled report |
| **Python (Pillow + urllib)** | Vision API end-to-end testing | Generated synthetic meme images to test the vision pipeline without needing a real browser session |

---

## What the POC Does — Step by Step

### Step 1 — Content extraction (content.js)

The content script runs on every page the child visits (`run_at: document_idle`). It performs three types of extraction:

**A. Text consumption (passive)**
Pulls the visible text from the page's semantic containers (`article`, `main`, `body`). Strips whitespace, caps at 3,000 characters to control token cost. Sends to background via `TEXT_SAMPLE` message with `source: 'consumed'`.

**B. Text production (active)**
Listens for `submit` events (form submissions) and `focusout` events on textareas/contenteditable elements. Captures what the child typed. Sends as `source: 'produced'` — a stronger signal than passive consumption.

**C. Image/meme sampling (POC)**
Triggers when page text is sparse (< 300 characters) but large images are present (≥ 200×150px). Collects up to 2 image URLs, excludes avatars/icons/logos. Sends `IMAGE_SAMPLE` message with image URLs.

**D. Engagement detection**
On a list of 12 flagged community domains (Reddit manosphere subs, incels.is, lookism.net, 4chan boards, etc.), listens for:
- Account registration form submissions → `account_created`
- Comment form submissions → `comment_submitted`
- Meaningful typing in comment boxes (40+ chars, SPA-aware via MutationObserver) → `comment_typing`
- Upvote button clicks → `upvote`
- YouTube comment box focus (while on any video) → `youtube_comment_focus`

Sends `ENGAGEMENT_SIGNAL` message.

Excluded domains (banking, medical, email, private messaging) are checked first — the script exits silently on these.

---

### Step 2 — AI classification (background.js)

The background service worker receives messages from content.js and routes them to the appropriate handler.

**Text classification (`handleTextSample`)**

Builds a structured prompt (`CLASSIFICATION_PROMPT`) with:
- 5 tier definitions (0–4) with keywords for each
- 26 named cluster tags
- Humor/irony detection instruction
- Return format: `{ tier, clusters, reason, confidence, keywords_detected, humor_detected }`

Sends to `claude-haiku-4-5-20251001` via `POST https://api.anthropic.com/v1/messages`. Max 300 output tokens. Parses the JSON response.

If `tier === 0`, the signal is discarded silently.
If `humor_detected === true`, the tier was already reduced by 1 inside the prompt (Claude handles this).

**Vision classification (`classifyImageWithClaude`)**

Sends a multimodal message: image URLs (type: `url`) + text prompt. Same tier/cluster taxonomy as text. Returns the same JSON structure with an additional `humor_detected` field to catch ironic memes.

**Engagement classification (`handleEngagementSignal`)**

Does not call Claude. Uses a deterministic tier map:
```
account_created    → Tier 4 (immediate)
comment_submitted  → Tier 3 (immediate, 4h cooldown per domain)
comment_typing     → Tier 2 (threshold logic)
upvote             → Tier 2 (threshold logic)
youtube_comment_focus → Tier 1 (digest)
```

---

### Step 3 — Signal logging and trigger evaluation

Every non-zero signal is appended to `signalLog` in `chrome.storage.local` (max 500 entries, FIFO).

**Trigger rules:**

| Tier | Threshold | Window | Alert type |
|---|---|---|---|
| 4 | 1 signal | Immediate | `IMMEDIATE` |
| 3 | 2 signals | 7 days | `THRESHOLD_TIER_3` |
| 2 | 3 signals | 14 days | `THRESHOLD_TIER_2` |
| 1 | Any | Weekly (alarm) | `WEEKLY_DIGEST_TIER_1` |

A per-tier cooldown prevents re-alerting within the same window once an alert has fired.

---

### Step 4 — Webhook payload to n8n

When a trigger fires, `sendAlert()` posts a JSON payload to the parent's configured n8n webhook URL:

```json
{
  "alert_type": "THRESHOLD_TIER_3",
  "tier": 3,
  "tier_label": "High",
  "community": "Extreme MGTOW / Incel-adjacent / Blackpill",
  "signal_count": 2,
  "triggering_signal": {
    "tier": 3,
    "clusters": ["incel_adjacent", "blackpill_entry"],
    "cluster_labels": ["Incel-Adjacent Content", "Blackpill (Entry)"],
    "reason": "...",
    "confidence": 0.91,
    "keywords": ["femoid", "blackpill"],
    "source": "consumed",
    "domain": "forums.red",
    "url": "https://forums.red/..."
  },
  "cluster_education": {
    "incel_adjacent": { "label": "...", "edu": "..." }
  },
  "recent_signals": [...],
  "alert_timestamp": "2026-03-30T12:00:00Z"
}
```

---

### Step 5 — n8n workflow processing

The n8n workflow (`n8n_manocatch_webhook.json`) has 10 nodes:

1. **Webhook** — receives POST at `/webhook/manocatch-alert`
2. **Parse Alert** — extracts `alert_type`, `tier`, `triggering_signal`, `cluster_education`, `cluster_summary`
3. **Build Report HTML** — JavaScript Code node (typeVersion 2) that constructs a full styled HTML email:
   - Tier-coloured header with alert type
   - "What was detected" plain-English explanation
   - Cluster education blocks (What this term means)
   - Pipeline context (radicalization pathway warning)
   - "What to say" conversation starters
   - ISD + Educate Against Hate resource links
   - Crisis hotline footer
4. **Weekly Digest?** — IF node routing digest vs threshold/immediate alerts
5. **Gmail — Tier 4** — sends immediate critical alert
6. **Gmail — Tier 3** — sends threshold alert
7. **Gmail — Weekly Digest** — sends digest summary

---

### Step 6 — Parent report (parent_report.html + report.js)

Opened from the extension popup via the "Open Parent Report" button (`chrome.tabs.create`).

Reads from `chrome.storage.local` → renders:
- Child name + colour-coded status pill (green/amber/red based on highest tier)
- 6-week SVG bar chart (total signals in indigo, Tier 3–4 in coral)
- Tier stat cards (5 columns including engagement count)
- Engagement alert banner (shown when participation signals exist)
- Full signal log with **3-layer cards**:
  1. **What happened** — plain English, keywords
  2. **Why this matters** — cluster education + pipeline context
  3. **What to say** — numbered conversation starters + timing tip
- Standalone conversation guide (6 questions, tagged by purpose)

---

## What AI Capability Is Demonstrated

### 1. Zero-shot text classification
Claude Haiku classifies arbitrary webpage text against a 4-tier, 26-cluster taxonomy **without any fine-tuning or labelled training data**. The prompt alone defines the classification schema. This demonstrates the practical value of large language models for domain-specific classification tasks where labelled datasets don't exist.

### 2. Multimodal classification (Vision POC)
The same model classifies images and memes alongside text, detecting manosphere content in visual formats. This demonstrates that modern multimodal LLMs can handle content that would defeat keyword-based systems.

### 3. Humor/irony detection
The classifier detects when manosphere language is presented ironically or humorously, reducing the tier but still logging the signal. This is a non-trivial NLP task that rule-based systems cannot perform.

### 4. Structured JSON output
The model returns structured JSON with confidence scores, cluster tags, and plain-English explanations in a single pass. This demonstrates instruction-following for downstream automation.

### 5. AI-driven parent communication
The `reason` field from the classifier (plain English) flows directly into the parent email and report. Parents receive AI-generated explanations written for a non-expert audience — not raw model output.

---

## Known Limitations vs a Production System

| Limitation | Impact | Production solution |
|---|---|---|
| **API key stored in chrome.storage.local** | If the extension is inspected, the key is accessible | Use a backend proxy; never expose API keys client-side |
| **chrome.storage.local is device-locked** | Parent on a different device cannot see the report | Backend database with authenticated parent dashboard |
| **No cross-device / mobile coverage** | Mobile browsing (Safari, Chrome mobile) not monitored | Mobile agent (AppShield concept) or router-level DNS |
| **No authentication on webhook URL** | Anyone who knows the webhook URL can send fake alerts | Add HMAC signature validation in n8n |
| **Vision API uses public image URLs** | Cross-origin protected images (data URIs) fail | Base64 encode images in content.js before sending |
| **SPA comment submission inferred, not confirmed** | MutationObserver heuristic may miss some Reddit posts | XHR/fetch intercept or platform-specific DOM selectors |
| **n8n free tier rate limits** | Workflow may queue under high volume | Self-hosted n8n or paid tier |
| **No taxonomy updates** | Manosphere language evolves; clusters may go stale | Scheduled re-evaluation with ISD advisory input |
| **Single child profile** | Extension only monitors one browser | Multi-profile support with child name per-device |
| **No consent UI for child** | Child is not informed of monitoring | Age-appropriate disclosure mechanism |
| **Haiku accuracy on niche jargon** | Some obscure slang may be missed or mis-tiered | Fine-tune or few-shot with labelled incel/manosphere examples |

---

## How to Reproduce / Run It Yourself

### Prerequisites

- Google Chrome (or Chromium-based browser)
- Anthropic API key (Claude Haiku access) — [console.anthropic.com](https://console.anthropic.com)
- n8n account — [n8n.io](https://n8n.io) (free cloud tier sufficient)
- Gmail account connected to n8n

### Step 1 — Load the extension

1. Open Chrome → `chrome://extensions/`
2. Enable **Developer mode** (top right toggle)
3. Click **Load unpacked**
4. Select the `/ManoCatch/` folder
5. The ManoCatch Guardian icon should appear in your toolbar

### Step 2 — Import the n8n workflow

1. Log in to your n8n instance
2. Go to **Workflows → Import**
3. Upload `n8n_manocatch_webhook.json`
4. Open the workflow and update the **Gmail nodes** with your own Gmail credentials
5. **Activate** the workflow
6. Copy the webhook URL from the **Webhook node** (format: `https://[your-instance].app.n8n.cloud/webhook/manocatch-alert`)

### Step 3 — Configure the extension

1. Click the ManoCatch Guardian icon in your toolbar
2. Go to the **Settings** tab
3. Paste your **Claude API key** (`sk-ant-…`)
4. Paste your **n8n webhook URL**
5. Click **Save settings** — the status dot should turn green

### Step 4 — Trigger a test alert

**Option A — Browse to test content**
Visit any page with manosphere-adjacent text. The extension will sample and classify automatically.

**Option B — Use the vision test page**
Open `test_vision.html` in your browser. This page has sparse text and a large placeholder image, which triggers the image sampling pipeline.

**Option C — Direct API test**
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
      "reason": "Test alert — incel-adjacent language detected.",
      "confidence": 0.91,
      "keywords": ["blackpill"],
      "source": "consumed",
      "domain": "test.com",
      "url": "https://test.com"
    },
    "cluster_education": {
      "incel_adjacent": {
        "label": "Incel-Adjacent Content",
        "edu": "Content from or referencing incel communities."
      }
    },
    "alert_timestamp": "2026-03-30T12:00:00Z"
  }'
```

You should receive a styled HTML email within 30 seconds.

### Step 5 — View the parent report

1. Click the ManoCatch Guardian icon
2. In the **Overview** tab, click **📋 Open Parent Report**
3. The report opens in a new tab showing all logged signals, the trend chart, and conversation starters

### File reference

| File | Purpose |
|---|---|
| `manifest.json` | Chrome extension manifest (MV3) |
| `content.js` | Content script: text/image/engagement extraction |
| `background.js` | Service worker: Claude API classification + trigger logic |
| `popup.html` / `popup.js` | Extension popup: overview, alerts, settings |
| `parent_report.html` | Standalone parent dashboard (HTML/CSS) |
| `report.js` | Report data rendering, chart, signal cards |
| `n8n_manocatch_webhook.json` | n8n workflow export (import directly into n8n) |
| `test_vision.html` | Synthetic test page for vision API POC |

---

## Demo Recording

> **Link:** *(add Loom / YouTube unlisted / Google Drive link here)*

**Duration:** 3–4 minutes

The demo covers:
1. Loading the unpacked extension in Chrome (`chrome://extensions/` → Load unpacked)
2. Configuring API key + webhook URL in the Settings tab
3. Visiting a test page — observing the classification in the Chrome service worker console
4. Watching the n8n workflow execute in real-time (Executions view)
5. Receiving the styled HTML email alert in Gmail
6. Opening the Parent Report — walking through trend chart, signal cards (3 layers), conversation guide

The full n8n workflow is exported as `poc_workflow.json` in this folder — import directly into n8n to inspect or re-run the workflow.
5. Opening the parent report and walking through signal cards, trend chart, and conversation starters
