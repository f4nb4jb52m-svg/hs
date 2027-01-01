// Asset URLs. In the standalone build these are plain relative paths; when the
// app is mounted inside another page (a demo host) the host injects resolved
// URLs through window.__HS_ASSETS__.
const injected = (typeof window !== 'undefined' && window.__HS_ASSETS__) || {};

export const asset = (key, fallback) => injected[key] || fallback;
