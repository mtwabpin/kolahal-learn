// Keeps the pages that were visited and the files they need, so that they open without a connection.
//
// A page is always asked from the server first, so an update is there at the next visit. The files of the program have a hash in
// their names, and the data has one after it (?v=…): what has the same address is the same, and comes from here at once. So a
// kept page finds the very files it was made with, and never those of another version. film/ isn't touched.
const VERSION = 'VERSION', FILES = ['FILES'], KEPT = 'kolahal-learn', BASE = new URL('./', location.href);
/** How long a page may take before the kept one is shown. */
const PATIENCE = 4000;
const full = (path) => new URL(path, BASE).href;
const fixed = (url) => url.pathname.startsWith(`${BASE.pathname}app/`) || url.searchParams.has('v');
const bare = (url) => { const u = new URL(url); if (!fixed(u)) u.search = ''; u.hash = ''; return u.href; };

async function keep(cache, url) {
  const key = bare(url);
  if (fixed(new URL(key)) && await cache.match(key)) return;
  const answer = await fetch(key, { cache: fixed(new URL(key)) ? 'default' : 'no-cache' });
  if (!answer.ok) throw new Error(`${key}: ${answer.status}`);
  await cache.put(key, answer);
}
addEventListener('install', (event) => {
  skipWaiting();
  event.waitUntil(caches.open(KEPT).then((cache) => Promise.all(FILES.map((f) => keep(cache, full(f))))));
});
addEventListener('activate', (event) => event.waitUntil(clients.claim().then(tidy)));
addEventListener('message', (event) => {
  if (!Array.isArray(event.data)) return;
  event.waitUntil(caches.open(KEPT).then((cache) => Promise.allSettled(event.data.filter((u) => typeof u === 'string' && u.startsWith(BASE.href) && !u.startsWith(full('film/')) && !u.endsWith('/sw.js')).map((u) => keep(cache, u)))));
});

/** Drops the files that no kept page, no kept data and not the program name any more. */
async function tidy() {
  const cache = await caches.open(KEPT), all = await cache.keys(), files = all.filter((r) => fixed(new URL(r.url))), needed = new Set(FILES.map(full));
  let texts = '';
  for (const r of all) if (/\/$|\.json$/.test(new URL(r.url).pathname) || (needed.has(r.url) && /\/site\.\w+\.js$/.test(r.url))) texts += await (await cache.match(r)).text();
  for (const r of files) if (!needed.has(r.url) && !texts.includes(r.url.slice(BASE.href.length))) await cache.delete(r);
}

addEventListener('fetch', (event) => {
  const { request } = event, url = new URL(request.url);
  if (request.method !== 'GET' || !request.url.startsWith(BASE.href) || request.url.startsWith(full('film/')) || request.referrer.startsWith(full('film/')) || url.pathname.endsWith('/sw.js')) return;
  event.respondWith(fixed(url) ? file(event) : page(event));
});
async function file({ request }) {
  const cache = await caches.open(KEPT), had = await cache.match(request.url);
  if (had) return had;
  try {
    const answer = await fetch(request);
    if (answer.ok) await cache.put(request.url, answer.clone());
    return answer;
  } catch (e) {
    // The same lesson as it was before an update is better than none.
    const older = /\/data\//.test(request.url) && await cache.match(request.url, { ignoreSearch: true });
    if (older) return older;
    throw e;
  }
}
async function page(event) {
  const cache = await caches.open(KEPT), key = bare(event.request.url);
  const asked = fetch(key, { cache: 'no-cache' }).then(async (answer) => { if (answer.ok) await cache.put(key, answer.clone()); return answer; });
  event.waitUntil(asked.catch(() => {}));
  const had = await cache.match(key);
  if (!had) {
    try { return await asked; } catch (e) {
      if (event.request.mode !== 'navigate') throw e;
      return new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>No connection</title><style>:root{color-scheme:light dark}body{font:18px/1.5 system-ui;margin:15vh auto;max-width:30em;padding:0 24px}</style><h1>No connection</h1><p>This page wasn't opened before, so it isn't kept on this device.</p><p><a href="${BASE.href}">To the lessons</a></p>`, { status: 503, headers: { 'content-type': 'text/html; charset=utf-8' } });
    }
  }
  return Promise.race([asked.catch(() => had), new Promise((r) => setTimeout(r, PATIENCE, had))]);
}
