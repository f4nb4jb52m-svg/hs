// Post-session summary. Everything shown comes from the recorded session.

import { store } from '../../core/state.js';
import { t, getLang, formatNumber } from '../../core/i18n.js';
import { navigate } from '../../core/router.js';
import { icon, setTopbar, setTabbar, ring } from '../components.js';
import { sessionVolume, personalRecords } from '../../engine/progress.js';
import { getExercise, exerciseName } from '../../data/exercises.js';

export function renderSummary(screen, args, params) {
  const state = store.get();
  const session = state.lastSession;
  const lang = getLang();
  const ar = lang === 'ar';
  setTabbar('home');
  setTopbar({ title: t('sum.title'), sub: 'HS' });
  if (!session) { navigate('/home', { replace: true }); return; }

  const vol = sessionVolume(session);
  const prs = (params?.prs ? params.prs.split(',') : []).filter(Boolean);
  const before = personalRecords((state.history || []).slice(1));

  screen.innerHTML = `
    <div class="stack stack--lg" style="padding-top:10px">
      <div class="center">
        ${ring(100, 128, 10, `<b>${formatNumber(Math.round(session.minutes))}</b><span>${t('common.min')}</span>`)}
        <h1 class="h1 mt-2">${t('sum.title')}</h1>
        <div class="small dim">${session.title[ar ? 1 : 0]}</div>
      </div>

      <div class="stats">
        <div class="stat"><div class="stat__v">${formatNumber(Math.round(session.minutes))}<small>${t('common.min')}</small></div><div class="stat__k">${t('sum.minutes')}</div></div>
        <div class="stat"><div class="stat__v">${formatNumber(vol.sets)}</div><div class="stat__k">${t('sum.sets')}</div></div>
        <div class="stat"><div class="stat__v">${formatNumber(vol.reps)}</div><div class="stat__k">${t('sum.reps')}</div></div>
        <div class="stat"><div class="stat__v">${formatNumber(session.steps.filter((s) => s.done).length)}</div><div class="stat__k">${t('common.sets')}</div></div>
      </div>

      ${prs.length ? `<div class="card card--glow">
        <div class="tiny mb-2">${t('sum.pr')}</div>
        ${prs.map((id) => {
          const ex = getExercise(id);
          const rec = (state.history || []).find((h) => h.id === session.id)?.steps.find((s) => s.exerciseId === id);
          return `<div class="kv"><dt>${exerciseName(ex, lang)}</dt><dd class="num">${formatNumber(rec?.reps || 0)} ${t('common.reps')}</dd></div>`;
        }).join('')}
      </div>` : ''}

      <div class="card">
        <div class="tiny mb-2">${t('gen.preview')}</div>
        ${session.steps.filter((s) => s.block !== 'cooldown').map((s) => {
          const ex = getExercise(s.exerciseId);
          return `<div class="kv"><dt>${exerciseName(ex, lang)}</dt><dd class="num">${s.done ? icon('check') : '–'} ${s.reps ? `· ${formatNumber(s.reps)}` : ''}</dd></div>`;
        }).join('')}
      </div>

      <div class="notice">${t('sum.saved')}</div>

      <div class="row" style="gap:10px">
        <button class="btn btn--ghost grow" id="s-again">${t('sum.again')}</button>
        <button class="btn btn--primary grow" id="s-home">${t('sum.home')}</button>
      </div>
    </div>`;

  screen.querySelector('#s-home').addEventListener('click', () => navigate('/home', { replace: true }));
  screen.querySelector('#s-again').addEventListener('click', () => navigate('/generate', { replace: true }));
}
