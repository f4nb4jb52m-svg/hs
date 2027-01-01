// Progress dashboard (brief section 13). Charts and numbers come from stored sessions only.

import { store } from '../../core/state.js';
import { t, getLang, formatNumber } from '../../core/i18n.js';
import { navigate } from '../../core/router.js';
import { icon, setTopbar, setTabbar, bar, fmtDate, drawBars, drawLine } from '../components.js';
import { summary, dailySeries, weeklySeries } from '../../engine/progress.js';
import { getExercise, exerciseName } from '../../data/exercises.js';

export function renderProgress(screen) {
  const state = store.get();
  if (!state.profile) { navigate('/onboarding', { replace: true }); return; }
  setTabbar('progress');
  setTopbar({ title: t('prog.title'), sub: 'HS' });
  const lang = getLang();
  const ar = lang === 'ar';
  const s = summary(state.history, state.profile);
  const days = dailySeries(state.history, 14);
  const weeks = s.weekly;
  const prs = Object.entries(s.prs);

  screen.innerHTML = `
    <div class="stack stack--lg">
      <div class="stats">
        <div class="stat"><div class="stat__v">${formatNumber(s.workouts)}</div><div class="stat__k">${t('prog.total')}</div></div>
        <div class="stat"><div class="stat__v">${formatNumber(s.minutes)}<small>${t('common.min')}</small></div><div class="stat__k">${t('prog.minutes')}</div></div>
        <div class="stat"><div class="stat__v">${formatNumber(s.reps)}</div><div class="stat__k">${t('prog.reps')}</div></div>
        <div class="stat"><div class="stat__v">${formatNumber(s.streak.current)}<small>${t('common.days')}</small></div><div class="stat__k">${t('prog.streak')}</div></div>
      </div>

      <section class="card">
        <div class="row row--between mb-2">
          <div class="tiny">${t('prog.weekly')}</div>
          <div class="legend"><span>${formatNumber(weeks.reduce((a, w) => a + w.sessions, 0))} ${t('prog.total')}</span></div>
        </div>
        <canvas class="chart" id="chart-weeks" height="130"></canvas>
      </section>

      <section class="card">
        <div class="tiny mb-2">${t('prog.last14')}</div>
        <canvas class="chart" id="chart-days" height="120"></canvas>
      </section>

      <section class="card">
        <div class="row row--between mb-2">
          <div class="tiny">${t('prog.consistency')}</div>
          <div class="small num">${formatNumber(s.consistency.pct)}%</div>
        </div>
        ${bar(s.consistency.pct)}
        <div class="small dim mt-2">${formatNumber(s.consistency.done)} / ${formatNumber(s.consistency.possible)} ${ar ? 'جلسة في ٤ أسابيع' : 'sessions in 4 weeks'}</div>
        ${s.improvement ? `<div class="divider"></div>
          <div class="row row--between"><div class="tiny">${t('prog.improvement')}</div>
          <div class="small num">${formatNumber(s.improvement.from)} → ${formatNumber(s.improvement.to)} ${t('common.min')} ${s.improvement.pct >= 0 ? '▲' : '▼'} ${formatNumber(Math.abs(s.improvement.pct))}%</div></div>` : ''}
      </section>

      <section>
        <div class="section-title"><h2>${t('prog.prs')}</h2></div>
        ${prs.length ? `<div class="card">
          ${prs.map(([id, rec]) => {
            const ex = getExercise(id);
            return `<div class="kv"><dt>${exerciseName(ex, lang)}</dt><dd class="num">${formatNumber(rec.reps)} ${t('common.reps')}</dd></div>`;
          }).join('')}
        </div>` : `<div class="card"><div class="small muted">${t('prog.noPrs')}</div></div>`}
      </section>

      <section>
        <div class="section-title"><h2>${t('prog.history')}</h2><span class="small dim">${formatNumber(state.history.length)}</span></div>
        ${state.history.length ? `<div class="rows">
          ${state.history.slice(0, 30).map((h) => `
            <div class="rows__item">
              <div style="width:34px;height:34px;border-radius:10px;display:grid;place-items:center;background:rgba(122,184,189,.12);color:var(--cyan-bright)">${icon('check')}</div>
              <div class="grow"><div class="h3">${h.title[ar ? 1 : 0]}</div>
              <div class="small dim">${fmtDate(h.date)} · ${formatNumber(Math.round(h.minutes))} ${t('common.min')} · ${formatNumber(h.steps.filter((x) => x.done).length)} ${t('common.sets')}</div></div>
            </div>`).join('')}
        </div>` : `<div class="card"><div class="small muted">${t('prog.empty')}</div></div>`}
      </section>
    </div>`;

  const weekLabels = weeks.map((w, i) => (i === weeks.length - 1 ? t('prog.thisWeek').slice(0, 3) : `${ar ? 'أ' : 'W'}${i + 1}`));
  drawBars(screen.querySelector('#chart-weeks'), weeks.map((w) => w.minutes), { labels: weekLabels });
  const dayLabels = days.map((d, i) => (i % 2 === 0 ? String(new Date(d.date).getDate()) : ''));
  drawLine(screen.querySelector('#chart-days'), days.map((d) => d.minutes), { labels: dayLabels });
}
