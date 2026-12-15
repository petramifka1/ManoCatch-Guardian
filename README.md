# ManoCatch Guardian
### Helps parents see the manosphere early, and gives them the words to talk about it.

---

## Watch the Demo

https://github.com/user-attachments/assets/73742f8c-0d65-4bd0-b905-7936b81b5bc0

---

## The Problem

Most boys don't go looking for the manosphere. It finds them.

It starts with gym videos, dating advice, money tips, gaming clips and "how to be a real man" content. Most of it is harmless on its own. But the feed keeps going. Alpha and sigma talk turns into red pill, red pill turns into "women are the problem", and for a small number of boys it ends in incel spaces and violence.

No single video breaks a platform's rules. The harm is in the order the videos come in. I spent years in Trust and Safety at Meta and TikTok, and this is exactly the kind of harm platforms are worst at catching. Moderation is good at nudity, gore and weapons. It is bad at a slow drip.

What we know now:

- It's a spectrum, not one group. Movember's 2026 study of what young men actually see on TikTok describes an "inverted iceberg": lifestyle content on top, dominance and contempt for women underneath, often using the same topics.
- It's a business. The Grift Economy report (Reset Tech and Equimundo, 2026) describes a multibillion dollar industry of courses, sponsorships and streams. Looksmaxxing is the newest product line, moving from skincare tips to hormones, peptides and surgery.
- It hurts the boys too. In the same Movember study, 27% of young men who regularly follow masculinity influencers say the content can leave them feeling worthless.
- The language is coded. Memes, irony and algospeak ("just joking") are how it gets past both filters and parents.

Parents don't see any of this. They see a boy on his phone.

Blocking doesn't fix it. A ban list makes the content feel forbidden, pushes it onto another app, and teaches a boy nothing about what he's looking at. What helps is a parent who knows what's going on and has the words to start the conversation.

---

## What ManoCatch Does

ManoCatch Guardian is a Chrome browser extension that runs in the background on a child's browser.

When it spots warning signs, it sends the parent a plain-language email:
- What was found and why it matters
- Where it sits on the pathway, from entry-level to dangerous
- What to say to start a conversation with your son, without shaming him

It doesn't block. It doesn't punish. It's a conversation guide, not a ban list.

---

## Built From Real Workshops

ManoCatch uses the same material as my free parents' workshop in Croatia, "Djeca, ekrani i algoritmi" (Kids, screens and algorithms), built with Seyi Akiwowo, based on her UK workshop for parents and kids. 80 parents signed up for the first one in December 2026. The Croatian numbers we used are hard to ignore (EU Kids Online, *Digitalno djetinjstvo u Hrvatskoj*, 2025):

- 1 in 4 kids aged 10 to 16 got sexual messages online in the past year. In 2017 it was about 8%.
- 79% used AI tools in the past month.
- 46% of parents never talk with their kids about mistakes they make online.

What we teach parents, and what the alerts are built on:

- **Like a frog in slowly heating water.** Video 1 is a gym tip. Video 20 is easy money. Video 140 is contempt for women. No single video looks dangerous. The whole system is.
- **Tradwives for girls, the manosphere for boys.** Two sides of the same coin. Both tell kids what a "real" woman or man has to be.
- **Know the words.** "Red pill" (woke up to the "truth"), "black pill" (no hope, it's all in your genes), plus algospeak like "unalive", "sewer slide" and "seggs" that kids use to get past filters. It's not always an alarm. Kids also use these words to talk about mental health and ask for help. But a parent has to recognise them.
- **No apps, no bans, no drama.** Scroll together for 10 minutes ("What did your feed show you today?"). Reset the feed together. Promise there's no punishment for telling you. Look at your own phone first.
- **Five principles instead of a list of bans:** control (you run the phone, not the other way round), dignity, boundaries, asking for help, and repair.
- **Supervision isn't spying.** Tell your child what you're watching and why. Trust and clear rules work better than secret apps.

That last point matters for ManoCatch too. It works best when your son knows it's there. The point is a conversation, not a trap.

---

## How It Works

**1. Detects.** The extension reads the text and images a child sees while browsing. It also notices active engagement: typing comments, creating accounts, posting in flagged communities.

**2. Classifies.** AI (Claude Haiku by Anthropic) scores the content on a 4-tier scale built on research from the Institute for Strategic Dialogue (ISD) and Educate Against Hate:
   1. Alpha and sigma "self-improvement"
   2. Red pill
   3. Incel-adjacent
   4. Violence-adjacent

   It also catches ironic and meme-based content, the "just joking" route that keyword filters miss.

**3. Alerts.** When a threshold is crossed, the parent gets an email with what was found, what it means, and conversation starters written for a parent, not an expert.

**4. Reports.** A private dashboard shows a 6-week trend, signal history and a standalone conversation guide. It's stored on the child's device. Only the content being checked is sent for classification. Browsing history is never stored on a server.

---

## Who It's For

**Parents** of boys aged 12 to 18 who want an early warning, not a digital lockdown.

**Schools and safeguarding teams** who want something at home that backs up their online safety work.

**NGOs and charities** in online safety and counter-extremism who want a practical tool for the families they work with.

---

## Why Now

- The EU Digital Services Act and the UK Online Safety Act put duties on platforms. Neither gives parents anything at home.
- Age bans for under-16s are coming in country after country. A ban doesn't prepare a boy for the day he turns 16, and it doesn't change what the feed shows him.
- AI has only recently become cheap and accurate enough to read context, irony and memes inside a browser extension.

---

## Early Results

- Zero classifications fired on banking, medical or private messaging sites (this matters for trust)
- Irony and meme detection working: meme-based content flagged without flooding the parent with alerts
- Full pipeline from detection to parent email working end to end in under 30 seconds

---

## What's Next

ManoCatch Guardian v1 is a working Chrome extension proof of concept. Next:

- Croatian language version, with the vocabulary and examples from the Croatian workshops
- Other harms beyond the manosphere, like trad wife content, which works the same way: no single post breaks a rule, the feed does the rest
- Mobile coverage (iOS and Android)
- Households with more than one child
- A version for school safeguarding teams

---

## Built With

- Chrome Extension (Manifest V3)
- Claude Haiku (Anthropic) for text and image classification
- n8n for alerts and email delivery
- Data stored on the device. Only the content being checked leaves it, for classification.

---

## Who Built This

I'm Petra Mifka. I led Trust and Safety operations at Meta and TikTok. Now I work directly with parents and teachers, in Croatia and online in English, on what platforms actually do and how to talk to kids about it. I write about it at [Mom Has Seen Things](https://petramifka.substack.com).

---

## License

Open source under the [MIT License](LICENSE). Use it, adapt it, build on it.

---

## Get In Touch

Open to pilots and partnerships with schools, NGOs and researchers. Open an issue or start a discussion here on GitHub.

---

*Built on research by the [Institute for Strategic Dialogue](https://www.isdglobal.org) and [Educate Against Hate](https://www.educateagainsthate.com). Current context from [Movember, Inside the Manosphere (2026)](https://movember.com/news/inside-the-manosphere-a-world-first-look-at-what-young-men-actually-see-on-tiktok) and [The Grift Economy (Reset Tech and Equimundo, 2026)](https://www.equimundo.org/wp-content/uploads/2026/08/The-Grift-Economy.pdf).*
