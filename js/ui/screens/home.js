// Home dashboard (brief section 20).

import { store } from '../../core/state.js';
import { t, getLang, formatNumber } from '../../core/i18n.js';
import { navigate } from '../../core/router.js';
import { icon, setTopbar, setTabbar, ring, bar, fmtDate } from '../components.js';
import { LEVELS } from '../../engine/levels.js';
import { generateSession, planSummary } from '../../engine/generator.js';
import { streak, weeklyGoal, totals, dailySeries } from '../../engine/progress.js';

const GOAL_FOCUS = {
  cardio: 'cardio', endurance: 'cardio', general: 'fullBody', athletic: 'athletic',
  muscular: 'conditioning', skills: 'fullBody', habit: 'fullBody', functional: 'fullBody',
};

export function focusFromProfile(profile) {
  const g = (profile.goals || [])[0];
  return GOAL_FOCUS[g] || 'fullBody';
}

const DAY_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

export function isTrainingDay(profile, date = new Date()) {
  const key = DAY_KEYS[date.getDay()];
  if (profile.days && profile.days.length) return profile.days.includes(key);
  return true;
}

export function todayPlan(state, minutesOverride) {
  const profile = state.profile || {};
  const now = new Date();
  const seed = `${now.toISOString().slice(0, 10)}-${profile.level}-${focusFromProfile(profile)}`;
  const completed = (state.history || []).filter((s) => s.completed).length;
  return generateSession({
    profile,
    minutes: minutesOverride || profile.minutes || 20,
    focus: focusFromProfile(profile),
    seed,
    completedSessions: completed,
    programId: state.activeProgram?.id || null,
    programDay: state.activeProgram?.day || null,
  });
}

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return t('home.greet.morning');
  if (h < 17) return t('home.greet.afternoon');
  return t('home.greet.evening');
}

export function startPlan(plan) {
  store.set((s) => { s.draft = plan; });
  navigate('/player');
}

export function renderHome(screen) {
  const state = store.get();
  const profile = state.profile;
  if (!profile) { navigate('/onboarding', { replace: true }); return; }
  setTabbar('home');
  setTopbar({ title: `${greeting()}, ${profile.name.split(' ')[0]}`, sub: 'HS', right: '' });

  const level = LEVELS[profile.level] || LEVELS.beginner;
  const lang = getLang();
  const s = streak(state.history);
  const goal = weeklyGoal(state.history, profile.daysPerWeek || 4);
  const totalsNow = totals(state.history);
  const trainToday = isTrainingDay(profile);
  const plan = trainToday ? todayPlan(state) : null;
  const summary = plan ? planSummary(plan, lang) : null;
  const recent = (state.history || []).slice(0, 4);
  const last14 = dailySeries(state.history, 14);

  screen.innerHTML = `
    <div class="stack stack--lg">
      <section class="card card--hero">
        <div class="row row--between">
          <div>
            <div class="tiny">${t('home.levelCard')}</div>
            <div class="h2 mt-1">${level.label[lang === 'ar' ? 1 : 0]}</div>
            <div class="row mt-2" style="gap:14px">
              <span class="badge">${icon('flame')} ${formatNumber(s.current)} ${t('common.days')}</span>
              <span class="badge">${formatNumber(totalsNow.workouts)} ${t('prog.total')}</span>
            </div>
          </div>
          ${ring(goal.pct, 88, 8, `<b>${formatNumber(goal.done)}/${formatNumber(goal.goal)}</b><span>${t('home.week')}</span>`)}
        </div>
      </section>

      ${plan ? `
      <section class="card card--tap" id="today-card">
        <div class="row row--between">
          <div class="tiny">${t('home.today')}</div>
          <span class="badge">${formatNumber(summary.minutes)} ${t('common.min')}</span>
        </div>
        <div class="h2 mt-1">${plan.title[lang === 'ar' ? 1 : 0]}</div>
        <div class="small dim mt-1">${formatNumber(summary.exerciseCount)} ${t('common.exercises')} · ${formatNumber(summary.sets)} ${t('common.sets')} · ${level.label[lang === 'ar' ? 1 : 0]}</div>
        <button class="btn btn--primary btn--block btn--lg mt-3" id="start-today">${icon('play')} ${t('home.start')}</button>
      </section>` : `
      <section class="card">
        <div class="tiny">${t('home.rest')}</div>
        <div class="h2 mt-1">${t('home.rest.body')}</div>
        <button class="btn btn--ghost btn--block mt-3" id="start-anyway">${t('home.quick')}</button>
      </section>`}

      <section class="card card--tap" id="quick-card">
        <div class="row row--between">
          <div>
            <div class="h3">${t('home.quick')}</div>
            <div class="small dim mt-1">${t('home.quick.body')}</div>
          </div>
          <span style="color:var(--cyan-bright)">${icon('bolt')}</span>
        </div>
      </section>

      <section>
        <div class="section-title"><h2>${t('home.week')}</h2><a class="link" data-nav="/progress">${t('prog.title')}</a></div>
        <div class="card">
          <div class="row row--between mb-2">
            <div class="small muted">${t('prog.last14')}</div>
            <div class="small num">${formatNumber(goal.done)}/${formatNumber(goal.goal)}</div>
          </div>
          ${bar(goal.pct)}
          <div class="row mt-3" style="gap:3px;align-items:flex-end;height:44px">
            ${last14.map((d) => `<div style="flex:1;height:${Math.max(3, Math.min(40, d.minutes * 1.4))}px;border-radius:3px;background:${d.minutes ? 'linear-gradient(180deg,#a5d8dc,#47767b)' : 'rgba(255,255,255,.07)'}"></div>`).join('')}
          </div>
        </div>
      </section>

      <section>
        <div class="section-title"><h2>${t('home.recent')}</h2></div>
        ${recent.length ? `<div class="rows">${recent.map((r) => `
          <div class="rows__item">
            <div style="width:34px;height:34px;border-radius:10px;display:grid;place-items:center;background:rgba(122,184,189,.12);color:var(--cyan-bright)">${icon('check')}</div>
            <div class="grow">
              <div class="h3">${r.title[lang === 'ar' ? 1 : 0]}</div>
              <div class="small dim">${fmtDate(r.date)} · ${formatNumber(Math.round(r.minutes))} ${t('common.min')}</div>
            </div>
          </div>`).join('')}</div>` : `<div class="card"><div class="small muted">${t('home.empty')}</div></div>`}
      </section>
    </div>`;

  const startToday = screen.querySelector('#start-today');
  if (startToday) startToday.addEventListener('click', () => startPlan(plan));
  screen.querySelector('#quick-card').addEventListener('click', () => {
    const quickPlan = todayPlan(state, 5);
    quickPlan.quick = true;
    startPlan(quickPlan);
  });
  const anyway = screen.querySelector('#start-anyway');
  if (anyway) anyway.addEventListener('click', () => startPlan(todayPlan(state, 10)));
}
