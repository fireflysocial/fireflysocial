# Demo stories

"Try the demo" (on the welcome and sign-in screens) plays a scripted story from one of the JSON files in `scenarios/`. Everything in them is **made up**, and the app labels it that way. No real person or event is ever involved, and nothing here reaches Supabase.

| File | Story |
|------|-------|
| `collaborators.json` | Alex, looking for collaborators and a co-founder: founders' build nights, a hackathon, bouldering |
| `new-in-town.json` | Robin, new in town and looking for friends: a run club, board games, a language exchange |

## How the story plays

1. Open the first event in the file's `pod` and tap **I'm going**, then opt in to meeting people.
2. The demo bar's **Next** skips to the next moment: the pod forms, the event starts, after the event.
3. Mark who you met and choose who to keep meeting. Everyone you both picked becomes a **circle**.
4. On a circle: **Go together?** on an event, **Next** for their reply, then go, then say whether you met up.
5. **Invite someone** (another person you keep meeting) to make it three. Meet three times and the circle is established.

**Options** on the demo bar switch story, reset, or leave the demo.

## Editing a story

Edit the JSON, save, and reload. The file is checked when the app starts: a mistake stops the app with a message naming the field (for example `people[2].keepsMeeting must be true or false`), so nothing breaks quietly.

| Field | What it does |
|-------|--------------|
| `note` | Must say everything is made up. |
| `id`, `title` | The story's id and the name shown in **Options**. |
| `cityId` | A city Firefly knows (`vancouver`). Times are local to it. |
| `profile` | The demo person: `firstName`, at least three `interests`, and `intents` (`friends`, `network`, `collaborators`, `cofounder`, `events`). |
| `people[]` | The made-up people on the other side. See below. |
| `events[]` | See below. |
| `pod` | `eventId` (the first event), `members` (people ids) and the pod `word`. |
| `beats` | `afterHours`: when "How was it?" arrives after an event. `suggestionDays`: when the first "Go together?" idea arrives after a circle forms. |

**People.** `id`, `firstName`, `intents` (`make-friends`, `grow-network`, `find-collaborators`, `meet-cofounder`, `open-to-anything`), `interests`, a `prompt` from the app's list and a short `answer` with no contact details, and `shares` (`instagram` / `linkedin` handles they share back). Their scripted behaviour:

- `metBack`: do they mark "We met" back?
- `keepsMeeting`: do they choose to keep meeting? If not, that's never shown.
- `acceptsGoTogether`: `true` or `false` for each event id.
- `acceptsCircleInvite`: do they agree when a circle invites them, or when someone is invited to theirs?
- `replyMinutes`: how long they take to answer, in demo time.

**Events.** `id`, `title`, `day` (days after the demo starts) and `time` (`HH:mm`, local), `durationMinutes`, `venue`, `neighbourhood`, `seriesId` (the same id for every night of a weekly event, or `null`), `interests` and `intents`.

Keep titles true on any weekday: the demo's dates are counted from the day it starts, so "Weekend hackathon" could land on a Tuesday.
