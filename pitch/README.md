# Pitch deck

> **Final pitch (the live presentation, started 2026-11-29):** <https://claude.ai/artifact/FihAKt1e61uwcLZmmBrjsz>. Source in [`final/project/`](final/project/) (same file format as below), its images in `final/assets/`. Minimal slides for a spoken talk: the script lives in each slide's speaker notes. Slides so far: cover, origin (the founder's story), the friend's quote ("Let me know as well, once you find out."), initial outreach (3 people, 3 cities, their replies), Reddit outreach (r/askvan, 60+ responses), findings (several challenges, two stood out: the four most common across the 17 responses in the screenshots, 3 outreach replies and 14 Reddit comments, hand-sorted 2026-11-29, with "finding the right people" and "no follow-through" highlighted), and the problem (not a lack of chances to meet, but finding the right people and turning first encounters into lasting friendships), then "Introducing Firefly" (the problem slide's journey line, now bridged), and "Demo", which is how Firefly works (the full demo video, `exports/firefly-demo.mp4`, full-bleed with sound, starting on a click; its still is `assets/demo-still.png`; it replaced the "How Firefly works" slide on 2026-11-30, whose two screen recordings, `product-setup.webm` and `product-meet.webm`, stay in `assets/`; the events and people in the video are made up and it says so), "Build Day" (validation: 8 of 8 people asked in person at Build Day on 2026-11-28, organisers, mentors and competitors, had met someone there they'd want to meet or collaborate with again; it shows the opportunity, not that they'd use Firefly), and "Why Firefly" (built for the second meeting: event platforms vs friendship apps and curated outings vs Firefly, from [research/competitors/](../research/competitors/README.md); it compares what each is built around, and must not claim a feature is absent elsewhere), and "What's next" (added 2026-11-30, from the Devpost's "What's next" section: a Vancouver pilot of 20–30 people, real event discovery, live connections, measuring second in-person meetings within 21 days, and testing whether organisers would pay; all of it is a plan, not results, and the slide says so), then "Thank you" (added 2026-11-30: the mark, the tagline, and links to the web app on Cloudflare Workers, the GitHub organization and the LinkedIn company page; its notes close on the friend's quote from slide 3). Republish with `root: pitch/final`. The outreach screenshots are cropped to the answers only, with no names or email addresses; keep it that way. Exports for sharing (added 2026-11-30): the speaking notes for the opening as a PDF, [`final/exports/firefly-final-pitch-notes.pdf`](final/exports/firefly-final-pitch-notes.pdf), and the demo video, [`final/exports/firefly-demo.mp4`](final/exports/firefly-demo.mp4); re-export them when the slides or the app change.
>
> The rest of this file describes the earlier 10-slide pre-seed deck.

Firefly's pre-seed pitch deck: 10 slides in the order YC-backed seed decks use (restructured 2026-11-27): title, problem, solution, traction, unique advantage, business model, market, team, ask, close. Design discipline is applied to every slide rather than given one: large type, one idea per slide, the caveats in the speaker notes. The narrative borrows from Airbnb, the product framing from Dropbox, and the business model framing from LinkedIn.

- **Live, editable deck:** <https://claude.ai/artifact/PCzS7mCZL2jRaWLY3UpTqg> (a claude.ai Slides artifact; private until shared from its Share menu, which also exports PowerPoint and PDF).
- **Source of truth:** the files in [`project/`](project/). The deck is republished from them, so change the files here and republish (or, after editing in the browser, pull the changes back here). Don't let the two drift.

## Files

| Path | What it is |
|------|------------|
| `project/deck.json` | Index: title, slide order, sections, typeface |
| `project/deck.css` | Shared styles: brand palette, type scale (160 / 88 / 44 / 32 / 24 px), cards, motion |
| `project/slides/<id>.html` | One slide each: exactly one `<section id="<id>">` on a 1920×1080 canvas, speaker notes in its last `<aside>` |

Prettier ignores this folder on purpose: the Slides format needs each file to stay a single bare `<section>`.

The typeface is Host Grotesk, uploaded to the artifact from [`src/assets/fonts/`](../src/assets/fonts/) (never loaded from a font CDN). `deck.json` points at that upload (`/_blob/…`); keep the reference as it is.

## Keeping it in step with the product

Each slide rests on a document in this repo. When that document changes, check the slide.

| Slide(s) | Depends on | Update when |
|----------|------------|-------------|
| cover, close | [PRODUCT.md](../PRODUCT.md) positioning | The one-line positioning changes |
| problem | [research/interviews/](../research/interviews/) (Daily Hive, Vancouver Foundation) | Newer or better survey data arrives |
| solution | [workflow/v4-user-flow.md](../workflow/v4-user-flow.md) onboarding and feed, [v3](../workflow/v3-user-flow.md), [research/science.md](../research/science.md) | The launch flow changes, pods or picks are redesigned or ship, or a **real screenshot** exists (replace the design-concept phone) |
| traction | [v4 launch metrics](../workflow/v4-user-flow.md#launch-metrics), CLAUDE.md "Current status" | Anything ships, or real numbers exist (waitlist, interviews, pilot results) |
| advantage | [research/competitors/](../research/competitors/), [research/organizers.md](../research/organizers.md), [statcan-friendship-surveys.md](../research/interviews/statcan-friendship-surveys.md) | A competitor changes, or the event pipeline approach or the evidence changes |
| model | [research/organizers.md](../research/organizers.md) | Pricing or revenue lines are tested with real customers |
| market | Census and newcomer data (to do) | Market sizing is done |
| team | [research/problem.md](../research/problem.md) | The team or the founder story changes |
| ask | — | The raise, its split or the milestone changes |

## Rules

- **Never invent proof.** No made-up users, numbers, partners, quotes or results ([PRODUCT.md](../PRODUCT.md), "Evidence on Hand"). Unknown figures stay as bracketed placeholders like `[__]` until they are real.
- **Don't strengthen a claim beyond its source**, and keep each slide's source line. Label one person's account as one person's account, and organizers we've mapped as mapped, not as partners.
- **Don't describe a design as shipped.** Say "next" or "design concept" until it is built.
- **Use the product vocabulary** (CLAUDE.md §10): pod, pick, check in, "new in town"; never "lonely app", match or swipe.
- **Brand:** soft black ground, Glow `#D9F84A` once per slide, Dusk `#C3A0FF` for labels, no blue in the interface ([brand/README.md](../brand/README.md)).
- **Sensitive data:** once the placeholders hold the raise, its split and contact details, think about who can read this repo before committing them.

## Republishing

Ask Claude Code to republish the deck from `pitch/` to the artifact URL above. It publishes the changed files with `root: pitch`, so the link and its sharing settings stay the same. If the deck was edited in the browser since the last publish, read the artifact back first and merge those edits into `project/`.
