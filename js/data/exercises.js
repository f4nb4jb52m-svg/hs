import { EXERCISES_A, MUSCLES, CATEGORIES } from './exercises-a.js';
import { EXERCISES_B } from './exercises-b.js';

export { MUSCLES, CATEGORIES };

export const EXERCISES = [...EXERCISES_A, ...EXERCISES_B];

export const EXERCISE_BY_ID = Object.freeze(
  EXERCISES.reduce((acc, ex) => { acc[ex.id] = ex; return acc; }, {})
);

export const getExercise = (id) => EXERCISE_BY_ID[id] || null;

export const exerciseName = (ex, lang) => (ex ? ex.name[lang === 'ar' ? 1 : 0] : '');

export const byCategory = (cat) => EXERCISES.filter((e) => e.category === cat);

/** Every field the brief requires, in the order the exercise page shows it. */
export const FIELD_KEYS = [
  'name', 'desc', 'category', 'level', 'muscles', 'start', 'steps', 'breathing',
  'mistakes', 'mechanics', 'reps', 'duration', 'rest', 'easier', 'harder', 'safety', 'purpose',
];
