// ManoCatch Guardian — Parent Report JS
// Reads from chrome.storage.local and renders the educational report

// Resources: { label, url, type: 'video'|'article'|'guide' }
const CLUSTER_RESOURCES = {
  alpha_lifestyle: [
    { label: 'ISD: How YouTube pushes young men toward the manosphere', url: 'https://www.isdglobal.org/digital-dispatch/unprompted-and-unwarranted-youtubes-algorithm-is-putting-young-men-at-risk-in-australia/', type: 'article' },
    { label: 'The Conversation: A dictionary of the manosphere', url: 'https://theconversation.com/a-dictionary-of-the-manosphere-five-terms-to-understand-the-language-of-online-male-supremacists-200206', type: 'article' }
  ],
  mra_framing: [
    { label: 'ADL: Men\'s Rights Activists — what you need to know', url: 'https://www.adl.org/resources/article/mens-rights-activists-what-you-need-know', type: 'article' },
    { label: 'ISD: The Manosphere — Research Report', url: 'https://www.isdglobal.org/wp-content/uploads/2022/09/Manosphere-ISD-External-August2022.pdf', type: 'guide' }
  ],
  tradcon: [
    { label: 'UN Women: What is the manosphere and why should we care?', url: 'https://www.unwomen.org/en/articles/explainer/what-is-the-manosphere-and-why-should-we-care', type: 'article' },
    { label: 'Plan International UK: What is the manosphere?', url: 'https://plan-uk.org/our-work/girls-rights/what-is-manosphere-what-are-impacts', type: 'guide' }
  ],
  pua_entry: [
    { label: 'ISD: The Manosphere — Research Report', url: 'https://www.isdglobal.org/wp-content/uploads/2022/09/Manosphere-ISD-External-August2022.pdf', type: 'guide' },
    { label: 'UN Women: How to counter the manosphere\'s toxic influence', url: 'https://www.unwomen.org/en/articles/explainer/how-to-counter-the-manospheres-toxic-influence', type: 'article' }
  ],
  pua_deep: [
    { label: 'CCDH: Inside the manosphere', url: 'https://counterhate.com/blog/inside-the-manosphere-understanding-extreme-misogyny-online/', type: 'article' },
    { label: 'UN Women: How to counter the manosphere\'s toxic influence', url: 'https://www.unwomen.org/en/articles/explainer/how-to-counter-the-manospheres-toxic-influence', type: 'article' }
  ],
  sigma_male: [
    { label: 'ISD: Male lifestyle guru personas investigation', url: 'https://www.isdglobal.org/publication/investigation-2-male-lifestyle-guru-personas/', type: 'article' },
    { label: 'The Conversation: A dictionary of the manosphere', url: 'https://theconversation.com/a-dictionary-of-the-manosphere-five-terms-to-understand-the-language-of-online-male-supremacists-200206', type: 'article' }
  ],
  red_pill: [
    { label: 'ISD: The Manosphere — Research Report', url: 'https://www.isdglobal.org/wp-content/uploads/2022/09/Manosphere-ISD-External-August2022.pdf', type: 'guide' },
    { label: 'Britannica: Red pill and blue pill explained', url: 'https://www.britannica.com/topic/red-pill-and-blue-pill', type: 'article' },
    { label: 'Educate Against Hate: Manosphere safeguarding guide', url: 'https://www.educateagainsthate.com/wp-content/uploads/2025/11/Manosphere-V1.2-1.pdf', type: 'guide' }
  ],
  hypergamy: [
    { label: 'UN Women: Glossary — the manosphere', url: 'https://www.unwomen.org/en/articles/glossary/glossary-the-manosphere', type: 'guide' },
    { label: 'ISD: The Manosphere — Research Report', url: 'https://www.isdglobal.org/wp-content/uploads/2022/09/Manosphere-ISD-External-August2022.pdf', type: 'guide' }
  ],
  the_wall: [
    { label: 'UN Women: Glossary — the manosphere', url: 'https://www.unwomen.org/en/articles/glossary/glossary-the-manosphere', type: 'guide' },
    { label: 'CCDH: Inside the manosphere', url: 'https://counterhate.com/blog/inside-the-manosphere-understanding-extreme-misogyny-online/', type: 'article' }
  ],
  awalt: [
    { label: 'ISD: The Manosphere — Research Report', url: 'https://www.isdglobal.org/wp-content/uploads/2022/09/Manosphere-ISD-External-August2022.pdf', type: 'guide' },
    { label: 'RationalWiki: Manosphere glossary', url: 'https://rationalwiki.org/wiki/Manosphere_glossary', type: 'article' }
  ],
  mgtow_mild: [
    { label: 'ADL: MGTOW — what you need to know', url: 'https://www.adl.org/resources/article/men-going-their-own-way-mgtow-what-you-need-know', type: 'article' },
    { label: 'SPLC: Men Going Their Own Way', url: 'https://www.splcenter.org/resources/extremist-files/mgtow/', type: 'article' }
  ],
  mgtow_extreme: [
    { label: 'SPLC: Men Going Their Own Way', url: 'https://www.splcenter.org/resources/extremist-files/mgtow/', type: 'article' },
    { label: 'ISD: Manosphere overview report', url: 'https://www.isdglobal.org/wp-content/uploads/2022/09/Manosphere-ISD-External-August2022.pdf', type: 'guide' }
  ],
  female_nature_theory: [
    { label: 'UN Women: What is the manosphere?', url: 'https://www.unwomen.org/en/articles/explainer/what-is-the-manosphere-and-why-should-we-care', type: 'article' }
  ],
  gynocentric: [
    { label: 'ISD: The Manosphere — Research Report', url: 'https://www.isdglobal.org/wp-content/uploads/2022/09/Manosphere-ISD-External-August2022.pdf', type: 'guide' }
  ],
  incel_adjacent: [
    { label: 'Harvard Gazette: The rise of incels', url: 'https://news.harvard.edu/gazette/story/2023/10/new-paper-explores-the-rise-of-incels/', type: 'article' },
    { label: 'CREST: A short introduction to incel subculture', url: 'https://crestresearch.ac.uk/resources/a-short-introduction-to-the-involuntary-celibate-sub-culture/', type: 'guide' },
    { label: 'Educate Against Hate: Manosphere safeguarding guide', url: 'https://www.educateagainsthate.com/wp-content/uploads/2025/11/Manosphere-V1.2-1.pdf', type: 'guide' }
  ],
  incel_core: [
    { label: 'Harvard Gazette: The rise of incels', url: 'https://news.harvard.edu/gazette/story/2023/10/new-paper-explores-the-rise-of-incels/', type: 'article' },
    { label: 'Zero Tolerance: Five core elements of incel ideology', url: 'https://www.zerotolerance.org.uk/news/blog/the-five-core-elements-of-incel-ideology/', type: 'article' },
    { label: 'UK Gov: Predicting harm among incels', url: 'https://www.gov.uk/government/publications/predicting-harm-among-incels-involuntary-celibates/predicting-harm-among-incels-involuntary-celibates-the-roles-of-mental-health-ideological-belief-and-social-networking-accessible', type: 'guide' },
    { label: 'Educate Against Hate: Manosphere safeguarding guide', url: 'https://www.educateagainsthate.com/wp-content/uploads/2025/11/Manosphere-V1.2-1.pdf', type: 'guide' }
  ],
  blackpill_entry: [
    { label: 'Britannica: What does "black pill" mean?', url: 'https://www.britannica.com/topic/What-does-black-pill-refer-to', type: 'article' },
    { label: 'PAPYRUS: Suicide prevention for young people', url: 'https://www.papyrus-uk.org/', type: 'guide' }
  ],
  blackpill_deep: [
    { label: 'Britannica: What does "black pill" mean?', url: 'https://www.britannica.com/topic/What-does-black-pill-refer-to', type: 'article' },
    { label: 'PAPYRUS: Suicide prevention helpline (0800 068 4141)', url: 'https://www.papyrus-uk.org/', type: 'guide' },
    { label: 'Young Minds: Supporting a young person in crisis', url: 'https://www.youngminds.org.uk/parent/parents-a-z-mental-health-guide/self-harm/', type: 'guide' }
  ],
  looksmaxing: [
    { label: 'ISD: The Manosphere — Research Report', url: 'https://www.isdglobal.org/wp-content/uploads/2022/09/Manosphere-ISD-External-August2022.pdf', type: 'guide' }
  ],
  female_dehumanization: [
    { label: 'ISD: Manosphere overview report', url: 'https://www.isdglobal.org/wp-content/uploads/2022/09/Manosphere-ISD-External-August2022.pdf', type: 'guide' },
    { label: 'Educate Against Hate: Manosphere safeguarding guide', url: 'https://www.educateagainsthate.com/wp-content/uploads/2025/11/Manosphere-V1.2-1.pdf', type: 'guide' }
  ],
  far_right_overlap: [
    { label: 'ISD: Manosphere overview report', url: 'https://www.isdglobal.org/wp-content/uploads/2022/09/Manosphere-ISD-External-August2022.pdf', type: 'guide' },
    { label: 'RAND: Assessing online radicalization', url: 'https://www.rand.org/content/dam/rand/pubs/research_reports/RR2800/RR2813/RAND_RR2813.pdf', type: 'article' }
  ],
  self_harm_ideation: [
    { label: 'Samaritans: Talking to your child about suicide', url: 'https://www.samaritans.org/how-we-can-help/support-and-information/if-youre-worried-about-someone/', type: 'guide' },
    { label: 'PAPYRUS: Resources for parents', url: 'https://www.papyrus-uk.org/resources/', type: 'guide' },
    { label: 'Young Minds: What to do if you\'re worried', url: 'https://www.youngminds.org.uk/parent/', type: 'guide' }
  ],
  violence_glorification: [
    { label: 'Foreign Policy: The manosphere is fuelling extremist violence', url: 'https://foreignpolicy.com/2025/07/24/manosphere-extremist-violence-red-pill-terrorism/', type: 'article' },
    { label: 'Educate Against Hate: Manosphere safeguarding guide', url: 'https://www.educateagainsthate.com/wp-content/uploads/2025/11/Manosphere-V1.2-1.pdf', type: 'guide' }
  ],
  terrorism_adjacent: [
    { label: 'Zero Tolerance: Five core elements of incel ideology', url: 'https://www.zerotolerance.org.uk/news/blog/the-five-core-elements-of-incel-ideology/', type: 'article' },
    { label: 'UK Prevent referral: 0800 011 3764', url: 'https://www.gov.uk/government/organisations/department-for-education/about/safeguarding', type: 'guide' },
    { label: 'Educate Against Hate: Manosphere safeguarding guide', url: 'https://www.educateagainsthate.com/wp-content/uploads/2025/11/Manosphere-V1.2-1.pdf', type: 'guide' }
  ]
};

const CLUSTER_INFO = {
  alpha_lifestyle:        { label: 'Alpha Male Lifestyle',              edu: 'Content promoting "alpha male" identity and dominance hierarchies. Common on YouTube and TikTok, often packaged as self-improvement.' },
  mra_framing:           { label: "Men's Rights Framing",              edu: 'Content framing men as victims of feminism and society. Often the first step on a radicalization pipeline.' },
  tradcon:               { label: 'Traditionalist Conservative',       edu: 'Content promoting strict traditional gender roles, often framing women\'s independence as harmful to men.' },
  pua_entry:             { label: 'Pick-Up Artist (Entry)',            edu: 'Early pick-up artist content that treats attracting women as a skill to be learned through manipulation.' },
  pua_deep:              { label: 'Pick-Up Artist (Deep)',             edu: 'Advanced PUA content that explicitly treats women as targets to be manipulated, not people to connect with.' },
  sigma_male:            { label: 'Sigma Male',                        edu: '"Lone wolf" identity content that mixes self-improvement language with subtle superiority over women and society.' },
  red_pill:              { label: 'Red Pill Ideology',                 edu: 'Core manosphere ideology claiming women are biologically manipulative and men must dominate to succeed. Framed as "seeing the truth."' },
  purple_pill:           { label: 'Purple Pill',                      edu: 'Mixed beliefs between mainstream and red pill — a transitional stage. May indicate movement toward or away from more extreme views.' },
  hypergamy:             { label: 'Hypergamy Theory',                  edu: 'Pseudoscientific claim that women are biologically programmed to only seek higher-status men and are incapable of genuine loyalty.' },
  the_wall:              { label: '"The Wall"',                        edu: 'Misogynistic claim that women\'s "value" drops sharply with age. Used to shame and demean women.' },
  awalt:                 { label: 'AWALT ("All Women Are Like That")', edu: 'Essentialist belief that all women share negative traits by nature — a dehumanising generalisation that erases individuality.' },
  plate_spinning:        { label: 'Plate Spinning / PUA Tactics',     edu: 'Treating multiple women as interchangeable sexual objects to be "managed." Promotes transactional, dehumanising views of relationships.' },
  mgtow_mild:            { label: 'MGTOW (Mild)',                      edu: '"Men Going Their Own Way" — a movement where men withdraw from relationships with women. Framed as self-protection, but often rooted in misogyny.' },
  mgtow_extreme:         { label: 'MGTOW (Extreme)',                   edu: 'Extreme male separatism with active hatred toward women. Associated with far-right ideology and emotional isolation.' },
  female_nature_theory:  { label: 'Female Nature Theory',             edu: 'Pseudoscientific claims about women being biologically inferior, deceptive, or untrustworthy by nature. Has no scientific basis.' },
  gynocentric:           { label: 'Gynocentrism Claims',              edu: 'Belief that society unfairly privileges women at men\'s expense. Used to justify resentment and dismiss women\'s experiences.' },
  incel_adjacent:        { label: 'Incel-Adjacent Content',           edu: 'Content from or referencing incel (involuntary celibate) communities. Incels believe they are owed sex and blame women for their loneliness.' },
  incel_core:            { label: 'Incel Core Ideology',              edu: 'Direct incel ideology: entitlement to sex, dehumanisation of women, genetic determinism. Incel communities have been linked to multiple mass attacks.' },
  blackpill_entry:       { label: 'Blackpill (Entry)',                edu: 'Fatalistic belief that circumstances cannot change — a hopeless worldview. Gateway to nihilism, self-harm ideation, and potentially violence.' },
  blackpill_deep:        { label: 'Blackpill (Deep)',                 edu: 'Deep blackpill nihilism: "It\'s over. Nothing will change." This level of hopelessness is associated with self-harm and violent ideation. Please seek support.' },
  looksmaxing:           { label: 'Looksmaxing',                      edu: 'Obsessive pursuit of physical self-modification (surgery, steroids, extreme dieting) driven by belief that appearance determines a person\'s entire life value.' },
  female_dehumanization: { label: 'Female Dehumanisation',            edu: 'Language treating women as subhuman objects (e.g. "femoids", "holes"). This is a serious escalation marker and a known precursor to violence in extremism research.' },
  far_right_overlap:     { label: 'Far-Right Overlap',                edu: 'Content mixing manosphere ideology with white supremacy, racism, or far-right politics. These ideologies frequently cross-pollinate.' },
  self_harm_ideation:    { label: 'Self-Harm / Suicide Ideation',     edu: 'References to suicide or self-harm (e.g. "rope") are common in incel communities. This requires immediate, caring attention — please reach out for professional support.' },
  violence_glorification:{ label: 'Violence Glorification',           edu: 'Celebrating or glorifying violence against women or mass attacks. This is a critical safeguarding signal.' },
  terrorism_adjacent:    { label: 'Terrorism-Adjacent Content',       edu: 'Content referencing or glorifying known incel attackers (e.g. Elliot Rodger, Alek Minassian). These individuals are treated as heroes in these communities. Seek professional support immediately.' }
};

const CONVERSATION_STARTERS = {
  alpha_lifestyle:        ['Have you seen those "alpha male" videos online? What do you think about them?', 'What does being a good man mean to you?'],
  mra_framing:           ['I noticed some content about men\'s rights. What did you think of it?', 'Do you think men and women face different challenges? Let\'s talk about that.'],
  red_pill:              ['I want to talk about something I\'ve seen called the "red pill" — do you know what it is?', 'What do you think makes a healthy relationship between men and women?'],
  hypergamy:             ['Have you come across the idea that women only date "up"? What do you think about that?', 'What makes someone a good partner, in your view?'],
  mgtow_mild:            ['I\'ve seen content about men avoiding relationships entirely. What do you think about that approach to life?', 'What do you want your relationships with others to look like?'],
  incel_adjacent:        ['I want to check in — have you been on any forums where people feel really rejected or lonely? It\'s okay if you have.', 'Feeling lonely or rejected is really hard. Can we talk about that?'],
  incel_core:            ['I need us to have an honest conversation. I\'ve noticed some content that worries me. I\'m not angry — I want to understand what you\'re going through.', 'Feeling like you don\'t belong or that life isn\'t fair — those feelings are real. But some communities online can make those feelings much worse. Can we talk?'],
  blackpill_entry:       ['Sometimes it can feel like nothing will ever get better. Have you been feeling that way?', 'I love you and I\'m here. Can we talk about what\'s going on?'],
  self_harm_ideation:    ['I\'m worried about you and I love you. Are you having any thoughts of hurting yourself? You can tell me anything.', 'Whatever you\'re feeling right now, I\'m here and we\'ll figure it out together.'],
  violence_glorification:['I need to talk to you about something serious. I\'ve seen some content that really concerns me — not because I\'m angry at you, but because I care about you.', 'Some communities online celebrate violence in ways that can feel exciting or validating. Can we talk about why that might be appealing, and why it\'s also dangerous?'],
  default:               ['I want to check in with you. How are things going online lately?', 'Is there anything you\'ve been watching or reading that\'s been on your mind?', 'I\'m not here to judge you — I just want to understand your world a bit better.']
};

const PIPELINE_WARNINGS = {
  2: 'Red Pill / MGTOW content is a known entry point to more extreme ideologies. Research shows a clear progression: PUA → Red Pill → MGTOW → Incel → Blackpill. Being aware of this pipeline is important, but it doesn\'t mean your child is on this path — most people who encounter this content do not radicalise.',
  3: 'Incel-adjacent and blackpill content is a significant escalation from mainstream manosphere content. This level is associated with social isolation, self-harm ideation, and — in extreme cases — violence. This is a good time to involve a counsellor or therapist who understands online radicalisation.',
  4: 'This content is directly linked to violent extremism. Incel communities have inspired multiple mass attacks. Please seek professional safeguarding support. In the UK: Prevent (0800 011 3764). In the US: DHS tip line (1-800-CALL-FBI).'
};

// ── Standalone conversation questions ────────────────────────────────────────

const GLOBAL_CONVOS = [
  { tag: 'media',    label: 'Media literacy',  q: 'Who makes this kind of content, and what do you think they want you to believe?' },
  { tag: 'media',    label: 'Media literacy',  q: 'If someone says they\'ve "taken the red pill" — what do you think that means?' },
  { tag: 'identity', label: 'Identity',        q: 'What does being a good person look like to you — separate from what you see online?' },
  { tag: 'identity', label: 'Identity',        q: 'What would a healthy relationship look like to you? Where do those ideas come from?' },
  { tag: 'peer',     label: 'Peer influence',  q: 'Are any of your friends watching or talking about this kind of stuff?' },
  { tag: 'open',     label: 'Open check-in',   q: 'Is there anything that\'s been on your mind lately that you haven\'t wanted to bring up?' }
];

// ── Main ──────────────────────────────────────────────────────────────────────

function init() {
  const isExtension = typeof chrome !== 'undefined' && chrome.storage;

  if (isExtension) {
    chrome.storage.local.get(['signalLog', 'digestQueue', 'childName'], render);
  } else {
    render({ signalLog: getDemoData(), digestQueue: [], childName: 'Alex' });
  }
}

function render(data) {
  const signalLog = data.signalLog || [];
  const week = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const weekSignals = signalLog.filter(s => s.timestamp >= week);

  // ── Child name + status pill ──
  const childName = data.childName || 'your child';
  document.getElementById('childNameSpan').textContent = childName;

  const highestTier = weekSignals.length ? Math.max(...weekSignals.map(s => s.tier)) : 0;
  const STATUS = {
    0: { label: 'All clear this week',    color: '#6ee7b7', bg: 'rgba(16,185,129,0.12)',  border: 'rgba(16,185,129,0.3)',  pip: '#10b981' },
    1: { label: 'Low — worth a chat',     color: '#93c5fd', bg: 'rgba(59,130,246,0.12)',  border: 'rgba(59,130,246,0.3)',  pip: '#3b82f6' },
    2: { label: 'Attention needed',       color: '#fcd34d', bg: 'rgba(245,158,11,0.15)',  border: 'rgba(245,158,11,0.4)',  pip: '#f59e0b' },
    3: { label: 'Act now',                color: '#fca5a5', bg: 'rgba(239,68,68,0.15)',   border: 'rgba(239,68,68,0.4)',   pip: '#ef4444' },
    4: { label: 'Urgent — seek help today', color: '#fca5a5', bg: 'rgba(220,38,38,0.2)', border: 'rgba(220,38,38,0.5)',   pip: '#dc2626' }
  };
  const st = STATUS[Math.min(highestTier, 4)];
  const pill = document.getElementById('statusPill');
  pill.style.background = st.bg;
  pill.style.border = `1px solid ${st.border}`;
  pill.style.color = st.color;
  pill.innerHTML = `<span class="status-pip" style="background:${st.pip};animation:pulse 2s infinite;"></span>${st.label}`;

  // ── Meta bar ──
  const now = new Date();
  document.getElementById('reportMeta').innerHTML =
    `<strong>${now.toLocaleDateString('en-GB', { weekday:'long', day:'numeric', month:'long', year:'numeric' })}</strong>
     <span style="opacity:0.3">·</span>
     ${weekSignals.length} signal${weekSignals.length !== 1 ? 's' : ''} this week`;

  // ── Tier counts ──
  const counts = { 1:0, 2:0, 3:0, 4:0 };
  weekSignals.forEach(s => { if (counts[s.tier] !== undefined) counts[s.tier]++; });
  [1,2,3,4].forEach(t => { document.getElementById('cnt'+t).textContent = counts[t]; });

  // ── Engagement count + banner ──
  const engagementSignals = weekSignals.filter(s => s.source === 'engagement');
  document.getElementById('cntEngage').textContent = engagementSignals.length;
  if (engagementSignals.length > 0) {
    document.getElementById('engagementAlert').style.display = 'block';
    const typesSeen = [...new Set(engagementSignals.map(s => s.engagement_type).filter(Boolean))];
    const ENGAGE_LABELS = {
      account_created:       '🚨 Account created',
      comment_submitted:     '💬 Comments posted',
      comment_typing:        '✍️ Comment box used',
      upvote:                '👍 Content upvoted',
      youtube_comment_focus: '▶️ YouTube comment opened'
    };
    document.getElementById('eaTypeList').innerHTML =
      typesSeen.map(t => `<span class="ea-type-pill">${ENGAGE_LABELS[t] || t}</span>`).join('');
  }

  // ── Trend chart ──
  renderChart(signalLog);

  // ── Signal cards ──
  const list = document.getElementById('signalList');
  const notable = weekSignals.filter(s => s.tier >= 1).sort((a,b) => b.tier - a.tier || b.timestamp - a.timestamp);
  if (notable.length) {
    list.innerHTML = notable.map(s => buildSignalCard(s)).join('');
  }

  // ── Standalone conversation starters ──
  renderConvoSection();
}

// ── Trend chart ───────────────────────────────────────────────────────────────

function renderChart(signalLog) {
  const svg = document.getElementById('trendChart');
  if (!svg) return;

  // Build 6 weekly buckets ending now
  const weeks = [];
  for (let i = 5; i >= 0; i--) {
    const endMs   = Date.now() - i * 7 * 24 * 60 * 60 * 1000;
    const startMs = endMs - 7 * 24 * 60 * 60 * 1000;
    const label   = i === 0 ? 'This week' : `${i}w ago`;
    const total    = signalLog.filter(s => s.timestamp >= startMs && s.timestamp < endMs).length;
    const highRisk = signalLog.filter(s => s.timestamp >= startMs && s.timestamp < endMs && s.tier >= 3).length;
    weeks.push({ label, total, highRisk });
  }

  const maxVal = Math.max(1, ...weeks.map(w => w.total));
  const W = 640, H = 180, padL = 28, padR = 12, padT = 18, padB = 32;
  const chartW = W - padL - padR;
  const chartH = H - padT - padB;
  const groupW = chartW / 6;
  const barW   = groupW * 0.28;
  const gap    = barW * 0.55;

  let out = '';

  // Gridlines + y-labels
  for (let g = 1; g <= 4; g++) {
    const gy = padT + chartH - (g / 4) * chartH;
    out += `<line x1="${padL}" y1="${gy.toFixed(1)}" x2="${W - padR}" y2="${gy.toFixed(1)}" stroke="#f1f5f9" stroke-width="1"/>`;
    out += `<text x="${padL - 4}" y="${(gy + 4).toFixed(1)}" text-anchor="end" font-size="10" fill="#cbd5e1">${Math.round((g / 4) * maxVal)}</text>`;
  }

  // X axis
  out += `<line x1="${padL}" y1="${padT + chartH}" x2="${W - padR}" y2="${padT + chartH}" stroke="#e2e8f0" stroke-width="1"/>`;

  weeks.forEach((w, i) => {
    const cx = padL + i * groupW + groupW / 2;

    // Total bar (indigo)
    if (w.total > 0) {
      const h = (w.total / maxVal) * chartH;
      const y = padT + chartH - h;
      out += `<rect x="${(cx - barW - gap / 2).toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="3" fill="#6366F1" opacity="0.75"/>`;
      out += `<text x="${(cx - barW / 2 - gap / 2).toFixed(1)}" y="${(y - 4).toFixed(1)}" text-anchor="middle" font-size="10" fill="#6366F1" font-weight="700">${w.total}</text>`;
    }

    // High-risk bar (coral)
    if (w.highRisk > 0) {
      const h = (w.highRisk / maxVal) * chartH;
      const y = padT + chartH - h;
      out += `<rect x="${(cx + gap / 2).toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="3" fill="#FF6B5A" opacity="0.85"/>`;
      out += `<text x="${(cx + barW / 2 + gap / 2).toFixed(1)}" y="${(y - 4).toFixed(1)}" text-anchor="middle" font-size="10" fill="#FF6B5A" font-weight="700">${w.highRisk}</text>`;
    }

    // X label
    const labelWeight = i === 5 ? '700' : '400';
    const labelColor  = i === 5 ? '#475569' : '#94a3b8';
    out += `<text x="${cx.toFixed(1)}" y="${H - 6}" text-anchor="middle" font-size="11" fill="${labelColor}" font-weight="${labelWeight}">${w.label}</text>`;
  });

  svg.innerHTML = out;
}

// ── Standalone conversation starters ─────────────────────────────────────────

function renderConvoSection() {
  const el = document.getElementById('convoQuestions');
  if (!el) return;
  el.innerHTML = GLOBAL_CONVOS.map((q, i) => `
    <div class="cq-card">
      <div class="cq-header">
        <div class="cq-num">${i + 1}</div>
        <span class="cq-tag ${q.tag}">${q.label}</span>
      </div>
      <div class="cq-text">"${q.q}"</div>
    </div>`).join('');
}

// ── Signal card — 3 layers ────────────────────────────────────────────────────

function buildSignalCard(s) {
  const tierColors = { 1:'#3b82f6', 2:'#f59e0b', 3:'#ef4444', 4:'#dc2626' };
  const tierLabels = { 1:'Tier 1 · Soft', 2:'Tier 2 · Moderate', 3:'Tier 3 · High', 4:'Tier 4 · Critical' };
  const color = tierColors[s.tier] || '#94a3b8';
  const date  = new Date(s.timestamp).toLocaleDateString('en-GB', { weekday:'short', day:'numeric', month:'short', hour:'2-digit', minute:'2-digit' });

  // ── Badges ──
  const fourC      = s.source === 'produced' ? 'conduct' : s.source === 'engagement' ? 'contact' : 'content';
  const fourCLabel = { content:'📖 Content risk', conduct:'✍️ Conduct risk', contact:'👥 Contact risk' }[fourC];
  const fourCClass = { content:'sb-content', conduct:'sb-conduct', contact:'sb-contact' }[fourC];
  const fourCBadge = `<span class="sig-badge ${fourCClass}">${fourCLabel}</span>`;

  const sourceBadge = s.source === 'image'
    ? `<span class="sig-badge sb-image">🖼 Image / meme</span>` : '';
  const humorBadge = s.humor_detected
    ? `<span class="sig-badge sb-humor">😄 Humor framing — tier reduced</span>` : '';
  const ENGAGE_LABELS = {
    account_created:'🚨 Account created', comment_submitted:'💬 Comment posted',
    comment_typing:'✍️ Started writing', upvote:'👍 Upvoted content',
    youtube_comment_focus:'▶️ YouTube comment'
  };
  const engagementBadge = s.source === 'engagement' && s.engagement_type
    ? `<span class="sig-badge sb-contact">${ENGAGE_LABELS[s.engagement_type] || '🤝 Engaged'}</span>` : '';

  // ── Layer 1: What happened ──
  const keywordHtml = s.keywords && s.keywords.length
    ? `<div class="keyword-list">${s.keywords.map(k => `<span class="kw">${k}</span>`).join('')}</div>` : '';

  const clusterPills = (s.clusters || [])
    .filter(c => c !== 'community_engagement')
    .map(c => `<span class="cluster-pill">${CLUSTER_INFO[c]?.label || c}</span>`).join('');

  // ── Layer 2: Why this matters ──
  const whyItems = (s.clusters || [])
    .filter(c => CLUSTER_INFO[c])
    .map(c => `<div class="why-item"><h4>${CLUSTER_INFO[c].label}</h4><p>${CLUSTER_INFO[c].edu}</p></div>`)
    .join('');

  const pipelineNote = PIPELINE_WARNINGS[s.tier]
    ? `<div class="pipeline-note">${PIPELINE_WARNINGS[s.tier]}</div>` : '';

  const layer2 = (whyItems || pipelineNote) ? `
    <div class="why-box">
      <div class="layer-label l2">Why this matters</div>
      ${whyItems}
      ${pipelineNote}
    </div>` : '';

  // ── Layer 3: What to say ──
  let convos = CONVERSATION_STARTERS.default;
  for (const c of (s.clusters || [])) {
    if (CONVERSATION_STARTERS[c]) { convos = CONVERSATION_STARTERS[c]; break; }
  }
  const actionQs = convos.map((q, i) => `
    <div class="action-q">
      <div class="action-q-num">${i + 1}</div>
      <div class="action-q-text">"${q}"</div>
    </div>`).join('');

  const layer3 = `
    <div class="action-box">
      <div class="layer-label l3">What to say</div>
      ${actionQs}
      <div class="action-tip">
        <strong>🚗 Side-by-side, not face-to-face.</strong>
        Try in the car or on a walk — less eye contact means less defensiveness.
      </div>
    </div>`;

  return `
    <div class="signal-card sc-t${s.tier}">
      <div class="signal-header">
        <div class="tier-pip" style="background:${color}"></div>
        <h3>${tierLabels[s.tier] || 'Signal'} · ${s.domain || 'unknown site'}</h3>
        <div class="sig-meta">${s.source === 'produced' ? '✍️ Written' : s.source === 'image' ? '🖼 Image' : s.source === 'engagement' ? '🤝 Engaged' : '👁 Read'}<br>${date}</div>
      </div>
      <div class="signal-body">

        <div class="badge-row">${fourCBadge}${sourceBadge}${humorBadge}${engagementBadge}</div>

        <div class="what-box">
          <div class="layer-label l1">What happened</div>
          <p>${s.reason || 'Content matched manosphere signals.'}</p>
          ${keywordHtml}
        </div>

        ${clusterPills ? `<div class="cluster-row">${clusterPills}</div>` : ''}

        ${layer2}

        ${buildResourceLinks(s.clusters, s.url)}

        ${layer3}

      </div>
    </div>`;
}

function buildResourceLinks(clusters, signalUrl) {
  // 1. "What your child saw" link
  const seenLink = signalUrl
    ? `<a href="${signalUrl}" target="_blank" rel="noopener" class="res-link seen">
        <span class="res-icon">👁</span>
        <span class="res-text"><strong>See the page they visited</strong><br><span class="res-url">${signalUrl.slice(0, 80)}${signalUrl.length > 80 ? '…' : ''}</span></span>
        <span class="res-arrow">→</span>
      </a>`
    : '';

  // Core resources always shown once
  const coreResources = [
    { label: 'ISD: The Manosphere — Full Research Report (PDF)', url: 'https://www.isdglobal.org/wp-content/uploads/2022/09/Manosphere-ISD-External-August2022.pdf', type: 'guide' },
    { label: 'Educate Against Hate: Manosphere safeguarding guide (PDF)', url: 'https://www.educateagainsthate.com/wp-content/uploads/2025/11/Manosphere-V1.2-1.pdf', type: 'guide' }
  ];

  // 2. Curated learn-more resources for each cluster (deduplicated by URL)
  const seen = new Set();
  const resourceLinks = (clusters || [])
    .flatMap(c => CLUSTER_RESOURCES[c] || [])
    .filter(r => { if (seen.has(r.url)) return false; seen.add(r.url); return true; })
    .slice(0, 4)
    .map(r => {
      const icon = r.type === 'video' ? '▶' : r.type === 'guide' ? '📋' : '📖';
      return `<a href="${r.url}" target="_blank" rel="noopener" class="res-link learn">
        <span class="res-icon">${icon}</span>
        <span class="res-text"><strong>${r.label}</strong></span>
        <span class="res-arrow">→</span>
      </a>`;
    }).join('');

  const coreLinks = coreResources
    .filter(r => !seen.has(r.url))
    .map(r => {
      seen.add(r.url);
      return `<a href="${r.url}" target="_blank" rel="noopener" class="res-link learn">
        <span class="res-icon">📋</span>
        <span class="res-text"><strong>${r.label}</strong></span>
        <span class="res-arrow">→</span>
      </a>`;
    }).join('');

  if (!seenLink && !resourceLinks && !coreLinks) return '';

  return `<div class="resources-box">
    <div class="res-label">Resources for parents</div>
    ${seenLink}
    ${resourceLinks}
    ${coreLinks ? `<div style="margin-top:6px;padding-top:6px;border-top:1px dashed #e2e8f0;"><div style="font-size:9px;font-weight:700;color:#6366f1;text-transform:uppercase;letter-spacing:0.6px;margin-bottom:5px;">ISD · Educate Against Hate</div>${coreLinks}</div>` : ''}
  </div>`;
}

// ── Demo data (for standalone preview) ───────────────────────────────────────

function getDemoData() {
  const now = Date.now();
  const d = (days) => now - days * 24 * 60 * 60 * 1000;
  const w = (weeks) => now - weeks * 7 * 24 * 60 * 60 * 1000;

  return [
    // ── This week ──
    { tier:2, clusters:['red_pill','hypergamy','awalt'], reason:'Content promotes Red Pill ideology claiming women are biologically manipulative and men must dominate to succeed.', keywords:['red pill','hypergamy','AWALT'], source:'consumed', domain:'reddit.com', url:'https://reddit.com', timestamp: d(2), confidence:0.88 },
    { tier:1, clusters:['alpha_lifestyle','sigma_male'], reason:'Sigma male lifestyle content framing male independence as superiority over others.', keywords:['sigma','alpha','grindset'], source:'consumed', domain:'youtube.com', url:'https://youtube.com', timestamp: d(4), confidence:0.75 },
    { tier:3, clusters:['incel_adjacent','blackpill_entry','female_dehumanization'], reason:'Incel-adjacent content using dehumanising language toward women, expressing hopelessness about relationships.', keywords:['femoid','blackpill','its over'], source:'consumed', domain:'forums.red', url:'https://forums.red', timestamp: d(1), confidence:0.91 },
    { tier:3, clusters:['community_engagement'], reason:'Posted a comment on a manosphere community site — moved from passive browsing to active participation.', keywords:['comment submitted'], source:'engagement', engagement_type:'comment_submitted', domain:'forums.red', url:'https://forums.red', timestamp: d(1), confidence:0.95 },
    { tier:4, clusters:['community_engagement'], reason:'Created an account on a manosphere or incel community site. Registering for membership is a strong escalation.', keywords:['account created'], source:'engagement', engagement_type:'account_created', domain:'incels.is', url:'https://incels.is', timestamp: now - 3*60*60*1000, confidence:0.95 },

    // ── 1 week ago — peak ──
    { tier:3, clusters:['blackpill_entry','incel_core'], reason:'Blackpill ideology expressing hopelessness and biological determinism.', keywords:['blackpill','subhuman','its over'], source:'consumed', domain:'incels.is', url:'https://incels.is', timestamp: w(1) - d(0) + d(2), confidence:0.93 },
    { tier:2, clusters:['mgtow_mild','red_pill'], reason:'MGTOW content advocating withdrawal from relationships framed as self-protection.', keywords:['MGTOW','going ghost'], source:'consumed', domain:'reddit.com', url:'https://reddit.com', timestamp: w(1) - d(0) + d(3), confidence:0.81 },
    { tier:3, clusters:['female_dehumanization'], reason:'Dehumanising language toward women detected.', keywords:['femoid'], source:'produced', domain:'reddit.com', url:'https://reddit.com', timestamp: w(1) - d(0) + d(1), confidence:0.89 },

    // ── 2 weeks ago ──
    { tier:2, clusters:['pua_deep','plate_spinning'], reason:'Advanced pick-up artist content treating women as targets to manipulate.', keywords:['plate spinning','SMV'], source:'consumed', domain:'therationalmale.com', url:'https://therationalmale.com', timestamp: w(2) - d(0) + d(2), confidence:0.79 },
    { tier:1, clusters:['sigma_male'], reason:'Sigma male identity content.', keywords:['sigma','lone wolf'], source:'consumed', domain:'youtube.com', url:'https://youtube.com', timestamp: w(2) - d(0) + d(4), confidence:0.68 },
    { tier:2, clusters:['red_pill'], reason:'Red Pill forum post encountered.', keywords:['TRP','hypergamy'], source:'consumed', domain:'reddit.com', url:'https://reddit.com', timestamp: w(2) - d(0) + d(5), confidence:0.84 },

    // ── 3 weeks ago ──
    { tier:1, clusters:['alpha_lifestyle','mra_framing'], reason:'Alpha male lifestyle and men\'s rights framing content.', keywords:['alpha','mens rights'], source:'consumed', domain:'youtube.com', url:'https://youtube.com', timestamp: w(3) - d(0) + d(3), confidence:0.70 },
    { tier:1, clusters:['tradcon'], reason:'Traditionalist content promoting strict gender roles.', keywords:['traditional','roles'], source:'consumed', domain:'youtube.com', url:'https://youtube.com', timestamp: w(3) - d(0) + d(5), confidence:0.65 },

    // ── 4 weeks ago — lower activity ──
    { tier:1, clusters:['sigma_male'], reason:'Sigma male lifestyle video.', keywords:['sigma'], source:'consumed', domain:'youtube.com', url:'https://youtube.com', timestamp: w(4) - d(0) + d(2), confidence:0.61 },

    // ── 5 weeks ago — early signals ──
    { tier:1, clusters:['alpha_lifestyle'], reason:'Alpha male content entry-level.', keywords:['alpha','hustle'], source:'consumed', domain:'youtube.com', url:'https://youtube.com', timestamp: w(5) - d(0) + d(4), confidence:0.58 }
  ];
}

init();
