// Smart workout generator (brief section 10).
// Builds a real session — warm-up, main work, cool-down — from the profile,
// the level configuration, available time and declared limitations.
// Deterministic for a given seed, so a program day is the same workout all day.

import { EXERCISES, getExercise } from '../data/exercises.js';
import { getLevel, progressionFor } from './levels.js';

const CAT_FOCUS = {
  cardio: ['cardio', 'lowImpact'],
  fullBody: ['fullBody', 'cardio', 'core'],
  lower: ['lower', 'explosive', 'lowImpact'],
  upper: ['upper', 'core'],
  core: ['core', 'fullBody'],
  explosive: ['explosive', 'fullBody', 'cardio'],
  lowImpact: ['lowImpact', 'core', 'cardio'],
  conditioning: ['fullBody', 'cardio', 'core', 'explosive'],
  athletic: ['fullBody', 'explosive', 'lower', 'upper', 'core'],
};

const WARMUP_IDS = ['marching-in-place', 'jumping-jacks', 'step-jacks', 'inchworms', 'running-in-place', 'standing-knee-raises', 'controlled-squats', 'glute-bridges'];
const COOLDOWN_IDS = ['marching-in-place', 'standing-knee-raises', 'glute-bridges', 'controlled-squats', 'inchworms'];

const LIMIT_BLOCKS = {
  knee: ['jump-squats', 'jump-lunges', 'tuck-jumps', 'broad-jumps', 'skater-jumps', 'high-knees', 'fast-feet', 'burpees', 'forward-lunges', 'skaters'],
  shoulder: ['push-ups', 'pike-push-ups', 'plank-shoulder-taps', 'bear-crawls', 'burpees', 'incline-push-ups'],
  wrist: ['push-ups', 'pike-push-ups', 'plank-shoulder-taps', 'bear-crawls', 'mountain-climbers', 'incline-push-ups', 'plank'],
  back: ['leg-raises', 'burpees', 'squat-thrusts', 'bear-crawls', 'broad-jumps'],
  ankle: ['jump-squats', 'jump-lunges', 'tuck-jumps', 'broad-jumps', 'skater-jumps', 'skaters', 'fast-feet', 'high-knees', 'butt-kicks'],
  heart: ['burpees', 'jump-squats', 'jump-lunges', 'tuck-jumps', 'broad-jumps', 'skater-jumps', 'skaters', 'fast-feet'],
};

const PREF_BLOCKS = {
  noJumping: ['jump-squats', 'jump-lunges', 'tuck-jumps', 'broad-jumps', 'skater-jumps', 'skaters', 'burpees', 'jumping-jacks', 'high-knees', 'butt-kicks', 'fast-feet'],
  noFloor: ['plank', 'side-plank', 'dead-bug', 'bicycle-crunches', 'leg-raises', 'glute-bridges', 'bear-crawls', 'inchworms', 'mountain-climbers', 'modified-mountain-climbers', 'push-ups', 'knee-push-ups', 'incline-push-ups', 'pike-push-ups', 'plank-shoulder-taps'],
  noKneeling: ['knee-push-ups', 'bear-crawls', 'dead-bug'],
};

export function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const pick = (arr, rng) => arr[Math.floor(rng() * arr.length)];

function blockedIds(profile) {
  const blocked = new Set();
  for (const l of profile.limitations || []) {
    (LIMIT_BLOCKS[l] || []).forEach((id) => blocked.add(id));
  }
  for (const p of profile.preferences || []) {
    if (p === 'noJumping') PREF_BLOCKS.noJumping.forEach((id) => blocked.add(id));
    if (p === 'noFloor') PREF_BLOCKS.noFloor.forEach((id) => blocked.add(id));
    if (p === 'noKneeling') PREF_BLOCKS.noKneeling.forEach((id) => blocked.add(id));
  }
  if (profile.space === 'tiny') {
    ['bear-crawls', 'inchworms', 'broad-jumps', 'skaters', 'skater-jumps'].forEach((id) => blocked.add(id));
  }
  return blocked;
}

/** Exercises that are allowed for this profile and level. */
export function eligibleExercises(profile = {}, levelId = 'beginner', { includeWarmup = false } = {}) {
  const level = getLevel(levelId);
  const blocked = blockedIds(profile);
  const heart = (profile.limitations || []).includes('heart');
  return EXERCISES.filter((ex) => {
    if (blocked.has(ex.id)) return false;
    if (ex.level > level.maxExerciseLevel) return false;
    if (ex.category === 'explosive' && (!level.allowExplosive || heart)) return false;
    if (!includeWarmup && WARMUP_IDS.includes(ex.id) && ex.category !== 'cardio') return false;
    return true;
  });
}

function focusCategories(focus) {
  return CAT_FOCUS[focus] || CAT_FOCUS.fullBody;
}

/** Choose main-block exercises with variety and a category balance. */
function chooseMain(profile, levelId, focus, count, rng) {
  const pool = eligibleExercises(profile, levelId);
  const cats = focusCategories(focus);
  const chosen = [];
  const catCount = {};
  const score = (ex) => {
    let s = 0;
    const ci = cats.indexOf(ex.category);
    if (ci === 0) s += 6;
    else if (ci === 1) s += 4;
    else if (ci === 2) s += 2;
    if (ex.category === 'explosive') s += 1;
    const used = catCount[ex.category] || 0;
    s -= used * 3;
    return s;
  };
  const candidates = [...pool];
  while (chosen.length < count && candidates.length) {
    let best = -Infinity;
    let bestIdx = 0;
    for (let i = 0; i < candidates.length; i++) {
      const s = score(candidates[i]) + rng() * 1.5;
      if (s > best) { best = s; bestIdx = i; }
    }
    const ex = candidates.splice(bestIdx, 1)[0];
    chosen.push(ex);
    catCount[ex.category] = (catCount[ex.category] || 0) + 1;
  }
  return chosen;
}

function warmupFor(profile, levelId, rng, workSec, restSec, count) {
  const blocked = blockedIds(profile);
  const pool = WARMUP_IDS.map(getExercise).filter((e) => e && !blocked.has(e.id));
  const chosen = [];
  while (chosen.length < count && pool.length) {
    const i = Math.floor(rng() * pool.length);
    const ex = pool.splice(i, 1)[0];
    if (chosen.some((c) => c.category === ex.category) && pool.length) continue;
    chosen.push(ex);
  }
  return chosen.map((ex) => ({ exerciseId: ex.id, sets: 1, workSec, restSec, reps: null }));
}

function cooldownFor(profile, rng, workSec, restSec, count) {
  const blocked = blockedIds(profile);
  const pool = COOLDOWN_IDS.map(getExercise).filter((e) => e && !blocked.has(e.id));
  const out = [];
  while (out.length < count && pool.length) {
    const ex = pool.splice(Math.floor(rng() * pool.length), 1)[0];
    if (out.some((o) => o.exerciseId === ex.id)) continue;
    out.push({ exerciseId: ex.id, sets: 1, workSec, restSec, reps: null });
  }
  return out;
}

const TITLES = {
  cardio: ['Cardio session', 'جلسة كارديو'],
  fullBody: ['Full-body session', 'جلسة للجسم كله'],
  lower: ['Lower-body session', 'جلسة للجزء السفلي'],
  upper: ['Upper-body session', 'جلسة للجزء العلوي'],
  core: ['Core session', 'جلسة للبطن والجذع'],
  explosive: ['Power session', 'جلسة قوة انفجارية'],
  lowImpact: ['Low-impact session', 'جلسة منخفضة الأثر'],
  conditioning: ['Conditioning session', 'جلسة لياقة'],
  athletic: ['Athletic session', 'جلسة رياضية'],
};

/**
 * generateSession({profile, minutes, focus, seed, quick, programId, programDay, completedSessions})
 */
export function generateSession({
  profile = {}, minutes = 20, focus = 'fullBody', seed = 'hs', quick = false,
  programId = null, programDay = null, completedSessions = 0, levelOverride = null,
} = {}) {
  const levelId = levelOverride || profile.level || 'beginner';
  const level = getLevel(levelId);
  const prog = progressionFor(levelId, completedSessions);
  const rng = mulberry32(hashSeed(String(seed)));

  const targetSec = Math.max(5, Number(minutes) || 20) * 60;
  const warmCount = targetSec >= 12 * 60 ? 3 : 2;
  const coolCount = targetSec >= 12 * 60 ? 2 : 1;
  const warmRest = 10;
  const coolRest = 10;
  const warmSec = Math.round(targetSec * 0.15);
  const coolSec = Math.round(targetSec * 0.1);
  const warmWork = Math.max(15, Math.min(45, Math.round((warmSec - warmCount * warmRest) / warmCount)));
  const coolWork = Math.max(15, Math.min(45, Math.round((coolSec - coolCount * coolRest) / coolCount)));
  const mainBudget = targetSec - warmCount * (warmWork + warmRest) - coolCount * (coolWork + coolRest);

  const workSec = Math.max(20, level.work + prog.workBonus);
  const restSec = Math.max(10, level.rest + prog.restBonus);
  let sets = Math.max(1, level.sets + prog.setsBonus);

  // Exercise count follows the time available, within what the level can handle.
  let count = level.exercises;
  if (targetSec <= 6 * 60) count = Math.max(3, level.exercises - 2);
  else if (targetSec <= 12 * 60) count = Math.max(3, level.exercises - 1);
  else if (targetSec >= 45 * 60) count = Math.min(8, level.exercises + 2);
  else if (targetSec >= 30 * 60) count = Math.min(7, level.exercises + 1);
  if (quick) count = Math.max(3, Math.min(4, count));

  // Fit the block to the time budget by adjusting sets first, then work time.
  let mainSec = count * sets * (workSec + restSec);
  let finalWork = workSec;
  let finalSets = sets;
  let guard = 0;
  while (mainSec > mainBudget * 1.06 && guard++ < 40) {
    // Shorten the work interval before dropping a set, so a level keeps its
    // structure (an advanced session stays four sets, just with less time).
    if (finalWork > 20) {
      finalWork -= 5;
    } else if (finalSets > 1) {
      finalSets -= 1;
    } else if (count > 3) {
      count -= 1;
    } else break;
    mainSec = count * finalSets * (finalWork + restSec);
  }
  while (mainSec < mainBudget * 0.8 && guard++ < 40) {
    if (finalWork < 60) finalWork += 5;
    else if (finalSets < 6) finalSets += 1;
    else if (count < 8) count += 1;
    else break;
    mainSec = count * finalSets * (finalWork + restSec);
  }

  const main = chooseMain(profile, levelId, focus, count, rng);
  const items = main.map((ex) => ({
    exerciseId: ex.id,
    sets: finalSets,
    workSec: finalWork,
    restSec,
    reps: ex.demo && !['plank', 'side-plank', 'wall-sits'].includes(ex.id) ? level.repTarget : null,
  }));

  const blocks = [
    { kind: 'warmup', label: ['Warm-up', 'تسخين'], items: warmupFor(profile, levelId, rng, warmWork, warmRest, warmCount) },
    { kind: 'main', label: ['Main work', 'الشغل الأساسي'], items },
    { kind: 'cooldown', label: ['Cool-down', 'تهدئة'], items: cooldownFor(profile, rng, coolWork, coolRest, coolCount) },
  ];

  const totalSec = blocks.reduce((sum, b) => sum + b.items.reduce((s, it) => s + it.sets * (it.workSec + it.restSec), 0), 0);
  const title = TITLES[focus] || TITLES.fullBody;

  return {
    id: `s-${Date.now().toString(36)}-${Math.floor(rng() * 1e6).toString(36)}`,
    seed: String(seed),
    level: levelId,
    focus,
    minutes: Math.round(totalSec / 60),
    targetMinutes: Number(minutes) || 20,
    title,
    blocks,
    totalSec,
    quick: !!quick,
    programId,
    programDay,
    createdAt: new Date().toISOString(),
  };
}

/** Flatten a plan into the ordered list of steps the player runs. */
export function flattenPlan(plan) {
  const steps = [];
  plan.blocks.forEach((block) => {
    block.items.forEach((item) => {
      for (let s = 1; s <= item.sets; s++) {
        steps.push({
          exerciseId: item.exerciseId,
          block: block.kind,
          set: s,
          sets: item.sets,
          workSec: item.workSec,
          restSec: item.restSec,
          reps: item.reps,
        });
      }
    });
  });
  return steps;
}

export function planSummary(plan, lang) {
  const ar = lang === 'ar';
  const steps = flattenPlan(plan);
  const workSteps = steps.filter((s) => s.block !== 'cooldown');
  const exercises = new Set(plan.blocks.find((b) => b.kind === 'main').items.map((i) => i.exerciseId));
  return {
    exerciseCount: exercises.size,
    sets: workSteps.length,
    minutes: Math.round(plan.totalSec / 60),
  };
}
