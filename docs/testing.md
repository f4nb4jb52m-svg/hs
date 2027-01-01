# Testing

Two layers, both runnable locally.

## Unit and data tests — `node --test tests/`

14 tests covering the parts that decide what the user trains:

- i18n: both locales define exactly the same keys and none are empty.
- Library: 36 exercises, every field present in both languages, no duplicate ids,
  no broken easier/harder links, every exercise has a real animation motif.
- Levels: sets, rest and exercise pool genuinely differ; beginners never receive
  explosive work.
- Assessment: age and limitation adaptation (chair squat, wall push-up, skipped step
  test for a heart condition), monotonic scoring, inverted heart-rate scoring,
  safety caps on the resulting level.
- Generator: blocked exercises never appear for the matching limitation, every
  duration from 5 to 60 minutes lands inside its time budget with three blocks,
  the same seed reproduces the same session, advanced sessions keep more sets and
  less rest than beginner ones.
- Programs: twelve programs, schedules match their stated training days.
- Progress: streaks across day boundaries, personal records, totals, series length.
- Copy: no subscription, premium or paywall language in either locale.

## End-to-end — `node tests/e2e.mjs`

Starts nothing itself: run a static server on port 8123 first. It drives headless
Chrome over the DevTools protocol (no browser-automation dependency):

1. Boots the app, waits for the splash to clear.
2. Walks the whole onboarding: language, welcome, basics, activity, experience,
   goals, schedule, environment, preferences, limitations.
3. Runs all five assessment tests through their real timers and counters.
4. Checks the assessment produced a level and continues to the dashboard.
5. Opens the library (36 cards), an exercise page, and proves the figure animates by
   comparing two frames of the SVG rig.
6. Builds a 15-minute session, starts the player, proves the timer counts down and
   the demonstration renders, counts reps, skips into the rest phase.
7. Finishes the session, checks the summary and that exactly one history record was
   written to storage.
8. Opens progress, challenges and profile, switches the language and verifies the
   document flips to LTR.
9. Verifies the service worker registered and the app shell is cached.
10. Fails on any console error.

Screenshots are written to `screenshots/`.

## What the tests do not cover

Real phone hardware (notch, iOS Safari quirks, install prompts), speech output on a
device, and performance on low-end hardware. Those need a physical device.
