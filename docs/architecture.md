# Architecture

Static, dependency-free PWA. No build step, no framework, no server: the whole
product is HTML, CSS and ES modules, so it starts fast and runs from a cache.

## Layers

```
core/     state.js   persistent state (localStorage, versioned)
          i18n.js    two locales, t(), direction, number/date formatting
          router.js  hash routes with params, leave-hooks for cleanup
data/     exercises 36 exercises × 20 fields, bilingual tuples [en, ar]
          programs  12 programs: level, schedule, progression, completion
engine/   levels     the three levels and their progression maths
          assessment five tests, age/limitation adaptation, scoring, level decision
          generator  session builder (warm-up / main / cool-down) from profile + time
          progress   totals, streaks, weekly series, PRs, consistency
          coach      speech synthesis, three personalities, two languages
ui/       components shared chrome, rings, bars, charts, sheets, toasts
          figure     SVG joint rig + pose functions per movement motif
          screens/   one module per screen
```

The engine layer has no DOM dependencies, which is what makes it testable in Node.

## Data flow

`store.state` is the single source of truth:

```js
{
  version: 1,
  profile: { name, age, gender, height, weight, activity, experience, goals[],
             daysPerWeek, days[], minutes, environment, space, preferences[],
             limitations[], injuries, level, assessment },
  settings: { lang, coach, voice, voiceRate },
  history: [ { id, date, title, level, minutes, completed, steps[] } ],
  activeProgram: { id, startedAt, day } | null,
  draft: plan | null            // the session the player is running
}
```

Screens read it, mutate it through `store.set()`, and re-render. History entries
store each step with its exercise id, work seconds, reps counted and whether it was
completed — every number on the progress screens is derived from those records.

## Session generation

`generateSession({ profile, minutes, focus, seed })`:

1. Level config gives sets, work seconds, rest seconds, exercise count and the
   highest exercise difficulty allowed.
2. `progressionFor()` adds earned volume from completed sessions.
3. Blocked exercises are removed from the pool: limitations (knee, shoulder, wrist,
   back, ankle, heart, blood pressure), preferences (no jumping, nothing on the
   floor, no kneeling) and small spaces.
4. Warm-up and cool-down are sized from the time budget; the main block is fitted to
   what is left by shortening work intervals before dropping sets.
5. Selection is seeded, so the same day and profile produce the same session.

## The animated figure

`js/ui/figure.js` holds a small joint rig. Each movement motif is a function of the
phase (0–1) returning hip, shoulder, hands, feet and bend amounts; knees and elbows
are derived with a perpendicular offset, then drawn as rounded SVG segments with a
near/far depth offset. Twelve motifs cover the 36 exercises (squat, lunge, push-up,
plank, side plank, jack, knee raise, heel kick, skater, burpee, climber, quadruped,
bridge, lying core, jump, fast feet, inchworm). Keyframed motifs interpolate between
named poses.

## Accessibility and i18n

`document.documentElement.dir` follows the language, layout uses logical properties
(padding-inline, inset-inline), numbers and dates go through `Intl`, and motion
respects `prefers-reduced-motion`. Interactive controls are real buttons with
`aria-pressed` / `aria-current` state.
