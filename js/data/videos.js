// Exercise demonstrations.
//
// Every source below allows commercial use and needs no attribution, and each
// licence was read at the source itself; the record is docs/video-licences.md.
//
//   (removed) — github.com/namnq/workout-free-videos: its clips are AI-generated,
//             not filmed, so they were removed from the build on 31 Dec 2026.
//             See docs/video-licences.md.
//   '3d'    — github.com/webmatehq/free-exercise-3d (looping 3D animations)
//   pexels  — pexels.com, Pexels License: free for commercial use, no
//             attribution required, modification allowed (licence page read
//             directly; record in docs/video-licences.md)
//   own     — generated for this app in Google Flow, on the owner's account. His
//             own material: no third-party licence involved. See the record.
//   fedb    — github.com/yuhonas/free-exercise-db, released under the Unlicense
//             (public domain). Two photographs per exercise: the start and the
//             end position. Shown as an alternating pair, never as video.
//
// Clips are re-encoded for phones (640x360, H.264, no audio, faststart) and are
// fetched only when their exercise is shown.
//
// Labels: a moving shot of a person carries no label at all. Only the kinds the
// viewer cannot mistake for a moving shot say what they are, "3D" and "Photos".
// How a clip was made belongs in the licence record, not on the exercise page.

export const VIDEO_SOURCES = {
  fedb: {
    kind: 'stills',
    repository: 'https://github.com/yuhonas/free-exercise-db',
    licence: 'Unlicense',
    licenceUrl: 'https://github.com/yuhonas/free-exercise-db/blob/main/LICENSE',
    label: ['Photos', 'صور'],
  },
  pexels: {
    kind: 'moving',
    repository: 'https://www.pexels.com/',
    licence: 'Pexels License',
    licenceUrl: 'https://www.pexels.com/license/',
  },
  own: {
    kind: 'moving',
    repository: 'https://labs.google/flow/about',
    licence: 'Own work',
    licenceUrl: 'https://labs.google/flow/about',
    note: 'Generated for this app in Google Flow on the owner\'s account.',
  },
  '3d': {
    kind: '3d',
    repository: 'https://github.com/webmatehq/free-exercise-3d',
    licence: 'CC0-1.0',
    licenceUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    commit: 'main',
    label: ['3D', 'ثلاثي الأبعاد'],
  },
};

// exerciseId -> { slug, source, note? }. `note` explains an honest difference
// between the clip and the version this app prescribes.
export const VIDEOS = {
  // 3D
  'push-ups': { slug: 'push-up', source: '3d' },
  'leg-raises': { slug: 'lying-leg-raise', source: '3d' },
  'dead-bug': { slug: 'dead-bug', source: '3d' },
  'glute-bridges': { slug: 'glute-bridge', source: '3d' },
  'jump-squats': { slug: 'jump-squat', source: '3d' },
  'side-plank': { slug: 'side-plank', source: '3d' },
  // photographs (start and end position)
  'inchworms': { slug: 'inchworm-photos', source: 'fedb' },
  'broad-jumps': { slug: 'broad-jump-photos', source: 'fedb' },
  'tuck-jumps': { slug: 'tuck-jump-photos', source: 'fedb' },
  'modified-mountain-climbers': {
    slug: 'mountain-climber-photos',
    source: 'fedb',
    note: ['The photos show the mountain climber drive; this app prescribes the step-back version.', 'الصور بتوضح سحب الركبة في تسلق الجبال؛ التطبيق بيطلب نسخة الخطوة لورا.'],
  },

  // pexels
  'reverse-lunges': { slug: 'reverse-lunge', source: 'pexels' },
  // 3D
  'bodyweight-squats': { slug: 'bodyweight-squat', source: '3d' },
  'plank': { slug: 'plank', source: '3d' },
  'mountain-climbers': { slug: 'mountain-climber', source: '3d' },
  'bicycle-crunches': { slug: 'bicycle-crunch', source: '3d' },
  'incline-push-ups': { slug: 'incline-push-up', source: '3d' },
  'forward-lunges': {
    slug: 'bodyweight-walking-lunge',
    source: '3d',
    note: ['The clip shows a walking lunge, which is the forward lunge with a step.', 'المقطع بيوضح طعن بالمشي، وهو الطعن للأمام مع خطوة.'],
  },
  // own work, generated for this app
  'jumping-jacks': { slug: 'jumping-jacks', source: 'own' },
  'high-knees': { slug: 'high-knees', source: 'own' },
  'butt-kicks': { slug: 'butt-kicks', source: 'own' },
  // 3D (star jump no longer needed for jumping jacks)
  'jump-lunges': {
    slug: 'split-squat-jump',
    source: '3d',
    note: ['The clip shows a jumping split squat: the same jump, without alternating legs.', 'المقطع بيوضح قفزة على وقفة مقسومة: نفس القفزة من غير تبديل الرجلين.'],
  },
  'controlled-squats': {
    slug: 'bodyweight-squat',
    source: '3d',
    note: ['The clip runs at normal tempo; this app prescribes a slower 3-1-3 rhythm.', 'المقطع بإيقاع عادي؛ التطبيق بيطلب إيقاع أبطأ ٣-١-٣.'],
  },
};

export const videoFile = (slug) => `./assets/videos/${slug}.mp4`;
export const posterFile = (slug) => `./assets/posters/${slug}.jpg`;
/** Photograph 1 (start) or 2 (end) of a stills pair. */
export const photoFile = (slug, n) => `./assets/photos/${slug}-${n}.jpg`;
export const clipFor = (exerciseId) => VIDEOS[exerciseId] || null;
export const hasClip = (exerciseId) => Boolean(VIDEOS[exerciseId]);
export const sourceOf = (exerciseId) => {
  const clip = VIDEOS[exerciseId];
  return clip ? VIDEO_SOURCES[clip.source] : null;
};
export const missingClips = (ids) => ids.filter((id) => !hasClip(id));
