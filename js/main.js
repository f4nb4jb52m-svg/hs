// App bootstrap: state, language, routes, chrome.

import { store } from './core/state.js';
import { setLang, getLang, applyLang } from './core/i18n.js';
import * as router from './core/router.js';
import { setTopbar, setTabbar } from './ui/components.js';
import { configure as configureCoach } from './engine/coach.js';
import { renderOnboarding } from './ui/screens/onboarding.js';
import { renderHome } from './ui/screens/home.js';
import { renderTrain } from './ui/screens/train.js';
import { renderExercise } from './ui/screens/exercise.js';
import { renderProgram } from './ui/screens/program.js';
import { renderGenerator } from './ui/screens/generator.js';
import { renderPlayer } from './ui/screens/player.js';
import { renderSummary } from './ui/screens/summary.js';
import { renderProgress } from './ui/screens/progress.js';
import { renderChallenges } from './ui/screens/challenges.js';
import { renderProfile } from './ui/screens/profile.js';

function boot() {
  store.init();
  setLang(store.get().settings.lang || 'ar');
  applyLang();
  configureCoach({
    voice: store.get().settings.voice,
    coachId: store.get().settings.coach,
    speechRate: store.get().settings.voiceRate,
  });

  router.define('/onboarding', renderOnboarding, { full: true });
  router.define('/home', renderHome);
  router.define('/train', renderTrain);
  router.define('/exercise/:id', renderExercise, { full: true });
  router.define('/program/:id', renderProgram);
  router.define('/generate', renderGenerator);
  router.define('/player', renderPlayer, { full: true });
  router.define('/summary', renderSummary, { full: true });
  router.define('/progress', renderProgress);
  router.define('/challenges', renderChallenges);
  router.define('/profile', renderProfile);

  router.setOnChange((match) => {
    const path = match.path;
    const tab = ['home', 'train', 'challenges', 'progress', 'profile'].find((x) => path === `/${x}`);
    setTabbar(tab);
  });

  document.addEventListener('click', (e) => {
    const nav = e.target.closest('[data-nav]');
    if (nav) {
      e.preventDefault();
      router.navigate(nav.getAttribute('data-nav'));
    }
  });

  // First run: no profile yet.
  if (!store.get().profile && !location.hash.includes('/onboarding')) {
    location.hash = '#/onboarding';
  }
  router.start();

  // Splash: give the logo a moment, then reveal the app.
  const splash = document.getElementById('splash');
  if (splash) {
    setTimeout(() => splash.classList.add('splash--out'), 900);
    setTimeout(() => { splash.style.display = 'none'; }, 1600);
  }

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();

export { setTopbar };
