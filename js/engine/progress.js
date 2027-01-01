// Progress analytics (brief section 13). Everything here is computed from
// stored sessions. Nothing is estimated or invented.

const DAY = 86400000;
export const dayKey = (d) => {
  const x = new Date(d);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
};
export const startOfDay = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x.getTime(); };

export function sessionVolume(session) {
  let sets = 0; let reps = 0; let workSec = 0;
  for (const st of session.steps || []) {
    if (st.done) sets += 1;
    if (st.reps) reps += Number(st.reps) || 0;
    workSec += Number(st.workSec) || 0;
  }
  return { sets, reps, workSec };
}

export function totals(history = []) {
  const done = history.filter((s) => s.completed);
  let minutes = 0; let sets = 0; let reps = 0; let workouts = 0;
  for (const s of done) {
    minutes += Number(s.minutes) || 0;
    const v = sessionVolume(s);
    sets += v.sets; reps += v.reps; workouts += 1;
  }
  return { workouts, minutes: Math.round(minutes), sets, reps };
}

/** Current streak in days: a day counts if at least one session was completed. */
export function streak(history = [], now = Date.now()) {
  const days = new Set(history.filter((s) => s.completed).map((s) => dayKey(s.date)));
  if (!days.size) return { current: 0, longest: 0, last: null };
  let current = 0;
  let cursor = startOfDay(now);
  if (!days.has(dayKey(cursor))) cursor -= DAY; // a streak survives until today ends
  while (days.has(dayKey(cursor))) { current += 1; cursor -= DAY; }
  const sorted = [...days].sort();
  let longest = 1; let run = 1;
  for (let i = 1; i < sorted.length; i++) {
    const prev = new Date(sorted[i - 1]).getTime();
    const cur = new Date(sorted[i]).getTime();
    run = cur - prev === DAY ? run + 1 : 1;
    if (run > longest) longest = run;
  }
  return { current, longest, last: sorted[sorted.length - 1] };
}

/** Sessions per day for the last n days, oldest first. */
export function dailySeries(history = [], days = 14, now = Date.now()) {
  const out = [];
  for (let i = days - 1; i >= 0; i--) {
    const t = startOfDay(now) - i * DAY;
    const k = dayKey(t);
    const items = history.filter((s) => s.completed && dayKey(s.date) === k);
    out.push({
      key: k,
      date: t,
      minutes: items.reduce((a, s) => a + (Number(s.minutes) || 0), 0),
      sessions: items.length,
    });
  }
  return out;
}

/** Weekly volume for the last n weeks, oldest first (ISO weeks starting Monday). */
export function weeklySeries(history = [], weeks = 8, now = Date.now()) {
  const out = [];
  const today = startOfDay(now);
  const dow = (new Date(today).getDay() + 6) % 7; // Monday = 0
  const thisMonday = today - dow * DAY;
  for (let w = weeks - 1; w >= 0; w--) {
    const start = thisMonday - w * 7 * DAY;
    const end = start + 7 * DAY;
    const items = history.filter((s) => {
      const t = new Date(s.date).getTime();
      return s.completed && t >= start && t < end;
    });
    out.push({
      start,
      minutes: items.reduce((a, s) => a + (Number(s.minutes) || 0), 0),
      sessions: items.length,
    });
  }
  return out;
}

export function personalRecords(history = []) {
  const prs = {};
  for (const s of history.filter((x) => x.completed)) {
    for (const st of s.steps || []) {
      const reps = Number(st.reps) || 0;
      if (!reps) continue;
      const cur = prs[st.exerciseId];
      if (!cur || reps > cur.reps) prs[st.exerciseId] = { reps, date: s.date };
    }
  }
  return prs;
}

export function weeklyGoal(history = [], goalPerWeek = 4, now = Date.now()) {
  const weeks = weeklySeries(history, 1, now);
  const done = weeks[0]?.sessions || 0;
  return { done, goal: goalPerWeek, pct: Math.min(100, Math.round((done / Math.max(1, goalPerWeek)) * 100)) };
}

export function improvement(history = []) {
  const done = history.filter((s) => s.completed).sort((a, b) => new Date(a.date) - new Date(b.date));
  if (done.length < 2) return null;
  const half = Math.max(1, Math.floor(done.length / 2));
  const first = done.slice(0, half);
  const last = done.slice(-half);
  const avg = (arr) => arr.reduce((a, s) => a + (Number(s.minutes) || 0), 0) / arr.length;
  const a = avg(first); const b = avg(last);
  if (!a) return null;
  return { from: Math.round(a), to: Math.round(b), pct: Math.round(((b - a) / a) * 100) };
}

export function consistency(history = [], scheduledPerWeek = 4, weeks = 4, now = Date.now()) {
  const series = weeklySeries(history, weeks, now);
  const possible = scheduledPerWeek * weeks;
  const done = series.reduce((a, w) => a + w.sessions, 0);
  return { done, possible, pct: Math.min(100, Math.round((done / Math.max(1, possible)) * 100)) };
}

export function summary(history = [], profile = {}, now = Date.now()) {
  const t = totals(history);
  const s = streak(history, now);
  const goal = weeklyGoal(history, profile.daysPerWeek || 4, now);
  const weekly = weeklySeries(history, 8, now);
  const prs = personalRecords(history);
  return {
    ...t,
    streak: s,
    goal,
    weekly,
    prs,
    improvement: improvement(history),
    consistency: consistency(history, profile.daysPerWeek || 4, 4, now),
  };
}
