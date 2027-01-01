// Assessment test runner: a timed counter, a hold timer, and a pulse-count entry.
// Real interaction, real timing. Results go back to the caller.

import { t, getLang } from '../../core/i18n.js';
import { TESTS, adaptTest } from '../../engine/assessment.js';
import { icon } from '../components.js';

export function renderTest(testId, profile, { onDone, onSkip }) {
  const adapted = adaptTest(testId, profile);
  const test = adapted.test;
  const variant = adapted.variant;
  const name = variant ? variant.name : test.name;
  const how = variant && variant.how ? variant.how : test.how;
  const howAr = variant && variant.howAr ? variant.howAr : test.howAr;
  const isAr = getLang() === 'ar';
  const steps = isAr ? howAr : how;
  const measure = variant?.measure || test.measure;

  const root = document.createElement('div');
  root.className = 'stack';

  let timer = null;
  let remaining = test.seconds;
  let running = false;
  let count = 0;
  let elapsed = 0;

  root.innerHTML = `
    <div class="tiny">${testId.toUpperCase()}</div>
    <h1 class="h1">${name[isAr ? 1 : 0]}</h1>
    <div class="notice">${isAr ? 'ده مش تقييم طبي. لو حسيت بأي ألم، توقف فوراً.' : 'This is not a medical assessment. Stop immediately if anything hurts.'}</div>
    <ol class="steps-list">${steps.map((s) => `<li>${s}</li>`).join('')}</ol>
    <div class="test">
      <div class="test__timer" id="t-timer">${isAr ? 'جاهز' : 'Ready'}</div>
      <div class="test__count" id="t-count">0</div>
      <div class="center small dim" id="t-hint">${measure === 'seconds' ? (isAr ? 'ثواني' : 'seconds') : measure === 'bpm' ? (isAr ? 'نبضة / ١٥ ثانية' : 'beats / 15s') : (isAr ? 'تكرار' : 'reps')}</div>
    </div>
    <div class="row" id="t-actions">
      <button class="btn btn--primary btn--block" id="t-start">${icon('play')} ${t('test.start')}</button>
    </div>
    <button class="btn btn--quiet btn--block" id="t-skip">${t('common.skip')}</button>
  `;

  const countEl = root.querySelector('#t-count');
  const timerEl = root.querySelector('#t-timer');
  const hintEl = root.querySelector('#t-hint');
  const actions = root.querySelector('#t-actions');

  function cleanup() { if (timer) { clearInterval(timer); timer = null; } }

  function finish() {
    cleanup();
    running = false;
    if (measure === 'seconds') return onDone(elapsed);
    if (measure === 'bpm') {
      // 15-second pulse count -> beats per minute
      return onDone(Math.max(0, Math.round(count)));
    }
    return onDone(count);
  }

  function startReps() {
    running = true;
    count = 0;
    remaining = test.seconds;
    countEl.textContent = '0';
    actions.innerHTML = `<button class="btn btn--primary btn--block big-tap" id="t-tap">${t('test.count')} +1</button>`;
    root.querySelector('#t-tap').addEventListener('click', () => {
      count += 1;
      countEl.textContent = String(count);
    });
    const stop = document.createElement('button');
    stop.className = 'btn btn--ghost btn--block';
    stop.textContent = t('test.stop');
    stop.addEventListener('click', finish);
    actions.appendChild(stop);
    timerEl.textContent = `${remaining}s`;
    timer = setInterval(() => {
      remaining -= 1;
      timerEl.textContent = `${Math.max(0, remaining)}s`;
      if (remaining <= 0) finish();
    }, 1000);
  }

  function startHold() {
    running = true;
    elapsed = 0;
    countEl.textContent = '0';
    hintEl.textContent = isAr ? 'ثواني' : 'seconds';
    actions.innerHTML = `<button class="btn btn--primary btn--block big-tap" id="t-stop">${t('test.stop')}</button>`;
    root.querySelector('#t-stop').addEventListener('click', finish);
    timerEl.textContent = t('test.hold');
    timer = setInterval(() => {
      elapsed += 1;
      countEl.textContent = String(elapsed);
      if (elapsed >= test.seconds) finish();
    }, 1000);
  }

  function startBpm() {
    running = true;
    remaining = 15;
    count = 0;
    countEl.textContent = '0';
    hintEl.textContent = t('test.enterBpm');
    actions.innerHTML = `<button class="btn btn--primary btn--block big-tap" id="t-tap">+1</button>`;
    root.querySelector('#t-tap').addEventListener('click', () => { count += 1; countEl.textContent = String(count); });
    const done = document.createElement('button');
    done.className = 'btn btn--ghost btn--block';
    done.textContent = t('common.done');
    done.addEventListener('click', finish);
    actions.appendChild(done);
    timerEl.textContent = '15s';
    timer = setInterval(() => {
      remaining -= 1;
      timerEl.textContent = `${Math.max(0, remaining)}s`;
      if (remaining <= 0) { timerEl.textContent = isAr ? 'خلص الوقت' : 'Time'; cleanup(); }
    }, 1000);
  }

  root.querySelector('#t-start').addEventListener('click', () => {
    if (measure === 'seconds') startHold();
    else if (measure === 'bpm') startBpm();
    else startReps();
  });
  root.querySelector('#t-skip').addEventListener('click', () => { cleanup(); onSkip(); });

  return { root, cleanup };
}
