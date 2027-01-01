// Exercise demonstrations: one lazy-loaded clip per exercise.
// A clip is fetched only when its exercise is actually shown, so a session
// downloads just the movements it uses.

import { clipFor, videoFile, posterFile, photoFile, sourceOf } from '../data/videos.js';
import { t, getLang } from '../core/i18n.js';

const noop = {
  el: null, playing: false,
  play() {}, pause() {}, toggle() { return false; }, setRate() {}, replay() {}, destroy() {},
};

export function placeholderHTML() {
  return `<div class="clip-missing">
    <div class="clip-missing__icon">${'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3z" fill="currentColor" stroke="none"/></svg>'}</div>
    <div class="h3">${t('clip.missingTitle')}</div>
    <div class="small muted">${t('clip.missingBody')}</div>
  </div>`;
}

export function mountClip(container, exerciseId, { autoplay = true, loop = true } = {}) {
  const clip = clipFor(exerciseId);
  container.innerHTML = '';
  if (!clip) {
    container.innerHTML = placeholderHTML();
    return noop;
  }
  const src = sourceOf(exerciseId);
  if (src && src.kind === 'stills') return mountStills(container, clip, exerciseId);
  const v = document.createElement('video');
  v.className = 'clip';
  v.dataset.kind = clip.source;
  v.muted = true;
  v.defaultMuted = true;
  v.loop = loop;
  v.playsInline = true;
  v.setAttribute('playsinline', '');
  v.setAttribute('webkit-playsinline', '');
  v.setAttribute('preload', 'none');
  v.setAttribute('aria-label', t('ex.demo'));
  v.poster = posterFile(clip.slug);
  v.src = videoFile(clip.slug);
  // The panel follows the clip, never the other way round: a portrait clip gets
  // the tall panel, anything else the shallower one, whatever its source is.
  const fitStage = () => {
    container.dataset.stage = v.videoHeight > v.videoWidth ? 'portrait' : 'card';
  };
  v.addEventListener('loadedmetadata', fitStage, { once: true });
  if (v.readyState >= 1) fitStage();
  container.appendChild(v);

  const play = () => { const p = v.play(); if (p && p.catch) p.catch(() => {}); };
  if (autoplay) play();

  return {
    el: v,
    get playing() { return !v.paused; },
    play,
    pause() { v.pause(); },
    toggle() { if (v.paused) { play(); return true; } v.pause(); return false; },
    setRate(rate) { v.playbackRate = rate; },
    replay() { v.currentTime = 0; play(); },
    destroy() { v.pause(); v.removeAttribute('src'); v.load(); },
  };
}

/** Two photographs (start, end) alternated in place. Used where no clip exists
 *  but a licensed start/end photo pair does. Same interface as a clip. */
function mountStills(container, clip, exerciseId) {
  container.dataset.stage = 'card';
  const wrap = document.createElement('div');
  wrap.className = 'clip-pair';
  wrap.dataset.kind = clip.source;
  wrap.setAttribute('aria-label', t('ex.demo'));
  const imgs = [1, 2].map((n, i) => {
    const img = document.createElement('img');
    img.src = photoFile(clip.slug, n);
    img.alt = `${t('ex.demo')} ${i + 1}`;
    img.loading = 'lazy';
    img.decoding = 'async';
    if (i === 0) img.classList.add('is-on');
    wrap.appendChild(img);
    return img;
  });
  const hint = document.createElement('div');
  hint.className = 'clip-pair__hint';
  hint.textContent = t('clip.stillsHint');
  wrap.appendChild(hint);
  container.appendChild(wrap);

  let on = 0;
  let timer = null;
  const step = () => {
    on = 1 - on;
    imgs.forEach((img, i) => img.classList.toggle('is-on', i === on));
  };
  const start = () => {
    if (timer) return;
    timer = setInterval(step, 1200);
  };
  const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
  start();

  return {
    el: wrap,
    get playing() { return Boolean(timer); },
    play: start,
    pause: stop,
    toggle() { if (timer) { stop(); return false; } start(); return true; },
    setRate(rate) { stop(); if (rate > 0) timer = setInterval(step, Math.max(300, 1200 / rate)); },
    replay() { stop(); on = 1; imgs.forEach((img, i) => img.classList.toggle('is-on', i === 0)); start(); },
    destroy() { stop(); wrap.remove(); },
  };
}

/** Small still for list thumbnails; null when the exercise has no clip. */
export function posterFor(exerciseId) {
  const clip = clipFor(exerciseId);
  if (!clip) return null;
  const src = sourceOf(exerciseId);
  return src && src.kind === 'stills' ? photoFile(clip.slug, 1) : posterFile(clip.slug);
}

/**
 * Short label for the kind of demonstration, or '' for a moving shot.
 * Only "3D" and "Photos" carry one: a moving shot of a person needs no chip,
 * and the app never labels how a clip was produced.
 */
export function sourceLabel(exerciseId) {
  const src = sourceOf(exerciseId);
  return src && src.label ? src.label[getLang() === 'ar' ? 1 : 0] : '';
}

/**
 * Shape of the demonstration panel for an exercise: 'portrait' for a moving
 * clip, which is shot 9:16, and 'card' for a 3D animation or a photograph pair,
 * which are landscape or square and would swim in a portrait panel.
 */
export function stageShape(exerciseId) {
  const src = sourceOf(exerciseId);
  if (!src) return 'card';
  return src.kind === 'moving' ? 'portrait' : 'card';
}

export function clipNote(exerciseId) {
  const clip = clipFor(exerciseId);
  return clip && clip.note ? clip.note[getLang() === 'ar' ? 1 : 0] : '';
}
