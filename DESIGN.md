---
name: Firefly
description: Events across your city that fit you, and next, the people going too.
colors:
  black: '#050505'
  glow: '#D9F84A'
  glow-hover: '#E6FF7A'
  dusk: '#C3A0FF'
  ink: '#F2F2EE'
  ink-hover: '#FFFFFF'
  muted: '#9A9A92'
  placeholder: '#7F7F78'
  raised: '#111111'
  rule: 'rgb(242 242 238 / 0.13)'
  rule-strong: 'rgb(242 242 238 / 0.28)'
  ember: '#F2ECCE'
  device-bezel: '#1C1C1A'
  device-island: '#000000'
  error: '#FF9A8A'
  mark-wing: '#313C62'
typography:
  display:
    fontFamily: 'Host Grotesk, system-ui, Segoe UI, Roboto, sans-serif'
    fontSize: 'clamp(2.75rem, 13vw, 6rem)'
    fontWeight: 400
    lineHeight: 0.94
    letterSpacing: '-0.04em'
  headline:
    fontFamily: 'Host Grotesk, system-ui, Segoe UI, Roboto, sans-serif'
    fontSize: 'clamp(2.25rem, 8.5vw, 4.5rem)'
    fontWeight: 400
    lineHeight: 1
    letterSpacing: '-0.035em'
  statement:
    fontFamily: 'Host Grotesk, system-ui, Segoe UI, Roboto, sans-serif'
    fontSize: 'clamp(1.875rem, 8.4vw, 3.5rem)'
    fontWeight: 400
    lineHeight: 1.06
    letterSpacing: '-0.03em'
  title:
    fontFamily: 'Host Grotesk, system-ui, Segoe UI, Roboto, sans-serif'
    fontSize: 'clamp(1.375rem, 3.4vw, 2rem)'
    fontWeight: 400
    lineHeight: 1.15
    letterSpacing: '-0.02em'
  lede:
    fontFamily: 'Host Grotesk, system-ui, Segoe UI, Roboto, sans-serif'
    fontSize: 'clamp(1.1875rem, 2.4vw, 1.5rem)'
    fontWeight: 400
    lineHeight: 1.4
  input:
    fontFamily: 'Host Grotesk, system-ui, Segoe UI, Roboto, sans-serif'
    fontSize: 'clamp(1.25rem, 4vw, 1.75rem)'
    fontWeight: 400
    letterSpacing: '-0.01em'
  item:
    fontFamily: 'Host Grotesk, system-ui, Segoe UI, Roboto, sans-serif'
    fontSize: '1.125rem'
    fontWeight: 400
    letterSpacing: '-0.01em'
  body:
    fontFamily: 'Host Grotesk, system-ui, Segoe UI, Roboto, sans-serif'
    fontSize: '1.0625rem'
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: 'tnum'
  label:
    fontFamily: 'Host Grotesk, system-ui, Segoe UI, Roboto, sans-serif'
    fontSize: '0.9375rem'
    fontWeight: 400
    lineHeight: 1.3
  small:
    fontFamily: 'Host Grotesk, system-ui, Segoe UI, Roboto, sans-serif'
    fontSize: '0.8125rem'
    fontWeight: 400
    lineHeight: 1.4
  app-display:
    fontFamily: 'Host Grotesk, system-ui, Segoe UI, Roboto, sans-serif'
    fontSize: 'clamp(2.25rem, 10vw, 3.5rem)'
    fontWeight: 400
    lineHeight: 0.98
    letterSpacing: '-0.04em'
  sentence:
    fontFamily: 'Host Grotesk, system-ui, Segoe UI, Roboto, sans-serif'
    fontSize: 'clamp(1.75rem, 7.4vw, 3.5rem)'
    fontWeight: 400
    lineHeight: 1.14
    letterSpacing: '-0.028em'
  sentence-wide:
    fontFamily: 'Host Grotesk, system-ui, Segoe UI, Roboto, sans-serif'
    fontSize: 'clamp(2.25rem, 3.4vw, 3.5rem)'
    fontWeight: 400
    lineHeight: 1.14
    letterSpacing: '-0.028em'
  profile:
    fontFamily: 'Host Grotesk, system-ui, Segoe UI, Roboto, sans-serif'
    fontSize: '1.375rem'
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: '-0.015em'
rounded:
  none: '0'
  device: '48px'
  island: '13px'
  device-detail: '3px'
  dot: '50%'
spacing:
  gutter: 'clamp(16px, 2.4vw, 32px)'
  section: 'clamp(96px, 16vw, 200px)'
  rows-top: 'clamp(48px, 8vw, 96px)'
  header: '56px'
  header-wide: '72px'
  target: '44px'
  control: '56px'
components:
  header-cell-cta:
    backgroundColor: '{colors.ink}'
    textColor: '{colors.black}'
    typography: '{typography.label}'
    rounded: '{rounded.none}'
    padding: '0 clamp(16px, 2.4vw, 32px)'
    height: '{spacing.header}'
  header-cell-cta-hover:
    backgroundColor: '{colors.ink-hover}'
  button-submit:
    backgroundColor: '{colors.glow}'
    textColor: '{colors.black}'
    typography: '{typography.body}'
    rounded: '{rounded.none}'
    padding: '0 20px'
    height: '{spacing.control}'
  button-submit-hover:
    backgroundColor: '{colors.glow-hover}'
  button-submit-disabled:
    backgroundColor: '{colors.muted}'
    textColor: '{colors.black}'
  chip:
    backgroundColor: 'transparent'
    textColor: '{colors.ink}'
    typography: '{typography.body}'
    rounded: '{rounded.none}'
    padding: '0 16px'
    height: '{spacing.target}'
  chip-picked:
    backgroundColor: '{colors.dusk}'
    textColor: '{colors.black}'
  input-underline:
    backgroundColor: 'transparent'
    textColor: '{colors.ink}'
    typography: '{typography.input}'
    rounded: '{rounded.none}'
    padding: '0 0 8px'
    height: '{spacing.control}'
  device-phone:
    backgroundColor: '{colors.raised}'
    textColor: '{colors.ink}'
    rounded: '{rounded.device}'
    padding: '14px 22px 40px'
    width: '360px'
  device-island:
    backgroundColor: '{colors.device-island}'
    rounded: '{rounded.island}'
    width: '92px'
    height: '26px'
  feed-best-fit-dot:
    backgroundColor: '{colors.glow}'
    rounded: '{rounded.dot}'
    size: '8px'
  button-ink:
    backgroundColor: '{colors.ink}'
    textColor: '{colors.black}'
    typography: '{typography.body}'
    rounded: '{rounded.none}'
    padding: '0 20px'
    height: '{spacing.control}'
  button-ink-hover:
    backgroundColor: '{colors.ink-hover}'
  button-disabled:
    backgroundColor: 'transparent'
    textColor: '{colors.muted}'
  chip-disabled:
    backgroundColor: 'transparent'
    textColor: '{colors.muted}'
  dimension-segment:
    backgroundColor: '{colors.rule}'
    rounded: '{rounded.none}'
    height: '2px'
  dimension-segment-done:
    backgroundColor: '{colors.ink}'
  dimension-segment-now:
    backgroundColor: '{colors.dusk}'
  answer-row:
    backgroundColor: 'transparent'
    textColor: '{colors.ink}'
    typography: '{typography.item}'
    rounded: '{rounded.none}'
    padding: '14px 0'
    height: '60px'
  answer-row-picked-dot:
    backgroundColor: '{colors.dusk}'
    rounded: '{rounded.dot}'
    size: '10px'
  spark:
    backgroundColor: 'transparent'
    textColor: '{colors.dusk}'
    typography: '{typography.body}'
    rounded: '{rounded.none}'
    padding: '0 14px'
    height: '{spacing.target}'
  spark-hover:
    backgroundColor: '{colors.dusk}'
    textColor: '{colors.black}'
---

# Design System: Firefly

## Overview

**Creative North Star: "Fireflies in Step"**

Firefly's world is a dark city full of small lights, and one of them answers you. Soft black runs
edge to edge. The first screen is a civic poster in two halves (revised 2026-11-26): a night
meadow of line-drawn grass where yellow fireflies float and glow, and a giant "Firefly"
wordmark with the Firefly mark beside it. Further down, the story's
swarm is a deep field in three tones (Glow, Dusk violet and Ember warm white). Over it sits a civic, almost municipal grotesk layer: very large, tight Host Grotesk in
warm white, small two-line labels, hairline rules and solid square cells. Nothing is decorated.
Hierarchy comes from size and from the muted-over-ink pairing, not from weight, colour or
containers.

The interface has no blue (decided 2026-11-25). Black is the ground and the neutrals are warm.
Dusk is violet, not blue: it comes from the cloud and returns in the interface as a quiet second
accent for state and for "Coming next". Night and Wing survive only inside the logo files, and
the mark keeps its own colours wherever it appears as the mark itself, including the hero's
lockup beside the wordmark. The landing page (`src/features/landing/`) is
always dark regardless of the visitor's setting, a confirmed exception. App screens will follow
the system light/dark setting, but no light system has been built, so this file records no
light-mode tokens; the root stylesheet's light defaults are placeholders.

Motion is drawn from real fireflies, and kept quiet (revised 2026-11-26: quick flashes read as
"constant flashing"). Every light wanders its own slow loop round a fixed home, so nothing
streaks or bunches; fireflies glow and dim slowly, each on its own 6s to 11s rhythm. Brush: a
pointer or finger moving through the meadow bends the grass aside and eases the fireflies away,
and both spring back; every firefly it wakes falls into step with one shared 2.6s beat. Call and response: tap the meadow and the fireflies nearby glow back in a
ripple. Falling into step: on scroll, five strangers
gather, turn solid Glow and synchronise (Kuramoto coupling) while the cloud dims around them. Every motion has a still frame. There is no photography; example events and the
example pod are synthetic and say so, and features that have not launched carry a "Coming next"
label.

The app's onboarding (`src/features/app/onboarding/`, built 2026-11-28) carries the same world
into a form that refuses to look like one: the profile writes itself as you answer. Each screen
is one sentence of a first-person paragraph at Sentence size, the scaffolding Muted and the
person's answers Ink, with the open blank lit in Glow as the screen's one light. Answers are
hairline rows and square chips; the action is a warm-white cell, because the light belongs to the
blank. The reveal, "Meet your Firefly", is the paragraph finished, and the only onboarding screen
whose action takes the Glow.

**Key Characteristics:**

- Soft black ground edge to edge; warm neutrals; no blue in the interface.
- One Glow highlight per screen in the interface, always solid. The cloud is atmosphere.
- Dusk violet as the quiet second accent: picked state, "Coming next", separators.
- Host Grotesk only, regular weight, tight negative tracking; size carries hierarchy.
- Two-line labels: a context line over the warm-white fact.
- Hairline rules and square cells instead of cards, shadows or gradients.
- Flat squares, dots and hairline grass; the only soft light is a firefly's halo as it glows.
- Phone first from 360px; everything readable with the motion switched off.
- In the onboarding, a sentence written as you go: Muted scaffolding, Ink answers, one Glow blank.

## Colors

Warm near-monochrome on soft black, with one chartreuse light, one quiet violet and a field of
three-tone motes.

### Primary

- **Glow** (glow): the light. In the interface, exactly one Glow highlight per screen: the
  best-fit dot in the feed demo, the pod in the story field, the Get started block. Also the
  focus ring, the input focus underline, the text caret and text selection, which appear only on
  interaction. Its hover, Glow Hover (glow-hover), is used only on the submit block and the
  reveal's action. In the cloud, Glow is one of three mote tones. In the onboarding, the Glow is
  the open blank's 3px underline (or the inline field's underline), then the 3px underline under
  the newest answer once a sentence is complete, and on the reveal the "Show my first events"
  block.

### Secondary

- **Dusk** (dusk): the cloud's violet, a quiet second accent (9.5:1 on black). Picked interest
  chips (a solid Dusk block with black text), the "Coming next" tag on the story HUD, and the
  marquee separators. In the cloud, the violet tone: 15% to 65% of the non-Ember motes depending
  on region, so some clumps lean violet and others yellow. In the onboarding: the current
  dimension's name in the top bar and its index segment, the dot on a picked answer row, a ticked
  row's filled square, picked chips, the reveal's spark outlines, and the "Coming next" context
  line over the pod-mate preview.

### Neutral

- **Soft Black** (black): every ground, the header bar, text on Ink, Dusk and Glow, the browser
  theme colour in dark mode.
- **Raised** (raised): the one raised surface, the drawn phone's screen. Depth by tone, never by
  shadow.
- **Ink** (ink): warm-white primary text, the fact line of every two-line label, and the solid
  fill of the header Get started cell, the skip link and the app's warm-white primary cell. Its
  hover is pure white (ink-hover), used only on those cells. In the onboarding, Ink is what the
  person has said: every answer in a sentence, and the done segments of the dimension index; in
  the story so far, answers drop to Ink at 80%.
- **Muted** (muted): context lines, ledes, row bodies, sources, captions, the input underline at
  rest, the disabled submit block, and the pod's names and ring in the field. In the onboarding,
  the sentence scaffolding, the story so far, prompts, the top bar's step count, unpicked row
  arrows, disabled chips and the disabled action's label.
- **Placeholder** (placeholder): input placeholder text only; dimmer than Muted so it reads as a
  hint.
- **Rule** (rule): Ink at 13%; every hairline (header bottom, mark-cell divider, row separators,
  strip borders, feed separators, footer top).
- **Rule Strong** (rule-strong): Ink at 28%; edges that frame a control or object (unpicked chip
  border, the phone screen's edge).
- **Ember** (ember): the cloud's warm white, 16% of its motes; the colour a pod-mate has before
  it lights; and the tap ring, drawn at 14%. Canvas only.
- **Device Bezel / Device Island** (device-bezel, device-island): the drawn phone's frame and
  camera island; nowhere else.
- **Error Coral** (error): an invalid email's message and input underline.
- **Mark Wing** (mark-wing): the wings of the Firefly mark only. Never an interface fill, text or
  rule.

### Named Rules

**The One Light Rule.** Each screen of interface has exactly one Glow highlight: in the feed demo
the best-fit dot, in the story the pod, in the closing section the Get started block. The hero has no
Glow interface element; its light is the cloud. Glow motes in the cloud are atmosphere and do
not count, but no interface element other than the one highlight may be Glow.

**The Light Follows the Blank Rule.** In the onboarding the one light marks where the person's
next words go. While a blank is open it holds the Glow; once every blank is filled the Glow rests
under the newest answer until Continue; a second blank or field waits in Rule Strong until it is
the open one. Because the blank holds the light, the action is the warm-white cell, never Glow.
The reveal has no blank, so its action is the screen's Glow, and nothing else on it is.

**The Quiet Dusk Rule.** Dusk marks state and what is coming; it never competes with Glow. It is
never the call to action, never the best-fit signal, never the pod. If a reader's eye goes to
Dusk before Glow, Dusk is doing too much.

**The No Blue Rule.** The interface has no blue. Grounds are black, neutrals are warm, Dusk is
violet. Night and Wing exist only inside the mark, which keeps its own colours.

**The Solid Glow Rule.** Glow as a highlight is drawn at full opacity; dimmed Glow turns olive.
Lit pod dots flash by swelling, not fading. (Cloud motes step through brightness; they are not a
highlight.)

**The No Glow on Paper Rule.** Glow never carries text or an essential indicator on a light
surface; on light, the glow becomes Night (brand/README.md).

## Typography

**Display Font:** Host Grotesk variable, 300 to 800, self-hosted (latin and latin-ext woff2,
`font-display: swap`), falling back to system-ui, Segoe UI, Roboto, sans-serif.
**Body Font:** the same family.

**Character:** one clean neo-grotesk from 6rem display to 13px labels, set like civic signage:
big, tight, regular weight, warm white on black. Tabular figures are on across the page.

### Hierarchy

- **Display** (400, 2.75rem to 6rem by 13vw, 0.94, -0.04em): the H1 (max 13ch), the closing "Get started." H2,
  and the footer wordmark (at 0.9 line height and -0.045em). Balanced wrapping.
- **Headline** (400, 2.25rem to 4.5rem, 1, -0.035em): section H2s and the marquee line.
- **Statement** (400, 1.875rem to 3.5rem, 1.06, -0.03em, max 20ch): each story chapter's single
  sentence, and the week number on the story HUD.
- **Title** (400, 1.375rem to 2rem, 1.15, -0.02em): row titles (H3).
- **Lede** (400, 1.1875rem to 1.5rem, 1.4, 34 to 38ch): the hero intro, chapter notes, section
  ledes, the footer line. Muted except the hero intro.
- **Input** (400, 1.25rem to 1.75rem, -0.01em): the email field; always 16px or more so iOS
  Safari does not zoom.
- **Item** (400, 1.125rem, -0.01em): feed event titles, and row bodies on wide screens.
- **Body** (400, 1.0625rem, 1.5; 52ch in rows): row bodies, chips, the submit label.
- **Label** (400, 0.9375rem, 1.2 to 1.3): two-line labels, header and nav, form label and
  messages, the scroll cue.
- **Small** (400, 0.8125rem, 1.4): sources, captions, feed places and reasons, the phone status
  bar, footer meta.

The phone's one-line heading ("For you this week") sits between Item and Title at 1.5rem, 1.2
line height, -0.02em. The only weight above 400 is 500: the header Get started cell, the Get started block,
the phone status bar and the field's canvas name labels, and in the app the warm-white and Glow
action cells.

The app's onboarding adds four roles:

- **App Display** (400, 2.25rem to 3.5rem by 10vw, 0.98, -0.04em; 3.5rem to 5.5rem by 6vw from
  900px): the welcome title (max 12ch) and the reveal title, "Meet your Firefly" (max 13ch).
  Balanced wrapping.
- **Sentence** (400, 1.75rem to 3.5rem by 7.4vw, 1.14, -0.028em; Sentence Wide, 2.25rem to 3.5rem
  by 3.4vw, from 900px): the profile sentence being written, the screen's H1. Pretty wrapping.
  Muted scaffolding, Ink answers.
- **Profile** (400, 1.375rem, 1.45, -0.015em, max 36ch): the finished paragraph on the reveal
  and on You.
- The story so far is set at Label size (1.4 line height, max 40ch); prompts at Body (1.45, max
  40ch); answer rows at Item with Label hints.

**The Sentence Is the Heading Rule.** An onboarding screen's heading is the sentence itself. No
label, step name or question sits above it; where the person is lives in the top bar.

### Named Rules

**The Size Not Weight Rule.** Hierarchy is carried by size and by the muted/ink pairing. Display
and headline stay at 400; nothing on the page is bold.

**The Tight Display Rule.** Tracking tightens as size grows: -0.01em at item and input, -0.02em
at title, -0.03em at statement, -0.035em at headline, -0.04em at display.

## Layout

Phone first at 360px, then 600px (form field and button side by side), 720px (the field's wide
layout) and 900px (header grows from 56px to 72px, header nav appears, rows, the feed demo and
the closing section's body split into two equal columns). Side gutters are a fluid `clamp(16px, 2.4vw,
32px)` plus the safe-area insets; sections are separated by a fluid 96px to 200px. Edge-to-edge
bands (header, strip, footer) run full width with hairlines; content columns are not boxed.

The page opens on a full-height (`100dvh`) hero in two halves, after the Lugano Living Lab poster
grammar (revised 2026-11-26). Phones and tablets below 900px stack it: the meadow edge to edge on
top (at least `clamp(240px, 40dvh, 420px)`, growing to take any spare height so a tall tablet has
no dead gap), a hairline, a row of three words spread across the width ("Events", "People",
"Your city"), then the wordmark lockup, the H1 at statement size, the muted intro and the scroll
cue. From 900px the meadow takes the right half (1.08fr), full height and edge to edge on the
right, behind a hairline; the left half sets the three words at the top and the lockup, H1,
intro and cue at the foot. The wordmark is sized to its column (`26cqi` stacked, `24cqi` wide,
capped at 10.5rem), Host Grotesk 400 at -0.055em, with the mark's slot (0.72em tall, at the
mark's proportions) beside it. The feed demo puts heading, lede and chips left and the drawn
phone right, top-aligned so the chips never move under the pointer as the feed changes height.
The "Coming next" story is a sticky full-height stage with five full-screen chapters scrolling
over it; chapter text sits low (phones) or low-left (wide), and the pod sits centred in the upper
third on phones or right of centre on wide screens. A HUD across the top of the stage keeps the
"Coming next" label visible through every chapter and fades in the week counter. Each caption sits on
a small solid black plate (6px by 10px padding), so the cloud never runs through its letters.

The field keeps text legible by placement, not by panels. The cloud spends its motes in the open
band above the text and thins behind it: brightness falls to 6% from 42% of the field's height on
phones (50% on wide screens), and the bottom 8% fades to nothing so the field has no hard lower
edge.

Rows are the main content grid: on phones `when | title` with the body below; on wide screens
`when | title | body` in 0.35 / 0.65 / 1 fractions so bodies line up with the right column of
the other sections.

Everything fixed to an edge uses `--safe-*`; full-height layouts use `dvh`; touch targets are at
least 44px and form controls 56px.

The onboarding is one column on phones (36rem plus gutters, full `100dvh`): the top bar (back
arrow, then the dimension name and number right-aligned, over the six-segment index), the story
so far and the sentence (28px above, 24px below), then the answers, then a foot that sticks to
the bottom on a black ground: a small muted "Private to you. Change it any time." over the
full-width action. From 900px it becomes two equal columns 96px apart (72rem plus gutters): the
top bar spans both (back, index, place in one row over a hairline), the sentence sticks in the
left column, and the answers and the action, with a hairline over it and at least 20rem wide,
sit in the right. The welcome screen follows the landing hero's grammar: on phones the meadow
fills the top (at least 200px) over a hairline, then the copy and the foot; from 900px the
meadow takes the right 7/12, full height and edge to edge behind a hairline, and the copy sits
at the foot of the left 5/12.

## Elevation & Depth

Flat. There are no shadows and no gradient or blurred fills anywhere in the build. One effect in
the onboarding is not depth and is recorded so it is not mistaken for a breach: new words arrive
through a 4px blur that clears within the write-in or fade (see the onboarding's motion). Nothing
rests blurred, nothing is masked, and no surface carries a gradient. Depth comes from tone (the
phone's Raised screen inside its Device Bezel, drawn as a solid 8px outline, not a shadow), from
hairlines, and from the field itself: a canvas of motes behind the text, dimming where text sits.

### Named Rules

**The Flat Light Rule.** Every light is flat, with one exception. Dust motes and the mark are
solid squares; the pod, the best-fit dot and the marquee separators are solid circles; a flash on
any of them is shown by size and brightness. The exception (approved 2026-11-26, "soft halo,
flashes only"): a firefly in the field glows with a soft radial halo while it flashes, drawn
under its flat core. Nothing else in the system rests blurred or gets bloom or glow; the
onboarding's 4px write-in blur clears as the words land and is motion, not light.

## Shapes

Square by default: header cells, chips, the submit block, the input and the skip link have no
radius, and the cloud's motes are tiny squares, so the field shares the interface's square
geometry. The circle carries meaning: a dot is a signal or a person (the pod, the best-fit dot,
separators, the pod's hairline ring, the tap ring). Rounded rectangles belong only to the drawn
phone: the screen (48px), the camera island (13px), the battery and home indicator (3px). Lines
are 1px hairlines; the focused input underline thickens to 2px. Arrows are thin line icons (1.5
stroke, square caps) drawn to match the hairlines.

The onboarding keeps the geometry: answer rows, chips, sparks, the tick square and the action
cells are square; the picked row's dot (10px) is the circle as a signal. Underlines carry state
by weight: 1px Rule Strong under a settled answer, 2px Rule Strong under a waiting blank, 3px
Glow under the open blank or the newest answer, 4px under an inline field being typed into. The
six index segments are 2px bars with 4px gaps.

## Components

### Block header

Square cells on a black bar with a hairline bottom, fixed to the top under the safe area. A mark
cell (header-height square, hairline right), the name ("Firefly"),
two-line nav links on wide screens (muted context over the link, underline on hover), and a
solid warm-white Get started cell flush right with black 500 text and an arrow. The Get started cell lifts
to pure white over 200ms ease-out; its focus ring is black, inset 4px, so it shows on Ink.

### Two-line label

The world's signature text unit: a context line stacked over the ink fact ("Thu · 7 pm · Free"
over the event title, "Built in" over "Safety", "Week" over the number). The context line is
Muted; on the story HUD the "Coming next" context line is Dusk, marking something not yet
launched. Used in the header, nav, feed items, story HUD and footer line.

### Hairline rows

An ordered or plain list between hairlines (top on each row, bottom on the list). Timed rows
lead with a muted `when` column; promise rows are `title | body`. No cards, icons or numbers. A
row describing something unlaunched uses "Coming next" as its `when`.

### Chips

- **Style:** square toggle buttons, 44px tall, 16px side padding, Body size, transparent with a
  Rule Strong border and Ink text.
- **State:** `aria-pressed`; picked is a solid Dusk block with black text. Hover sharpens the
  border to Ink; press scales to 0.97. Colour changes run 180ms ease-out.
- **Capped:** when a set allows a most (`max`) and is full, every unpicked chip is disabled: a
  Rule border, Muted text, a not-allowed cursor and no press scale. A picked chip is never
  disabled, so un-picking one frees the rest.

### Inputs / Fields

- **Style:** an underline field: transparent, no radius, 1px Muted underline, 56px tall, Input
  size, Glow caret.
- **Focus:** the underline turns 2px Glow; no outline.
- **Error:** the underline and the message turn Error Coral; a one-line message slot is reserved
  so the layout does not jump.

### Buttons

- **Shape:** square block (0 radius), 56px tall, 20px side padding, label and arrow spread apart.
- **Primary (submit):** Glow block, black text at 500. This is the section's one Glow.
- **Hover / Focus:** Glow Hover over 200ms ease-out; focus ring switches to Ink so it shows
  against Glow.
- **Disabled (sending):** Muted block, progress cursor.
- **Secondary:** the header Get started cell (above). Elsewhere, links are plain text with an arrow,
  like the scroll cue.
- **App cells:** in the app every button is the same full-width square cell (56px, 20px sides,
  label left and arrow right, a Rule Strong border that sharpens to Ink on hover, press 0.99).
  The **warm-white primary** is a solid Ink cell with black 500 text that lifts to pure white; it
  is the primary on the welcome screen, through every onboarding step (where the open blank holds
  the Glow), and on Tune your feed. The **Glow action** is the same cell in Glow, used in the
  onboarding only on the reveal. **Quiet** is the outlined cell with Muted text (Skip, when a step
  is still empty). **Disabled** is outlined in Rule with Muted text and a not-allowed cursor.

### Drawn phone with ranked feed (signature)

A phone drawn in code, max 360px wide: a Raised screen with a Rule Strong edge and 48px radius,
an 8px Device Bezel outline, a status bar (time, camera island, battery), and a home indicator
at 55% Ink. Inside, a one-line heading ("For you this week") and a short ranked list (four
events) separated by hairlines: muted "when · price" over an Item-size title, a small muted
place, and a one-line reason. Only the top event's reason carries the 8px Glow dot. Reordering
glides through view transitions (420ms, `cubic-bezier(0.16, 1, 0.3, 1)`) where supported, and
not under reduced motion; a visually hidden status line announces the top pick. Always captioned
as example events. The only rounded object in the system.

### Night meadow (hero, signature)

A canvas over the whole hero, drawing only inside the `.hero__meadow` frame (clipped to it),
re-measured whenever the frame resizes.

- **Grass:** `width / 3.5` plants (80 to 320), in three layers back to front (40%, 35%, 25%),
  filled in Muted at 16%, 24% and 36% alpha. Blades are tapered quadratic curves 1.6px to 4px at
  the base, 16% to 46% of the meadow's height (the back layer grows to 55% of that, the middle to
  75%); about one in eight is a hairline seed stem (42% to 72%) with five to eight 1.3px seed
  dots at its tip. One wind swell crosses the meadow every 9s, 1.4 swells wide, swaying each plant
  3% to 7% of its height round its own lean. The back and middle layers are drawn under the
  fireflies' light and the front layer over it.
- **Fireflies:** all Glow. `area / 5000` (30 to 90) round flat cores in the meadow, floating
  mostly round the grass tips (none in the top 8% or the roots), and `area / 1500` (60 to 380)
  specks of faint, flat, distant dust. A firefly rests at 14% and glows to full over about a
  second and a half, then fades more slowly (`fireflyGlow`: rise over 16% of its cycle, fade with
  a 15% time constant), every 6s to 11s, with a soft halo (radius 9px to 28px by depth, drawn
  additively at 80%). Lights fade out over the last 28px of the meadow's frame.
- **Brush:** a hand's whole path since the last frame is sampled every 12px; each plant whose
  upper part the path passes within 90px of bends away from the nearest point, up to 50% of its
  height, and springs back upright (stiffness 18/s², damping 3.2/s, a little sway as it
  settles). The fireflies are stirred as in the story's swarm, more gently (80px reach, 110px/s
  push), and tapping the meadow makes the fireflies within 180px glow back, rippling at 260px/s.
  `.hero__meadow` sets `touch-action: pan-y pinch-zoom`; only the meadow listens, never the text.
- **Logo:** the real mark (`FireflyMark cropped`: Wing wings, a Glow tail, flat) stands beside
  the wordmark from the first frame, with no animation (revised 2026-11-26: the user preferred
  the plain logo to lights gathering into it). The cropped viewBox (`125.7 95 260.6 326`) is the
  mark's true extent (the outer wing arcs bulge to x 126.7 and 385.3; the tail's foot is at y 420) plus one unit of clear space. Its slot (0.72em tall, aspect 260.6 / 326) stands on the
  wordmark's baseline, so the tail's foot sits on it and the wing tips meet the cap height.
- **Reduced motion:** one still frame of the meadow, no hint, no listening.

### Firefly swarm (story)

The "Coming next" story's canvas swarm on black, rebuilt 2026-11-26 after the earlier curl-noise
drift slowly combed the cloud into long filaments. Nothing follows a shared current: every light
has a fixed home and wanders its own slow loop round it (two sine terms per axis), so the swarm
keeps its shape for as long as the page is open.

- **Dust** (area / 240, 1,200 to 5,200): tiny flat squares (side 1.1px to 2.5px), mostly far
  (depth skewed low), looping 4px to 16px over 28s to 60s. Brightness scales with depth (35% to
  85%) under a gentle shimmer plus a brief spark. Tones: 16% Ember; of the rest, Dusk takes 15% to
  65% by region and Glow the remainder.
- **Fireflies** (area / 1,700, 140 to 560): round flat cores (radius 0.8px to 1.7px by depth),
  looping 16px to 62px over 16s to 40s. 70% Glow, 20% Ember, 10% Dusk. They glow slowly, as in
  the meadow, resting at 10%, with a soft radial halo (radius 7px to 24px by depth, peak alpha
  0.5) drawn additively under the cores, so overlapping lights pool.
- **Placement:** seeded fractal Perlin noise places homes in soft groves with open dark between
  them (a 12% floor for dust and 30% for fireflies keeps a scatter in the voids), weighted towards
  the open band above the text. Once the pod forms, the swarm clears inside the pod's ring (to
  8%, with a soft edge), so the five names sit on clean black.
- **Drawing:** 12 brightness steps batched by tone and shape; nothing under 1/16 brightness is
  drawn, so the ground behind text and at the field's edge stays clean black. Pixel ratio is
  capped at 2, the loop pauses off-screen and on tab hide, and the canvas is decorative and
  hidden from assistive technology: every idea is also in the text.
- **Home and offset:** every mote has a fixed home, its wander round it, and a pixel offset
  from it. Interaction only moves the offset; a damped spring (stiffness 11/s², damping 4.6/s,
  damping ratio about 0.7, so it heals in about 2s with no visible bounce) pulls it back, so the
  cloud parts and heals and is never scarred by a pass. There is no hard limit on the offset,
  which would pile motes into a visible ridge.
- **Stir:** a hand moving through the dark sweeps every mote within 90px of its whole path since
  the last frame (every pointer event, up to 12), not just its end point, so a fast move leaves
  one smooth wake rather than a row of holes. Each mote eases (quadratic falloff, the same at any
  frame rate) towards moving with the hand at 20% of its speed (capped at 1,600px/s) plus up to
  160px/s out of its way. The outward push scales with hand speed (full at 600px/s) and fades as
  a mote gets further from home, so a slow, jittering or circling hand leaves a soft eddy rather
  than digging a ringed hole. Motes right on the path part to alternate sides. A pointer that
  has stopped, or only just arrived, does not stir. A cancelled
  pointer (the browser taking a touch to scroll) ends the path. (The story's sticky stage is
  scrolled through, so there a hand stirs only as it moves.)
- **Waking into step:** a stirred mote wakes (fully across most of the reach, fading only at its
  edge; decaying with a 4s time constant, about two beats) and is pulled into step with one
  shared beat (2.6s per flash, Kuramoto coupling 9/s scaled by how awake it is). On the beat a
  woken mote brightens by up to 0.35 over its own resting light and grows up to 1.25x, then
  drifts back to its own rhythm as it falls asleep. The wake lifts only motes that are already
  showing: it never reveals one the text clearance hides, and answers to a call are limited by
  the same clearance, so nothing ever flashes behind text. The beat is the mark's tail: what a hand passes through
  falls into step with Firefly.
- **Call and response:** tapping the dark (not a link or control) makes motes within 220px
  answer, nearest first, rippling at 340px/s. Each answering mote brightens and swells up to 1.4x
  for 0.5s either side of its peak. One 1px Ember ring at 14% marks the call and fades as it
  reaches its edge.
- **Falling into step (story):** five pod-mates gather into a pentagon, cross-fade from Ember to
  solid Glow, gain a Muted hairline ring at 40% and muted 500 name labels, and synchronise as
  coupling rises with scroll. The cloud dims by 55% while the pod is lit. Lit pod dots flash by
  swelling.
- **Reduced motion:** a still frame, with no stir or call: the story's end state, the pod
  gathered, lit and in step.

### Story HUD

Top of the sticky stage: the two-line label with a Dusk "Coming next" tag, always shown, and a
right-aligned "Week" counter at Statement size. Items fade in with a 500ms exponential ease-out
and an 8px rise.

### Marquee strip

One slow line of headline-size event kinds between hairlines, separated by small Dusk dots,
looping over 60s linear. A visually hidden list carries the content once; the animation is off
under reduced motion.

### Footer wordmark

A two-line footer line at lede size, then the mark and "Firefly" at display size with meta
(place, copyright) set small and right-aligned.

### Profile sentence (onboarding, signature)

The screen's H1 is one sentence of the person's profile at Sentence size. Scaffolding is Muted;
each answer is Ink with a 1px Rule Strong underline (offset 0.18em) where its blank was. A blank
still to fill is an empty 3.2em by 0.8em slot with a 2px Rule Strong bottom edge and a visually
hidden label; the first open blank's edge is 3px Glow, the screen's one light. Once every blank
is filled, the newest answer's underline becomes 3px Glow (skip-ink off, so it runs unbroken
under descenders) and stays until Continue. A changed answer is keyed by its words, so it writes
itself in again.

### Inline field (onboarding)

Where the answer is typed, the field sits inside the sentence ("Hi, I'm ___."): no box, no
native styling, the sentence's own font and tracking, Ink text, Muted placeholder, and a 3px Glow
bottom edge that thickens to 4px while focused, with no outline. Where `field-sizing: content`
is supported it is exactly as wide as the words, so the full stop follows them; elsewhere 5.5em.
With two fields in one sentence (the wish), only the one to fill next carries Glow; the other
waits in Rule Strong.

### Dimension index and top bar (onboarding)

A 44px-high top bar: the back arrow (Back, or Cancel when editing from the reveal) on the left,
and on the right the current dimension's name in Dusk followed by its number in Muted
("Personality 2/6"), Label size. Under it, six equal 2px segments with 4px gaps: Rule for to do,
Ink for done, Dusk for the current one, changing over 480ms with the expo ease-out. It is a
`progressbar` to assistive technology; the words are hidden from it because the bar says the
same. Nothing sits between the bar and the story.

### Answer rows (onboarding)

Pick one as full-width rows between hairlines: at least 60px tall, 14px vertical padding, the
answer at Item size in Ink with an optional Label-size Muted hint below, and a 22px slot at the
end. For pick one, the slot holds a Muted 18px arrow that nudges 2px right on hover and, on the
chosen row, gives way to a 10px Dusk dot. For tick many, the slot is a 22px Rule Strong square
that sharpens to Ink on hover and fills Dusk with a black tick when ticked. The native input is
kept but invisible; keyboard focus draws the 2px Glow ring round the whole row. Choosing writes
the answer into the sentence, which is the confirmation; the row itself never turns Glow.

### Story so far (onboarding)

The last two sentences written before the current one, above it at Label size in Muted with
answers at Ink 80% and no underlines. Whole sentences only: never clipped, never faded (changed
2026-11-28 at the user's request, after a top-edge fade read as washed out). Decorative to
assistive technology; the reveal reads it all back properly.

### Warm-white primary cell

See Buttons. The onboarding action sits in the sticky foot under the "Private to you" note. It is
warm-white whenever the screen's Glow belongs to an open blank or an answer, Quiet when the step
is still empty and the label is Skip, and Glow only on the reveal.

### Meet your Firefly (onboarding reveal, signature)

The paragraph finished. An App Display title, then three sparks: square cells (44px tall, 14px
sides) outlined and lettered in Dusk that fill Dusk with black text on hover, each a link back to
the step it came from. Then the profile between hairlines: one continuous first-person paragraph
at Profile size, scaffolding Muted and answers Ink, every answer a link whose underline is
transparent until hover (Rule Strong). Dimensions skipped so far follow at Label size, each an
Ink link with a Rule Strong underline. A privacy section (Subtitle heading, Muted body) and a
hairline-topped preview of what a pod-mate will see, under a Dusk "Coming next" context line,
close it. The action, "Show my first events", is the Glow cell. You reuses the same paragraph.

### Welcome screen

The app's first screen reuses the landing page's night meadow (the hero field, its own seed,
still under reduced motion) in its own frame, then the Firefly lockup, an App Display title, a
lede, the warm-white "Get started" cell, a text link to log in, and a small Muted note. Its light
is the meadow's fireflies; no interface element on it is Glow.

### Onboarding motion

All four animations live inside `prefers-reduced-motion: no-preference` and use the expo
ease-out (`cubic-bezier(0.16, 1, 0.3, 1)`).

- **Write-in** (560ms): a new answer in the sentence clips in from left to right
  (`inset(0 100% 0 0)` to none) while a 4px blur clears, so the words are written along the line.
- **Settle** (620ms): on each new step the story so far rises 24px from transparent, as the
  finished sentence joins the lines above.
- **Arrive** (620ms, 60ms later): the new sentence rises 14px from transparent.
- **Reveal stagger** (700ms each): the paragraph's sentences fade in from transparent through a
  4px blur, 70ms apart (the 14th at 910ms).
- **Reduced motion:** none of the four is declared, so answers, sentences and the paragraph
  appear in place; the global clamp shortens every remaining transition (index segments, chips,
  rows) to 0.01ms. The welcome meadow is a still frame.

## Do's and Don'ts

### Do:

- **Do** keep one Glow highlight per screen in the interface, at full opacity.
- **Do** use Dusk only as a quiet second accent: picked state, "Coming next", separators.
- **Do** keep the interface blue-free: black grounds and warm neutrals; Night and Wing only
  inside the mark.
- **Do** set display type in Host Grotesk 400 with negative tracking (-0.04em at display).
- **Do** pair a context line over an Ink fact for labels.
- **Do** separate content with 1px hairlines at Ink 13%, and frame controls with Ink 28%.
- **Do** keep header cells, chips, buttons and inputs square (0 radius).
- **Do** thin the field behind text instead of putting text on a panel.
- **Do** give every motion a still version under reduced motion, and pause canvas loops when
  off-screen or the tab is hidden.
- **Do** label example events and the example pod as made up, and unlaunched features as
  "Coming next".
- **Do** let the open blank hold an onboarding screen's Glow, and rest it under the newest answer
  once the sentence is complete; use the warm-white cell for the action there.
- **Do** set onboarding answers in Ink and the sentence around them in Muted.
- **Do** say where the person is in the top bar (Dusk dimension name, Muted number, six segments).
- **Do** disable unpicked chips when a capped set is full, and never disable a picked one.

### Don't:

- **Don't** add shadows, gradients, blur, bloom or glows to dust, dots, the mark or surfaces (a flashing firefly's halo is the one exception).
- **Don't** make Dusk a call to action or a highlight that competes with Glow.
- **Don't** use bold weights for hierarchy; use size.
- **Don't** wrap content in cards; the drawn phone is the one framed object.
- **Don't** use Night, Wing or any blue as an interface fill, text or rule colour.
- **Don't** put Glow text or essential Glow indicators on a light surface.
- **Don't** load fonts from a CDN; Host Grotesk is self-hosted.
- **Don't** invent light-mode tokens from the landing page; the light system is unbuilt.
- **Don't** put a label, step name or eyebrow above an onboarding sentence; the sentence is the
  heading.
- **Don't** make an onboarding action Glow while a blank or answer holds the light; only the
  reveal's action is Glow.
- **Don't** leave a blur resting on anything (the write-in blur clears as the words land), and
  don't fade or clip text with a mask: show fewer whole lines instead.
