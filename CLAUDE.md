# Schedule — Project Plan

> Working notes for Claude Code and for me. This file is the source of truth for
> *what we're building and why*. Update it as decisions get made.

## Status

- **Phase:** Building. Milestones 1 (skeleton + storage) and 2 (to-dos) **done**:
  add/check/delete, priority tagging, and day/week/month/year scope tabs, all
  persisted. Next up: milestone 3 (day view — events + due routines). Real app
  lives at the top level: `index.html`, `css/style.css`, `js/store.js`,
  `js/app.js`. Run by opening `index.html`.
- **Purpose:** A **personal schedule-management app** for myself. It pulls
  several kinds of "things I need to keep track of" into one place: recurring
  routines, reminders that nudge me, a calendar, a day-by-day schedule, priority
  tagging, and multiple to-do lists. See [Features](#features).
- **Scope:** Single user (me), my own devices. No accounts, no sharing — for now.

## The big decision: app or website?

**Goal: an app. Starting point: a website.** I'd rather make an app, but I'm
deferring that conversion until I get there. We begin as a static web app and
migrate, because the web-app path I picked already bends toward "app":

- A **PWA** (web app + `manifest.json` + service worker) *is* an installable app
  — it goes on a phone home screen, opens fullscreen with no browser chrome, and
  works offline. That's the cheapest, lowest-risk bridge to "an app" and it
  reuses 100% of the website code. **This is the planned route.**
- If a PWA isn't "app enough" later, the same HTML/CSS/JS can be wrapped into a
  real installable binary (e.g. Tauri or Capacitor) without a rewrite.
- Either way, building the website first means I have something working *now*
  and the doubt about "running an app" never blocks me from making progress.

See [Future](#future-only-if-needed) and milestone 7 for the conversion.

**Decision for now: build a static, client-side web app.**

Why, given the doubt about whether I can "run an app":

- A website *is* the app. The browser is the runtime, so there is nothing extra
  to install, compile, or keep running. This is the exact friction that made me
  unsure — it disappears here.
- It matches what already works in this workspace. `Hamstersarus_Website` and
  `camera_puzzle_game` are plain `index.html` + JS with **no build step**. The
  Java projects (`Fight`, `2048`) are the ones that need a JDK and a whole
  Docker + ttyd setup just to let other people run them. We avoid that.
- It runs everywhere with no work: double-click `index.html` locally, or open it
  on a phone. Same code.
- **No backend for phases 1–7.** All the core features run in the browser with
  data in `localStorage`, so I get a working, useful app with zero hosting.

**A backend does arrive — but only at the end (milestone 9).** SMS and email
reminders can't be sent from a browser and must fire on schedule while the app is
closed, so notification *delivery* needs a small scheduled cloud server. Building
everything else first means that server stays tiny: it only handles sending
reminders, not the whole app.

## Features

Grouped by how hard they are to build, so the easy wins come first and the one
feature that changes the architecture is called out plainly.

### Fit the no-backend baseline (build these first)

- **Calendar** — month/week view of dated items.
- **Day-by-day schedule** — a single day's timeline, the default "today" view.
- **Routines** — ordered checklists I do regularly, so I don't have to
  re-remember the steps. Two flavors:
  - *Ordered steps* — e.g. skincare order, the order I take medication.
  - *Frequency-based* — e.g. "shampoo twice a week," "moisturize every other
    day." Each routine knows its cadence and shows up as due on the right days.
  - Each routine picks one of **two cadence modes** (both supported):
    **flexible count** ("twice a week" = 2 check-offs anytime that week, app
    shows how many are left) or **fixed days** (assign Mon/Thu, due exactly
    those days).
- **Priority-level tagging** — tag any item (low / medium / high, or similar);
  used for sorting and color in every view.
- **To-do lists, multiple scopes** — separate lists for **day / week / month /
  year**. An item can be checked off; rolling over uncompleted items is a later
  nicety.
- **Sticky notes (the content part)** — free-text notes attached to a day or
  item. Creating, showing, and storing them needs no backend. A reminder's time
  can be an **exact datetime** or a **lead time** ("remind me 30 min before").
- **Data export / import** — a button to download all data as a JSON file and
  re-import it. Cheap insurance against `localStorage` being wiped before the
  backend exists, and handy for moving between browsers.

### Breaks the no-backend baseline (the real fork) ⚠️

- **Sticky-note reminders / notifications** — actually *delivering* a nudge.
  **Decided channels:** in-app + **SMS (text)** + **email**; phone push is
  deferred for later. How each is delivered:
  - **In-app reminder** (while the app is open): easy, no backend. *Start here.*
  - **SMS / text:** needs a backend **plus** a paid third-party service
    (e.g. Twilio) and a verified sender number. Costs money per text.
  - **Email:** needs a backend plus an email-sending service (e.g. Resend,
    SendGrid, or SMTP). Usually free at low volume.
  - **Phone push (deferred):** needs the PWA (service worker) + a push server.
    Revisit after the app conversion.

  **Consequence — this app WILL have a backend.** SMS and email can't be sent
  from the browser, and reminders must fire on schedule even when my computer and
  the app are closed. That means a small **always-on (or scheduled/cron) server
  in the cloud** that stores due reminders and sends them at the right time. This
  is the single biggest step up in cost and complexity in the plan, so it's
  sequenced last (milestone 9), after everything else works locally. Details in
  [Open Question #1](#open-questions) and [Future](#future-only-if-needed).

## Stack

Chosen to mirror the no-build web projects already in this repo.

- **HTML + CSS + vanilla JavaScript.** No framework, no bundler, no `npm`.
- **Storage:** `localStorage` (JSON). Persists per-browser. No accounts.
- **Dates:** native `Date` + the built-in `Intl` API for formatting. No date
  library unless we hit a real wall.
- **Optional later:** turn it into a PWA (add `manifest.json` + a service
  worker) so it installs to a phone home screen and works offline.

No dependencies = nothing to break, nothing to update, nothing to "run."

## Proposed file structure

```
schedule/
  CLAUDE.md        # this file
  index.html       # markup + entry point
  css/
    style.css      # styling
  js/
    app.js         # app wiring / entry
    store.js       # load/save to localStorage (one place owns the data)
    render.js      # draw the calendar/list from data
  README.md        # short human-facing "what is this + how to open"
```

Start flatter if it's simpler (single `app.js` like `camera_puzzle_game`); split
into the files above once `app.js` gets uncomfortable.

**Mockups (visual only, not the real app):** the `mockups/` folder holds
`mockups/mockup-*.html` + `mockups/css/mockup.css` — a navigable static prototype
of the look and every screen (day, calendar, to-dos, routines, notes, add-form,
settings) wired together by a bottom nav. Open any `mockups/mockup-*.html` in a
browser. Sample data, no logic/storage. Use them as the visual reference when
building the real views.

## Data model (first draft)

One array of items in localStorage under a single key (e.g. `schedule.items`),
where each item has a `type` and shares a common core. Type-specific fields hang
off that. This keeps every view reading from one list.

**Shared core (every item):**

```js
{
  id: "uuid",
  type: "event" | "routine" | "todo" | "note",
  title: "string",
  priority: "low" | "medium" | "high" | null,
  notes: "string",
  createdAt: "ISO 8601 datetime"
}
```

**Per type, add:**

```js
// event  — shows on calendar + day view
{ start: "ISO 8601 datetime", end: "ISO 8601 datetime | null" }

// routine — recurring; "due" computed from recurrence, not stored per day
{
  recurrence: {
    // flexible-count modes:
    kind: "everyNDays" | "timesPerWeek" | "weekdays",
    n: 2,                       // everyNDays: every 2 days  (flexible count)
    count: 2,                   // timesPerWeek: 2 times/week (flexible count)
    // fixed-days mode:
    days: ["Mon","Wed"]         // weekdays: due exactly these days
  },
  doneLog: ["ISO date"],        // check-off history; flexible count reads this
  steps: ["string"]            // ordered checklist (skincare/medication order)
}

// todo — belongs to one list scope
{ scope: "day" | "week" | "month" | "year", done: false, dueDate: "date | null" }

// note  — sticky note, optionally pinned to a day + optionally reminds
{
  pinnedDate: "date | null",
  reminder: {
    at: "datetime | null",          // exact time, OR…
    leadMinutes: 30,                // …fire N minutes before the item's start
    channels: ["in-app" | "sms" | "email"]
  } | null
}
```

Notes:

- **Recurrence is computed, not duplicated.** A "shampoo twice a week" routine is
  one record; the day view asks "is this due today?" rather than us creating 100
  rows. Simpler storage, and editing the routine just works.
- `priority` and `notes` live on the core so tagging and free text work on
  *anything*.
- This is a first draft — expect to adjust field names as the first real views
  get built (milestone 4 revisits it).

## Milestones

Sequenced so something is usable early and the hard parts (recurrence,
notifications, the app conversion) come once the foundation is proven.

1. ~~**Skeleton + storage**~~ ✅ — `index.html` opens; `store.js` saves/loads the
   items array via localStorage (verified to survive reload). Run-by-opening-a-
   file loop confirmed.
2. ~~**To-dos**~~ ✅ — add/check/delete items with a `scope`
   (day/week/month/year) via tab switcher, plus `priority` tagging. Persisted,
   priority-sorted, done items sink, per-scope empty states.
3. **Day view** — today's events + todos + due routines on one timeline.
4. **Calendar** — month/week grid of events; click a day to jump to its day
   view.
5. **Routines** — ordered steps *and* frequency-based recurrence; "is it due
   today?" logic feeding the day view.
6. **Sticky notes (content)** — create/show notes, pin to a day. No delivery yet.
7. **Polish + backup** — styling, mobile layout, empty states, priority colors,
   and the **export/import JSON** button (can land earlier if data starts
   piling up).
8. **Turn it into an app** — add PWA bits (`manifest.json` + service worker) so
   it installs to the phone/desktop home screen and runs offline. This is the
   real goal, deferred here on purpose. Push to GitHub Pages so it's installable
   from a URL. (Escalate to Tauri/Capacitor only if a PWA isn't enough.)
9. **Notification delivery (adds a backend)** — stand up a small scheduled
   cloud backend that stores due reminders and sends them by **SMS and email**
   on time, even with the app closed. In-app reminders can land earlier (no
   backend); SMS/email are the work here. Biggest step up in the plan — last on
   purpose.

## How to run (no tooling required)

- **Simplest:** open `index.html` in any browser (double-click, or
  `file://`).
- If something needs a real server origin later (service workers do), run a
  throwaway static server from this folder:
  `python3 -m http.server` → visit `http://localhost:8000`.

## Open questions

None of these block milestones 1–7. Answer them before the milestone they gate.

1. **Notification channel** — DECIDED: in-app + SMS + email; phone push later.
   Still concrete-to-do for milestone 9: pick the SMS provider (Twilio?) and
   email provider (Resend/SendGrid?), and decide where the scheduled backend
   lives (a free-tier cron/serverless function vs a small always-on host).
2. **Default landing view** — DECIDED: today's day view.
3. **To-do rollover** — DECIDED: no rollover in v1; unfinished items stay on
   their original date.
4. **Still single-user?** If "share with someone" ever enters the picture,
   localStorage isn't enough and we add a backend — see [Future](#future-only-if-needed).

**Also decided:** priority scheme is **low / medium / high** (color-coded).
Frequency routines support **both** modes — see [Features](#features).

## Future (only if needed)

- **Cross-device sync / sharing:** the milestone-9 backend could also store the
  schedule itself (not just reminders), which would give sync across my devices
  as a bonus. Only pursue if I actually want it.
- **PWA / offline install** — the planned path to making this a real installable
  app (see milestone 7). Listed here too as the natural escalation point.
- **Native wrapper (Tauri / Capacitor)** — only if the PWA doesn't feel like
  "enough of an app." Reuses the same web code.
- **Notification delivery** — see [Features](#features) and milestone 9. In-app
  is free; phone push needs the PWA + a push server; email needs a backend. This
  is the feature most likely to require leaving the pure no-backend world.

## Visual design / aesthetic

Pulled from my moodboard: a **dark, dreamy "lavender sky" look** — purple →
magenta, neon glow, translucent panels, monospace + ASCII sparkle. Dark theme is
the *only* theme; there is no light mode.

### Palette (CSS custom properties)

```css
:root {
  /* backgrounds — near-black with a purple tint, never pure black/white */
  --bg-0:      #0E0B16;   /* app background */
  --bg-1:      #160F26;   /* raised areas */
  --surface:   #1E1633;   /* panels/cards (often shown ~85% opacity for glass) */
  --border:    #3A2D5C;   /* subtle panel borders */

  /* purple → magenta accent ramp */
  --violet:    #8B5CF6;   /* primary accent / buttons */
  --lavender:  #A78BFA;   /* lighter accent, links */
  --magenta:   #C026D3;   /* hot accent, highlights */
  --pink:      #E879F9;   /* brightest pop */
  --glow:      #B388FF;   /* used in box-shadow/text-shadow for neon */

  /* text */
  --text:      #EDE9FE;   /* primary (lavender-white) */
  --text-dim:  #A99FC9;   /* secondary/muted */

  /* priority tags (low / medium / high) — stays on-palette */
  --prio-low:  #6D5B8A;   /* muted lavender */
  --prio-med:  #A78BFA;   /* lavender */
  --prio-high: #E879F9;   /* magenta-pink, draws the eye */
}
```

### Type

- **Display / headers:** a bold, slightly condensed sans for impact (the poster
  look) — e.g. *Space Grotesk* or *Orbitron*.
- **Body + data/times:** a monospace, leaning into the terminal vibe — e.g.
  *Space Mono* or *JetBrains Mono*. Times, counts, and dates especially want
  monospace.
- Load via Google Fonts (a `<link>`, no build step). One display + one mono is
  enough.

### Surfaces & effects

- **Glass panels:** `--surface` at ~85% opacity + `backdrop-filter: blur()` over
  a subtle gradient/wallpaper background, with a 1px `--border` and rounded
  corners (~12–16px), like the Discord/ricing cards.
- **Neon glow** on accents only (active buttons, due/high-priority items,
  headings): `box-shadow`/`text-shadow` using `--glow`. Use sparingly so it
  stays special.
- **Background:** a dark purple gradient; optionally a faint blurred image. Keep
  contrast high enough that text stays readable.

### Decorative motifs (cheap, big payoff)

- Unicode sparkle/divider accents: `✦  ⋆  ˚  ｡  ꒰ ꒱`, dashed rules like
  `─── ✿ ───`, used in headers and empty states.
- Small emoji/glyph icons per item type (e.g. 🜂 routine, 🗒 note, ✓ todo) —
  optional, keep tasteful.

### Guardrails

- Readability first: the moodboard is *low-contrast pretty*, but body text must
  stay legible (`--text` on `--bg-0`). Decoration never fights content.
- Color is on-palette only — no off-theme reds/greens; even "done"/"overdue"
  states use the purple→magenta ramp (e.g. dim vs. glowing).

## Conventions

- Keep it dependency-free and buildless for as long as possible.
- One module owns data access (`store.js`) — UI never touches localStorage
  directly.
- Prefer readable vanilla JS over cleverness; match the plain style of the
  existing web projects here.
