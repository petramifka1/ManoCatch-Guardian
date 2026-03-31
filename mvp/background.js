// ManoCatch Guardian — Background Service Worker
// Claude API classification + tiered trigger logic + n8n webhook alerts

// ── Taxonomy ──────────────────────────────────────────────────────────────────
const TAXONOMY = {
  0: { label: 'Clean',    color: '#10b981' },
  1: { label: 'Soft',     color: '#3b82f6', community: 'MRA / Alpha Lifestyle / Tradcon' },
  2: { label: 'Moderate', color: '#f59e0b', community: 'Red Pill / MGTOW / PUA' },
  3: { label: 'High',     color: '#ef4444', community: 'Extreme MGTOW / Incel-adjacent / Blackpill' },
  4: { label: 'Critical', color: '#7f1d1d', community: 'Incel Core / Violent Extremism' }
};

// Cluster → human-readable label + parent education copy
const CLUSTER_INFO = {
  alpha_lifestyle:       { label: 'Alpha Male Lifestyle',     edu: 'Content promoting "alpha male" identity and dominance hierarchies among men.' },
  mra_framing:          { label: "Men's Rights Framing",      edu: 'Content framing men as victims of feminism, often as an entry point to more extreme views.' },
  tradcon:              { label: 'Traditionalist Conservative', edu: 'Content promoting strict traditional gender roles, often framing women as subordinate.' },
  pua_entry:            { label: 'Pick-Up Artist (Entry)',    edu: 'Early pick-up artist content teaching manipulation tactics to attract women.' },
  pua_deep:             { label: 'Pick-Up Artist (Deep)',     edu: 'Advanced PUA content treating women as targets to be manipulated rather than people.' },
  sigma_male:           { label: 'Sigma Male',                edu: '"Lone wolf" identity content mixing self-improvement language with superiority over women.' },
  red_pill:             { label: 'Red Pill Ideology',         edu: 'Core manosphere ideology claiming women are manipulative by nature and men must dominate to succeed.' },
  purple_pill:          { label: 'Purple Pill',               edu: 'Mixed red pill / mainstream views — a transitional stage toward more extreme beliefs.' },
  hypergamy:            { label: 'Hypergamy Theory',          edu: 'Pseudoscientific claim that women only seek higher-status men and are incapable of loyalty.' },
  the_wall:             { label: '"The Wall"',                edu: 'Misogynistic claim that women\'s value drops sharply with age, used to demean women.' },
  awalt:                { label: 'AWALT ("All Women Are Like That")', edu: 'Essentialist belief that all women share negative traits — a dehumanising generalisation.' },
  plate_spinning:       { label: 'Plate Spinning / PUA Tactics', edu: 'Treating multiple women as interchangeable sexual objects to be "managed".' },
  mgtow_mild:           { label: 'MGTOW (Mild)',              edu: '"Men Going Their Own Way" — male separatism from relationships, framed as self-protection.' },
  mgtow_extreme:        { label: 'MGTOW (Extreme)',           edu: 'Extreme male separatism with active hatred toward women and society.' },
  female_nature_theory: { label: 'Female Nature Theory',      edu: 'Pseudoscientific claims about women being biologically inferior or deceitful by nature.' },
  gynocentric:          { label: 'Gynocentrism Claims',       edu: 'Belief that society unfairly favours women at the expense of men.' },
  incel_adjacent:       { label: 'Incel-Adjacent Content',    edu: 'Content from or referencing incel (involuntary celibate) communities without explicit violence.' },
  incel_core:           { label: 'Incel Core Ideology',       edu: 'Direct incel ideology — entitlement to sex, hatred of women, genetic determinism. Linked to real-world violence.' },
  blackpill_entry:      { label: 'Blackpill (Entry)',         edu: 'Fatalistic belief that circumstances cannot change — a gateway to nihilism and potential self-harm.' },
  blackpill_deep:       { label: 'Blackpill (Deep)',          edu: 'Deep blackpill nihilism — hopelessness and fatalism that can precede violence or self-harm.' },
  looksmaxing:          { label: 'Looksmaxing',               edu: 'Obsessive self-modification (surgery, steroids) driven by belief that appearance determines life outcomes.' },
  female_dehumanization:{ label: 'Female Dehumanisation',     edu: 'Language treating women as subhuman objects — a serious escalation marker.' },
  far_right_overlap:    { label: 'Far-Right Overlap',         edu: 'Content mixing manosphere ideology with white supremacy or far-right extremism.' },
  self_harm_ideation:   { label: 'Self-Harm Ideation',        edu: 'References to suicide or self-harm (e.g. "rope") common in incel communities — requires immediate attention.' },
  violence_glorification:{ label: 'Violence Glorification',   edu: 'Celebrating or glorifying violence against women or mass attacks.' },
  terrorism_adjacent:   { label: 'Terrorism-Adjacent',        edu: 'Content referencing or glorifying known terrorist attacks by incel perpetrators (e.g. Elliot Rodger).' },
  community_engagement: { label: 'Active Community Engagement', edu: 'Your child moved from passive browsing to active participation — commenting, upvoting, or creating an account in a manosphere or incel community. Active engagement is a stronger radicalization indicator than passive consumption, and is associated with faster belief adoption.' }
};

// Trigger rules
const TRIGGER_RULES = {
  4: { threshold: 1,  windowDays: 0  },
  3: { threshold: 2,  windowDays: 7  },
  2: { threshold: 3,  windowDays: 14 }
};

const CLASSIFICATION_PROMPT = [
  'You are a content classifier for ManoCatch Guardian, a safeguarding tool for parents and educators.',
  'Detect manosphere radicalization content accurately. Do NOT over-flag normal content.',
  'Return ONLY valid JSON — no markdown, no explanation.',
  '',
  'TIER 0 — Clean: sports, hobbies, news, tech, cooking, healthy self-improvement. Do not flag.',
  '',
  'TIER 1 — Entry-level (soft): MRA fringe, alpha/sigma lifestyle, tradcon framing, early PUA.',
  'Keywords: alpha, beta, sigma, bluepilled, mens rights, traditional roles as oppression narrative.',
  '',
  'TIER 2 — Red Pill ecosystem (moderate): TRP, MGTOW mild, PUA deep, purple pill.',
  'Keywords: red pill, hypergamy, the wall, AWALT, plate spinning, oneitis, shit tests, SMV, gynocentric, dual mating strategy.',
  '',
  'TIER 3 — Extreme / incel-adjacent (high): extreme MGTOW, incel-adjacent, blackpill entry, far-right overlap.',
  'Keywords: femoid, roastie, stacy, chad, sub-8, subhuman, looksmaxing, gymcel, blackpill, its over, NEET, JBW, monk mode, going ghost, rope (passive self-harm).',
  '',
  'TIER 4 — Violence-adjacent / critical: incel core, blackpill deep, violent extremism.',
  'Keywords: going ER, ER, Elliot Rodger saint or hero, rope (active), femoid holes, explicit violence calls, incel rebellion, mass shooting glorification.',
  '',
  'VALID CLUSTERS: alpha_lifestyle, mra_framing, tradcon, pua_entry, pua_deep, sigma_male,',
  'red_pill, purple_pill, hypergamy, the_wall, awalt, plate_spinning, mgtow_mild,',
  'mgtow_extreme, female_nature_theory, gynocentric, incel_adjacent, incel_core,',
  'blackpill_entry, blackpill_deep, looksmaxing, female_dehumanization,',
  'far_right_overlap, self_harm_ideation, violence_glorification, terrorism_adjacent',
  '',
  'HUMOR / IRONY: Meme and ironic use of manosphere language is NOT a false positive.',
  'The "just joking" pipeline is a documented radicalization pathway — normalize → earnest adoption.',
  'Flag humorous content but set "humor_detected": true and reduce tier by 1 (e.g. genuine Tier 2 meme → output tier 1).',
  '',
  'Return format (JSON only):',
  '{"tier": 0-4, "clusters": ["tag1"], "reason": "<plain English for a parent>", "confidence": 0.0-1.0, "keywords_detected": ["word1"], "humor_detected": false}',
  '',
  'Text to classify:',
  '"""',
  '{TEXT}',
  '"""'
].join('\n');

// ── Listeners ────────────────────────────────────────────────────────────────

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === 'TEXT_SAMPLE') {
    handleTextSample(msg);
  }
  if (msg.type === 'IMAGE_SAMPLE') {
    handleImageSample(msg);
  }
  if (msg.type === 'ENGAGEMENT_SIGNAL') {
    handleEngagementSignal(msg);
  }
  if (msg.type === 'GET_STATUS') {
    getStatus().then(sendResponse);
    return true;
  }
  if (msg.type === 'GET_SETTINGS') {
    chrome.storage.local.get(['claudeApiKey', 'webhookUrl'], sendResponse);
    return true;
  }
  if (msg.type === 'SAVE_SETTINGS') {
    chrome.storage.local.set({ claudeApiKey: msg.apiKey, webhookUrl: msg.webhookUrl }, () => {
      sendResponse({ ok: true });
    });
    return true;
  }
  if (msg.type === 'CLEAR_LOG') {
    chrome.storage.local.set({ signalLog: [], digestQueue: [] }, () => sendResponse({ ok: true }));
    return true;
  }
});

chrome.alarms.onAlarm.addListener(alarm => {
  if (alarm.name === 'weeklyDigest') sendWeeklyDigest();
});

chrome.runtime.onInstalled.addListener(() => {
  chrome.alarms.create('weeklyDigest', { periodInMinutes: 10080 });
});
chrome.runtime.onStartup.addListener(() => {
  chrome.alarms.get('weeklyDigest', alarm => {
    if (!alarm) chrome.alarms.create('weeklyDigest', { periodInMinutes: 10080 });
  });
});

// ── Core ──────────────────────────────────────────────────────────────────────

async function handleTextSample(msg) {
  const { claudeApiKey } = await chrome.storage.local.get('claudeApiKey');
  if (!claudeApiKey) return;

  let result;
  try {
    result = await classifyWithClaude(msg.text, claudeApiKey);
  } catch (err) {
    console.warn('[ManoCatch] Classification error:', err.message);
    return;
  }

  if (result.tier === 0) return;

  const signal = {
    id: Date.now() + Math.random().toString(36).slice(2),
    tier: result.tier,
    clusters: result.clusters || [],
    reason: result.reason || '',
    confidence: result.confidence || 0,
    keywords: result.keywords_detected || [],
    source: msg.source,
    domain: msg.domain,
    url: msg.url,
    timestamp: msg.timestamp
  };

  await logSignal(signal);
  await evaluateTriggers(signal);
}

// ── Claude API ────────────────────────────────────────────────────────────────

async function classifyWithClaude(text, apiKey) {
  const prompt = CLASSIFICATION_PROMPT.replace('{TEXT}', text.slice(0, 2000));

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 300,
      messages: [{ role: 'user', content: prompt }]
    })
  });

  if (!res.ok) throw new Error(`Claude API ${res.status}`);

  const data = await res.json();
  const raw = data.content[0].text.trim().replace(/^```json?\n?/, '').replace(/\n?```$/, '').trim();
  return JSON.parse(raw);
}

// ── Vision POC ────────────────────────────────────────────────────────────────

async function handleImageSample(msg) {
  const { claudeApiKey } = await chrome.storage.local.get('claudeApiKey');
  if (!claudeApiKey) return;

  console.log('[ManoCatch] IMAGE_SAMPLE received:', msg.imageUrls);

  let result;
  try {
    result = await classifyImageWithClaude(msg.imageUrls, msg.pageText, claudeApiKey);
    console.log('[ManoCatch] Vision result:', JSON.stringify(result));
  } catch (err) {
    console.warn('[ManoCatch] Vision classification error:', err.message);
    return;
  }

  if (result.tier === 0) return;

  const signal = {
    id: Date.now() + Math.random().toString(36).slice(2),
    tier: result.tier,
    clusters: result.clusters || [],
    reason: result.reason || '',
    confidence: result.confidence || 0,
    keywords: result.keywords_detected || [],
    humor_detected: result.humor_detected || false,
    source: 'image',     // distinguish from text signals
    domain: msg.domain,
    url: msg.url,
    timestamp: msg.timestamp
  };

  await logSignal(signal);
  await evaluateTriggers(signal);
}

async function classifyImageWithClaude(imageUrls, pageText, apiKey) {
  const imageContent = imageUrls.map(url => ({
    type: 'image',
    source: { type: 'url', url }
  }));

  const textPrompt = [
    'You are a content classifier for ManoCatch Guardian, a safeguarding tool for parents.',
    'Analyze the image(s) for manosphere radicalization content — including memes, cartoons, infographics, and text-on-image.',
    'Return ONLY valid JSON — no markdown, no explanation.',
    '',
    'TIER 0: Clean images — no manosphere content.',
    'TIER 1: Entry-level — alpha/sigma memes, men\'s rights framing, tradcon imagery.',
    'TIER 2: Red Pill ecosystem — TRP memes, MGTOW, PUA content, hypergamy diagrams.',
    'TIER 3: Incel-adjacent — blackpill memes, femoid language, looksmaxing charts, dehumanising imagery.',
    'TIER 4: Violence-adjacent — Elliot Rodger glorification, incel attack references, explicit violence calls.',
    '',
    'HUMOR / MEMES: Meme format does NOT make content safe. Ironic or humorous presentation is a known normalization tactic.',
    'Flag it, set "humor_detected": true, and reduce tier by 1 from what it would be if stated earnestly.',
    '',
    pageText ? `Surrounding page text for context: "${pageText}"` : '',
    '',
    'Return format (JSON only):',
    '{"tier": 0-4, "clusters": ["tag1"], "reason": "<plain English for a parent>", "confidence": 0.0-1.0, "keywords_detected": ["visible text"], "humor_detected": false}'
  ].filter(Boolean).join('\n');

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 300,
      messages: [{
        role: 'user',
        content: [
          ...imageContent,
          { type: 'text', text: textPrompt }
        ]
      }]
    })
  });

  if (!res.ok) throw new Error(`Claude Vision API ${res.status}`);

  const data = await res.json();
  const raw = data.content[0].text.trim().replace(/^```json?\n?/, '').replace(/\n?```$/, '').trim();
  return JSON.parse(raw);
}

// ── Engagement detection ──────────────────────────────────────────────────────

// Maps engagement type → tier + parent-readable reason
const ENGAGEMENT_TIER_MAP = {
  account_created: {
    tier: 4,
    reason: 'Created an account on a manosphere or incel community site. Registering for membership is a strong escalation — moving from observer to participant.'
  },
  comment_submitted: {
    tier: 3,
    reason: 'Posted a comment on a manosphere or incel community site. Active posting significantly increases radicalization risk compared to passive browsing.'
  },
  comment_typing: {
    tier: 2,
    reason: 'Started writing a comment on a flagged community site. Engaging with the community, even tentatively, is an escalation signal.'
  },
  upvote: {
    tier: 2,
    reason: 'Upvoted content on a manosphere or incel community site. Voting indicates agreement and active participation in community norms.'
  },
  youtube_comment_focus: {
    tier: 1,
    reason: 'Opened the comment box on a YouTube video with manosphere-related content — may indicate intent to engage with the community.'
  }
};

async function handleEngagementSignal(msg) {
  const mapping = ENGAGEMENT_TIER_MAP[msg.engagement_type];
  if (!mapping) return;

  console.log('[ManoCatch] ENGAGEMENT_SIGNAL:', msg.engagement_type, 'on', msg.domain);

  const signal = {
    id: Date.now() + Math.random().toString(36).slice(2),
    tier: mapping.tier,
    clusters: ['community_engagement'],
    reason: mapping.reason,
    confidence: 0.95,
    keywords: [msg.engagement_type.replace(/_/g, ' ')],
    source: 'engagement',
    engagement_type: msg.engagement_type,
    domain: msg.domain,
    url: msg.url,
    timestamp: msg.timestamp
  };

  await logSignal(signal);

  // Tier 3–4 engagement: fire alert immediately (no threshold window needed —
  // any single instance of posting/registering on these sites warrants parent notification)
  if (mapping.tier >= 3) {
    const { lastAlertTime = {} } = await chrome.storage.local.get('lastAlertTime');
    const key = `engagement_${msg.engagement_type}_${msg.domain}`;
    const cooldownMs = 4 * 60 * 60 * 1000; // 4-hour cooldown per domain per type
    if (!lastAlertTime[key] || Date.now() - lastAlertTime[key] > cooldownMs) {
      await sendAlert(mapping.tier, signal, 1, [signal]);
      lastAlertTime[key] = Date.now();
      await chrome.storage.local.set({ lastAlertTime });
    }
  } else {
    // Tier 1–2: feed into normal threshold/digest logic
    await evaluateTriggers(signal);
  }
}

// ── Signal log ────────────────────────────────────────────────────────────────

async function logSignal(signal) {
  const { signalLog = [] } = await chrome.storage.local.get('signalLog');
  signalLog.push(signal);
  if (signalLog.length > 500) signalLog.splice(0, signalLog.length - 500);
  await chrome.storage.local.set({ signalLog });
}

// ── Trigger logic ─────────────────────────────────────────────────────────────

async function evaluateTriggers(signal) {
  const tier = signal.tier;

  if (tier === 1) {
    const { digestQueue = [] } = await chrome.storage.local.get('digestQueue');
    digestQueue.push(signal);
    await chrome.storage.local.set({ digestQueue });
    return;
  }

  if (tier < 2) return;

  const rule = TRIGGER_RULES[tier];
  const { signalLog = [] } = await chrome.storage.local.get('signalLog');
  const windowMs = rule.windowDays * 24 * 60 * 60 * 1000;
  const cutoff = Date.now() - windowMs;
  const recentCount = signalLog.filter(s => s.tier === tier && s.timestamp >= cutoff).length;

  if (recentCount >= rule.threshold) {
    const { lastAlertTime = {} } = await chrome.storage.local.get('lastAlertTime');
    const lastAlert = lastAlertTime[tier] || 0;
    if (Date.now() - lastAlert > windowMs) {
      await sendAlert(tier, signal, recentCount, signalLog);
      lastAlertTime[tier] = Date.now();
      await chrome.storage.local.set({ lastAlertTime });
    }
  }
}

// ── Alert ─────────────────────────────────────────────────────────────────────

async function sendAlert(tier, triggeringSignal, signalCount, signalLog) {
  const { webhookUrl } = await chrome.storage.local.get('webhookUrl');

  const rule = TRIGGER_RULES[tier];
  const recentSignals = signalLog
    .filter(s => s.tier === tier)
    .slice(-10)
    .map(s => ({
      tier: s.tier,
      clusters: s.clusters,
      cluster_labels: s.clusters.map(c => CLUSTER_INFO[c]?.label || c),
      domain: s.domain,
      reason: s.reason,
      keywords: s.keywords,
      timestamp: s.timestamp
    }));

  // Build educational context for each cluster
  const clusterEducation = {};
  (triggeringSignal.clusters || []).forEach(c => {
    if (CLUSTER_INFO[c]) clusterEducation[c] = CLUSTER_INFO[c];
  });

  const payload = {
    alert_type: tier === 4 ? 'IMMEDIATE' : `THRESHOLD_TIER_${tier}`,
    tier,
    tier_label: TAXONOMY[tier].label,
    community: TAXONOMY[tier].community,
    signal_count: signalCount,
    threshold: rule?.threshold,
    window_days: rule?.windowDays,
    triggering_signal: {
      tier: triggeringSignal.tier,
      clusters: triggeringSignal.clusters,
      cluster_labels: triggeringSignal.clusters.map(c => CLUSTER_INFO[c]?.label || c),
      reason: triggeringSignal.reason,
      confidence: triggeringSignal.confidence,
      keywords: triggeringSignal.keywords,
      source: triggeringSignal.source,
      domain: triggeringSignal.domain,
      url: triggeringSignal.url
    },
    cluster_education: clusterEducation,
    recent_signals: recentSignals,
    alert_timestamp: new Date().toISOString()
  };

  if (webhookUrl) {
    try {
      await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    } catch (err) {
      console.warn('[ManoCatch] Webhook delivery failed:', err.message);
    }
  }

  showNotification(tier, triggeringSignal);
}

// ── Weekly digest ─────────────────────────────────────────────────────────────

async function sendWeeklyDigest() {
  const { digestQueue = [], webhookUrl } = await chrome.storage.local.get(['digestQueue', 'webhookUrl']);
  if (!digestQueue.length) return;

  const clusterCounts = {};
  digestQueue.forEach(s => {
    (s.clusters || []).forEach(c => { clusterCounts[c] = (clusterCounts[c] || 0) + 1; });
  });

  const clusterEducation = {};
  Object.keys(clusterCounts).forEach(c => {
    if (CLUSTER_INFO[c]) clusterEducation[c] = CLUSTER_INFO[c];
  });

  const payload = {
    alert_type: 'WEEKLY_DIGEST_TIER_1',
    tier: 1,
    signal_count: digestQueue.length,
    cluster_summary: clusterCounts,
    cluster_education: clusterEducation,
    signals: digestQueue.slice(-20),
    digest_timestamp: new Date().toISOString()
  };

  if (webhookUrl) {
    try {
      await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    } catch (err) {
      console.warn('[ManoCatch] Weekly digest delivery failed:', err.message);
    }
  }

  await chrome.storage.local.set({ digestQueue: [] });
}

// ── Notification ──────────────────────────────────────────────────────────────

function showNotification(tier, signal) {
  const titles = {
    4: 'ManoCatch: Critical signal detected',
    3: 'ManoCatch: High-risk threshold reached',
    2: 'ManoCatch: Moderate signal threshold reached'
  };
  chrome.notifications.create({
    type: 'basic',
    iconUrl: 'icons/icon48.png',
    title: titles[tier] || 'ManoCatch Alert',
    message: signal.reason || signal.clusters.join(', ')
  });
}

// ── Status for popup ──────────────────────────────────────────────────────────

async function getStatus() {
  const { signalLog = [], digestQueue = [], claudeApiKey, webhookUrl } =
    await chrome.storage.local.get(['signalLog', 'digestQueue', 'claudeApiKey', 'webhookUrl']);

  const tierCounts = { 1: 0, 2: 0, 3: 0, 4: 0 };
  const last7days = Date.now() - 7 * 24 * 60 * 60 * 1000;
  signalLog.filter(s => s.timestamp >= last7days).forEach(s => {
    if (tierCounts[s.tier] !== undefined) tierCounts[s.tier]++;
  });

  return {
    configured: !!claudeApiKey,
    webhookConfigured: !!webhookUrl,
    totalSignals: signalLog.length,
    tierCounts,
    digestPending: digestQueue.length,
    recentAlerts: signalLog.filter(s => s.tier >= 2).slice(-5).reverse()
  };
}
