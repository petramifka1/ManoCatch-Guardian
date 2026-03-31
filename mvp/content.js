// ManoCatch Guardian — Content Script
// Extracts consumed (DOM) and produced (form/textarea) text, respects exclusion list.

const EXCLUSION_PATTERNS = [
  // Banking
  /chase\.com/, /bankofamerica\.com/, /wellsfargo\.com/, /citibank\.com/,
  /barclays\.com/, /hsbc\.com/, /lloydsbank\.com/, /santander\.co\.uk/,
  /revolut\.com/, /monzo\.com/, /starlingbank\.com/,
  // Medical / health
  /myhealth/, /patient\./, /nhs\.uk/, /kp\.org/, /mychart/,
  /webmd\.com/, /healthline\.com/, /drugs\.com/,
  // Email
  /mail\.google\.com/, /outlook\.live\.com/, /outlook\.office/, /yahoo\.com\/mail/,
  /proton\.me/, /protonmail\.com/, /tutanota\.com/, /fastmail\.com/,
  // Private messaging
  /web\.whatsapp\.com/, /web\.telegram\.org/, /signal\.org/, /messages\.google\.com/,
  /messenger\.com/, /instagram\.com\/direct/, /twitter\.com\/messages/,
  /x\.com\/messages/, /discord\.com\/channels\/@me/,
  // Other sensitive
  /\bbank\b.*\.com/, /creditcard/, /paypal\.com/, /stripe\.com/
];

function isExcluded() {
  const url = window.location.href;
  return EXCLUSION_PATTERNS.some(p => p.test(url));
}

if (isExcluded()) {
  // Silent exit — no monitoring on excluded domains
} else {
  init();
}

function init() {
  // ── 1. Capture produced text (form submissions + textarea blur) ──
  document.addEventListener('submit', handleFormSubmit, true);
  document.addEventListener('focusout', handleFocusOut, true);

  // ── 2. Sample consumed text on load + after SPA navigations ──
  samplePageText();
  // Re-sample on URL change (SPAs)
  let lastUrl = location.href;
  new MutationObserver(() => {
    if (location.href !== lastUrl) {
      lastUrl = location.href;
      if (!isExcluded()) setTimeout(samplePageText, 1500);
    }
  }).observe(document, { subtree: true, childList: true });

  // ── 3. Engagement detection on flagged community sites ──
  detectEngagement();
}

// ── Produced text: form submit ──
function handleFormSubmit(e) {
  const inputs = e.target.querySelectorAll('input[type="text"], input[type="search"], textarea');
  const texts = [];
  inputs.forEach(el => {
    if (el.value && el.value.trim().length > 20) texts.push(el.value.trim());
  });
  if (texts.length) {
    sendToBackground('produced', texts.join('\n'), window.location.hostname);
  }
}

// ── Produced text: textarea blur (catches messages not in forms) ──
function handleFocusOut(e) {
  const el = e.target;
  if ((el.tagName === 'TEXTAREA' || el.getAttribute('contenteditable') === 'true') &&
      el.innerText && el.innerText.trim().length > 40) {
    sendToBackground('produced', el.innerText.trim(), window.location.hostname);
  }
}

// ── Consumed text: sample visible page text ──
function samplePageText() {
  // Pull from article, main, or body — prioritise semantic containers
  const containers = ['article', 'main', '[role="main"]', '.post-content', '.article-body', 'body'];
  let text = '';
  for (const sel of containers) {
    const el = document.querySelector(sel);
    if (el) {
      text = el.innerText || '';
      if (text.length > 200) break;
    }
  }
  // Clean: strip excess whitespace, limit to 3000 chars to control token cost
  text = text.replace(/\s+/g, ' ').trim().slice(0, 3000);
  if (text.length > 100) {
    sendToBackground('consumed', text, window.location.hostname);
  }

  // POC: also sample prominent images when page text is sparse (meme pages)
  if (text.length < 300) {
    samplePageImages(text);
  }
}

// ── POC: Vision — collect prominent images for classification ──
function samplePageImages(pageText) {
  const imgs = Array.from(document.querySelectorAll('img'))
    .filter(img => {
      const rect = img.getBoundingClientRect();
      // Only large, visible images that are likely content (not icons/avatars)
      return rect.width >= 200 && rect.height >= 150 &&
             img.src && img.src.startsWith('http') &&
             !img.src.includes('avatar') && !img.src.includes('icon') && !img.src.includes('logo');
    })
    .slice(0, 2)  // max 2 images per page for POC
    .map(img => img.src);

  if (imgs.length === 0) return;

  chrome.runtime.sendMessage({
    type: 'IMAGE_SAMPLE',
    imageUrls: imgs,
    pageText: pageText.slice(0, 400),  // surrounding text as context
    domain: window.location.hostname,
    url: window.location.href,
    timestamp: Date.now()
  });
}

// ── Engagement detection (flagged community domains) ─────────────────────────

const ENGAGEMENT_DOMAINS = [
  // Reddit manosphere subs
  /reddit\.com\/r\/(TheRedPill|RedPill|MGTOW|MensRights|PurplePillDebate|Braincels|Incels|BlackPillTalk|WhereAreAllTheGoodMen|shortcels|Blackpill|Incel|ForeverAlone)/i,
  // Incel / blackpill forums
  /incels\.(is|co|net|me)/,
  /blackpill\.(club|org)/,
  /lookism\.net/,
  /sluthate\.com/,
  // 4chan radicalization boards
  /4chan(nel)?\.org\/(r9k|pol|soc)/,
  // Manosphere sites
  /returnofkings\.com/,
  /rooshv\.com/,
  /therationalmale\.com/,
  /mgtow\.com/,
  /forums\.red/,
  /theredpill\.red/,
];

function isEngagementFlaggedDomain() {
  return ENGAGEMENT_DOMAINS.some(p => p.test(window.location.href));
}

function detectEngagement() {
  const flagged = isEngagementFlaggedDomain();
  const isYouTube = /youtube\.com\/watch/.test(window.location.href);

  if (!flagged && !isYouTube) return;

  // ── Account registration: password + username/email combo on submit ──
  if (flagged) {
    document.addEventListener('submit', function(e) {
      const form = e.target;
      const hasPassword = form.querySelector('input[type="password"]');
      const hasUser = form.querySelector('input[name*="user" i], input[id*="user" i], input[name*="username" i]');
      const hasEmail = form.querySelector('input[type="email"], input[name*="email" i]');
      if (hasPassword && (hasUser || hasEmail)) {
        sendEngagementSignal('account_created', window.location.hostname);
      }
    }, true);
  }

  // ── Comment submitted via traditional form ──
  if (flagged) {
    document.addEventListener('submit', function(e) {
      const form = e.target;
      const textarea = form.querySelector('textarea, [contenteditable="true"]');
      if (textarea) {
        const text = (textarea.value || textarea.innerText || '').trim();
        // Exclude registration forms (already handled above)
        if (text.length > 10 && !form.querySelector('input[type="password"]')) {
          sendEngagementSignal('comment_submitted', window.location.hostname);
        }
      }
    }, true);
  }

  // ── Comment typing: significant text entered in any comment box ──
  // Catches SPA submissions (Reddit, modern forums) where form submit doesn't fire
  if (flagged) {
    document.addEventListener('focusin', function(e) {
      const el = e.target;
      if ((el.tagName === 'TEXTAREA' || el.getAttribute('contenteditable') === 'true') &&
          !el._manocatchTracked) {
        el._manocatchTracked = true;
        let typingSignalSent = false;
        let submittedSignalSent = false;

        el.addEventListener('input', function() {
          if (!typingSignalSent && (el.value || el.innerText || '').trim().length > 40) {
            typingSignalSent = true;
            sendEngagementSignal('comment_typing', window.location.hostname);
          }
        });

        // Infer submission: content cleared after typing (SPA post succeeded)
        const observer = new MutationObserver(() => {
          const remaining = (el.value || el.innerText || '').trim().length;
          if (typingSignalSent && !submittedSignalSent && remaining === 0) {
            submittedSignalSent = true;
            sendEngagementSignal('comment_submitted', window.location.hostname);
            observer.disconnect();
          }
        });
        observer.observe(el, { characterData: true, childList: true, subtree: true });
      }
    }, true);
  }

  // ── Upvote / reaction click on flagged domains ──
  if (flagged) {
    document.addEventListener('click', function(e) {
      const el = e.target.closest(
        '[aria-label*="upvote" i], [aria-label*="up vote" i], ' +
        '.upvote, .arrow.up, [data-testid*="upvote"], ' +
        '.icon-upvote, button[id*="upvote"]'
      );
      if (el) sendEngagementSignal('upvote', window.location.hostname);
    }, true);
  }

  // ── YouTube: comment box opened while watching flagged content ──
  // Pairs with existing text classification — this adds community engagement context
  if (isYouTube) {
    let ytSignalSent = false;
    document.addEventListener('focusin', function(e) {
      if (!ytSignalSent && (
        e.target.id === 'contenteditable-root' ||
        e.target.closest('#comment-input, ytd-comment-simplebox-renderer')
      )) {
        ytSignalSent = true; // once per page
        sendEngagementSignal('youtube_comment_focus', window.location.hostname);
      }
    }, true);
  }
}

function sendEngagementSignal(engagement_type, domain) {
  chrome.runtime.sendMessage({
    type: 'ENGAGEMENT_SIGNAL',
    engagement_type,
    domain,
    url: window.location.href,
    timestamp: Date.now()
  });
}

// ── Send to background ──
function sendToBackground(source, text, domain) {
  chrome.runtime.sendMessage({
    type: 'TEXT_SAMPLE',
    source,   // 'consumed' | 'produced'
    text,
    domain,
    url: window.location.href,
    timestamp: Date.now()
  });
}
