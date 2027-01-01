// Fitness assessment (brief section 04).
// Five field tests, adapted to age, experience and declared limitations, that
// produce a starting level instead of letting the user pick one.
// The reference bands are general population fitness references, not medical norms.

export const TESTS = [
  {
    id: 'squat', measure: 'reps', seconds: 60, weight: 0.25,
    name: ['Bodyweight Squat Test', 'اختبار القرفصاء'],
    purpose: [
      'How many controlled squats you can complete in 60 seconds.',
      'كام قرفصاء متحكم فيها تقدر تعملها في ٦٠ ثانية.',
    ],
    how: [
      'Stand with the feet shoulder width apart.',
      'Sit down until the thighs are near parallel, then stand tall.',
      'Count a rep only if you get back to full standing.',
      'Stop when you can no longer keep the chest up.',
    ],
    howAr: [
      'قف والرجلين بعرض الكتفين.',
      'انزل لحد ما الفخذين يقربوا من التوازي وبعدها قف.',
      'احسب التكرار بس لو رجعت لوضع الوقوف الكامل.',
      'توقف لما ما تقدرش تحافظ على صدر مرفوع.',
    ],
    bands: { beginner: 14, intermediate: 26, advanced: 36 },
    alternate: {
      knee: {
        id: 'chair-squat',
        name: ['Chair Sit-to-Stand', 'القيام من الكرسي'],
        how: ['Sit on a chair with the feet flat.', 'Stand up fully without using your hands.', 'Sit back down under control.', 'Count each full stand.'],
        howAr: ['اقعد على كرسي والرجلين على الأرض.', 'قف كامل من غير ما تستخدم إيديك.', 'ارجع اقعد بتحكم.', 'احسب كل قيام كامل.'],
        bands: { beginner: 10, intermediate: 18, advanced: 26 },
        factor: 1,
      },
      back: {
        id: 'wall-sit-test',
        name: ['Wall Sit Hold', 'ثبات الجلوس على الحيط'],
        measure: 'seconds',
        how: ['Slide down a wall until the thighs are parallel.', 'Hold with the back flat.', 'Stop when the thighs drop below parallel.'],
        howAr: ['انزل على الحيط لحد ما الفخذين يبقوا موازيين.', 'استمر والظهر ملزوق.', 'توقف لما الفخذين ينزلوا عن التوازي.'],
        bands: { beginner: 15, intermediate: 35, advanced: 60 },
      },
    },
  },
  {
    id: 'pushup', measure: 'reps', seconds: 60, weight: 0.25,
    name: ['Modified Push-up Test', 'اختبار الضغط المعدل'],
    purpose: [
      'How many push-ups you can complete in 60 seconds with good form.',
      'كام ضغط تقدر تعمله في ٦٠ ثانية بأداء سليم.',
    ],
    how: [
      'Use the hardest version you can do 5 clean reps of.',
      'Lower until the chest is a fist from the floor or surface.',
      'Count only reps that keep the body in one line.',
      'Stop when the hips start to sag.',
    ],
    howAr: [
      'استخدم أصعب نسخة تقدر تعمل بيها ٥ تكرارات نظيفة.',
      'انزل لحد ما الصدر يبقى قبضة عن الأرض أو السطح.',
      'احسب بس التكرارات اللي الجسم فيها خط واحد.',
      'توقف لما الحوض يبدأ يهبط.',
    ],
    bands: { beginner: 7, intermediate: 15, advanced: 25 },
    variants: {
      wall: { id: 'wall-pushup', name: ['Wall Push-up', 'ضغط على الحيط'], factor: 1.7, how: ['Hands on a wall at chest height.', 'Lower the chest to the wall.', 'Press back to straight arms.'], howAr: ['الإيدين على الحيط بارتفاع الصدر.', 'انزل بالصدر ناحية الحيط.', 'ادفع وارجع والذراعين مستقيمة.'] },
      incline: { id: 'incline-pushup', name: ['Incline Push-up', 'ضغط مائل'], factor: 1.3, how: ['Hands on a table or chair seat.', 'Body in one line, lower the chest.', 'Press back up.'], howAr: ['الإيدين على ترابيزة أو كرسي.', 'الجسم خط واحد وانزل بالصدر.', 'اطلع تاني.'] },
      knee: { id: 'knee-pushup', name: ['Knee Push-up', 'ضغط على الركبة'], factor: 1.15, how: ['Knees down, hands under the shoulders.', 'Lower the chest with the hips in line.', 'Press back up.'], howAr: ['الركبة على الأرض والإيدين تحت الكتفين.', 'انزل بالصدر والحوض في خط.', 'اطلع تاني.'] },
      floor: { id: 'pushup', name: ['Push-up', 'ضغط'], factor: 1, how: ['Feet back, body in one line.', 'Lower the chest with the elbows at 45 degrees.', 'Press back up.'], howAr: ['الرجلين لورا والجسم خط واحد.', 'انزل بالصدر والكوعين ٤٥ درجة.', 'اطلع تاني.'] },
    },
  },
  {
    id: 'plank', measure: 'seconds', seconds: 120, weight: 0.2,
    name: ['Plank Hold', 'ثبات البلانك'],
    purpose: [
      'How long you can hold a straight-line plank.',
      'قد إيه تقدر تثبت بلانك في خط مستقيم.',
    ],
    how: [
      'Forearms down, body in one line from ears to heels.',
      'Start the timer when you are set.',
      'Stop when the hips drop or lift.',
    ],
    howAr: [
      'الساعدين على الأرض والجسم خط من الأذن للكعب.',
      'ابدأ الوقت وانت ثابت.',
      'توقف لما الحوض يهبط أو يعلى.',
    ],
    bands: { beginner: 25, intermediate: 55, advanced: 95 },
    alternate: {
      knees: {
        id: 'knee-plank', name: ['Knee Plank', 'بلانك على الركبة'],
        how: ['Knees on the floor, forearms down.', 'Keep the line from knees to head.', 'Stop when the hips sag.'],
        howAr: ['الركبة على الأرض والساعدين لتحت.', 'خلي الخط من الركبة للرأس.', 'توقف لما الحوض يهبط.'],
        bands: { beginner: 20, intermediate: 40, advanced: 70 },
      },
      back: {
        id: 'dead-bug-hold', name: ['Dead Bug Hold', 'ثبات الحشرة'],
        measure: 'seconds',
        how: ['Lie on your back, knees over the hips.', 'Press the lower back into the floor and hold.', 'Stop when the back lifts.'],
        howAr: ['استلقي على ضهرك والركبة فوق الحوض.', 'اضغط أسفل الظهر في الأرض واستمر.', 'توقف لما الضهر يطلع.'],
        bands: { beginner: 20, intermediate: 40, advanced: 65 },
      },
    },
  },
  {
    id: 'step', measure: 'bpm', seconds: 180, weight: 0.2,
    name: ['3-Minute Step Test', 'اختبار الدرج ٣ دقايق'],
    purpose: [
      'How quickly your heart rate recovers after three minutes of steady stepping.',
      'قد إيه معدل ضربات قلبك بيرجع بسرعة بعد ٣ دقايق خطوات ثابتة.',
    ],
    how: [
      'Step up and down on a low step or march in place at a steady pace for 3 minutes.',
      'Sit down immediately when the timer ends.',
      'Find your pulse at the wrist or neck and count the beats for 15 seconds.',
      'Enter the number of beats you counted.',
    ],
    howAr: [
      'اطلع وانزل على درجة منخفضة أو امشي في المكان بإيقاع ثابت ٣ دقايق.',
      'اقعد فوراً لما الوقت يخلص.',
      'حس النبض في الرسغ أو الرقبة وعد الضربات ١٥ ثانية.',
      'اكتب عدد الضربات اللي عديتها.',
    ],
    bands: { beginner: 34, intermediate: 26, advanced: 20 }, // beats in 15s (higher is worse)
    inverted: true,
    skipIf: ['heart', 'bp'],
  },
  {
    id: 'endurance', measure: 'reps', seconds: 60, weight: 0.1,
    name: ['Cardio Endurance Check', 'اختبار تحمل الكارديو'],
    purpose: [
      'How many knee raises or marching steps you can complete in 60 seconds.',
      'كام رفع ركبة أو خطوة تقدر تعملها في ٦٠ ثانية.',
    ],
    how: [
      'March or lift the knees at a pace you can hold.',
      'Each knee lift counts one.',
      'Keep going for the full 60 seconds.',
    ],
    howAr: [
      'امشي أو ارفع الركبة بإيقاع تقدر تكمل بيه.',
      'كل رفع ركبة بحساب واحد.',
      'كمل الـ٦٠ ثانية كلها.',
    ],
    bands: { beginner: 45, intermediate: 70, advanced: 95 },
  },
];

const AGE_BRACKETS = [
  { max: 29, factor: 1.0 },
  { max: 39, factor: 0.95 },
  { max: 49, factor: 0.9 },
  { max: 59, factor: 0.82 },
  { max: 69, factor: 0.72 },
  { max: 200, factor: 0.62 },
];

export const ageFactor = (age) => {
  const a = Number(age) || 30;
  const bracket = AGE_BRACKETS.find((b) => a <= b.max) || AGE_BRACKETS[AGE_BRACKETS.length - 1];
  return bracket.factor;
};

/** Pick the test variant that matches the declared limitations and age. */
export function adaptTest(testId, profile = {}) {
  const test = TESTS.find((t) => t.id === testId);
  if (!test) return null;
  const limits = profile.limitations || [];
  const age = Number(profile.age) || 30;
  let variant = null;
  let variantKey = 'standard';
  if (testId === 'squat' && (limits.includes('knee') || limits.includes('back') || age >= 70)) {
    variantKey = limits.includes('back') || age >= 75 ? 'back' : 'knee';
    variant = test.alternate[variantKey] || null;
  }
  if (testId === 'pushup') {
    const v = test.variants;
    if (limits.includes('shoulder') || age >= 70) variant = v.wall;
    else if (limits.includes('wrist') || age >= 60) variant = v.incline;
    else if (age >= 50 || (profile.experience === 'none' && profile.activity === 'sedentary')) variant = v.knee;
    else variant = v.floor;
    variantKey = Object.keys(v).find((k) => v[k] === variant) || 'floor';
  }
  if (testId === 'plank' && (limits.includes('back') || limits.includes('wrist') || age >= 70)) {
    variantKey = limits.includes('back') ? 'back' : 'knees';
    variant = test.alternate[variantKey] || null;
  }
  const skipped = (test.skipIf || []).some((f) => limits.includes(f));
  return { test, variant, variantKey, skipped, factor: ageFactor(age) };
}

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/** Map one raw result onto 0..100 using the adapted bands. */
export function scoreValue(testId, value, profile = {}, variantKey) {
  const adapted = adaptTest(testId, profile);
  const test = adapted.test;
  const variant = adapted.variant;
  const bands = (variant && variant.bands) || test.bands;
  const inverted = (variant && variant.inverted) || test.inverted || false;
  const factor = adapted.factor;
  let v = Number(value);
  if (!Number.isFinite(v) || v < 0) return 0;
  // Older users are scored against an age-adjusted reference.
  if (!inverted) v = v / factor;
  else v = v * factor;
  const lo = bands.beginner;
  const mid = bands.intermediate;
  const hi = bands.advanced;
  if (!inverted) {
    if (v <= lo) return clamp(Math.round((v / lo) * 40), 0, 40);
    if (v <= mid) return clamp(40 + Math.round(((v - lo) / (mid - lo)) * 30), 40, 70);
    if (v <= hi) return clamp(70 + Math.round(((v - mid) / (hi - mid)) * 20), 70, 90);
    return clamp(90 + Math.round(((v - hi) / hi) * 10), 90, 100);
  }
  // Inverted (heart rate): lower is better.
  if (v >= lo) return clamp(40 - Math.round(((v - lo) / lo) * 40), 0, 40);
  if (v >= mid) return clamp(40 + Math.round(((lo - v) / (lo - mid)) * 30), 40, 70);
  if (v >= hi) return clamp(70 + Math.round(((mid - v) / (mid - hi)) * 20), 70, 90);
  return clamp(90 + Math.round(((hi - v) / hi) * 10), 90, 100);
}

/**
 * Turn the five test results into a level with a written reason.
 * results: { squat: number, pushup: number, plank: number, step: number, endurance: number }
 */
export function evaluate(results = {}, profile = {}) {
  const parts = [];
  let total = 0;
  let weightUsed = 0;
  const notes = [];
  for (const test of TESTS) {
    const adapted = adaptTest(test.id, profile);
    const raw = results[test.id];
    if (adapted.skipped) {
      notes.push({ id: test.id, skipped: true, reason: 'health' });
      continue;
    }
    if (raw === undefined || raw === null || raw === '' || Number.isNaN(Number(raw))) {
      notes.push({ id: test.id, skipped: true, reason: 'no-result' });
      continue;
    }
    const score = scoreValue(test.id, raw, profile, adapted.variantKey);
    parts.push({ id: test.id, raw: Number(raw), score, variant: adapted.variantKey });
    total += score * test.weight;
    weightUsed += test.weight;
  }
  const score = weightUsed > 0 ? Math.round(total / weightUsed) : 0;

  let level = score >= 72 ? 'advanced' : score >= 45 ? 'intermediate' : 'beginner';
  const caps = [];
  const experience = profile.experience || 'none';
  const activity = profile.activity || 'sedentary';
  if (experience === 'none' && level !== 'beginner') { level = 'intermediate'; caps.push('no-experience'); }
  if (activity === 'sedentary' && level === 'advanced') { level = 'intermediate'; caps.push('sedentary'); }
  if (Number(profile.age) >= 65 && level === 'advanced') { level = 'intermediate'; caps.push('age'); }
  if ((profile.limitations || []).includes('heart')) { level = 'beginner'; caps.push('heart'); }
  if (weightUsed < 0.5) { level = 'beginner'; caps.push('insufficient-data'); }

  return { score, level, parts, notes, caps, date: new Date().toISOString() };
}

/** Human-readable explanation of why this level came out. */
export function explain(result, lang) {
  const ar = lang === 'ar';
  const lines = [];
  for (const p of result.parts) {
    const t = TESTS.find((x) => x.id === p.id);
    lines.push(`${t.name[ar ? 1 : 0]}: ${p.raw}${t.measure === 'seconds' ? (ar ? 'ث' : 's') : t.measure === 'bpm' ? (ar ? ' نبضة' : ' beats') : ''} → ${p.score}/100`);
  }
  const capText = {
    'no-experience': ['Capped at intermediate because you are new to training.', 'اتحدد عند المتوسط لأنك جديد على التمرين.'],
    sedentary: ['Capped at intermediate because your current activity level is sedentary.', 'اتحدد عند المتوسط لأن نشاطك الحالي قليل.'],
    age: ['Capped at intermediate as a safety margin for your age group.', 'اتحدد عند المتوسط كهامش أمان لسنّك.'],
    heart: ['Starting at beginner because you reported a heart or blood-pressure condition.', 'بدأنا من المبتدئ لأنك ذكرت مشكلة في القلب أو ضغط الدم.'],
    'insufficient-data': ['Starting at beginner because not enough tests were completed.', 'بدأنا من المبتدئ لأن الاختبارات المكتملة مش كافية.'],
  };
  const caps = result.caps.map((c) => (capText[c] ? capText[c][ar ? 1 : 0] : c));
  return { lines, caps };
}
