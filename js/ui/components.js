// Shared UI building blocks: icons, chrome, rings, charts, sheets, toasts.

import { t, getLang, formatNumber } from '../core/i18n.js';
import { asset } from '../core/assets.js';

export const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V21h13V9.5"/>',
  train: '<path d="M4 9v6M7 7v10M17 7v10M20 9v6M7 12h10"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0V4Z"/><path d="M8 6H5v2a3 3 0 0 0 3 3M16 6h3v2a3 3 0 0 1-3 3"/><path d="M12 13v4M9 20h6"/>',
  progress: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/>',
  chevron: '<path d="m9 5 7 7-7 7"/>',
  back: '<path d="m15 5-7 7 7 7"/>',
  play: '<path d="M8 5v14l11-7z" fill="currentColor" stroke="none"/>',
  pause: '<path d="M9 5v14M15 5v14" stroke-width="2.6"/>',
  skip: '<path d="M6 5v14l9-7z" fill="currentColor" stroke="none"/><path d="M18 5v14" stroke-width="2.4"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  check: '<path d="m4 12 5 5L20 6" stroke-width="2.6"/>',
  speaker: '<path d="M4 9v6h3l5 4V5L7 9H4Z"/><path d="M16 9a4 4 0 0 1 0 6"/>',
  mute: '<path d="M4 9v6h3l5 4V5L7 9H4Z"/><path d="m16 9 5 6M21 9l-5 6"/>',
  flame: '<path d="M12 3c3 4 5 5.5 5 9a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 .8 3 2 3 0-3 .5-5 1-7.5Z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  bolt: '<path d="M13 3 5 14h6l-1 7 8-11h-6l1-7Z"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01" stroke-width="2"/>',
  download: '<path d="M12 4v10m0 0 4-4m-4 4-4-4"/><path d="M4 18h16"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  refresh: '<path d="M4 12a8 8 0 0 1 13.7-5.7L20 8"/><path d="M20 4v4h-4"/><path d="M20 12a8 8 0 0 1-13.7 5.7L4 16"/><path d="M4 20v-4h4"/>',
};

export function icon(name, cls = '') {
  return `<svg viewBox="0 0 24 24" class="${cls}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICONS[name] || ''}</svg>`;
}

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export function h(html) {
  const tpl = document.createElement('template');
  tpl.innerHTML = html.trim();
  return tpl.content.firstElementChild;
}

export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function setTopbar({ title, sub = 'HS', back = null, right = '' }) {
  const bar = document.getElementById('topbar');
  if (!bar) return;
  bar.innerHTML = `
    ${back ? `<button class="topbar__back" data-nav="${esc(back)}" aria-label="${esc(t('common.back'))}">${icon('back')}</button>` : `<img class="topbar__mark" src="${asset('mark', './icons/icon-192.png')}" alt="HS">`}
    <div>
      <div class="topbar__title">${esc(title)}</div>
      <div class="topbar__sub">${esc(sub)}</div>
    </div>
    <div class="topbar__spacer"></div>
    ${right}
  `;
}

const TABS = [
  { id: 'home', path: '/home', icon: 'home', label: 'nav.home' },
  { id: 'train', path: '/train', icon: 'train', label: 'nav.train' },
  { id: 'challenges', path: '/challenges', icon: 'trophy', label: 'nav.challenges' },
  { id: 'progress', path: '/progress', icon: 'progress', label: 'nav.progress' },
  { id: 'profile', path: '/profile', icon: 'user', label: 'nav.profile' },
];

export function setTabbar(active) {
  const bar = document.getElementById('tabbar');
  if (!bar) return;
  bar.classList.toggle('hidden', !active);
  if (!active) { bar.innerHTML = ''; return; }
  bar.innerHTML = TABS.map((tab) => `
    <button class="tab" data-nav="${tab.path}" ${active === tab.id ? 'aria-current="page"' : ''}>
      ${icon(tab.icon)}<span>${esc(t(tab.label))}</span>
    </button>`).join('');
}

export function ring(pct, size = 96, stroke = 8, label = '') {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const off = c * (1 - Math.max(0, Math.min(1, pct / 100)));
  return `<div class="ring" style="width:${size}px;height:${size}px">
    <svg width="${size}" height="${size}">
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke="rgba(255,255,255,0.08)" stroke-width="${stroke}" fill="none"/>
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke="url(#ringGrad)" stroke-width="${stroke}" fill="none"
        stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}"/>
      <defs><linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#47767b"/><stop offset="100%" stop-color="#a5d8dc"/></linearGradient></defs>
    </svg>
    <div class="ring__val">${label}</div>
  </div>`;
}

export function bar(pct, small = false) {
  return `<div class="bar ${small ? 'bar--sm' : ''}"><i style="width:${Math.max(0, Math.min(100, pct))}%"></i></div>`;
}

let toastTimer = null;
export function toast(msg, ms = 2200) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, ms);
}

export function openSheet(html, { onMount } = {}) {
  const sheet = document.getElementById('sheet');
  const panel = document.getElementById('sheet-panel');
  if (!sheet || !panel) return;
  panel.innerHTML = `<div class="sheet__grab"></div>${html}`;
  sheet.hidden = false;
  sheet.onclick = (e) => { if (e.target === sheet) closeSheet(); };
  if (onMount) onMount(panel);
}

export function closeSheet() {
  const sheet = document.getElementById('sheet');
  if (sheet) sheet.hidden = true;
}

/** Bar chart on a canvas, drawn at device resolution. */
export function drawBars(canvas, values, { labels = [], color = '#7ab8bd', max = null } = {}) {
  if (!canvas) return;
  const dpr = Math.min(3, window.devicePixelRatio || 1);
  const w = canvas.clientWidth || 300;
  const hgt = Number(canvas.getAttribute('height')) || 120;
  canvas.width = w * dpr;
  canvas.height = hgt * dpr;
  canvas.style.height = `${hgt}px`;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, hgt);
  const top = max || Math.max(1, ...values);
  const pad = 6;
  const bw = (w - pad * 2) / Math.max(1, values.length);
  ctx.font = '10px -apple-system, sans-serif';
  ctx.textAlign = 'center';
  values.forEach((v, i) => {
    const bh = Math.max(v > 0 ? 3 : 0, ((hgt - 26) * v) / top);
    const x = pad + i * bw + bw * 0.18;
    const y = hgt - 18 - bh;
    const grad = ctx.createLinearGradient(0, y, 0, hgt - 18);
    grad.addColorStop(0, color);
    grad.addColorStop(1, 'rgba(71,118,123,0.35)');
    ctx.fillStyle = v > 0 ? grad : 'rgba(255,255,255,0.06)';
    const rw = bw * 0.64;
    const rr = Math.min(4, rw / 2);
    ctx.beginPath();
    ctx.roundRect(x, v > 0 ? y : hgt - 21, rw, v > 0 ? bh : 3, rr);
    ctx.fill();
    if (labels[i]) {
      ctx.fillStyle = 'rgba(169,188,192,0.75)';
      ctx.fillText(labels[i], x + rw / 2, hgt - 4);
    }
  });
}

export function drawLine(canvas, values, { labels = [], color = '#a5d8dc' } = {}) {
  if (!canvas) return;
  const dpr = Math.min(3, window.devicePixelRatio || 1);
  const w = canvas.clientWidth || 300;
  const hgt = Number(canvas.getAttribute('height')) || 120;
  canvas.width = w * dpr;
  canvas.height = hgt * dpr;
  canvas.style.height = `${hgt}px`;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, hgt);
  if (!values.length) return;
  const max = Math.max(1, ...values);
  const pad = 10;
  const step = (w - pad * 2) / Math.max(1, values.length - 1);
  const yFor = (v) => hgt - 20 - ((hgt - 34) * v) / max;
  ctx.beginPath();
  values.forEach((v, i) => {
    const x = pad + i * step;
    const y = yFor(v);
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  const grad = ctx.createLinearGradient(0, 0, 0, hgt);
  grad.addColorStop(0, 'rgba(165,216,220,0.35)');
  grad.addColorStop(1, 'rgba(165,216,220,0)');
  ctx.lineTo(w - pad, hgt - 20);
  ctx.lineTo(pad, hgt - 20);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.beginPath();
  values.forEach((v, i) => {
    const x = pad + i * step;
    const y = yFor(v);
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.font = '10px -apple-system, sans-serif';
  ctx.fillStyle = 'rgba(169,188,192,0.75)';
  ctx.textAlign = 'center';
  labels.forEach((l, i) => { if (l) ctx.fillText(l, pad + i * step, hgt - 4); });
}

export function fmtDate(iso) {
  const lang = getLang();
  const d = new Date(iso);
  const now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  if (sameDay) return t('common.today');
  const yest = new Date(now.getTime() - 86400000);
  if (d.toDateString() === yest.toDateString()) return t('common.yesterday');
  try {
    return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'short' }).format(d);
  } catch { return d.toISOString().slice(0, 10); }
}

export { formatNumber };
