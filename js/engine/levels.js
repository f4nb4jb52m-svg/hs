// The three training levels. These are not labels: volume, rest, exercise
// difficulty, rep targets and progression rules all differ, and the generator
// and player read these values directly.

export const LEVELS = {
  beginner: {
    id: 'beginner', rank: 1,
    label: ['Beginner', 'مبتدئ'],
    blurb: [
      'Two sets, long rest and no jumping. Built to finish every session with something left.',
      'مجموعتين وراحة طويلة ومن غير نط. مبني عشان تخلص كل جلسة وعندك طاقة.',
    ],
    sets: 2,
    work: 30,
    rest: 45,
    exercises: 4,
    maxExerciseLevel: 1,
    allowExplosive: false,
    allowHighImpact: false,
    repTarget: [8, 12],
    tempo: ['Slow and controlled', 'بطيء ومتحكم'],
    progression: [
      'Add 5 seconds to the work intervals after every 3 completed sessions.',
      'زوّد ٥ ثواني على فترات الشغل بعد كل ٣ جلسات مكتملة.',
    ],
    upRule: [
      'Move up after 8 completed sessions and a reassessment that scores intermediate.',
      'اترقّى بعد ٨ جلسات مكتملة وإعادة تقييم بنتيجة متوسطة.',
    ],
  },
  intermediate: {
    id: 'intermediate', rank: 2,
    label: ['Intermediate', 'متوسط'],
    blurb: [
      'Three sets, shorter rest, harder variations and one conditioning block per session.',
      '٣ مجموعات وراحة أقصر ونسخ أصعب وبلوك لياقة في كل جلسة.',
    ],
    sets: 3,
    work: 40,
    rest: 30,
    exercises: 5,
    maxExerciseLevel: 2,
    allowExplosive: true,
    allowHighImpact: true,
    repTarget: [10, 15],
    tempo: ['Moderate with a controlled descent', 'متوسط مع نزول متحكم'],
    progression: [
      'Every 4 completed sessions, either add a set or add 5 seconds of work — not both.',
      'كل ٤ جلسات مكتملة، يا تضيف مجموعة يا تضيف ٥ ثواني شغل — مش الاتنين.',
    ],
    upRule: [
      'Move up after 12 completed sessions and a reassessment that scores advanced.',
      'اترقّى بعد ١٢ جلسة مكتملة وإعادة تقييم بنتيجة متقدمة.',
    ],
  },
  advanced: {
    id: 'advanced', rank: 3,
    label: ['Advanced', 'متقدم'],
    blurb: [
      'Four sets, 20-second rest, explosive work and the highest exercise difficulty pool.',
      '٤ مجموعات وراحة ٢٠ ثانية وشغل انفجاري وأصعب مجموعة تمارين.',
    ],
    sets: 4,
    work: 45,
    rest: 20,
    exercises: 6,
    maxExerciseLevel: 3,
    allowExplosive: true,
    allowHighImpact: true,
    repTarget: [12, 18],
    tempo: ['Fast on the way up, controlled on the way down', 'سريع في الطلوع ومتحكم في النزول'],
    progression: [
      'Every 3 completed sessions, shorten the rest by 5 seconds or add a round. Never both in one week.',
      'كل ٣ جلسات مكتملة، قلل الراحة ٥ ثواني أو زوّد دورة. مش الاتنين في نفس الأسبوع.',
    ],
    upRule: [
      'Top level. Progression continues through rest density and variation difficulty.',
      'أعلى مستوى. التقدم بيستمر عن طريق كثافة الراحة وصعوبة النسخ.',
    ],
  },
};

export const LEVEL_ORDER = ['beginner', 'intermediate', 'advanced'];

export const getLevel = (id) => LEVELS[id] || LEVELS.beginner;

export const nextLevel = (id) => {
  const i = LEVEL_ORDER.indexOf(id);
  return i >= 0 && i < LEVEL_ORDER.length - 1 ? LEVEL_ORDER[i + 1] : null;
};

/**
 * Progressive overload from real work: every completed session earns a small,
 * level-specific increase. Returns concrete adjustments the generator applies.
 */
export function progressionFor(levelId, completedSessions) {
  const level = getLevel(levelId);
  const n = Math.max(0, completedSessions | 0);
  const out = { workBonus: 0, setsBonus: 0, restBonus: 0, repsBonus: 0, note: null };
  if (levelId === 'beginner') {
    out.workBonus = Math.min(20, Math.floor(n / 3) * 5);
  } else if (levelId === 'intermediate') {
    out.setsBonus = Math.min(1, Math.floor(n / 4));
    out.workBonus = Math.min(10, Math.floor(n / 8) * 5);
  } else {
    out.restBonus = -Math.min(10, Math.floor(n / 3) * 5);
    out.workBonus = Math.min(15, Math.floor(n / 6) * 5);
    out.repsBonus = Math.min(4, Math.floor(n / 6));
  }
  return out;
}

/** Whether the history justifies offering a level change. */
export function levelUpCheck(state) {
  const levelId = state.profile?.level || 'beginner';
  const next = nextLevel(levelId);
  if (!next) return null;
  const sessions = (state.history || []).filter((s) => s.completed).length;
  const assessment = state.profile?.assessment;
  const need = levelId === 'beginner' ? 8 : 12;
  const scoreNeed = levelId === 'beginner' ? 45 : 72;
  if (sessions >= need && assessment && assessment.score >= scoreNeed) {
    return { from: levelId, to: next, sessions, score: assessment.score };
  }
  return null;
}
