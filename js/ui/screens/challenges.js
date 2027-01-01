// Challenges tab. Only what the app can honestly show today: the weekly goal,
// the streak and personal records, all computed from recorded sessions.

import { store } from '../../core/state.js';
import { t, getLang, formatNumber } from '../../core/i18n.js';
import { navigate } from '../../core/router.js';
import { setTopbar, setTabbar, ring, bar } from '../components.js';
import { summary } from '../../engine/progress.js';
import { getExercise, exerciseName } from '../../data/exercises.js';

export function renderChallenges(screen) {
  const state = store.get();
  if (!state.profile) { navigate('/onboarding', { replace: true }); return; }
  setTabbar('challenges');
  setTopbar({ title: t('chal.title'), sub: 'HS' });
  const lang = getLang();
  const ar = lang === 'ar';
  const s = summary(state.history, state.profile);
  const prs = Object.entries(s.prs);

  screen.innerHTML = `
    <div class="stack stack--lg">
      <section class="card card--hero center">
        ${ring(s.goal.pct, 140, 10, `<b>${formatNumber(s.goal.done)}/${formatNumber(s.goal.goal)}</b><span>${t('common.week')}</span>`)}
        <div class="h2 mt-2">${t('chal.goal')}</div>
        <div class="small dim mt-1">${t('chal.weekDone', { done: formatNumber(s.goal.done), goal: formatNumber(s.goal.goal) })}</div>
        <div class="tiny mt-2">${t('chal.goalHint')}</div>
      </section>

      <div class="stats">
        <div class="stat"><div class="stat__v">${formatNumber(s.streak.current)}<small>${t('common.days')}</small></div><div class="stat__k">${t('chal.streak')}</div></div>
        <div class="stat"><div class="stat__v">${formatNumber(s.streak.longest)}<small>${t('common.days')}</small></div><div class="stat__k">${t('chal.best')}</div></div>
      </div>

      <section class="card">
        <div class="tiny mb-2">${t('chal.prs')}</div>
        ${prs.length ? prs.map(([id, rec]) => `<div class="kv"><dt>${exerciseName(getExercise(id), lang)}</dt><dd class="num">${formatNumber(rec.reps)} ${t('common.reps')}</dd></div>`).join('')
          : `<div class="small muted">${t('prog.noPrs')}</div>`}
      </section>

      <div class="notice">${t('chal.later')}</div>
    </div>`;
}
