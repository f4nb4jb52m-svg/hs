# HS — home fitness and personal training (PWA)

A complete, installable training app. It runs in the browser, installs to a phone's
home screen, works offline, and costs the user nothing.

**Status: milestone 1 is built and tested.** Training, assessment, programs, the
workout player with spoken coaching, progress analytics and offline support all work
today. See `docs/roadmap.md` for what is deliberately not built yet.

## Run it

```bash
cd hs
python3 -m http.server 8080      # any static server works
# open http://localhost:8080
```

To install on a phone the page must be served over HTTPS (or localhost):
iPhone — Share → Add to Home Screen. Android — menu → Install app.

## What is in the box

| Area | What it does |
| --- | --- |
| Brand | Palette sampled from the original HS logo, logo used untouched, splash screen, installable icon set |
| Languages | Arabic (RTL) and English (LTR), full interface, per-device |
| Onboarding | Name, age, gender, height, weight, activity, experience, goals, days, session length, environment, space, preferences, limitations |
| Assessment | Five field tests adapted to age and limitations, producing the starting level |
| Levels | Beginner / intermediate / advanced with different volume, rest, exercise pool and progression |
| Library | 36 exercises, 20 fields each, bilingual, with an animated figure |
| Programs | 12 structured programs with weekly schedules and progression rules |
| Generator | Builds warm-up, main work and cool-down for 5–60 minutes |
| Player | Timers, sets, rounds, rep counting, skip/pause, three coach voices in two languages |
| Progress | Real totals, streaks, weekly volume, consistency, personal records, history |
| Offline | Service worker + local storage; the whole app is cached |

## Structure

```
index.html            app shell
manifest.webmanifest  install metadata
sw.js                 offline cache
css/app.css           design system
js/core/              state, i18n, router
js/data/              exercises, programs
js/engine/            levels, assessment, generator, progress, coach
js/ui/                components, animated figure, screens
tests/                unit tests + headless browser end-to-end
docs/                 architecture, testing, roadmap
```

## Tests

```bash
node --test tests/                       # logic and data integrity
node tests/e2e.mjs                       # real browser walk-through (needs a server on :8123)
```

`tests/e2e.mjs` drives Chrome through onboarding, the assessment, a workout and the
progress screens, and fails on any console error. See `docs/testing.md`.

## Not here yet

Filmed 3D demonstrations, the AI coach, camera pose tracking, gamification and
community, the admin dashboard, health-platform sync. The brief lists these for
later milestones; nothing in the app pretends they exist.
