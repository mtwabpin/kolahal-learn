// The website around the lessons: from page to page without loading again, what a person has done, the review, the search.
// tools/site.mjs puts shared/progress.js and site/voice.js before this in one file, and gives the names of its files:
// 'LIST' is every lesson, and what only the search loads is 'SEARCH', 'NAMES' and 'TEXTS' (shared/find.js, tools/find.mjs).
// The kit (lessons/kit.js) is loaded by the first page that shows a lesson.
(() => {
const root = document.documentElement, $ = (s, from = document) => from.querySelector(s), $$ = (s, from = document) => [...from.querySelectorAll(s)];
/** The top of the site. Everything is found from here, since the address changes while the page stays. */
const BASE = new URL(root.dataset.base, location.href), at = (path) => new URL(path, BASE).href;
const today = () => dayOf(new Date());
const calm = matchMedia('(prefers-reduced-motion: reduce)');
let main = $('#main');

/** el('p', { class: 'dim' }, 'text', child…). Text is put in as text. */
function el(tag, attributes = {}, ...inside) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attributes)) if (k === 'onclick') e.addEventListener('click', v); else if (v != null) e.setAttribute(k, v);
  e.append(...inside.flat().filter((x) => x != null));
  return e;
}
const icon = (...paths) => {
  const shape = (tag, given) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const [k, v] of Object.entries(given)) e.setAttribute(k, v); return e; };
  const s = shape('svg', { viewBox: '0 0 24 24', class: 'icon', 'aria-hidden': 'true' });
  s.append(...paths.map((d) => shape('path', { d })));
  return s;
};
const NEXT = 'M10 7l5 5-5 5', AGAIN = ['M4.5 12a7.5 7.5 0 1 0 2.3-5.4L4.5 9', 'M4.5 4.5V9H9'];
const many = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`;
const mixed = (list) => { const l = [...list]; for (let i = l.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [l[i], l[k]] = [l[k], l[i]]; } return l; };

// ---- What is kept ----
//
// In localStorage, or only until the page is closed where that isn't there:
//   kolahal-learn:people      { now: "<id>", list: [{ id, name }] }, the learners of this device
//   kolahal-learn:<id>        what one has done: { done: { lesson: day }, states: { "lesson:0": { step, due } }, days: [day], last, at, path }
//                             last is the lesson done last, at the one that was begun, and path the path that it was opened from
//   kolahal-learn:theme       light or dark. Without it, the system's
//   kolahal-learn:questions   "off" when nothing is asked: no questions at the end of a lesson, no review. Without it, on
//   kolahal-learn:voice       there when lessons for small children are read aloud
//   kolahal-learn:back        there when the learner has done or begun something: the first page looks at it before it is drawn

const KEY = 'kolahal-learn:', memory = {};
const kept = {
  get(k) { try { return localStorage.getItem(KEY + k) ?? memory[k] ?? null; } catch { return memory[k] ?? null; } },
  set(k, v) { memory[k] = v; try { localStorage.setItem(KEY + k, v); } catch { /* full, or not allowed */ } },
  drop(k) { delete memory[k]; try { localStorage.removeItem(KEY + k); } catch { /* not there */ } },
  read(k, otherwise) { try { return JSON.parse(this.get(k)) ?? otherwise; } catch { return otherwise; } },
};
const people = () => { const p = kept.read('people'); return p?.list?.length ? p : { now: 'a', list: [{ id: 'a', name: '' }] }; };
const blank = () => ({ done: {}, states: {}, days: [] });
const record = (id = people().now) => ({ ...blank(), ...kept.read(id) });
/** Changes what is kept of the learner. It is read again first: another tab may have changed it. */
function change(act, id = people().now) {
  const r = record(id);
  act(r);
  kept.set(id, JSON.stringify(r));
  flag();
}
const began = (r) => !!(r.at || Object.keys(r.done).length);
function flag() {
  const on = began(record());
  if (on) kept.set('back', '1'); else kept.drop('back');
  root.classList.toggle('back', on);
}
/** Opened by a link with ?read: no questions for this visit, whatever is kept. */
let reading = false;
const visited = () => { if (/[?&]read\b/.test(location.search)) reading = true; };
visited();
/** Whether there are questions. asking(true) and asking(false) turn them on and off. */
function asking(to) {
  if (to !== undefined) {
    reading = false;
    if (to) kept.drop('questions'); else kept.set('questions', 'off');
    if (/[?&]read\b/.test(location.search)) { const q = new URLSearchParams(location.search); q.delete('read'); history.replaceState(history.state, '', `${location.pathname}${q.size ? `?${q}` : ''}`); }
  }
  const on = !reading && kept.get('questions') !== 'off';
  root.classList.toggle('no-questions', !on);
  return on;
}
const nameOf = (person) => person.name || 'No name yet';

/** Only what a file for Export may have in it, whatever is in this one. */
function clean(given) {
  const r = blank(), day = (n) => Number.isInteger(n) && n >= 0 && n < 1e6;
  const own = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? Object.entries(o) : []);
  for (const [id, n] of own(given.done)) if (/^[a-z0-9-]{1,80}$/.test(id) && day(n)) r.done[id] = n;
  for (const [id, s] of own(given.states)) if (/^[a-z0-9-]{1,80}:\d{1,3}$/.test(id) && day(s?.due) && Number.isInteger(s.step) && s.step >= 0 && s.step < DAYS.length) r.states[id] = { step: s.step, due: s.due };
  if (Array.isArray(given.days)) r.days = [...new Set(given.days.filter(day))];
  for (const k of ['last', 'at', 'path']) if (/^[a-z0-9-]{1,80}$/.test(given[k])) r[k] = given[k];
  return r;
}
/** Two records of one person as one: everything that is done in either, and for a question the answer that was given last. */
function joined(a, b) {
  const answered = (s) => s.due - DAYS[s.step], r = { ...a, done: { ...b.done, ...a.done }, states: { ...a.states }, days: [...new Set([...a.days, ...b.days])] };
  for (const [id, n] of Object.entries(b.done)) if (n < r.done[id]) r.done[id] = n;
  for (const [id, s] of Object.entries(b.states)) if (!r.states[id] || answered(s) > answered(r.states[id])) r.states[id] = s;
  // The path belongs to where one is.
  if (!r.last && !r.at) r.path = b.path;
  r.last ??= b.last;
  r.at ??= b.at;
  return r;
}

// ---- Files ----

const files = new Map();
/** A JSON file of the site, once. */
const get = (path) => {
  if (!files.has(path)) {
    files.set(path, fetch(at(path)).then((r) => { if (!r.ok) throw new Error(`${path}: ${r.status}`); return r.json(); }));
    files.get(path).catch(() => files.delete(path));
  }
  return files.get(path);
};
const loaded = {};
const script = (path) => loaded[path] ??= new Promise((good, bad) => {
  // In the order they are asked for: a drawing for small children needs young.js before it.
  document.head.append(Object.assign(document.createElement('script'), { src: at(path), async: false, onload: good, onerror: () => { delete loaded[path]; bad(new Error(path)); } }));
});
/** The kit first: a drawing needs what is in it. */
async function scripts(list) {
  await script(list[0]);
  if (!hooked) hook();
  await Promise.all(list.slice(1).map(script));
}
/** Every lesson, in order: data/lessons.json. */
const lessons = () => get('LIST');
/** Every path with its lessons: [{ id, title, about, lessons }]. */
const paths = async () => { const [all, list] = await Promise.all([lessons(), get('PATHS')]); return list.map((p) => ({ ...p, lessons: p.lessons.map((i) => all[i]) })); };
const subjectOf = (l) => l.key.split('/')[0], chapterOf = (l) => l.key.slice(0, l.key.lastIndexOf('/'));

// ---- Between the kit and the site ----

let hooked = false, answered = null;
const voice = reader(window.speechSynthesis, window.SpeechSynthesisUtterance, navigator.language, () => { if (hooked) voiceChanged(); });
/** Each answer is kept as it is given, so that nothing is lost when a person leaves before the last button. */
function hook() {
  hooked = true;
  host.answered = (q, right, results) => answered?.(q, right, results);
  host.top = () => {
    if (document.activeElement === document.body) $('#lesson')?.focus({ preventScroll: true });
    const top = $('.sheet')?.getBoundingClientRect().top ?? 0;
    if (top < 0) scrollBy(0, top);
  };
  Object.defineProperties(host, { canSpeak: { get: () => voice.can }, reading: { get: () => !!kept.get('voice'), set(on) { if (on) kept.set('voice', '1'); else kept.drop('voice'); } } });
  Object.defineProperty(host, 'questions', { get: () => asking() });
  Object.assign(host, { link: (key) => ({ href: at(`${key}/`) }), speak: voice.speak, hush: voice.hush, whole: true, noQuestions: () => { asking(false); asks(); mark(); }, switch: 'Questions are off. The switch is on the page You.' });
}
/** What of the kit is still running ends with its page. */
function leave() {
  answered = null;
  live?.stop();
  live = null;
  if (hooked) running?.stop();
}
let live = null;

// ---- What a person has done, on the page ----

async function mark() {
  const page = main, all = await lessons(), r = record();
  if (page !== main) return;
  const ways = main.dataset.path || $('[data-count-path]', main) ? await paths() : [], on = ways.find((p) => p.id === main.dataset.path);
  if (page !== main) return;
  const next = (on ? nextAlong(on, r) : nextOf(all, r))?.id;
  for (const a of $$('[data-lesson]', main)) {
    const id = a.dataset.lesson, done = id in r.done;
    a.classList.toggle('is-done', done);
    a.classList.toggle('is-next', id === next && !a.hasAttribute('aria-current'));
    $('.said', a)?.remove();
    if (done) $('.what', a).append(el('span', { class: 'said' }, ', done'));
  }
  for (const e of $$('[data-count], [data-count-path]', main)) {
    const mine = e.dataset.countPath ? ways.find((p) => p.id === e.dataset.countPath).lessons : all.filter((l) => l.key.startsWith(e.dataset.count)), done = mine.filter((l) => l.id in r.done).length;
    e.textContent = done === 0 ? many(mine.length, 'lesson') : done === mine.length ? `${mine.length === 1 ? '1 lesson' : `All ${mine.length} lessons`} done` : `${done} of ${mine.length} lessons done`;
  }
  const due = asking() ? dueOf(all, r).length : 0, pill = $('.nav [data-for=review] .pill');
  for (const e of $$('.due, .said', pill)) e.remove();
  if (due) pill.append(el('span', { class: 'due' }, String(due)), el('span', { class: 'said' }, ` ${many(due, 'question')} today`));
}

/** The lesson to go on with: the one that was begun, else the one after the last, in its chapter, its subject, then all. */
function nextOf(all, r) {
  const open = (l) => !(l.id in r.done), begun = all.find((l) => l.id === r.at);
  if (begun && open(begun)) return begun;
  const last = all.findIndex((l) => l.id === r.last), from = [...all.slice(last + 1), ...all.slice(0, last + 1)].filter(open);
  return (last >= 0 && from.find((l) => subjectOf(l) === subjectOf(all[last]))) || from[0] || null;
}
/** The lesson to go on with on a path: the one that was begun, else the one after the last, else the first that isn't done. null when all are. */
function nextAlong({ lessons: list }, r) {
  const open = (l) => !(l.id in r.done);
  return list.find((l) => l.id === r.at && open(l)) ?? list.slice(list.findIndex((l) => l.id === r.last) + 1).find(open) ?? list.find(open) ?? null;
}
/** The state of each question that was asked and is still there. */
function statesOf(all, r) {
  const count = new Map(all.map((l) => [l.id, l.questions]));
  return Object.entries(r.states).filter(([id]) => { const [lesson, n] = id.split(':'); return Number(n) < (count.get(lesson) ?? 0); }).map(([id, s]) => ({ id, ...s }));
}
const dueOf = (all, r) => statesOf(all, r).filter((s) => s.due <= today());
function when(day) {
  const n = day - today();
  if (n <= 1) return 'Tomorrow';
  return n < 7 ? new Date(Date.now() + n * 86400000).toLocaleDateString('en', { weekday: 'long' }) : `In ${n} days`;
}

// ---- Pages ----

const PAGES = {
  async home() {
    const page = main;
    if (!began(record())) tryOut($('.try', main)).catch(() => {});
    const all = await lessons(), r = record(), box = $('.again', main), way = r.path && (await paths()).find((p) => p.id === r.path), along = way && nextAlong(way, r);
    if (page !== main || !began(r)) return;
    const next = along || nextOf(all, r), due = asking() ? dueOf(all, r).length : 0, row = streak(r.days, today());
    box.replaceChildren();
    if (next) {
      const picture = el('div', { class: 'picture stage', 'aria-hidden': 'true' });
      if (next.picture) image(next.picture, picture);
      box.append(el('a', { class: `card go main of-${subjectOf(next)}`, href: at(`${next.key}/${along ? `?path=${way.id}` : ''}`) }, picture,
        el('span', { class: 'what' }, el('span', { class: 'dim' }, `Continue: ${along ? way.title : next.chapter}`), el('span', { class: 'title' }, next.title)), icon(NEXT)));
    } else box.append(el('p', { class: 'card part' }, 'You have done every lesson that is here.'));
    if (due) {
      box.append(el('a', { class: 'card go', href: at('review/') }, el('span', { class: 'round-icon' }, icon(...AGAIN)),
        el('span', { class: 'what' }, el('span', { class: 'title' }, 'Review'), el('span', { class: 'dim' }, `${many(due, 'question')} for today`)), icon(NEXT)));
    }
    if (row > 1) box.append(el('p', { class: 'streak' }, `${row} days in a row`));
  },

  async subject() {
    const page = main, asked = decodeURIComponent(location.hash.slice(1)), chapters = $$('.chapter', main);
    const show = (one) => { for (const c of chapters) c.open = c === one; };
    const wanted = chapters.find((c) => c.id === asked);
    if (wanted) { show(wanted); wanted.scrollIntoView(); return; }
    const group = asked && document.getElementById(asked);
    if (group) { group.scrollIntoView(); return; }
    const all = await lessons(), id = nextOf(all.filter((l) => location.pathname === new URL(`${subjectOf(l)}/`, BASE).pathname), record())?.key.split('/')[1];
    if (page === main && !history.state?.y) show(chapters.find((c) => c.id === id) ?? chapters[0]);
  },

  async lesson() {
    const page = main, { key, url } = main.dataset, up = key.split('/'), id = up[2], asked = new URLSearchParams(location.search).get('path');
    let data, next = main.dataset.next && new URL(main.dataset.next, location.href).href, way = null;
    if (asked) {
      way = (await paths().catch(() => [])).find((p) => p.id === asked && p.lessons.some((l) => l.id === id)) ?? null;
      if (page !== main) return;
    }
    if (way) {
      const after = walk(way, id);
      next = after && at(`${after.key}/?path=${way.id}`);
    }
    try {
      data = await get(url);
      if (way) data = { ...data, next: way.lessons[way.lessons.findIndex((l) => l.id === id) + 1]?.title };
      await scripts(data.files);
    } catch {
      // Without its files a lesson can still be read.
      if (page === main) root.classList.add('plain');
      return;
    }
    if (page !== main) return;
    let saved = false;
    const on = (r) => { if (way) r.path = way.id; else delete r.path; };
    host.finished = () => {
      change((r) => {
        r.done[id] ??= today();
        r.last = id;
        if (r.at === id) delete r.at;
        on(r);
        been(r);
      });
      mark();
    };
    answered = (_, right, got) => {
      if (saved || got.length < data.questions.length) return;
      saved = true;
      change((r) => { for (const { id: q, ...s } of learned(data, got, r.states, today())) r.states[q] = s; });
      mark();
    };
    host.later = Object.keys(record().states).some((q) => q.startsWith(`${id}:`)) ? 'They come back in Review.' : 'They come back tomorrow, in Review.';
    host.done = (_, results, then) => go(then === 'next' && next ? next : at(way ? `paths/${way.id}/` : `${up[0]}/#${up[1]}`));
    $('#lesson').addEventListener('click', () => { if (!(id in record().done)) change((r) => { r.at = id; on(r); }); }, { once: true });
    // The way to the switch that is on every lesson. It shows this one again, as it is then.
    const b = $('#asking', main);
    asks();
    b.addEventListener('click', () => { asking(!asking()); saved = false; asks(); mark(); lesson(data); scrollTo(0, 0); });
    // Back from a link in its text: to the step that had it.
    lesson(data, history.state?.step);
    // The next one is there before it is asked for.
    if (next) idle(async () => { const doc = await fetched(next); const m = $('#main', doc); const d = await get(m.dataset.url); await scripts(d.files); });
  },

  async review() {
    const page = main, state = $('#state', main), sheet = $('.sheet', main), rest = $('#rest', main);
    sheet.hidden = true;
    rest.replaceChildren();
    if (!asking()) {
      state.textContent = 'Questions are off, so nothing comes back here.';
      rest.append(el('p', {}, el('button', { type: 'button', class: 'tonal', onclick: () => { asking(true); mark(); PAGES.review(); } }, 'Turn questions on')));
      return;
    }
    let all, list = [], missing = 0;
    try { all = await lessons(); } catch { state.textContent = 'The lessons can\'t be loaded. Try again with a connection.'; return; }
    const r = record(), due = dueOf(all, r);
    for (const s of review(due, today())) {
      try { list.push(await questionOf(all, s.id)); } catch { missing++; }
    }
    if (page !== main) return;
    list = list.filter(Boolean);
    if (list.length) {
      state.textContent = due.length > list.length ? `${many(due.length, 'question')} for today, ${list.length} at a time.` : `${many(list.length, 'question')} for today.`;
      ask(list, 'The right ones come back in some days, the others tomorrow.', (q, right) => change((r) => { r.states[q.id] = after(r.states[q.id] ?? null, right, today()); been(r); }));
      return;
    }
    if (missing) { state.textContent = `${many(missing, 'question')} for today can't be loaded. Try again with a connection.`; return; }
    const later = statesOf(all, r).sort((a, b) => a.due - b.due);
    if (!later.length) {
      state.textContent = 'There is nothing to review yet. The questions of a lesson come back here a day after it.';
      rest.append(el('p', {}, el('a', { class: 'button', href: at('./') }, 'To the lessons')));
      return;
    }
    state.textContent = 'Nothing is left for today.';
    const days = [...later.reduce((m, s) => m.set(s.due, [...(m.get(s.due) ?? []), s]), new Map())].slice(0, 4);
    rest.append(el('section', { class: 'card' }, el('h2', {}, 'Coming up'), el('ul', { class: 'days' }, days.map(([day, l]) => el('li', {}, el('span', {}, when(day)), el('span', { class: 'dim' }, many(l.length, 'question')))))));
    const chapters = [...new Set(all.filter((l) => l.id in r.done && l.questions).map(chapterOf))];
    rest.append(el('section', {}, el('h2', {}, 'Practice a chapter'), el('p', { class: 'dim' }, 'Some questions from the lessons you have done.'), el('div', { class: 'pick' }, chapters.map((c) => {
      const mine = all.filter((l) => chapterOf(l) === c && l.id in r.done);
      return el('button', { type: 'button', onclick: () => practiceFrom(mine) }, el('span', { class: 'what' }, el('span', {}, mine[0].chapter), el('span', { class: 'dim' }, mine[0].subject)), icon(NEXT));
    }))));
  },

  async search() {
    const page = main, field = $('#find', main), form = $('.find', main);
    form.addEventListener('submit', (e) => { e.preventDefault(); $('.found a', main)?.click(); });
    field.value = new URLSearchParams(location.search).get('q') ?? '';
    const look = async () => {
      let search;
      try { search = await searching(); } catch { if (page === main) $('#state', main).textContent = 'The lessons can\'t be loaded. Try again with a connection.'; return; }
      if (page === main) found(field.value, search);
    };
    // Loaded before the first letter. The texts come after the names, and may change what is there.
    searching().then(async (s) => { if (await s.whole() && page === main && field.value.trim()) look(); }).catch(() => {});
    let soon = 0;
    field.addEventListener('input', () => {
      history.replaceState(history.state, '', field.value.trim() ? `?q=${encodeURIComponent(field.value.trim())}` : location.pathname);
      // After a fast typist's next letter, so that the letters never wait for the list.
      clearTimeout(soon);
      soon = setTimeout(look, 50);
    });
    if (field.value) look();
    if (!matchMedia('(pointer: coarse)').matches) field.focus();
  },

  you() {
    learners();
    for (const b of $$('[data-asking-is]', main)) b.addEventListener('click', () => { asking(b.dataset.askingIs === 'on'); asks(); mark(); });
    asks();
    for (const b of $$('[data-theme-is]', main)) b.addEventListener('click', () => theme(b.dataset.themeIs));
    theme();
    $('#export', main).addEventListener('click', () => {
      const p = people(), one = p.list.find((x) => x.id === p.now), { done, states, days, last, at: open } = record();
      const text = JSON.stringify({ format: 'kolahal-learn', version: 1, name: one.name, done, states, days, last, at: open }, null, 1);
      const a = el('a', { href: URL.createObjectURL(new Blob([text], { type: 'application/json' })), download: `learn-${(one.name || 'progress').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'progress'}.json` });
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 10000);
      told(`Saved: ${many(Object.keys(done).length, 'lesson')}.`);
    });
    const file = $('#file', main);
    $('#import', main).addEventListener('click', () => file.click());
    file.addEventListener('change', async () => { const f = file.files[0]; file.value = ''; if (f) told(take(await f.text())); });
  },
};
/** A lesson that was opened from a path: its page has the path's lessons in place of the chapter's, and its way back leads there. Gives the one after it. */
function walk(way, id) {
  const back = at(`paths/${way.id}/`), up = $('.round', main), box = $('#along', main);
  up.href = back;
  up.setAttribute('aria-label', `Back to the path: ${way.title}`);
  const tick = () => el('span', { class: 'mark' }, el('span', {}), icon('M6 12.5l4 4 8-8.5')), rows = way.lessons.map((l, i) => {
    const a = el('a', { class: 'item', href: at(`${l.key}/?path=${way.id}`), 'data-lesson': l.id, 'aria-current': l.id === id ? 'page' : null }, tick(), el('span', { class: 'what' }, el('span', { class: 'title' }, l.title), ...(l.plain ? [' ', el('span', { class: 'dim' }, l.plain)] : [])));
    $('.mark span', a).textContent = i + 1;
    return el('li', {}, a);
  });
  box.replaceChildren(el('h2', { id: 'in-chapter' }, el('a', { href: back }, way.title)), el('ol', { class: 'items' }, rows));
  // Beside the lesson the list has a height of its own: to where one is in it.
  const side = $('.beside', main), now = $('[aria-current]', box);
  if (side.scrollHeight > side.clientHeight + 1) side.scrollTop += now.getBoundingClientRect().top - side.getBoundingClientRect().top - side.clientHeight / 2;
  mark();
  return way.lessons[way.lessons.findIndex((l) => l.id === id) + 1];
}
/** What the page has for turning questions on and off, as it is now. */
function asks() {
  const on = asking(), b = $('#asking', main);
  if (b) { b.textContent = on ? "Don't show questions" : 'Show questions'; b.hidden = false; }
  for (const x of $$('[data-asking-is]', main)) x.setAttribute('aria-pressed', String((x.dataset.askingIs === 'on') === on));
}
const been = (r) => { if (!r.days.includes(today())) r.days.push(today()); };
const idle = (act) => setTimeout(() => act().catch(() => {}), 1500);

/** A question by its id, with what it needs: "<lesson>:<number>". */
async function questionOf(all, id) {
  const l = all.find((x) => x.id === id.split(':')[0]), data = await get(l.data);
  await scripts(data.files.slice(0, 1));
  return asked(data).find((q) => q.id === id);
}
/** Questions in the sheet of the review. keep(question, right) is called for each. */
function ask(list, end, keep) {
  answered = keep;
  host.practiced = () => { answered = null; mark(); PAGES.review(); scrollTo(0, 0); $('h1', main).focus({ preventScroll: true }); };
  $('.sheet', main).hidden = false;
  practice({ questions: list, end });
}
async function practiceFrom(mine) {
  const state = $('#state', main), page = main;
  let list;
  try {
    const all = await Promise.all(mine.map((l) => get(l.data)));
    await scripts(all[0].files.slice(0, 1));
    list = mixed(all.flatMap(asked)).slice(0, 8);
  } catch { state.textContent = 'These questions can\'t be loaded. Try again with a connection.'; return; }
  if (page !== main) return;
  state.textContent = `Practice: ${mine[0].chapter}.`;
  $('#rest', main).replaceChildren();
  scrollTo(0, 0);
  ask(list, 'The wrong ones come back tomorrow.', (q, right) => change((r) => { r.states[q.id] = after(r.states[q.id] ?? null, right, today()); been(r); }));
}

/** A picture of a chapter, in the page, so that it has the colors of the theme. */
let pictures = 0;
async function image(path, box) {
  const text = await (await fetch(at(path))).text(), svg = new DOMParser().parseFromString(text, 'image/svg+xml').documentElement, mine = `n${++pictures}-`;
  if (svg.localName !== 'svg') return;
  for (const e of $$('[id]', svg)) e.id = mine + e.id;
  for (const e of $$('[clip-path]', svg)) e.setAttribute('clip-path', e.getAttribute('clip-path').replace('#', `#${mine}`));
  box.append(document.adoptNode(svg));
}

/** The drawing of the first page: the one of a lesson, with its tasks. */
async function tryOut(box) {
  if (!box) return;
  const page = main, data = await get(box.dataset.url);
  await scripts(data.files);
  if (page !== main) return;
  const task = $('.task', box), tasks = data.move.tasks, place = $('.stage', box);
  let now = 0, done = false, drawn = null;
  const show = () => {
    done = false;
    task.className = 'task';
    task.replaceChildren(el('div', {}, el('p', {}, rich(tasks[now].ask))));
    look();
  };
  const look = () => {
    if (!drawn || done || !drawn.checks[tasks[now].check]()) return;
    done = true;
    task.className = 'task right';
    task.replaceChildren(el('div', {}, el('p', {}, rich(tasks[now].done))));
    if (now + 1 < tasks.length) task.append(el('button', { type: 'button', class: 'tonal', onclick: () => { now++; show(); } }, 'Next task'));
  };
  place.replaceChildren();
  const stage = new Stage(place, $('.controls', box), look);
  drawn = visuals[data.move.visual](stage, data.move.options ?? {});
  live = { stop() { stage.stop(); drawn.stop?.(); } };
  task.hidden = false;
  show();
}

// ---- Search ----

const plain = (t) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
let searched = null;
/** What the search needs, loaded once: { all, ways, look, whole }. whole() is done when the texts of the lessons are in it too. */
function searching() {
  searched ??= Promise.all([lessons(), get('NAMES'), paths(), script('SEARCH')]).then(([all, names, ways]) => {
    const one = finder(all.map((l, i) => ({ ...l, also: names[i][0], terms: names[i][1] }))), texts = get('TEXTS').then((t) => { one.read(t); setTimeout(one.warm, 200); return true; });
    return { all, names, ways, look: one.look, whole: () => texts };
  });
  searched.catch(() => { searched = null; });
  return searched;
}
function found(text, { all, names, ways, look }) {
  const state = $('#state', main), box = $('#found', main), { hits, part, typed, marks } = look(text);
  box.replaceChildren();
  if (!typed.length) { state.textContent = 'Titles of lessons, and the words they explain.'; return; }
  // Paths stand above the lessons when their title has the words.
  const { above, below } = titled(ways, text), led = above.length + below.length;
  state.textContent = part ? 'No lesson has all of these words. These have some.' : [led && many(led, 'path'), hits.length && many(hits.length, 'lesson')].filter(Boolean).join(' and ') || 'Nothing found.';
  if (!hits.length && !led) return;
  const r = record(), dim = (...inside) => el('span', { class: 'dim' }, ...inside);
  const path = (i) => el('li', {}, el('a', { class: 'item', href: at(`paths/${ways[i].id}/`) }, el('span', { class: 'what' }, el('span', { class: 'title' }, lit(ways[i].title, marks)), dim(lit(ways[i].about.replace(/\.$/, ''), marks)), dim(`Path, ${many(ways[i].lessons.length, 'lesson')}`)), icon(NEXT)));
  box.append(el('ul', { class: 'card found' }, above.slice(0, 5).map(path), hits.slice(0, 40).map(({ i, field, at: n, text: inside }) => {
    const l = all[i], word = field === 'term' && !inside ? names[i][1][n] : null, where = `${l.subject}, ${l.chapter}`;
    // Why it is here, where its title doesn't say it: the word with its meaning, the name books use, or that it is in the text.
    const why = word ? [word[1]] : [l.plain ? [lit(l.plain, marks), ' · '] : [], lit(l.about, marks)].flat(2);
    return el('li', {}, el('a', { class: `item${l.id in r.done ? ' is-done' : ''}`, href: at(`${l.key}/`) },
      el('span', { class: 'what' }, el('span', { class: 'title' }, lit(word ? word[0] : l.title, marks)), dim(why), dim(word ? `${where}: ${l.title}` : inside ? `${where}, in its text` : where)), icon(NEXT)));
  }), below.slice(0, 5).map(path)));
}
/** The text with the words marked that begin like one of [parts]. */
function lit(text, parts) {
  const low = plain(text);
  if (low.length !== text.length) return [text];
  const on = Array.from(text, () => false), out = [];
  for (const p of parts) for (let i = low.indexOf(p); i >= 0; i = low.indexOf(p, i + 1)) if (!i || !/[\p{L}\p{N}]/u.test(low[i - 1])) on.fill(true, i, i + p.length);
  for (let i = 0, k; i < text.length; i = k) { for (k = i; k < text.length && on[k] === on[i]; k++); out.push(on[i] ? el('mark', {}, text.slice(i, k)) : text.slice(i, k)); }
  return out;
}

// ---- Learners ----

function learners() {
  const p = people(), box = $('.people', main);
  const names = (act) => (name) => { const p = people(); act(p, name); kept.set('people', JSON.stringify(p)); flag(); learners(); mark(); };
  box.replaceChildren(...p.list.map((one) => {
    const mine = one.id === p.now, count = Object.keys(record(one.id).done).length;
    return el('div', { class: 'person' },
      el('button', { type: 'button', 'aria-pressed': String(mine), onclick: () => names((p) => { p.now = one.id; })() }, el('span', { class: 'what' }, el('span', {}, nameOf(one)), el('span', { class: 'dim' }, `${many(count, 'lesson')} done`))),
      mine ? el('button', { type: 'button', class: 'tonal', onclick: () => edit(one) }, one.name ? 'Edit' : 'Add a name') : null);
  }), el('button', { type: 'button', class: 'tonal', onclick: () => dialog('Add a learner', '', names((p, name) => { p.now = fresh(p); p.list.push({ id: p.now, name }); })) }, icon('M12 5v14', 'M5 12h14'), 'Add a learner'));

  function edit(one) {
    const has = began(record(one.id));
    dialog(one.name ? 'Edit' : 'Add a name', one.name, names((p, name) => { p.list.find((x) => x.id === one.id).name = name; }), !has ? null : () => {
      sure(one.name ? `Reset ${one.name}'s progress?` : 'Reset your progress?', `The lessons done${asking() ? ', the review' : ''} and the days in a row are deleted from this device. This can't be undone.`, 'Reset', () => {
        kept.drop(one.id);
        names(() => {})();
      });
    }, people().list.length === 1 && !one.name && !has ? null : () => {
      const r = record(one.id), count = Object.keys(r.done).length;
      sure(`Delete ${one.name || 'this learner'}?`, `${count ? `${many(count, 'lesson')} ${asking() ? 'and the review go' : count === 1 ? 'goes' : 'go'}` : 'Everything of this learner goes'} from this device. This can't be undone.`, 'Delete', () => {
        kept.drop(one.id);
        names((p) => { p.list = p.list.filter((x) => x.id !== one.id); if (!p.list.length) p.list = [{ id: fresh(p), name: '' }]; p.now = p.list[0].id; })();
      });
    });
  }
}
const fresh = (p) => { let id; do id = Math.random().toString(36).slice(2, 8); while (!id || /^(people|theme|back|voice|questions)$/.test(id) || p.list.some((x) => x.id === id)); return id; };
function open(box) {
  document.body.append(box);
  box.addEventListener('close', () => box.remove());
  box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
  box.showModal();
}
/** Asks for a name. [reset] and [remove] each have a button under it, where there is something to reset or to delete. */
function dialog(title, name, then, reset, remove) {
  const field = el('input', { name: 'name', maxlength: 40, autocomplete: 'off', required: '', value: name });
  const box = el('dialog', { 'aria-labelledby': 'asks' }, el('h2', { id: 'asks' }, title), el('form', { method: 'dialog' }, el('label', {}, 'Name', field),
    el('div', { class: 'pair' }, el('button', { type: 'button', class: 'tonal', onclick: () => box.close() }, 'Cancel'), el('button', { type: 'submit' }, 'Save')),
    ...[['Reset progress', reset], ['Delete this learner', remove]].map(([label, act]) => (act ? el('button', { type: 'button', class: 'quiet', onclick: () => { box.close(); act(); } }, label) : null))));
  $('form', box).addEventListener('submit', (e) => { const text = field.value.trim(); if (!text) { e.preventDefault(); return; } then(text); });
  open(box);
  field.select();
}
function sure(title, text, yes, then) {
  const box = el('dialog', { 'aria-labelledby': 'asks' }, el('h2', { id: 'asks' }, title), el('p', {}, text),
    el('div', { class: 'pair' }, el('button', { type: 'button', class: 'tonal', onclick: () => box.close() }, 'Cancel'), el('button', { type: 'button', class: 'risky', onclick: () => { box.close(); then(); } }, yes)));
  open(box);
}
const told = (text) => { $('#told', main).textContent = text; };
/** Takes a file of Export. It gives what to say. */
function take(text) {
  let given;
  try { given = JSON.parse(text); } catch { return 'This isn\'t a file from Export.'; }
  if (given?.format !== 'kolahal-learn') return 'This isn\'t a file from Export.';
  if (given.version !== 1) return 'This file is from a later version. Load this page again, then try once more.';
  const r = clean(given), name = String(given.name ?? '').trim().slice(0, 40), p = people(), now = p.list.find((x) => x.id === p.now);
  // The one with the same name, or this one when nothing is there yet. Else a new one.
  let one = p.list.find((x) => x.name === name && (name || x.id === p.now)) ?? (!now.name && !began(record(now.id)) ? now : null);
  if (!one) p.list.push(one = { id: fresh(p), name });
  one.name ||= name;
  p.now = one.id;
  kept.set('people', JSON.stringify(p));
  kept.set(one.id, JSON.stringify(joined(record(one.id), r)));
  flag();
  learners();
  mark();
  return `Imported: ${many(Object.keys(r.done).length, 'lesson')}${name ? ` of ${name}` : ''}.`;
}

// ---- Theme ----

/** theme() shows what is set, theme('dark') sets it, and theme('') is the system's. */
function theme(to) {
  if (to) { kept.set('theme', to); root.dataset.theme = to; } else if (to === '') { kept.drop('theme'); delete root.dataset.theme; }
  const now = root.dataset.theme ?? '', dark = $('meta[name=theme-color][media*=dark]'), light = $('meta[name=theme-color][media*=light]');
  theme.colors ??= { dark: dark.content, light: light.content };
  dark.content = theme.colors[now || 'dark'];
  light.content = theme.colors[now || 'light'];
  for (const b of $$('[data-theme-is]', main)) b.setAttribute('aria-pressed', String(b.dataset.themeIs === now));
  if (to !== undefined && hooked) recolor();
}

// ---- From page to page ----

const texts = new Map(), places = new Map();
let going = 0, place = history.state?.n ?? 0;
/** Another page of the site as a document. One of another version throws: then the browser loads it whole. */
async function fetched(url) {
  const path = url.replace(/[?#].*$/, '');
  if (!texts.has(path)) {
    texts.set(path, fetch(path).then((r) => { if (!r.ok || !/html/.test(r.headers.get('content-type'))) throw new Error(path); return r.text(); }));
    texts.get(path).catch(() => texts.delete(path));
  }
  const doc = new DOMParser().parseFromString(await texts.get(path), 'text/html');
  if (doc.documentElement.dataset.version !== root.dataset.version) throw new Error('another version');
  return doc;
}
async function go(url, back = false) {
  const mine = ++going;
  let doc;
  try { doc = await fetched(url); } catch { if (mine === going) { if (back) location.reload(); else location.href = url; } return; }
  if (mine !== going) return;
  if (!back) {
    places.set(place, scrollY);
    history.replaceState({ n: place, y: scrollY, step: hooked && root.dataset.page === 'lesson' ? running?.at?.() : undefined }, '');
    history.pushState({ n: ++place }, '', url);
  }
  leave();
  const swap = () => {
    const next = document.adoptNode($('#main', doc));
    main.replaceWith(next);
    main = next;
    root.classList.remove('plain');
    root.dataset.page = doc.documentElement.dataset.page;
    document.title = doc.title;
    for (const s of ['meta[name=description]', 'meta[property="og:title"]', 'meta[property="og:description"]', 'meta[property="og:url"]']) { const a = $(s), b = $(s, doc); if (a && b) a.content = b.content; }
    const link = $('link[rel=canonical]'), to = $('link[rel=canonical]', doc);
    if (link && to) link.setAttribute('href', to.getAttribute('href'));
    const now = $('.nav [aria-current]', doc)?.dataset.for;
    for (const a of $$('.nav a')) if (a.dataset.for === now) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    scrollTo(0, back ? places.get(place) ?? history.state?.y ?? 0 : 0);
    const h = $('h1', main);
    h.tabIndex = -1;
    h.focus({ preventScroll: true });
    start();
  };
  if (document.startViewTransition && !calm.matches && !document.hidden) document.startViewTransition(swap); else swap();
}
document.addEventListener('click', (e) => {
  const a = e.target.closest?.('a[href]');
  if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.hasAttribute('download') || a.hasAttribute('data-whole')) return;
  const url = new URL(a.href);
  if (url.origin !== location.origin || !url.pathname.startsWith(BASE.pathname) || url.pathname.startsWith(`${BASE.pathname}film/`)) return;
  if (url.pathname === location.pathname && url.hash) {
    // To a group of chapters on the same page: Back still leaves the page.
    const to = a.closest('.groups') && document.getElementById(url.hash.slice(1));
    if (to) { e.preventDefault(); history.replaceState(history.state, '', url.hash); to.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' }); to.focus({ preventScroll: true }); }
    return;
  }
  e.preventDefault();
  go(url.href);
});
let path = location.pathname;
addEventListener('popstate', () => {
  places.set(place, scrollY);
  place = history.state?.n ?? 0;
  if (location.pathname === path && location.hash) { path = location.pathname; return; }
  go(location.href, true);
});
addEventListener('pagehide', () => { voice.hush(); history.replaceState({ ...history.state, n: place, y: scrollY }, ''); });
document.addEventListener('visibilitychange', () => { if (document.hidden) voice.hush(); });
// Another tab changed what is kept.
addEventListener('storage', (e) => { if (!e.key || e.key.startsWith(KEY)) { flag(); asks(); mark().catch(() => {}); if (root.dataset.page === 'you') learners(); } });

function start() {
  path = location.pathname;
  visited();
  asking();
  mark().catch(() => {});
  Promise.resolve(PAGES[root.dataset.page]?.()).catch((e) => console.error(e));
}

// The links that stay while the address changes.
for (const a of $$('.top a, link[rel=manifest], link[rel=icon]')) a.href = a.href;
history.scrollRestoration = 'manual';
if (history.state?.y) scrollTo(0, history.state.y);
theme();
flag();
start();

if ('serviceWorker' in navigator && root.dataset.page !== 'lost') {
  addEventListener('load', async () => {
    try {
      const first = !navigator.serviceWorker.controller, { active } = await navigator.serviceWorker.register(at('sw.js'), { scope: BASE.href, updateViaCache: 'none' }).then(() => navigator.serviceWorker.ready);
      // What came before the worker was there.
      if (first) active.postMessage([location.href, ...performance.getEntriesByType('resource').map((e) => e.name)].filter((u) => u.startsWith(BASE.href)));
    } catch { /* not over http, or not allowed */ }
  });
}
})();
