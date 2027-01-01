// Train tab: programs, exercise library, workout builder.

import { store } from '../../core/state.js';
import { t, getLang, formatNumber } from '../../core/i18n.js';
import { navigate } from '../../core/router.js';
import { icon, setTopbar, setTabbar } from '../components.js';
import { PROGRAMS, programsForLevel } from '../../data/programs.js';
import { EXERCISES, CATEGORIES, exerciseName } from '../../data/exercises.js';
import { LEVELS } from '../../engine/levels.js';
import { posterFor } from '../media.js';
import { getExercise } from '../../data/exercises.js';

let libFilter = { cat: 'all', level: 'all', q: '' };

export function renderTrain(screen) {
  const state = store.get();
  const profile = state.profile;
  if (!profile) { navigate('/onboarding', { replace: true }); return; }
  setTabbar('train');
  setTopbar({ title: t('train.title'), sub: 'HS' });
  const lang = getLang();
  const levelId = profile.level || 'beginner';
  const level = LEVELS[levelId];
  const programs = programsForLevel(levelId).length ? programsForLevel(levelId) : PROGRAMS;

  screen.innerHTML = `
    <div class="stack stack--lg">
      <section class="card card--glow">
        <div class="row row--between">
          <div>
            <div class="tiny">${t('train.yourLevel')}</div>
            <div class="h2 mt-1">${level.label[lang === 'ar' ? 1 : 0]}</div>
            <div class="small dim mt-1">${level.tempo[lang === 'ar' ? 1 : 0]}</div>
          </div>
          <button class="btn btn--ghost" data-nav="/generate">${t('train.generator')}</button>
        </div>
        ${state.activeProgram ? `<div class="divider"></div><div class="row row--between">
          <div><div class="tiny">${t('train.programActive')}</div><div class="h3">${PROGRAMS.find((p) => p.id === state.activeProgram.id)?.name[lang === 'ar' ? 1 : 0] || state.activeProgram.id}</div></div>
          <button class="btn btn--quiet" data-nav="/program/${state.activeProgram.id}">${t('common.edit')}</button>
        </div>` : ''}
      </section>

      <section>
        <div class="section-title"><h2>${t('train.programs')}</h2></div>
        <div class="stack" style="gap:10px">
          ${programs.map((p) => `
            <button class="card card--tap" data-nav="/program/${p.id}" style="text-align:start;width:100%">
              <div class="row row--between">
                <div class="h3">${p.name[lang === 'ar' ? 1 : 0]}</div>
                <span class="badge">${formatNumber(p.days)} ${t('common.days')}</span>
              </div>
              <div class="small dim mt-1">${p.objective[lang === 'ar' ? 1 : 0]}</div>
              <div class="small dim mt-1">${formatNumber(p.perWeek)} ${t('common.days')}/${t('common.week')} · ${formatNumber(p.minutes)} ${t('common.min')}</div>
            </button>`).join('')}
        </div>
      </section>

      <section>
        <div class="section-title"><h2>${t('train.library')}</h2><span class="small dim">${formatNumber(EXERCISES.length)}</span></div>
        <div class="field mb-2">
          <input class="input" id="lib-q" placeholder="${t('lib.search')}" value="${libFilter.q}" autocomplete="off">
        </div>
        <div class="pill-row" id="lib-cats">
          <button class="chip chip--sm" data-cat="all" aria-pressed="${libFilter.cat === 'all'}">${t('common.all')}</button>
          ${Object.entries(CATEGORIES).map(([id, names]) => `<button class="chip chip--sm" data-cat="${id}" aria-pressed="${libFilter.cat === id}">${names[lang === 'ar' ? 1 : 0]}</button>`).join('')}
        </div>
        <div class="pill-row" id="lib-levels">
          <button class="chip chip--sm" data-lvl="all" aria-pressed="${libFilter.level === 'all'}">${t('common.all')}</button>
          ${Object.values(LEVELS).map((l) => `<button class="chip chip--sm" data-lvl="${l.id}" aria-pressed="${libFilter.level === l.id}">${l.label[lang === 'ar' ? 1 : 0]}</button>`).join('')}
        </div>
        <div class="stack mt-2" id="lib-list" style="gap:8px"></div>
      </section>
    </div>`;

  const list = screen.querySelector('#lib-list');
  const paintList = () => {
    const q = libFilter.q.trim().toLowerCase();
    const items = EXERCISES.filter((ex) => {
      if (libFilter.cat !== 'all' && ex.category !== libFilter.cat) return false;
      if (libFilter.level !== 'all' && ex.level !== LEVELS[libFilter.level].rank) return false;
      if (!q) return true;
      return (ex.name[0] + ' ' + ex.name[1] + ' ' + ex.id).toLowerCase().includes(q);
    });
    list.innerHTML = items.length ? items.map((ex) => `
      <button class="ex-card" data-nav="/exercise/${ex.id}">
        <div class="ex-card__thumb">${posterFor(ex.id) ? `<img src="${posterFor(ex.id)}" alt="" loading="lazy">` : `<span class="ex-card__soon">${icon('play')}</span>`}</div>
        <div class="grow">
          <div class="h3">${exerciseName(ex, lang)}</div>
          <div class="small dim">${CATEGORIES[ex.category][lang === 'ar' ? 1 : 0]} · ${LEVELS[Object.keys(LEVELS).find((k) => LEVELS[k].rank === ex.level)].label[lang === 'ar' ? 1 : 0]}</div>
        </div>
        <span class="chev">${icon('chevron')}</span>
      </button>`).join('') : `<div class="card"><div class="small muted">${t('lib.empty')}</div></div>`;
  };
  paintList();

  screen.querySelector('#lib-q').addEventListener('input', (e) => { libFilter.q = e.target.value; paintList(); });
  screen.querySelectorAll('[data-cat]').forEach((b) => b.addEventListener('click', () => {
    libFilter.cat = b.dataset.cat;
    screen.querySelectorAll('[data-cat]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    paintList();
  }));
  screen.querySelectorAll('[data-lvl]').forEach((b) => b.addEventListener('click', () => {
    libFilter.level = b.dataset.lvl;
    screen.querySelectorAll('[data-lvl]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    paintList();
  }));
}

export { getExercise };
