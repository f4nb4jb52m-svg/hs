# Roadmap

The brief lists six milestones. Milestone 1 is built. The rest is not, and the app
never claims otherwise.

## Milestone 1 — foundation and core training (done)

Brand from the logo, bilingual UI with RTL, onboarding, five-test assessment,
three levels, 36-exercise library with animated demonstrations, 12 programs, workout
generator, player with timers and spoken coaching, progress analytics, offline
support, no paywalls.

## Milestone 2 — the AI coach

Conversation that reads the stored profile and history, adjusts the plan, answers
training questions, and explains exercises. Needs a model key supplied by the owner
and a rule layer that refuses unsafe prescriptions. Not started.

## Milestone 3 — camera motion tracking

On-device pose estimation (MediaPipe / TensorFlow Lite in the browser), rep counting
from joint angles, form feedback, post-set report. Needs camera permission, a
privacy explanation and a non-camera path. Not started.

## Milestone 4 — gamification and community

XP, ranks, challenges, leaderboards, achievements, friends, feeds. Needs a backend
and accounts; the app is device-local today. Not started.

## Milestone 5 — admin dashboard

Exercise and program management, content, users, analytics, roles. Needs a backend.
Not started.

## Milestone 6 — health platforms

Apple Health / Android Health Connect sync. Both are native-only surfaces; a PWA
cannot read them. This needs a native wrapper or a companion app.

## Known limits of the current build

- Data is per device. There is no account and no sync.
- The animated demonstrations are a 2D rig, not filmed 3D.
- Speech uses the device's own voice engine, so the voice differs by phone.
- Tested in headless Chrome at phone size; not yet on a physical iPhone or Android.
