// Exercise page: the twenty required fields plus the animated demonstration.

import { store } from '../../core/state.js';
import { t, getLang, formatNumber } from '../../core/i18n.js';
import { navigate, onLeave } from '../../core/router.js';
import { icon, setTopbar, setTabbar, toast } from '../components.js';
import { getExercise, CATEGORIES, MUSCLES, exerciseName } from '../../data/exercises.js';
import { LEVELS } from '../../engine/levels.js';
import { mountClip, clipNote, sourceLabel, stageShape } from '../media.js';
import { generateSession } from '../../engine/generator.js';
import { startPlan } from './home.js';

let activeClip = null;

export function renderExercise(screen, args) {
  const ex = getExercise(args.id);
  if (!ex) { navigate('/train', { replace: true }); return; }
  const lang = getLang();
  const ar = lang === 'ar';
  setTabbar('train');
  setTopbar({ title: exerciseName(ex, lang), sub: CATEGORIES[ex.category][ar ? 1 : 0], back: '/train' });
  if (activeClip) { activeClip.destroy(); activeClip = null; }

  const levelKey = Object.keys(LEVELS).find((k) => LEVELS[k].rank === ex.level);
  const levelLabel = LEVELS[levelKey].label[ar ? 1 : 0];
  const primary = ex.muscles.primary.map((m) => MUSCLES[m][ar ? 1 : 0]).join(' · ');
  const secondary = ex.muscles.secondary.map((m) => MUSCLES[m][ar ? 1 : 0]).join(' · ');

  screen.innerHTML = `
    <div class="stack">
      <div class="figure" id="fig"></div>
      <div class="row" style="gap:8px">
        <button class="btn btn--ghost btn--icon" id="fig-toggle" aria-label="${t('common.pause')}">${icon('pause')}</button>
        <button class="btn btn--ghost" id="fig-slow">${t('ex.slow')}</button>
        <button class="btn btn--ghost" id="fig-replay">${icon('refresh')} ${t('ex.replay')}</button>
        <div class="grow"></div>
        <span class="badge badge--lvl-${ex.level}">${levelLabel}</span>
      </div>

      <div>
        <h1 class="h1">${exerciseName(ex, lang)}</h1>
        <div class="small dim mt-1">${ex.name[ar ? 0 : 1]} · ${CATEGORIES[ex.category][ar ? 1 : 0]}</div>
        <p class="muted mt-2">${ex.desc[ar ? 1 : 0]}</p>
      </div>

      <div class="card">
        <div class="tiny mb-2">${t('ex.muscles')}</div>
        <div class="kv"><dt>${t('ex.primary')}</dt><dd>${primary}</dd></div>
        <div class="kv"><dt>${t('ex.secondary')}</dt><dd>${secondary}</dd></div>
      </div>

      <section class="card">
        <div class="tiny mb-2">${t('ex.start')}</div>
        <p style="margin:0">${ex.start[ar ? 1 : 0]}</p>
      </section>

      <section class="card">
        <div class="tiny mb-2">${t('ex.steps')}</div>
        <ol class="steps-list">${ex.steps.map((s) => `<li>${s[ar ? 1 : 0]}</li>`).join('')}</ol>
      </section>

      <div class="grid-2">
        <section class="card"><div class="tiny mb-2">${t('ex.breathing')}</div><p class="small muted" style="margin:0">${ex.breathing[ar ? 1 : 0]}</p></section>
        <section class="card"><div class="tiny mb-2">${t('ex.mechanics')}</div><p class="small muted" style="margin:0">${ex.mechanics[ar ? 1 : 0]}</p></section>
      </div>

      <section class="card">
        <div class="tiny mb-2">${t('ex.mistakes')}</div>
        <ul style="margin:0">${ex.mistakes.map((m) => `<li class="small muted">${m[ar ? 1 : 0]}</li>`).join('')}</ul>
      </section>

      <section class="card">
        <div class="grid-2">
          <div><div class="tiny mb-2">${t('ex.reps')}</div><p class="small" style="margin:0">${ex.reps[ar ? 1 : 0]}</p></div>
          <div><div class="tiny mb-2">${t('ex.duration')}</div><p class="small" style="margin:0">${ex.duration[ar ? 1 : 0]}</p></div>
        </div>
        <div class="divider"></div>
        <div class="tiny mb-2">${t('ex.rest')}</div>
        <p class="small" style="margin:0">${ex.rest[ar ? 1 : 0]}</p>
      </section>

      <section class="card">
        <div class="tiny mb-2">${t('ex.safety')}</div>
        <div class="notice notice--warn">${ex.safety[ar ? 1 : 0]}</div>
        <div class="tiny mb-2 mt-3">${t('ex.purpose')}</div>
        <p class="small muted" style="margin:0">${ex.purpose[ar ? 1 : 0]}</p>
      </section>

      ${ex.easier.length || ex.harder.length ? `<section class="card">
        ${ex.easier.length ? `<div class="tiny mb-2">${t('ex.easier')}</div>
        <div class="row wrap">${ex.easier.filter((id) => getExercise(id)).map((id) => `<button class="chip" data-nav="/exercise/${id}">${exerciseName(getExercise(id), lang)}</button>`).join('')}</div>` : ''}
        ${ex.harder.length ? `<div class="tiny mb-2 mt-3">${t('ex.harder')}</div>
        <div class="row wrap">${ex.harder.filter((id) => getExercise(id)).map((id) => `<button class="chip" data-nav="/exercise/${id}">${exerciseName(getExercise(id), lang)}</button>`).join('')}</div>` : ''}
      </section>` : ''}

      ${clipNote(ex.id) ? `<div class="notice">${clipNote(ex.id)}</div>` : ''}
      <div class="notice">${t('ex.demoNote')}</div>

      <button class="btn btn--primary btn--block btn--lg" id="ex-start">${icon('play')} ${t('ex.addTo')}</button>
    </div>`;

  const figEl = screen.querySelector('#fig');
  figEl.dataset.stage = stageShape(ex.id);
  activeClip = mountClip(figEl, ex.id, {});
  const hud = document.createElement('div');
  hud.className = 'figure__hud';
  const kind = sourceLabel(ex.id);
  hud.innerHTML = `<span class="figure__tag">${t('ex.demo')}</span>${kind ? `<span class="figure__tag figure__tag--kind">${kind}</span>` : ''}`;
  figEl.appendChild(hud);

  const toggle = screen.querySelector('#fig-toggle');
  toggle.addEventListener('click', () => {
    const playing = activeClip.toggle();
    toggle.innerHTML = icon(playing ? 'pause' : 'play');
  });
  screen.querySelector('#fig-replay').addEventListener('click', () => activeClip.replay());
  let slow = false;
  screen.querySelector('#fig-slow').addEventListener('click', (e) => {
    slow = !slow;
    activeClip.setRate(slow ? 0.5 : 1);
    e.currentTarget.setAttribute('aria-pressed', String(slow));
    e.currentTarget.classList.toggle('chip--on', slow);
  });

  screen.querySelector('#ex-start').addEventListener('click', () => {
    const state = store.get();
    const plan = generateSession({
      profile: { ...(state.profile || {}), preferences: [...(state.profile?.preferences || [])] },
      minutes: Math.max(10, Math.min(20, state.profile?.minutes || 15)),
      focus: ex.category === 'lowImpact' ? 'lowImpact' : ex.category === 'explosive' ? 'explosive' : ex.category,
      seed: `single-${ex.id}-${Date.now()}`,
      completedSessions: (state.history || []).filter((s) => s.completed).length,
    });
    // Guarantee the chosen exercise leads the main block.
    const main = plan.blocks.find((b) => b.kind === 'main');
    if (main) {
      const existing = main.items.find((i) => i.exerciseId === ex.id);
      if (!existing) {
        main.items = [{ exerciseId: ex.id, sets: main.items[0]?.sets || 2, workSec: main.items[0]?.workSec || 30, restSec: main.items[0]?.restSec || 40, reps: null }, ...main.items].slice(0, 5);
      } else {
        main.items = [existing, ...main.items.filter((i) => i.exerciseId !== ex.id)];
      }
    }
    plan.totalSec = plan.blocks.reduce((sum, b) => sum + b.items.reduce((s, it) => s + it.sets * (it.workSec + it.restSec), 0), 0);
    startPlan(plan);
  });

  onLeave(() => { if (activeClip) { activeClip.destroy(); activeClip = null; } });
}
