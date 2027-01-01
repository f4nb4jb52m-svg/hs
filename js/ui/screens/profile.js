// Profile: personal data, level, language, coach voice, data controls.

import { store } from '../../core/state.js';
import { t, getLang, setLang, formatNumber, applyLang } from '../../core/i18n.js';
import { navigate } from '../../core/router.js';
import { icon, setTopbar, setTabbar, toast, openSheet, closeSheet } from '../components.js';
import { LEVELS } from '../../engine/levels.js';
import { configure as configureCoach } from '../../engine/coach.js';
import { adaptTest } from '../../engine/assessment.js';
import { asset } from '../../core/assets.js';

const DAY_KEYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const GOALS = ['cardio', 'endurance', 'general', 'athletic', 'muscular', 'skills', 'habit', 'functional'];
const LIMITS = ['knee', 'shoulder', 'wrist', 'back', 'ankle', 'heart', 'bp'];

export function renderProfile(screen) {
  const state = store.get();
  const p = state.profile;
  if (!p) { navigate('/onboarding', { replace: true }); return; }
  setTabbar('profile');
  setTopbar({ title: t('prof.title'), sub: 'HS' });
  const lang = getLang();
  const ar = lang === 'ar';
  const level = LEVELS[p.level] || LEVELS.beginner;

  const row = (label, value, action, id) => `
    <button class="rows__item" data-act="${action}" ${id ? `data-id="${id}"` : ''}>
      <span class="grow"><span class="small dim">${label}</span><br><span class="h3">${value}</span></span>
      <span class="chev">${icon('chevron')}</span>
    </button>`;

  screen.innerHTML = `
    <div class="stack stack--lg">
      <section class="card card--hero">
        <div class="row">
          <img src="${asset('logo', './assets/logo-original.jpg')}" alt="HS" class="hero-logo">
          <div class="grow">
            <div class="h2">${p.name}</div>
            <div class="small dim">${formatNumber(p.age || 0)} ${ar ? 'سنة' : 'years'} · ${level.label[ar ? 1 : 0]}</div>
          </div>
        </div>
        <div class="divider"></div>
        <div class="row row--between">
          <div class="small muted">${t('onb.result.score')}</div>
          <div class="small num">${formatNumber(p.assessment?.score ?? 0)}/100</div>
        </div>
        <button class="btn btn--ghost btn--block mt-2" id="p-reassess">${icon('refresh')} ${t('prof.reassess')}</button>
      </section>

      <section>
        <div class="section-title"><h2>${t('prof.personal')}</h2></div>
        <div class="rows">
          ${row(t('prof.name'), p.name, 'edit', 'name')}
          ${row(t('prof.age'), formatNumber(p.age || 0), 'edit', 'age')}
          ${row(t('prof.height'), p.height ? `${formatNumber(p.height)} ${t('units.cm')}` : t('common.notSet'), 'edit', 'height')}
          ${row(t('prof.weight'), p.weight ? `${formatNumber(p.weight)} ${t('units.kg')}` : t('common.notSet'), 'edit', 'weight')}
          ${row(t('prof.gender'), t('onb.gender.' + (p.gender || 'na')), 'edit', 'gender')}
        </div>
      </section>

      <section>
        <div class="section-title"><h2>${t('prof.schedule')}</h2></div>
        <div class="rows">
          ${row(t('onb.days'), (p.days || []).map((d) => t('days.' + d)).join(' · ') || t('common.notSet'), 'edit', 'days')}
          ${row(t('onb.minutes'), `${formatNumber(p.minutes || 0)} ${t('common.min')}`, 'edit', 'minutes')}
          ${row(t('prof.goals'), (p.goals || []).map((g) => t('goal.' + g)).join(' · '), 'edit', 'goals')}
          ${row(t('prof.limits'), (p.limitations || []).length ? p.limitations.map((l) => t('onb.limit.' + l)).join(' · ') : t('common.none'), 'edit', 'limits')}
        </div>
      </section>

      <section>
        <div class="section-title"><h2>${t('prof.language')} · ${t('prof.coach')}</h2></div>
        <div class="rows">
          ${row(t('prof.language'), lang === 'ar' ? 'العربية' : 'English', 'edit', 'lang')}
          ${row(t('prof.coach'), `${t('coach.' + (state.settings.coach || 'pro'))}`, 'edit', 'coach')}
          ${row(t('prof.voiceOn'), state.settings.voice ? (ar ? 'شغال' : 'On') : (ar ? 'مقفول' : 'Off'), 'edit', 'voice')}
        </div>
      </section>

      <section>
        <div class="section-title"><h2>${t('prof.data')}</h2></div>
        <div class="rows">
          ${row(t('prof.export'), ar ? 'JSON' : 'JSON', 'export')}
          ${row(t('prof.reset'), ar ? '' : '', 'reset')}
        </div>
      </section>

      <section class="card">
        <div class="tiny mb-2">${t('prof.offline')}</div>
        <div class="small muted">${t('prof.offline.body')}</div>
        <div class="divider"></div>
        <div class="tiny mb-2">${t('prof.install')}</div>
        <div class="small muted">${t('prof.install.body')}</div>
      </section>

      <div class="center tiny">HS · ${t('app.tagline')}</div>
    </div>`;

  screen.querySelector('#p-reassess').addEventListener('click', () => navigate('/onboarding?reassess=1'));

  screen.querySelectorAll('[data-act]').forEach((btn) => btn.addEventListener('click', () => {
    const act = btn.dataset.act;
    const id = btn.dataset.id;
    if (act === 'export') return exportData();
    if (act === 'reset') return confirmReset();
    return openEditor(id);
  }));

  function commit(patch) {
    store.set((s) => { s.profile = { ...s.profile, ...patch }; });
    renderProfile(screen);
  }

  function openEditor(id) {
    if (id === 'name' || id === 'age' || id === 'height' || id === 'weight') {
      const label = t('prof.' + id);
      const value = p[id] ?? '';
      openSheet(`
        <h2 class="h2 mb-3">${label}</h2>
        <div class="field"><input class="input" id="ed" value="${value}" inputmode="${id === 'name' ? 'text' : 'numeric'}"></div>
        <button class="btn btn--primary btn--block mt-3" id="ed-save">${t('common.save')}</button>`, {
        onMount(panel) {
          panel.querySelector('#ed-save').addEventListener('click', () => {
            const v = panel.querySelector('#ed').value;
            commit({ [id]: id === 'name' ? v.trim() : Number(v) || null });
            closeSheet();
            toast(t('prof.saved'));
          });
        },
      });
      return;
    }
    if (id === 'gender') {
      openSheet(`<h2 class="h2 mb-3">${t('prof.gender')}</h2>
        ${['male', 'female', 'na'].map((g) => `<button class="opt" data-g="${g}" aria-pressed="${p.gender === g}"><span class="opt__tick">${icon('check')}</span><span class="opt__label">${t('onb.gender.' + g)}</span></button>`).join('')}`, {
        onMount(panel) {
          panel.querySelectorAll('[data-g]').forEach((b) => b.addEventListener('click', () => { commit({ gender: b.dataset.g }); closeSheet(); }));
        },
      });
      return;
    }
    if (id === 'days') {
      openSheet(`<h2 class="h2 mb-3">${t('onb.days')}</h2>
        <div class="row wrap">${DAY_KEYS.map((d) => `<button class="chip" data-d="${d}" aria-pressed="${(p.days || []).includes(d)}">${t('days.' + d)}</button>`).join('')}</div>
        <button class="btn btn--primary btn--block mt-3" id="days-save">${t('common.save')}</button>`, {
        onMount(panel) {
          const sel = new Set(p.days || []);
          panel.querySelectorAll('[data-d]').forEach((b) => b.addEventListener('click', () => {
            const d = b.dataset.d;
            sel.has(d) ? sel.delete(d) : sel.add(d);
            b.setAttribute('aria-pressed', String(sel.has(d)));
          }));
          panel.querySelector('#days-save').addEventListener('click', () => {
            commit({ days: [...sel], daysPerWeek: Math.max(1, sel.size) });
            closeSheet();
          });
        },
      });
      return;
    }
    if (id === 'minutes') {
      openSheet(`<h2 class="h2 mb-3">${t('onb.minutes')}</h2>
        <div class="row wrap">${[10, 15, 20, 30, 45, 60].map((m) => `<button class="chip" data-m="${m}" aria-pressed="${p.minutes === m}">${formatNumber(m)} ${t('common.min')}</button>`).join('')}</div>`, {
        onMount(panel) {
          panel.querySelectorAll('[data-m]').forEach((b) => b.addEventListener('click', () => { commit({ minutes: Number(b.dataset.m) }); closeSheet(); }));
        },
      });
      return;
    }
    if (id === 'goals' || id === 'limits') {
      const list = id === 'goals' ? GOALS : LIMITS;
      const key = id === 'goals' ? 'goal.' : 'onb.limit.';
      const cur = new Set(p[id] || []);
      openSheet(`<h2 class="h2 mb-3">${t('prof.' + id)}</h2>
        <div class="row wrap">${list.map((g) => `<button class="chip" data-v="${g}" aria-pressed="${cur.has(g)}">${t(key + g)}</button>`).join('')}</div>
        <button class="btn btn--primary btn--block mt-3" id="l-save">${t('common.save')}</button>`, {
        onMount(panel) {
          panel.querySelectorAll('[data-v]').forEach((b) => b.addEventListener('click', () => {
            const v = b.dataset.v;
            cur.has(v) ? cur.delete(v) : cur.add(v);
            b.setAttribute('aria-pressed', String(cur.has(v)));
          }));
          panel.querySelector('#l-save').addEventListener('click', () => { commit({ [id]: [...cur] }); closeSheet(); });
        },
      });
      return;
    }
    if (id === 'lang') {
      openSheet(`<h2 class="h2 mb-3">${t('prof.language')}</h2>
        <button class="opt" data-l="ar" aria-pressed="${lang === 'ar'}"><span class="opt__tick">${icon('check')}</span><span class="opt__label">العربية</span></button>
        <button class="opt" data-l="en" aria-pressed="${lang === 'en'}"><span class="opt__tick">${icon('check')}</span><span class="opt__label">English</span></button>`, {
        onMount(panel) {
          panel.querySelectorAll('[data-l]').forEach((b) => b.addEventListener('click', () => {
            setLang(b.dataset.l);
            store.set((s) => { s.settings.lang = b.dataset.l; });
            applyLang();
            closeSheet();
            renderProfile(screen);
          }));
        },
      });
      return;
    }
    if (id === 'coach') {
      openSheet(`<h2 class="h2 mb-3">${t('prof.coach')}</h2>
        ${['pro', 'motivator', 'drill'].map((c) => `<button class="opt" data-c="${c}" aria-pressed="${state.settings.coach === c}">
          <span class="opt__tick">${icon('check')}</span>
          <span><span class="opt__label">${t('coach.' + c)}</span><span class="opt__hint">${t('coach.' + c + '.h')}</span></span></button>`).join('')}`, {
        onMount(panel) {
          panel.querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => {
            store.set((s) => { s.settings.coach = b.dataset.c; });
            configureCoach({ coachId: b.dataset.c });
            closeSheet();
            renderProfile(screen);
          }));
        },
      });
      return;
    }
    if (id === 'voice') {
      const on = !state.settings.voice;
      store.set((s) => { s.settings.voice = on; });
      configureCoach({ voice: on });
      renderProfile(screen);
      toast(on ? t('prof.voiceOn') : t('prof.voiceOff'));
    }
  }

  function exportData() {
    const blob = new Blob([store.exportJSON()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `hs-data-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    toast(t('prof.export'));
  }

  function confirmReset() {
    openSheet(`<h2 class="h2 mb-2">${t('prof.reset')}</h2>
      <div class="notice notice--warn">${t('prof.reset.warn')}</div>
      <button class="btn btn--danger btn--block mt-3" id="r-yes">${t('prof.reset')}</button>
      <button class="btn btn--quiet btn--block mt-2" id="r-no">${t('common.cancel')}</button>`, {
      onMount(panel) {
        panel.querySelector('#r-yes').addEventListener('click', () => {
          store.reset();
          setLang('ar');
          applyLang();
          closeSheet();
          navigate('/onboarding', { replace: true });
        });
        panel.querySelector('#r-no').addEventListener('click', closeSheet);
      },
    });
  }
}
