// Onboarding and the fitness assessment (brief sections 04 and 21).

import { store } from '../../core/state.js';
import { t, getLang, setLang, formatNumber, applyLang } from '../../core/i18n.js';
import { navigate } from '../../core/router.js';
import { icon, setTopbar, setTabbar, toast, ring } from '../components.js';
import { evaluate, explain, TESTS, adaptTest } from '../../engine/assessment.js';
import { LEVELS } from '../../engine/levels.js';
import { asset } from '../../core/assets.js';
import { renderTest } from './assessment.js';

let draft = null;
let idx = 0;
let results = {};
let cleanupTest = null;

const STEP_IDS = ['lang', 'welcome', 'basics', 'activity', 'experience', 'goals', 'schedule', 'env', 'prefs', 'limits', 'assess', ...TESTS.map((x) => `test:${x.id}`), 'result'];

function newDraft() {
  return {
    name: '', age: '', gender: 'male', height: '', weight: '',
    activity: 'sedentary', experience: 'none', goals: ['general'],
    daysPerWeek: 3, days: ['mon', 'wed', 'fri'], minutes: 20,
    environment: 'home', space: 'small', preferences: [], limitations: [], injuries: '',
  };
}

const DAYS = [
  ['mon', 'days.mon'], ['tue', 'days.tue'], ['wed', 'days.wed'], ['thu', 'days.thu'],
  ['fri', 'days.fri'], ['sat', 'days.sat'], ['sun', 'days.sun'],
];

const GOALS = [
  ['cardio', 'goal.cardio'], ['endurance', 'goal.endurance'], ['general', 'goal.general'],
  ['athletic', 'goal.athletic'], ['muscular', 'goal.muscular'], ['skills', 'goal.skills'],
  ['habit', 'goal.habit'], ['functional', 'goal.functional'],
];

const ACTIVITY = [['sedentary', 'onb.activity.sedentary'], ['light', 'onb.activity.light'], ['moderate', 'onb.activity.moderate'], ['active', 'onb.activity.active']];
const EXPERIENCE = [['none', 'onb.exp.none'], ['some', 'onb.exp.some'], ['regular', 'onb.exp.regular']];
const SPACES = [['tiny', 'onb.space.tiny'], ['small', 'onb.space.small'], ['medium', 'onb.space.medium'], ['large', 'onb.space.large']];
const LIMITS = [['knee', 'onb.limit.knee'], ['shoulder', 'onb.limit.shoulder'], ['wrist', 'onb.limit.wrist'], ['back', 'onb.limit.back'], ['ankle', 'onb.limit.ankle'], ['heart', 'onb.limit.heart'], ['bp', 'onb.limit.bp']];

export function renderOnboarding(screen, args, params) {
  const existing = store.get().profile;
  const reassess = params?.reassess === '1' && existing;
  draft = reassess ? { ...existing } : newDraft();
  results = {};
  idx = reassess ? STEP_IDS.indexOf('assess') : 0;
  setTabbar(null);
  paint(screen);
}

function paint(screen) {
  if (cleanupTest) { cleanupTest(); cleanupTest = null; }
  const step = STEP_IDS[idx];
  const isTest = step.startsWith('test:');
  const total = STEP_IDS.length;
  setTopbar({ title: t('onb.step', { n: formatNumber(idx + 1), total: formatNumber(total) }), sub: 'HS', right: '' });

  screen.innerHTML = `
    <div class="onb">
      <div class="onb__head">
        <div class="onb__progress">${STEP_IDS.map((s, i) => `<i class="${i <= idx ? 'on' : ''}"></i>`).join('')}</div>
      </div>
      <div class="onb__body" id="onb-body"></div>
      <div class="onb__foot" id="onb-foot"></div>
    </div>`;

  const body = screen.querySelector('#onb-body');
  const foot = screen.querySelector('#onb-foot');
  const render = STEP_RENDER[step] || STEP_RENDER[step.split(':')[0]];

  if (step === 'result') {
    renderResult(body, foot);
    return;
  }
  if (isTest) {
    const id = step.split(':')[1];
    const test = renderTest(id, draft, {
      onDone: (value) => { results[id] = value; next(screen); },
      onSkip: () => { next(screen); },
    });
    cleanupTest = test.cleanup;
    body.appendChild(test.root);
    foot.innerHTML = '';
    return;
  }
  render(body, foot, screen);
}

function navButtons(foot, { onNext, nextLabel = t('common.next'), disabled = false, hideBack = false } = {}) {
  foot.innerHTML = `
    ${hideBack ? '' : `<button class="btn btn--ghost" id="onb-back">${t('common.back')}</button>`}
    <button class="btn btn--primary grow" id="onb-next" ${disabled ? 'disabled' : ''}>${nextLabel}</button>`;
  if (!hideBack) foot.querySelector('#onb-back').addEventListener('click', () => prev());
  foot.querySelector('#onb-next').addEventListener('click', onNext);
}

function next(screen) {
  if (idx < STEP_IDS.length - 1) { idx += 1; paint(screen); }
}
function prev() {
  if (idx > 0) { idx -= 1; paint(document.getElementById('screen')); }
}

const STEP_RENDER = {
  lang(body, foot) {
    body.innerHTML = `
      <div class="onb__step-label">HS</div>
      <h1 class="onb__q">${t('onb.lang.title')}</h1>
      <p class="onb__hint">${t('onb.lang.hint')}</p>
      <div class="stack">
        <button class="opt" data-lang="ar" aria-pressed="${getLang() === 'ar'}">
          <span class="opt__tick">${icon('check')}</span>
          <span><span class="opt__label">العربية</span><span class="opt__hint">Arabic</span></span>
        </button>
        <button class="opt" data-lang="en" aria-pressed="${getLang() === 'en'}">
          <span class="opt__tick">${icon('check')}</span>
          <span><span class="opt__label">English</span><span class="opt__hint">الإنجليزية</span></span>
        </button>
      </div>`;
    body.querySelectorAll('[data-lang]').forEach((b) => b.addEventListener('click', () => {
      setLang(b.dataset.lang);
      store.set((s) => { s.settings.lang = b.dataset.lang; });
      applyLang();
      paint(document.getElementById('screen'));
    }));
    foot.innerHTML = `<button class="btn btn--primary btn--block" id="onb-next">${t('common.next')}</button>`;
    foot.querySelector('#onb-next').addEventListener('click', () => next(document.getElementById('screen')));
  },

  welcome(body, foot) {
    body.innerHTML = `
      <div class="center" style="padding-top:8vh">
        <img src="${asset('logo', './assets/logo-original.jpg')}" alt="HS" style="width:180px;border-radius:18px;margin:0 auto 26px;box-shadow:0 24px 60px rgba(0,0,0,.6)">
        <h1 class="h1">${t('onb.welcome.title')}</h1>
        <p class="muted mt-2" style="font-size:15px;line-height:1.6">${t('onb.welcome.body')}</p>
        <div class="tiny mt-3" style="letter-spacing:.16em">${t('app.tagline')}</div>
      </div>`;
    foot.innerHTML = `<button class="btn btn--primary btn--block btn--lg" id="onb-next">${t('onb.welcome.start')}</button>`;
    foot.querySelector('#onb-next').addEventListener('click', () => next(document.getElementById('screen')));
  },

  basics(body, foot) {
    body.innerHTML = `
      <h1 class="onb__q">${t('onb.basics.title')}</h1>
      <p class="onb__hint">${t('onb.basics.hint')}</p>
      <div class="stack">
        <div class="field"><label for="f-name">${t('onb.name')}</label>
          <input class="input" id="f-name" data-f="name" value="${draft.name}" placeholder="${t('onb.name.ph')}" autocomplete="given-name"></div>
        <div class="grid-2">
          <div class="field"><label for="f-age">${t('onb.age')}</label>
            <input class="input" id="f-age" data-f="age" inputmode="numeric" value="${draft.age}" placeholder="24"></div>
          <div class="field"><label for="f-gender">${t('onb.gender')}</label>
            <select class="input" id="f-gender" data-f="gender">
              <option value="male" ${draft.gender === 'male' ? 'selected' : ''}>${t('onb.gender.male')}</option>
              <option value="female" ${draft.gender === 'female' ? 'selected' : ''}>${t('onb.gender.female')}</option>
              <option value="na" ${draft.gender === 'na' ? 'selected' : ''}>${t('onb.gender.na')}</option>
            </select></div>
        </div>
        <div class="grid-2">
          <div class="field"><label for="f-height">${t('onb.height')}</label>
            <input class="input" id="f-height" data-f="height" inputmode="numeric" value="${draft.height}" placeholder="175"></div>
          <div class="field"><label for="f-weight">${t('onb.weight')} <span class="dim">(${t('common.optional')})</span></label>
            <input class="input" id="f-weight" data-f="weight" inputmode="numeric" value="${draft.weight}" placeholder="75"></div>
        </div>
      </div>`;
    bindFields(body);
    navButtons(foot, {
      onNext: () => {
        const name = draft.name.trim();
        const age = Number(draft.age);
        if (!name) return toast(t('err.name'));
        if (!age || age < 10 || age > 100) return toast(t('err.age'));
        next(document.getElementById('screen'));
      },
    });
  },

  activity(body, foot) {
    body.innerHTML = `
      <h1 class="onb__q">${t('onb.activity.title')}</h1>
      <p class="onb__hint">${t('onb.activity.hint')}</p>
      <div class="stack">
        ${ACTIVITY.map(([id, key]) => `
          <button class="opt" data-act="${id}" aria-pressed="${draft.activity === id}">
            <span class="opt__tick">${icon('check')}</span>
            <span><span class="opt__label">${t(key)}</span><span class="opt__hint">${t(key + '.h')}</span></span>
          </button>`).join('')}
      </div>`;
    body.querySelectorAll('[data-act]').forEach((b) => b.addEventListener('click', () => {
      draft.activity = b.dataset.act;
      body.querySelectorAll('[data-act]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    }));
    navButtons(foot, { onNext: () => next(document.getElementById('screen')) });
  },

  experience(body, foot) {
    body.innerHTML = `
      <h1 class="onb__q">${t('onb.exp.title')}</h1>
      <p class="onb__hint">${t('onb.exp.hint')}</p>
      <div class="stack">
        ${EXPERIENCE.map(([id, key]) => `
          <button class="opt" data-exp="${id}" aria-pressed="${draft.experience === id}">
            <span class="opt__tick">${icon('check')}</span>
            <span><span class="opt__label">${t(key)}</span><span class="opt__hint">${t(key + '.h')}</span></span>
          </button>`).join('')}
      </div>`;
    body.querySelectorAll('[data-exp]').forEach((b) => b.addEventListener('click', () => {
      draft.experience = b.dataset.exp;
      body.querySelectorAll('[data-exp]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    }));
    navButtons(foot, { onNext: () => next(document.getElementById('screen')) });
  },

  goals(body, foot) {
    body.innerHTML = `
      <h1 class="onb__q">${t('onb.goals.title')}</h1>
      <p class="onb__hint">${t('onb.goals.hint')}</p>
      <div class="stack">
        ${GOALS.map(([id, key]) => `
          <button class="opt" data-goal="${id}" aria-pressed="${draft.goals.includes(id)}">
            <span class="opt__tick">${icon('check')}</span>
            <span class="opt__label">${t(key)}</span>
          </button>`).join('')}
      </div>`;
    body.querySelectorAll('[data-goal]').forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.goal;
      const on = draft.goals.includes(id);
      draft.goals = on ? draft.goals.filter((g) => g !== id) : [...draft.goals, id];
      b.setAttribute('aria-pressed', String(!on));
    }));
    navButtons(foot, {
      onNext: () => {
        if (!draft.goals.length) return toast(t('err.goal'));
        next(document.getElementById('screen'));
      },
    });
  },

  schedule(body, foot) {
    body.innerHTML = `
      <h1 class="onb__q">${t('onb.schedule.title')}</h1>
      <p class="onb__hint">${t('onb.schedule.hint')}</p>
      <div class="stack">
        <div class="field"><label>${t('onb.daysPerWeek')}</label>
          <div class="seg" id="f-dpw">
            ${[2, 3, 4, 5, 6].map((n) => `<button data-dpw="${n}" aria-pressed="${draft.daysPerWeek === n}">${formatNumber(n)}</button>`).join('')}
          </div>
        </div>
        <div class="field"><label>${t('onb.days')}</label>
          <div class="row wrap" id="f-days">
            ${DAYS.map(([id, key]) => `<button class="chip" data-day="${id}" aria-pressed="${draft.days.includes(id)}">${t(key)}</button>`).join('')}
          </div>
        </div>
        <div class="field"><label>${t('onb.minutes')}</label>
          <div class="row wrap" id="f-min">
            ${[10, 15, 20, 30, 45, 60].map((n) => `<button class="chip" data-min="${n}" aria-pressed="${draft.minutes === n}">${formatNumber(n)} ${t('common.min')}</button>`).join('')}
          </div>
        </div>
      </div>`;
    body.querySelectorAll('[data-dpw]').forEach((b) => b.addEventListener('click', () => {
      draft.daysPerWeek = Number(b.dataset.dpw);
      body.querySelectorAll('[data-dpw]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    }));
    body.querySelectorAll('[data-day]').forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.day;
      const on = draft.days.includes(id);
      draft.days = on ? draft.days.filter((d) => d !== id) : [...draft.days, id];
      b.setAttribute('aria-pressed', String(!on));
      draft.daysPerWeek = Math.max(1, draft.days.length);
      body.querySelectorAll('[data-dpw]').forEach((x) => x.setAttribute('aria-pressed', String(Number(x.dataset.dpw) === draft.daysPerWeek)));
    }));
    body.querySelectorAll('[data-min]').forEach((b) => b.addEventListener('click', () => {
      draft.minutes = Number(b.dataset.min);
      body.querySelectorAll('[data-min]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    }));
    navButtons(foot, {
      onNext: () => {
        if (!draft.days.length) return toast(t('err.days'));
        next(document.getElementById('screen'));
      },
    });
  },

  env(body, foot) {
    body.innerHTML = `
      <h1 class="onb__q">${t('onb.env.title')}</h1>
      <p class="onb__hint">${t('onb.env.hint')}</p>
      <div class="stack">
        <div class="field"><label>${t('onb.env.title')}</label>
          <div class="seg" id="f-env">
            ${[['home', 'onb.env.home'], ['outdoor', 'onb.env.outdoor'], ['anywhere', 'onb.env.anywhere']].map(([id, key]) => `<button data-env="${id}" aria-pressed="${draft.environment === id}">${t(key)}</button>`).join('')}
          </div>
        </div>
        <div class="field"><label>${t('onb.space')}</label>
          <div class="stack">
            ${SPACES.map(([id, key]) => `
              <button class="opt" data-space="${id}" aria-pressed="${draft.space === id}">
                <span class="opt__tick">${icon('check')}</span>
                <span><span class="opt__label">${t(key)}</span><span class="opt__hint">${t(key + '.h')}</span></span>
              </button>`).join('')}
          </div>
        </div>
      </div>`;
    body.querySelectorAll('[data-env]').forEach((b) => b.addEventListener('click', () => {
      draft.environment = b.dataset.env;
      body.querySelectorAll('[data-env]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    }));
    body.querySelectorAll('[data-space]').forEach((b) => b.addEventListener('click', () => {
      draft.space = b.dataset.space;
      body.querySelectorAll('[data-space]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    }));
    navButtons(foot, { onNext: () => next(document.getElementById('screen')) });
  },

  prefs(body, foot) {
    body.innerHTML = `
      <h1 class="onb__q">${t('onb.pref.title')}</h1>
      <p class="onb__hint">${t('onb.pref.hint')}</p>
      <div class="stack">
        ${[['noJumping', 'onb.pref.noJumping'], ['noFloor', 'onb.pref.noFloor'], ['noKneeling', 'onb.pref.noKneeling']].map(([id, key]) => `
          <button class="opt" data-pref="${id}" aria-pressed="${draft.preferences.includes(id)}">
            <span class="opt__tick">${icon('check')}</span>
            <span><span class="opt__label">${t(key)}</span><span class="opt__hint">${t(key + '.h')}</span></span>
          </button>`).join('')}
      </div>`;
    body.querySelectorAll('[data-pref]').forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.pref;
      const on = draft.preferences.includes(id);
      draft.preferences = on ? draft.preferences.filter((p) => p !== id) : [...draft.preferences, id];
      b.setAttribute('aria-pressed', String(!on));
    }));
    navButtons(foot, { onNext: () => next(document.getElementById('screen')) });
  },

  limits(body, foot) {
    body.innerHTML = `
      <h1 class="onb__q">${t('onb.limits.title')}</h1>
      <p class="onb__hint">${t('onb.limits.hint')}</p>
      <div class="row wrap">
        ${LIMITS.map(([id, key]) => `<button class="chip" data-limit="${id}" aria-pressed="${draft.limitations.includes(id)}">${t(key)}</button>`).join('')}
      </div>
      <div class="field mt-3"><label for="f-inj">${t('onb.injuries')}</label>
        <textarea class="input" id="f-inj" data-f="injuries" rows="3" placeholder="${t('onb.injuries.ph')}">${draft.injuries}</textarea></div>`;
    body.querySelectorAll('[data-limit]').forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.limit;
      const on = draft.limitations.includes(id);
      draft.limitations = on ? draft.limitations.filter((l) => l !== id) : [...draft.limitations, id];
      b.setAttribute('aria-pressed', String(!on));
    }));
    bindFields(body);
    navButtons(foot, { onNext: () => next(document.getElementById('screen')) });
  },

  assess(body, foot) {
    const adapts = TESTS.map((test) => adaptTest(test.id, draft));
    body.innerHTML = `
      <h1 class="onb__q">${t('onb.assess.title')}</h1>
      <p class="onb__hint">${t('onb.assess.body')}</p>
      <div class="rows">
        ${TESTS.map((test, i) => {
          const a = adapts[i];
          const label = a.variant ? a.variant.name[getLang() === 'ar' ? 1 : 0] : test.name[getLang() === 'ar' ? 1 : 0];
          return `<div class="rows__item">
            <div class="grow"><div class="h3">${label}</div>
            <div class="small dim">${test.purpose[getLang() === 'ar' ? 1 : 0]}</div></div>
            ${a.skipped ? `<span class="badge">${t('test.skipped')}</span>` : ''}
          </div>`;
        }).join('')}
      </div>`;
    foot.innerHTML = `<button class="btn btn--primary btn--block btn--lg" id="onb-next">${t('onb.assess.start')}</button>`;
    foot.querySelector('#onb-next').addEventListener('click', () => next(document.getElementById('screen')));
  },

  result(body, foot, screen) {
    renderResult(body, foot, screen);
  },
};

function renderResult(body, foot, screenEl) {
  const el = screenEl || document.getElementById('screen');
  const result = evaluate(results, draft);
  const level = LEVELS[result.level];
  const lang = getLang();
  const ex = explain(result, lang);
  body.innerHTML = `
    <div class="center" style="padding-top:12px">
      ${ring(result.score, 132, 10, `<b>${formatNumber(result.score)}</b><span>/100</span>`)}
      <div class="tiny mt-2">${t('onb.result.score')}</div>
      <h1 class="h1 mt-2">${level.label[lang === 'ar' ? 1 : 0]}</h1>
      <p class="muted" style="max-width:34ch;margin:8px auto 0">${level.blurb[lang === 'ar' ? 1 : 0]}</p>
    </div>
    <div class="card mt-3">
      <div class="tiny mb-2">${t('onb.result.why')}</div>
      <div class="stack" style="gap:6px">
        ${ex.lines.map((l) => `<div class="small muted">${l}</div>`).join('')}
        ${ex.caps.map((c) => `<div class="small" style="color:#dcb0a5">${c}</div>`).join('')}
      </div>
    </div>
    <div class="notice mt-2">${t('onb.result.later')}</div>`;
  foot.innerHTML = `<button class="btn btn--primary btn--block btn--lg" id="onb-finish">${t('onb.result.go')}</button>`;
  foot.querySelector('#onb-finish').addEventListener('click', () => {
    const profile = {
      ...draft,
      age: Number(draft.age) || null,
      height: Number(draft.height) || null,
      weight: Number(draft.weight) || null,
      level: result.level,
      assessment: result,
      createdAt: new Date().toISOString(),
    };
    store.set((s) => { s.profile = profile; });
    navigate('/home', { replace: true });
  });
}

function bindFields(root) {
  root.querySelectorAll('[data-f]').forEach((input) => {
    input.addEventListener('input', () => {
      draft[input.dataset.f] = input.value;
    });
    input.addEventListener('change', () => { draft[input.dataset.f] = input.value; });
  });
}
