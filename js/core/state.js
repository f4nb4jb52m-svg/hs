// Persistent state. Everything lives on the device: no account, no server.
// A versioned schema keeps old installs readable when the shape changes.

const KEY = 'hs.state.v1';

export const DEFAULT_STATE = {
  version: 1,
  profile: null,
  settings: {
    lang: 'ar',
    coach: 'pro',
    voice: true,
    voiceRate: 1,
  },
  history: [],
  activeProgram: null,
  draft: null,
};

const clone = (o) => JSON.parse(JSON.stringify(o));

function merge(base, saved) {
  if (!saved || typeof saved !== 'object') return base;
  const out = { ...base, ...saved };
  out.settings = { ...base.settings, ...(saved.settings || {}) };
  out.history = Array.isArray(saved.history) ? saved.history : [];
  return out;
}

let listeners = new Set();

export const store = {
  state: clone(DEFAULT_STATE),

  init() {
    let saved = null;
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) saved = JSON.parse(raw);
    } catch (e) {
      saved = null;
    }
    this.state = merge(clone(DEFAULT_STATE), saved);
    if (this.state.settings.lang) document.documentElement.lang = this.state.settings.lang;
    return this.state;
  },

  get() { return this.state; },

  save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(this.state));
      return true;
    } catch (e) {
      // Storage full or blocked (private mode): keep working in memory.
      return false;
    }
  },

  set(updater) {
    if (typeof updater === 'function') updater(this.state);
    else Object.assign(this.state, updater);
    this.save();
    listeners.forEach((fn) => fn(this.state));
    return this.state;
  },

  subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },

  reset() {
    this.state = clone(DEFAULT_STATE);
    try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
    listeners.forEach((fn) => fn(this.state));
  },

  exportJSON() {
    return JSON.stringify(this.state, null, 2);
  },
};

/** A session is worth storing if any work happened. */
export function recordSession(state, session) {
  const entry = {
    id: session.id || `h-${Date.now().toString(36)}`,
    date: session.finishedAt || new Date().toISOString(),
    title: session.title || ['Session', 'جلسة'],
    level: session.level,
    focus: session.focus,
    minutes: Math.round((session.elapsedSec || 0) / 60 * 10) / 10,
    completed: !!session.completed,
    programId: session.programId || null,
    programDay: session.programDay ?? null,
    steps: (session.steps || []).map((s) => ({
      exerciseId: s.exerciseId,
      block: s.block,
      set: s.set,
      workSec: s.workSec,
      reps: s.reps || 0,
      done: !!s.done,
    })),
  };
  state.history = [entry, ...(state.history || [])].slice(0, 500);
  return entry;
}
