function show(id) {
  document.querySelectorAll('.tab').forEach((t, i) => {
    t.classList.toggle('on', ['overview','alerts','settings'][i] === id);
  });
  document.querySelectorAll('.panel').forEach(p => {
    p.classList.toggle('on', p.id === id);
  });
}

document.querySelectorAll('.tab').forEach((t, i) => {
  t.addEventListener('click', () => show(['overview','alerts','settings'][i]));
});

chrome.storage.local.get(['claudeApiKey','webhookUrl','signalLog'], function(d) {
  if (d.claudeApiKey) document.getElementById('apiKey').value = d.claudeApiKey;
  if (d.webhookUrl)   document.getElementById('webhook').value = d.webhookUrl;

  const configured = !!d.claudeApiKey;
  document.getElementById('dot').className = configured ? 'dot' : 'dot off';
  document.getElementById('hdr').textContent = configured ? 'Active · monitoring' : 'Not configured';
  document.getElementById('statusMsg').textContent = configured
    ? 'Monitoring active. Browse any page to classify content.'
    : 'Add your Claude API key in Settings to activate.';

  const log = d.signalLog || [];
  const week = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const counts = { 1: 0, 2: 0, 3: 0, 4: 0 };
  log.filter(s => s.timestamp >= week).forEach(s => {
    if (counts[s.tier] !== undefined) counts[s.tier]++;
  });
  document.getElementById('c1').textContent = counts[1];
  document.getElementById('c2').textContent = counts[2];
  document.getElementById('c3').textContent = counts[3];
  document.getElementById('c4').textContent = counts[4];

  const alerts = log.filter(s => s.tier >= 2).slice(-5).reverse();
  if (alerts.length) {
    document.getElementById('alertList').innerHTML = alerts.map(a => `
      <div style="padding:10px 12px;background:#1a1f35;border-radius:7px;margin-bottom:7px;border-left:3px solid ${a.tier >= 4 ? '#fca5a5' : a.tier === 3 ? '#ef4444' : '#f59e0b'}">
        <div style="display:flex;gap:8px;align-items:center;margin-bottom:3px;">
          <span style="font-size:10px;font-weight:700;color:${a.tier >= 4 ? '#fca5a5' : a.tier === 3 ? '#ef4444' : '#f59e0b'}">Tier ${a.tier}</span>
          <span style="font-size:11px;color:#9ca3af;">${a.domain || 'unknown'}</span>
        </div>
        <div style="font-size:11px;color:#6b7280;">${(a.clusters || []).join(', ')}</div>
      </div>`).join('');
  }
});

document.getElementById('reportBtn').addEventListener('click', function() {
  chrome.tabs.create({ url: chrome.runtime.getURL('parent_report.html') });
});

document.getElementById('saveBtn').addEventListener('click', function() {
  const key = document.getElementById('apiKey').value.trim();
  const url = document.getElementById('webhook').value.trim();
  chrome.storage.local.set({ claudeApiKey: key, webhookUrl: url }, function() {
    const ok = document.getElementById('ok');
    ok.style.display = 'block';
    setTimeout(() => { ok.style.display = 'none'; }, 2000);
  });
});

document.getElementById('clearBtn').addEventListener('click', function() {
  if (confirm('Clear all signal logs?')) {
    chrome.storage.local.set({ signalLog: [], digestQueue: [] });
  }
});
