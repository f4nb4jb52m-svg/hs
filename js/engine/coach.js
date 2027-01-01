// Spoken coaching with the browser's own speech synthesis.
// Three personalities, two languages. If the device has no speech engine the
// app stays silent and says so — it never pretends to talk.

import { t, getLang } from '../core/i18n.js';

const PHRASES = {
  pro: {
    en: {
      start: ['Begin.', 'Start the movement.', 'Go when ready.'],
      last5: ['Five seconds.', 'Five left.'],
      rest: ['Rest. Breathe.', 'Recover. Next set coming.'],
      next: (name) => `Next: ${name}.`,
      half: ['Halfway.', 'You are halfway through.'],
      done: ['Session complete. Well done.'],
      form: ['Keep the line.', 'Control the descent.'],
    },
    ar: {
      start: ['ابدأ.', 'ابدأ الحركة.', 'يلا.'],
      last5: ['خمس ثواني.', 'باقي خمسة.'],
      rest: ['راحة. خد نفس.', 'استشفِ. المجموعة الجاية جاية.'],
      next: (name) => `بعد كده: ${name}.`,
      half: ['نص الطريق.', 'انت في النص.'],
      done: ['الجلسة خلصت. أحسنت.'],
      form: ['حافظ على الخط.', 'تحكم في النزول.'],
    },
  },
  motivator: {
    en: {
      start: ['Let us go!', 'You have got this!', 'Move!'],
      last5: ['Five seconds, push!', 'Almost there!'],
      rest: ['Breathe, you earned it.', 'Rest up, next one is yours.'],
      next: (name) => `Coming up: ${name}.`,
      half: ['Halfway, keep that energy!', 'Half done, do not stop now!'],
      done: ['You finished it. That was a real session.'],
      form: ['Strong and steady!', 'Own the movement!'],
    },
    ar: {
      start: ['يلا بينا!', 'انت تقدر!', 'اتحرك!'],
      last5: ['خمس ثواني، كمّل!', 'قربت خلاص!'],
      rest: ['خد نفس، استاهلت.', 'استريح، اللي بعده ليك.'],
      next: (name) => `بعد كده: ${name}.`,
      half: ['نص الطريق، كمّل بنفس الطاقة!', 'خلصت النص، ما توقفش!'],
      done: ['خلصتها. دي كانت جلسة حقيقية.'],
      form: ['قوي وثابت!', 'خليك متحكم!'],
    },
  },
  drill: {
    en: {
      start: ['Go. No excuses.', 'Work. Now.'],
      last5: ['Five. Finish it.', 'Five seconds. Do not slow down.'],
      rest: ['Rest. Short.', 'Recover. Quickly.'],
      next: (name) => `${name}. Get ready.`,
      half: ['Halfway. Stay sharp.', 'Half. Keep the pace.'],
      done: ['Done. That is the standard.'],
      form: ['Tighten up.', 'Control it.'],
    },
    ar: {
      start: ['يلا. من غير أعذار.', 'اشتغل. دلوقتي.'],
      last5: ['خمسة. خلّص.', 'خمس ثواني. ما تبطأش.'],
      rest: ['راحة. قصيرة.', 'استشفِ. بسرعة.'],
      next: (name) => `${name}. استعد.` ,
      half: ['نص. خليك مركز.', 'النص. حافظ على الإيقاع.'],
      done: ['خلص. ده المستوى.'],
      form: ['شد نفسك.', 'تحكم في الحركة.'],
    },
  },
};

const pickOne = (arr) => arr[Math.floor(Math.random() * arr.length)];

let enabled = true;
let rate = 1;
let coach = 'pro';

export const speechAvailable = () => typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance === 'function';

export function configure({ voice, coachId, speechRate } = {}) {
  if (voice !== undefined) enabled = !!voice;
  if (coachId) coach = PHRASES[coachId] ? coachId : 'pro';
  if (speechRate) rate = Number(speechRate) || 1;
}

export function say(text, { force = false } = {}) {
  if (!text) return;
  if (!enabled && !force) return;
  if (!speechAvailable()) return;
  try {
    const u = new SpeechSynthesisUtterance(text);
    const lang = getLang();
    u.lang = lang === 'ar' ? 'ar-EG' : 'en-US';
    u.rate = rate;
    u.pitch = coach === 'motivator' ? 1.15 : coach === 'drill' ? 0.9 : 1;
    u.volume = 1;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  } catch (e) { /* speech is a nicety, never a blocker */ }
}

export function cue(kind, payload) {
  const lang = getLang() === 'ar' ? 'ar' : 'en';
  const set = PHRASES[coach]?.[lang] || PHRASES.pro.en;
  if (kind === 'next' && payload) return say(set.next(payload));
  const arr = set[kind];
  if (Array.isArray(arr)) return say(pickOne(arr));
  if (kind === 'count') return say(String(payload));
  if (kind === 'text') return say(payload);
  return undefined;
}

export function stop() {
  if (speechAvailable()) { try { window.speechSynthesis.cancel(); } catch (e) { /* ignore */ } }
}

export { t };
