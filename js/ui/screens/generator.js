// Workout builder (brief section 10), including No Excuses mode.

import { store } from '../../core/state.js';
import { t, getLang, formatNumber } from '../../core/i18n.js';
import { navigate } from '../../core/router.js';
import { icon, setTopbar, setTabbar } from '../components.js';
import { generateSession, planSummary } from '../../engine/generator.js';
import { getExercise, exerciseName } from '../../data/exercises.js';
import { LEVELS } from '../../engine/levels.js';
import { startPlan } from './home.js';

const TIMES = [5, 10, 15, 20, 30, 45, 60];
const FOCUS = ['fullBody', 'cardio', 'lower', 'upper', 'core', 'explosive', 'lowImpact', 'conditioning'];

let chosenTime = 20;
let chosenFocus = 'fullBody';
let plan = null;

export function renderGenerator(screen, args, params) {
  const state = store.get();
  const profile = state.profile;
  if (!profile) { navigate('/onboarding', { replace: true }); return; }
  setTabbar('train');
  setTopbar({ title: t('gen.title'), sub: 'HS', back: '/train' });
  const lang = getLang();
  const ar = lang === 'ar';

  if (params?.quick === '1') { chosenTime = 5; chosenFocus = 'fullBody'; }
  if (!plan) build();

  function build() {
    plan = generateSession({
      profile,
      minutes: chosenTime,
      focus: chosenFocus,
      seed: `gen-${chosenTime}-${chosenFocus}-${Date.now()}`,
      quick: chosenTime <= 5,
      completedSessions: (state.history || []).filter((s) => s.completed).length,
    });
  }

  screen.innerHTML = `
    <div class="stack">
      <section class="card">
        <div class="tiny mb-2">${t('gen.time')}</div>
        <div class="row wrap">
          ${TIMES.map((m) => `<button class="chip" data-time="${m}" aria-pressed="${chosenTime === m}">${formatNumber(m)} ${t('common.min')}</button>`).join('')}
        </div>
        <div class="tiny mb-2 mt-3">${t('gen.focus')}</div>
        <div class="row wrap">
          ${FOCUS.map((f) => `<button class="chip" data-focus="${f}" aria-pressed="${chosenFocus === f}">${t('focus.' + f)}</button>`).join('')}
        </div>
        <div class="notice mt-3">${t('gen.quick.hint')}</div>
        <button class="btn btn--primary btn--block mt-3" id="gen-build">${t('gen.build')}</button>
      </section>

      <section>
        <div class="section-title"><h2>${t('gen.preview')}</h2><button class="link" id="gen-shuffle">${t('gen.rebuild')}</button></div>
        <div id="gen-plan" class="stack" style="gap:10px"></div>
      </section>
    </div>`;

  const paint = () => {
    const summary = planSummary(plan, lang);
    screen.querySelector('#gen-plan').innerHTML = `
      <div class="card card--hero">
        <div class="row row--between">
          <div>
            <div class="tiny">${LEVELS[plan.level].label[ar ? 1 : 0]}</div>
            <div class="h2 mt-1">${plan.title[ar ? 1 : 0]}</div>
          </div>
          <span class="badge">${formatNumber(summary.minutes)} ${t('common.min')}</span>
        </div>
        <div class="small dim mt-2">${formatNumber(summary.exerciseCount)} ${t('common.exercises')} · ${formatNumber(summary.sets)} ${t('common.sets')}</div>
        <button class="btn btn--primary btn--block mt-3" id="gen-start">${icon('play')} ${t('gen.start')}</button>
      </div>
      ${plan.blocks.map((b) => `
        <div class="card">
          <div class="tiny mb-2">${b.label[ar ? 1 : 0]}</div>
          ${b.items.map((it) => {
            const ex = getExercise(it.exerciseId);
            return `<div class="kv"><dt>${exerciseName(ex, lang)}</dt><dd class="num">${formatNumber(it.sets)}×${formatNumber(it.workSec)}${t('common.sec')}</dd></div>`;
          }).join('')}
        </div>`).join('')}`;
    screen.querySelector('#gen-start').addEventListener('click', () => startPlan(plan));
  };
  paint();

  screen.querySelectorAll('[data-time]').forEach((b) => b.addEventListener('click', () => {
    chosenTime = Number(b.dataset.time);
    screen.querySelectorAll('[data-time]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    build(); paint();
  }));
  screen.querySelectorAll('[data-focus]').forEach((b) => b.addEventListener('click', () => {
    chosenFocus = b.dataset.focus;
    screen.querySelectorAll('[data-focus]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    build(); paint();
  }));
  screen.querySelector('#gen-build').addEventListener('click', () => { build(); paint(); });
  screen.querySelector('#gen-shuffle').addEventListener('click', () => { build(); paint(); });
}
