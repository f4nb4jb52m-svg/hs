// Hash router. Routes are declared as patterns; the app renders one screen at a time.

const routes = [];
let current = null;
let onChange = () => {};
let leaveHooks = [];

export function define(pattern, handler, opts = {}) {
  const keys = [];
  const rx = new RegExp('^' + pattern.replace(/:[^/]+/g, (m) => { keys.push(m.slice(1)); return '([^/]+)'; }) + '$');
  routes.push({ rx, keys, handler, opts, pattern });
}

export function parse(hash = location.hash) {
  const raw = (hash || '').replace(/^#/, '') || '/';
  const [path, query = ''] = raw.split('?');
  const params = {};
  new URLSearchParams(query).forEach((v, k) => { params[k] = v; });
  return { path: path || '/', params };
}

export function resolve() {
  const { path, params } = parse();
  for (const r of routes) {
    const m = path.match(r.rx);
    if (m) {
      const args = {};
      r.keys.forEach((k, i) => { args[k] = decodeURIComponent(m[i + 1]); });
      return { route: r, args, params, path };
    }
  }
  return null;
}

export function navigate(path, { replace = false } = {}) {
  const target = '#' + path;
  if (location.hash === target) { render(); return; }
  if (replace) history.replaceState(null, '', target);
  else location.hash = target;
  if (replace) render();
}

export function onLeave(fn) { leaveHooks.push(fn); }

function runLeaveHooks() {
  const hooks = leaveHooks;
  leaveHooks = [];
  hooks.forEach((fn) => { try { fn(); } catch (e) { /* a cleanup must never break navigation */ } });
}

export function render() {
  const match = resolve();
  const screen = document.getElementById('screen');
  if (!screen) return;
  if (!match) {
    navigate('/home', { replace: true });
    return;
  }
  runLeaveHooks();
  current = match;
  screen.innerHTML = '';
  screen.className = 'screen' + (match.route.opts.full ? ' screen--full' : '');
  screen.scrollTop = 0;
  match.route.handler(screen, match.args, match.params);
  window.scrollTo(0, 0);
  onChange(match);
  screen.focus({ preventScroll: true });
}

export function currentMatch() { return current; }
export function setOnChange(fn) { onChange = fn; }

export function start() {
  window.addEventListener('hashchange', render);
  render();
}
