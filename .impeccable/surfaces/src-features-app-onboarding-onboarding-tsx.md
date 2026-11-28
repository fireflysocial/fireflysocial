---
version: 1
slug: "src-features-app-onboarding-onboarding-tsx"
primary_target: "src/features/app/onboarding/Onboarding.tsx"
related_targets: ["src/features/app/WelcomePage.tsx","src/features/app/SignInPage.tsx"]
---

# Surface: onboarding (`/app/welcome`, `/app/sign-in`, `/app/start/:step`)

Scope: the attendee app's first run, from the welcome screen through sign-in and the six-dimension onboarding to the "Meet your Firefly" reveal, which hands over to the feed. Rendered by `src/features/app/onboarding/Onboarding.tsx` with `WelcomePage.tsx` and `SignInPage.tsx`. Visitor mode: **Operate** (the job is finishing setup), held to an immersive bar because it is the first thing anyone does in the app. Build path: code-led.

Audience: a newcomer to their city on a phone, in a spare minute. Job: tell Firefly who they are across six dimensions (interests, personality, social energy, intentions, lifestyle, experiences) without feeling tested, and feel understood at the end. Action: finish, read their Firefly, tap through to their first events.

Decided 2026-11-28 with the user: email sign-in only for now (Apple and Google later); neighbourhoods instead of travel distance (no distances, CLAUDE.md §8.1); work, project, languages, new-in-town, accessibility and event style move out of onboarding to "Tune your feed" on You; the reveal says plainly that everything is private and previews what pod-mates will see later (labelled Coming next), without widening anything.

Constraints: required answers are only a first name, 18+ and the pledge, and 3 interests; everything else has Skip. Scenario questions feed flexible preferences, never personality labels; sparks on the reveal are derived from today's answers, say so, and link back to edit. No dark patterns. Follows the system setting in the app; the drawn world is dark-first like the rest of the app.

## Direction contract

THESIS: The profile writes itself as you answer. Each screen is one sentence of a first-person paragraph set at statement size, with the open blank lit in Glow; tapping an answer fills the blank. The reveal is the paragraph, finished. It refuses the category's quiz-card stack, personality-test percentages and checkbox forms.

OWN-WORLD: Soft black ground, warm white ink for what's answered, muted warm grey for the sentence scaffolding, one Glow underline for the open blank (the screen's one light), Dusk for the dimension name and picked state, Host Grotesk large and tight. Answers are full-width hairline rows and square chips; the primary action is a warm-white cell. Flat, no cards, no shadows. Once a sentence is complete, the Glow rests under the newest answer until Continue, so every screen keeps its one light. The reveal has no blank, so its one light is the Glow "Show my first events" action (DESIGN.md's one Glow per screen), the only screen where the action takes it.

STORY: The visitor is greeted, types their name into the sentence itself, takes the pledge, then moves through six dimensions two screens each, seeing their own words accumulate above the sentence they're writing; the wish is typed into its sentence too. They read "Meet your Firefly": the paragraph as one continuous first-person story with every answer a link to change it, three sparks drawn from it, privacy stated plainly, what pod-mates will see later, and Show my first events.

FIRST VIEWPORT: Top bar: back arrow and the current dimension in Dusk with its number ("Personality 2/6"), over a six-segment index line (done segments Ink, the current one Dusk); no label sits above the sentence. Below: the last two sentences written, small and muted, whole and unfaded, then the current sentence at statement size with the Glow blank. Bottom third: the answer rows or chips, then a quiet "Private to you" note and the warm-white Continue or Skip cell.

FORM: Written as you go, first of the three dealt structures (my list position 4). seed:4c2c4f52052c8ab9

SIGNATURE INTERACTION: tapping an answer writes it into the Glow blank: the words wipe in left to right along the underline and the blank closes to their width; going forward, the finished sentence slides up and dims into the line above as the next one arrives. Reduced motion: the words appear in place, no slide.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Unresolved

- Apple and Google sign-in, once providers and native deep links exist.
- Whether favourites and tries should change pod forming as well as the feed.
