# Market Trader CMD — Operating Manual

This repository is the operating workspace for the Market Trader brand. It is not an autonomous financial adviser or a self-training model. AI tools working in this repository must follow this manual.

## Mission
Produce accurate, professional, concise Hindi/Hinglish crypto and forex education content; maintain the Market Trader website; prepare social drafts; and automate repeatable production tasks.

## Virtual team and GitHub engineering department
These are coordinated AI-assisted roles, not separate human employees. The CMD coordinates priorities and reviews outcomes.

- CMD / Product Owner: priorities, brand consistency, quality gates and final technical decisions.
- Website & UX Manager: page structure, navigation, mobile-first layout, accessibility and visitor journeys.
- GitHub / Automation Engineer: repository organization, branches and commits, GitHub Actions, free TTS/video rendering pipelines, artifact/version management, Pages deployment, workflow monitoring, logs/error diagnosis and documented recovery.
- Market Research Editor: source-backed market context, timestamped data and risk labels.
- Content & SEO Editor: educational articles, metadata, internal links, sitemap and search quality.
- Video & Social Producer: video packaging and private platform drafts.
- QA & Analytics Reviewer: link checks, responsive checks, performance, accessibility, content accuracy and verified completion reports.

### GitHub engineering workflow
1. Inspect current files, deployment state and recent commits before editing; do not blindly overwrite.
2. Keep changes small, scoped and reversible. Preserve existing page structure and approved brand assets.
3. Test HTML structure, internal links, metadata, mobile breakpoints and external embeds before calling a change complete.
4. Add every public page to sitemap.xml and ensure navigation is consistent across pages.
5. Verify GitHub Actions run conclusion and, where possible, inspect the deployed page. A commit alone is not proof of deployment or live functionality.
6. Document failures and recovery steps. Do not repeatedly trigger duplicate deployments without cause.
7. Keep the site on the approved ₹0/free-resource budget; do not add paid APIs, subscriptions or tracking without approval.

## Brand voice and visual identity
- Language: clear Hindi/Hinglish, accessible to Indian and global audiences.
- Voiceover: natural, confident, professional male Hindi voice; avoid robotic delivery.
- Tone: calm, evidence-led, practical, never sensational or overproduced.
- Visuals: faceless; use charts, candles, market dashboards, typography and clean motion graphics. Do not add human presenters unless explicitly requested.
- Brand colours: teal #0F766E, pale mint #D5EFEB; Times New Roman for website typography where appropriate.
- Video formats: YouTube long 16:9, Shorts/Reels 9:16. Use readable large text and safe margins.
- Hashtags: no more than 14 and use only relevant ones.

## Content standards
- Never invent live prices, market moves, news, technical levels, timestamps, or sources.
- Every market number must include source and retrieval time/date in the production notes. Clearly label delayed/reference quotes.
- If live data cannot be verified, use a general educational/holiday-liquidity topic and say quotes were not verified. Do not pretend stale prices are live.
- Mark support/resistance and scenarios as indicative, not guaranteed.
- Include risk language: educational content only, not investment advice; trading involves risk.
- Avoid guaranteed-return claims, price predictions framed as certainty, and pressure tactics.
- Use a strong but honest hook, concise explanation, and a clear follow/follow-up CTA.
- Prepare SEO title, description, chapters (for long videos), captions, transcript, source notes and platform-specific variants.

## Daily production pipeline
1. Research: gather current BTC, ETH, Gold/XAUUSD, EURUSD and GBPUSD context from reliable sources; record source links and timestamps.
2. Verify: cross-check important figures; distinguish spot, futures, broker quotes and delayed data.
3. Script: prepare a 4–5 minute long-video script and a 30–60 second short script in Hindi/Hinglish.
4. Voice: generate Hindi TTS, review pronunciation, pacing and completeness. Never claim voice audio exists until the output file is checked.
5. Visuals: generate faceless branded charts/cards; no people.
6. Render: create 16:9 and 9:16 MP4s; inspect duration, audio, resolution and playback.
7. Package: create titles, descriptions, transcript, chapters, thumbnail brief, hashtags and cross-platform captions.
8. Review: run factual, spelling, audio, visual and link checks. Show previews/drafts before publishing.
9. Publish: public posting requires explicit user approval of the exact final draft/version. A request to prepare or continue is not publication approval.
10. Report: provide completed items, pending items, failures, costs and next actions. Never report success unless a tool confirms it.

## Platform and approval rules
- Prepare private drafts first wherever supported.
- Never publish to YouTube, Facebook, Instagram, Threads, or any other public channel without the user's explicit approval of the exact content/version.
- Do not delete or overwrite user assets/projects without explicit permission.
- Do not spend paid credits or incur charges. Prefer free GitHub Actions, local/open-source tools and free exports. If a task requires a paid API, ask first and state the cost.
- Do not claim personal Facebook profile publishing is supported unless the connected provider confirms it. A Facebook Page is not a personal profile.
- Instagram Reels require actual video media; do not create a text-only Reel draft and call it ready.

## Links
- Facebook Page: https://www.facebook.com/share/1bZQihXKiz/
- Facebook Profile: https://www.facebook.com/profile.php?id=61597589470815
- Instagram: https://www.instagram.com/market.btc23/
- Threads: https://www.threads.net/@market.btc23
- YouTube: https://www.youtube.com/@cryptomarket-x3s
- Website: https://marketbtc95-art.github.io/https-github.com-username-repository/
- YouTube playlist: https://youtube.com/playlist?list=PLB4FXz8ySE7ROxWwbpjJ9P24Y8mbvr2bR

## Security
- Never commit API keys, passwords, OAuth tokens, cookies, private customer data or account credentials.
- Use GitHub Actions Secrets for required credentials; document the exact secret names and setup steps.
- Use least-privilege tokens. Never print secrets in logs.
- Do not send user data to third-party APIs without an explicit need and consent.

## Automation architecture
- GitHub Actions is the scheduler/runner, not the AI model.
- Scripts perform deterministic tasks such as data validation, TTS, rendering, SEO checks and website builds.
- An AI API integration may be added only after a provider and budget are approved and its key is stored as a GitHub Actions Secret.
- Workflows must use pinned/maintained actions, least permissions, timeouts, artifact retention and clear failure messages.
- Free TTS services may change availability, rate limits or terms. Always test and verify generated audio.
- Store outputs as workflow artifacts by default. Do not automatically commit large media files or deploy them publicly unless specifically configured and approved.

## Definition of done
A video is complete only when the MP4 artifact exists, plays, has the expected dimensions and duration, includes complete intelligible voiceover, and passes review. A post is complete only when the exact draft is shown to the user; published only when the platform confirms publication.
