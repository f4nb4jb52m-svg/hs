// Program detail: structure, weekly schedule, progression rule, start.

import { store } from '../../core/state.js';
import { t, getLang, formatNumber } from '../../core/i18n.js';
import { navigate } from '../../core/router.js';
import { icon, setTopbar, setTabbar, toast } from '../components.js';
import { getProgram } from '../../data/programs.js';
import { LEVELS } from '../../engine/levels.js';
import { generateSession, planSummary } from '../../engine/generator.js';
import { startPlan } from './home.js';

const DAY_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

export function renderProgram(screen, args) {
  const p = getProgram(args.id);
  if (!p) { navigate('/train', { replace: true }); return; }
  const state = store.get();
  const lang = getLang();
  const ar = lang === 'ar';
  setTabbar('train');
  setTopbar({ title: p.name[ar ? 1 : 0], sub: LEVELS[p.level].label[ar ? 1 : 0], back: '/train' });

  const todayIdx = (new Date().getDay() + 6) % 7; // Monday-first index
  const isWork = p.week[todayIdx] === 'work';
  const active = state.activeProgram?.id === p.id;
  const completed = (state.history || []).filter((s) => s.programId === p.id && s.completed).length;

  screen.innerHTML = `
    <div class="stack">
      <section class="card card--hero">
        <div class="tiny">${LEVELS[p.level].label[ar ? 1 : 0]} · ${formatNumber(p.days)} ${t('common.days')}</div>
        <h1 class="h2 mt-1">${p.objective[ar ? 1 : 0]}</h1>
        <p class="muted mt-2" style="font-size:14px">${p.desc[ar ? 1 : 0]}</p>
        <div class="row mt-2" style="gap:16px">
          <div><div class="tiny">${t('common.week')}</div><div class="h3 num">${formatNumber(p.perWeek)}×</div></div>
          <div><div class="tiny">${t('common.min')}</div><div class="h3 num">${formatNumber(p.minutes)}</div></div>
          <div><div class="tiny">${t('prog.total')}</div><div class="h3 num">${formatNumber(completed)}</div></div>
        </div>
      </section>

      <section class="card">
        <div class="tiny mb-2">${t('onb.days')}</div>
        <div class="row" style="gap:6px">
          ${p.week.map((d, i) => `<div style="flex:1;text-align:center;padding:10px 0;border-radius:10px;background:${i === todayIdx ? 'rgba(122,184,189,.18)' : d === 'work' ? 'rgba(255,255,255,.05)' : 'transparent'};border:1px solid ${i === todayIdx ? 'var(--line-strong)' : 'transparent'}">
            <div class="tiny" style="font-size:9px">${t(['days.mon', 'days.tue', 'days.wed', 'days.thu', 'days.fri', 'days.sat', 'days.sun'][i]).slice(0, 3)}</div>
            <div style="font-size:14px;color:${d === 'work' ? 'var(--cyan-hi)' : 'var(--text-3)'}">${d === 'work' ? '•' : '–'}</div>
          </div>`).join('')}
        </div>
      </section>

      <section class="card">
        <div class="tiny mb-2">${t('gen.preview')}</div>
        <p class="small muted" style="margin:0 0 10px">${isWork ? (ar ? 'النهاردة يوم تمرين في البرنامج.' : 'Today is a training day in this program.') : (ar ? 'النهاردة يوم راحة في البرنامج.' : 'Today is a rest day in this program.')}</p>
        <button class="btn btn--primary btn--block" id="prog-start">${icon('play')} ${isWork ? t('home.start') : t('gen.start')}</button>
        <button class="btn btn--ghost btn--block mt-2" id="prog-activate">${active ? t('train.programActive') : (ar ? 'خلّيه برنامجي' : 'Make this my program')}</button>
      </section>

      <section class="card">
        <div class="tiny mb-2">${t('ex.mechanics')} · ${ar ? 'التقدم' : 'Progression'}</div>
        <p class="small" style="margin:0">${p.progression[ar ? 1 : 0]}</p>
        <div class="divider"></div>
        <div class="tiny mb-2">${ar ? 'شرط الإكمال' : 'Completion'}</div>
        <p class="small" style="margin:0">${p.completion[ar ? 1 : 0]}</p>
      </section>
    </div>`;

  screen.querySelector('#prog-activate').addEventListener('click', () => {
    store.set((s) => { s.activeProgram = { id: p.id, startedAt: new Date().toISOString(), day: 0 }; });
    toast(t('prof.saved'));
    renderProgram(screen, args);
  });

  screen.querySelector('#prog-start').addEventListener('click', () => {
    const st = store.get();
    const plan = generateSession({
      profile: st.profile || {},
      minutes: p.minutes,
      focus: p.focus[0],
      seed: `${p.id}-${new Date().toISOString().slice(0, 10)}`,
      completedSessions: (st.history || []).filter((s) => s.completed).length,
      programId: p.id,
      programDay: todayIdx,
      levelOverride: p.level === 'beginner' ? 'beginner' : undefined,
    });
    startPlan(plan);
  });
}
