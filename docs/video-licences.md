# Exercise demonstration licences

Every demonstration in this build comes from one of three sources: a clip in
`assets/videos/` or a start/end photograph pair in `assets/photos/`. None of them
requires attribution, and all three allow commercial use and modification. The
provenance is recorded here so it is never in doubt; each licence was read at the
source itself, not from a search snippet.

## Removed — namnq/workout-free-videos, 31 December 2026

This repository was used for six clips in earlier builds (push-ups, leg raises,
dead bug, glute bridges, jump squats, side plank). It was removed on 31 December
2026 and its files are no longer in the build, for two reasons:

1. **The clips are AI-generated, not filmed.** The repository's README states it
   outright: "All exercise clips in this repository are synthetically generated and
   manually reviewed for movement accuracy. No real or identifiable people appear in
   the videos." That notice was added on 22 December 2026 (commit 7b91c303), which
   also changed the roadmap wording from "keep filming" to "keep producing".
2. **Its CC0 dedication is not a clean chain for a shipped product.** CC0 waives only
   the rights the uploader holds, and the same README says the material is provided
   "as-is without warranties regarding third-party rights". For generated footage the
   real question is the model provider's terms, which the repository does not address.

Do not re-add this library. The six exercises it covered now use the 3D clips listed
below, and will be replaced by our own generated clips in the penthouse-gym look.

## Source 1 — 3D animation clips

- **Repository:** https://github.com/webmatehq/free-exercise-3d
- **Contents:** 183 looping 3D exercise animations, 540×540 and 1080×1080, no audio,
  with a catalogue that maps each animation to free-exercise-db ids.
- **Licence:** CC0 1.0 Universal (the repository's `LICENSE` is the full CC0 legal code).
- **Commit:** `main` at the time of download.

## Source 2 — Pexels stock clip

- **Site:** https://www.pexels.com/
- **Clip:** https://www.pexels.com/video/6525491/ (reverse lunge, white studio, bodyweight)
- **Licence:** Pexels License — https://www.pexels.com/license/ read directly. The page
  states: "All photos and videos on Pexels are free to use", "Attribution is not
  required", "You can modify the photos and videos from Pexels". Not CC0: the licence
  forbids selling unaltered copies and implying endorsement by people in the footage.
  Used here as a demonstration inside the app, unaltered apart from scaling and trimming.

## Source 3 — free-exercise-db photographs

- **Repository:** https://github.com/yuhonas/free-exercise-db
- **Contents:** ~900 exercises, each with two photographs of a person showing the
  start and the end position of the movement, plus muscles and instructions.
- **Licence:** Unlicense — https://github.com/yuhonas/free-exercise-db/blob/main/LICENSE,
  read directly: "This is free and unencumbered software released into the public
  domain... for any purpose, commercial or non-commercial". Public domain, no
  attribution required.
- **How it is shown:** as a two-photograph pair that alternates between the start and
  end position, labelled "Photos / صور" with the caption "Photos: start and end
  position". It is never presented as video.

## Source 0 — his own generated clips

Clips generated for this app in Google Flow on the owner's own account, starting
31 December 2026. Licence: **Own work**. There is no third-party licence: the
material is his. Each file
that arrives is checked against the app's own start and end position for that
exercise before it is used, and the date it was added is recorded below.

| Added | Exercise | File | Source file | Notes |
| --- | --- | --- | --- | --- |
| 31 Dec 2026 | 01 jumping-jacks | `jumping-jacks.mp4` | `hs-01-jumping-jacks-final-app` (720×1280) | his final 7.03 s cut, wrap blended on the generation side; replaces the 15 s master |
| 31 Dec 2026 | 02 high-knees | `high-knees.mp4` | `hs-02-high-knees-v3-app` (720×1280) | third generation, 6.70 s loop, knee reaching hip height |
| 31 Dec 2026 | 03 butt-kicks | `butt-kicks.mp4` | `hs-03-butt-kicks-short-app` (720×1280) | 2.53 s loop. **Pending a range fix:** the heels reach about knee height instead of the glutes. In the build as it is, on the redo list. |

## Labels on the exercise page

A moving shot of a person carries no label: the app does not say how a clip was
made, and it does not stamp every demonstration with its production method. Only
the two kinds a viewer cannot mistake for a moving shot are labelled, "3D / ثلاثي
الأبعاد" and "Photos / صور". Provenance lives in this file, not on the page, so a
new moving clip needs its row here and no chip in the app.

## Processing

Filmed: re-encoded to 640×360 H.264, audio removed, `+faststart`, CRF 30.
3D: re-encoded to 640×360 (scaled to 360 high and padded to 640 wide on the app's
background colour), audio removed, `+faststart`, CRF 30. No content was altered
beyond scaling, padding and re-encoding.
Pexels: trimmed to one clean rep cycle, scaled to 640×360 on the app background,
audio removed, CRF 26.
Own generated clips: 540×960 portrait, H.264, no audio, `+faststart`, CRF 30 with a
340 kbps cap and a 680 kbps buffer, about 48 KB per second of clip. The jumping
jacks clip is his final 7.03 s cut, 337 KB.
Photographs: resized to 640 px wide, JPEG quality 78. 19–29 KB each.

## Clips in this build

| HS exercise | Source | File | Kind |
| --- | --- | --- | --- |
| push-ups | 3D | `push-up.mp4` | 3D |
| leg-raises | 3D | `lying-leg-raise.mp4` | 3D |
| dead-bug | 3D | `dead-bug.mp4` | 3D |
| glute-bridges | 3D | `glute-bridge.mp4` | 3D |
| jump-squats | 3D | `jump-squat.mp4` | 3D |
| side-plank | 3D | `side-plank.mp4` | 3D |
| bodyweight-squats | 3D | `bodyweight-squat.mp4` | 3D |
| controlled-squats | 3D | `bodyweight-squat.mp4` | 3D (normal tempo) |
| plank | 3D | `plank.mp4` | 3D |
| mountain-climbers | 3D | `mountain-climber.mp4` | 3D |
| bicycle-crunches | 3D | `bicycle-crunch.mp4` | 3D |
| incline-push-ups | 3D | `incline-push-up.mp4` | 3D |
| forward-lunges | 3D | `bodyweight-walking-lunge.mp4` | 3D (walking lunge) |
| jumping-jacks | own work | `jumping-jacks.mp4` | generated for this app (Google Flow) |
| jump-lunges | 3D | `split-squat-jump.mp4` | 3D (jumping split squat) |
| reverse-lunges | Pexels | `reverse-lunge.mp4` | filmed (Pexels stock) |
| inchworms | free-exercise-db | `inchworm-photos-1/2.jpg` | photos (start/end) |
| broad-jumps | free-exercise-db | `broad-jump-photos-1/2.jpg` | photos (standing long jump) |
| tuck-jumps | free-exercise-db | `tuck-jump-photos-1/2.jpg` | photos (knee tuck jump) |
| modified-mountain-climbers | free-exercise-db | `mountain-climber-photos-1/2.jpg` | photos (drive position) |
| butt-kicks | own work | `butt-kicks.mp4` | generated for this app (Google Flow), pending a range fix |

22 exercises covered: 3 own generated clips, 1 filmed (Pexels), 14 3D, 4 photograph
pairs. The only generated clip in the build is the owner's own, for jumping jacks;
no third-party AI clip is used.

## Still without a clip

skaters, running-in-place, fast-feet, step-jacks, burpees,
squat-thrusts, bear-crawls, wall-sits, knee-push-ups, pike-push-ups,
plank-shoulder-taps, skater-jumps, marching-in-place, standing-knee-raises.
His own generated clips replace these one at a time as they arrive.

The two CC0 libraries are gym-oriented: neither has a burpee, a wall sit, a bear
crawl, a pike push-up or a high-knee drill, and the only reverse lunge in either is
a dumbbell reverse lunge, which is not the bodyweight movement this app teaches.

free-exercise-db lists High Knees, Burpees, Jumping Jacks and Butt Kicks as entries
but ships no photographs for them, and it has no skater, wall sit, pike push-up,
knee push-up, plank shoulder tap, step jack, marching or running-in-place entry.

Stock sites were searched for the rest (Pexels, Pixabay, Mixkit, Coverr). Their
fitness footage is mostly cinematic and unlabelled: searching "mountain climbers"
returns rock climbers, "skater jumps" returns ice skaters, "wall sit" returns people
sitting on the floor. Where a clip did show the movement it was wide, partly
cropped, or included a coach walking through the frame, so it was rejected rather
than passed off as a demonstration. Only the reverse lunge survived that test.
