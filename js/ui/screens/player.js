// Workout player (brief section 11). Real timers, real rep counting, spoken cues.

import { store, recordSession } from '../../core/state.js';
import { t, getLang, formatNumber, formatDuration } from '../../core/i18n.js';
import { navigate, onLeave } from '../../core/router.js';
import { icon, toast } from '../components.js';
import { getExercise, exerciseName } from '../../data/exercises.js';
import { mountClip, sourceLabel } from '../media.js';
import * as coach from '../../engine/coach.js';
import { personalRecords } from '../../engine/progress.js';

const PREP_SEC = 10;

function buildSteps(plan) {
  const steps = [];
  const warm = plan.blocks.find((b) => b.kind === 'warmup');
  const main = plan.blocks.find((b) => b.kind === 'main');
  const cool = plan.blocks.find((b) => b.kind === 'cooldown');
  if (warm) warm.items.forEach((it) => steps.push({ block: 'warmup', exerciseId: it.exerciseId, workSec: it.workSec, restSec: it.restSec, reps: null, round: 1, rounds: 1 }));
  if (main) {
    const rounds = Math.max(1, main.items[0]?.sets || 1);
    for (let r = 1; r <= rounds; r++) {
      main.items.forEach((it, i) => {
        steps.push({
          block: 'main', exerciseId: it.exerciseId, workSec: it.workSec,
          restSec: i === main.items.length - 1 ? Math.max(it.restSec, 45) : it.restSec,
          reps: it.reps ? it.reps[1] : null, round: r, rounds,
        });
      });
    }
  }
  if (cool) cool.items.forEach((it) => steps.push({ block: 'cooldown', exerciseId: it.exerciseId, workSec: it.workSec, restSec: it.restSec, reps: null, round: 1, rounds: 1 }));
  return steps;
}

export function renderPlayer(screen) {
  const state = store.get();
  const plan = state.draft;
  if (!plan) { navigate('/home', { replace: true }); return; }
  const lang = getLang();
  const ar = lang === 'ar';

  const topbar = document.getElementById('topbar');
  if (topbar) topbar.classList.add('hidden');

  const steps = buildSteps(plan);
  let index = 0;
  let phase = 'prep';
  let remaining = PREP_SEC;
  let paused = false;
  let elapsed = 0;
  let repCount = 0;
  let finished = false;
  let timer = null;
  let clip = null;

  const recorded = steps.map((s) => ({ ...s, done: false, reps: 0 }));

  screen.innerHTML = `
    <div class="player">
      <div class="player__top">
        <button class="btn btn--ghost btn--icon" id="p-exit" aria-label="${t('common.close')}">${icon('close')}</button>
        <div class="phase-pill" id="p-phase">${t('player.prep')}</div>
        <button class="btn btn--ghost btn--icon" id="p-voice" aria-label="${t('player.voice')}">${icon(store.get().settings.voice ? 'speaker' : 'mute')}</button>
      </div>

      <div class="figure" id="p-fig" style="aspect-ratio:1/1"></div>

      <div>
        <div class="player__meta" id="p-meta"></div>
        <div class="player__name" id="p-name"></div>
      </div>

      <div class="player__timer">
        <b id="p-time">${PREP_SEC}</b>
        <span id="p-time-label">${t('player.prep')}</span>
      </div>

      <div id="p-reps" class="hidden">
        <button class="btn btn--ghost btn--block big-tap" id="p-rep-btn">${t('player.tapRep')} · <span class="num" id="p-rep-count">0</span></button>
      </div>

      <div class="row row--between small dim" id="p-next"></div>

      <div>
        <div class="bar bar--sm"><i id="p-progress" style="width:0%"></i></div>
      </div>

      <div class="player__controls">
        <button class="btn btn--ghost btn--icon" id="p-skip" aria-label="${t('player.skip')}">${icon('skip')}</button>
        <button class="btn btn--primary btn--icon btn--main" id="p-toggle" aria-label="${t('common.pause')}">${icon('pause')}</button>
        <button class="btn btn--ghost btn--icon" id="p-finish" aria-label="${t('player.finish')}">${icon('check')}</button>
      </div>
    </div>`;

  const els = {
    phase: screen.querySelector('#p-phase'),
    meta: screen.querySelector('#p-meta'),
    name: screen.querySelector('#p-name'),
    time: screen.querySelector('#p-time'),
    timeLabel: screen.querySelector('#p-time-label'),
    reps: screen.querySelector('#p-reps'),
    repCount: screen.querySelector('#p-rep-count'),
    next: screen.querySelector('#p-next'),
    progress: screen.querySelector('#p-progress'),
    toggle: screen.querySelector('#p-toggle'),
    fig: screen.querySelector('#p-fig'),
  };

  function current() { return recorded[Math.min(index, recorded.length - 1)]; }
  function currentEx() { return getExercise(current()?.exerciseId); }

  function mountForCurrent() {
    if (clip) { clip.destroy(); clip = null; }
    const ex = currentEx();
    if (!ex) return;
    clip = mountClip(els.fig, ex.id, {});
    const hud = document.createElement('div');
    hud.className = 'figure__hud';
    const kind = sourceLabel(ex.id);
    hud.innerHTML = `<span class="figure__tag">${t('ex.demo')}</span>${kind ? `<span class="figure__tag figure__tag--kind">${kind}</span>` : ''}`;
    els.fig.appendChild(hud);
    // The clip runs with the work timer and stops during rest.
    if (phase !== 'work') clip.pause();
  }

  function paint() {
    const step = current();
    const ex = currentEx();
    if (!step || !ex) return;
    const blockLabel = t(`player.block.${step.block}`);
    els.phase.textContent = phase === 'rest' ? t('player.rest') : phase === 'prep' ? t('player.prep') : blockLabel;
    els.phase.className = 'phase-pill' + (phase === 'rest' ? ' phase-pill--rest' : '');
    els.meta.textContent = step.block === 'main'
      ? `${blockLabel} · ${t('player.round', { n: formatNumber(step.round), total: formatNumber(step.rounds) })}`
      : blockLabel;
    els.name.textContent = exerciseName(ex, lang);
    els.time.textContent = formatNumber(Math.max(0, remaining));
    els.timeLabel.textContent = phase === 'rest' ? t('player.rest') : phase === 'prep' ? t('player.prep') : t('player.work');
    const showReps = phase === 'work' && step.block === 'main';
    els.reps.classList.toggle('hidden', !showReps);
    els.repCount.textContent = formatNumber(repCount);
    const nextStep = recorded[index + 1];
    const nextEx = nextStep ? getExercise(nextStep.exerciseId) : null;
    els.next.innerHTML = nextEx
      ? `<span>${t('player.next')}</span><span class="h3" style="color:var(--text-2)">${exerciseName(nextEx, lang)}</span>`
      : `<span>${t('player.finish')}</span><span></span>`;
    els.progress.style.width = `${Math.round((index / Math.max(1, recorded.length)) * 100)}%`;
  }

  function startPhase(next) {
    phase = next;
    if (phase === 'work') {
      remaining = current().workSec;
      repCount = 0;
      mountForCurrent();
      if (clip) clip.play();
      coach.cue('start');
    } else if (phase === 'rest') {
      remaining = current().restSec;
      if (clip) clip.pause();
      coach.cue('rest');
      const nx = recorded[index + 1];
      if (nx) {
        const ex = getExercise(nx.exerciseId);
        if (ex) setTimeout(() => coach.cue('next', exerciseName(ex, lang)), 900);
      }
    }
    paint();
  }

  function advance() {
    const step = current();
    if (step && phase === 'work') {
      step.done = true;
      step.reps = repCount;
    }
    if (index >= recorded.length - 1 && phase !== 'prep') {
      return finishSession(true);
    }
    if (phase === 'prep') return startPhase('work');
    if (phase === 'work') return startPhase('rest');
    index += 1;
    if (index >= recorded.length) return finishSession(true);
    return startPhase('work');
  }

  function tick() {
    if (paused || finished) return;
    if (phase === 'prep') {
      remaining -= 1;
      if (remaining <= 0) { startPhase('work'); return; }
      els.time.textContent = formatNumber(Math.max(0, remaining));
      return;
    }
    elapsed += 1;
    remaining -= 1;
    if (phase === 'work' && remaining === 5) coach.cue('last5');
    els.time.textContent = formatNumber(Math.max(0, remaining));
    if (remaining <= 0) advance();
  }

  function finishSession(completed) {
    if (finished) return;
    finished = true;
    clearInterval(timer);
    if (clip) clip.destroy();
    coach.cue('done');
    const before = personalRecords(store.get().history);
    const session = {
      ...plan,
      finishedAt: new Date().toISOString(),
      elapsedSec: elapsed,
      completed,
      steps: recorded.map((s) => ({ ...s })),
    };
    const prs = [];
    recorded.forEach((s) => {
      if (s.reps && (!before[s.exerciseId] || s.reps > before[s.exerciseId].reps)) prs.push(s.exerciseId);
    });
    store.set((st) => {
      st.lastSession = recordSession(st, session);
      st.draft = null;
    });
    navigate('/summary' + (prs.length ? `?prs=${prs.join(',')}` : ''), { replace: true });
  }

  els.toggle.addEventListener('click', () => {
    paused = !paused;
    if (clip) paused ? clip.pause() : clip.play();
    els.toggle.innerHTML = icon(paused ? 'play' : 'pause');
    els.toggle.setAttribute('aria-label', paused ? t('common.resume') : t('common.pause'));
    if (paused) coach.stop();
  });

  screen.querySelector('#p-skip').addEventListener('click', () => {
    if (finished) return;
    if (phase === 'prep') { startPhase('work'); return; }
    if (phase === 'work') { current().done = true; current().reps = repCount; startPhase('rest'); return; }
    index += 1;
    if (index >= recorded.length) finishSession(true);
    else startPhase('work');
  });

  screen.querySelector('#p-finish').addEventListener('click', () => finishSession(true));

  screen.querySelector('#p-exit').addEventListener('click', () => {
    clearInterval(timer);
    if (clip) clip.destroy();
    coach.stop();
    if (elapsed > 30) finishSession(false);
    else { store.set((s) => { s.draft = null; }); navigate('/home', { replace: true }); }
  });

  screen.querySelector('#p-rep-btn').addEventListener('click', () => {
    repCount += 1;
    els.repCount.textContent = formatNumber(repCount);
  });

  screen.querySelector('#p-voice').addEventListener('click', (e) => {
    const on = !store.get().settings.voice;
    store.set((s) => { s.settings.voice = on; });
    coach.configure({ voice: on });
    e.currentTarget.innerHTML = icon(on ? 'speaker' : 'mute');
    if (on) coach.cue('start'); else coach.stop();
  });

  mountForCurrent();
  paint();
  timer = setInterval(tick, 1000);
  onLeave(() => { clearInterval(timer); if (clip) clip.destroy(); coach.stop(); if (topbar) topbar.classList.remove('hidden'); });
}
