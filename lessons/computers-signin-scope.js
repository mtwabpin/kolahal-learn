// What an app may do in somebody's account, a row for each kind of thing, and how long its ticket counts. A finger pulls each row, and sees what a lost ticket would open.
visual('computers-signin-scope', (stage) => {
  const ROWS = ['photos', 'calendar', 'mail'], LEVELS = ['nothing', 'see', 'change', 'delete'], APPS = [{ name: 'Prints photos', needs: [1, 0, 0] }, { name: 'Plans lessons', needs: [0, 2, 0] }];
  const TIMES = [0.25, 0.5, 1, 2, 4, 8, 24], LOST = 10 + 1 / 3; // hours; the ticket is lost at 10:20
  const may = [3, 3, 3], pulled = [null, null, null];
  let app = 0, long = 6;
  const over = () => (Math.floor(LOST / TIMES[long]) + 1) * TIMES[long], works = () => APPS[app].needs.every((n, i) => may[i] >= n), exact = () => APPS[app].needs.every((n, i) => may[i] === n);
  const clock = (h) => `${Math.floor(h)}:${String(Math.round(h % 1 * 60)).padStart(2, '0')}`, span = (h) => (h < 1 ? `${h * 60} minutes` : h === 1 ? '1 hour' : `${h} hours`);
  const svg = stage.svg(360, 292, 'Three rows say what an app may do with photos, calendar and mail. Below is a day, cut into the times of its tickets');
  const X = (v) => 106 + v * 76, Y = (i) => 46 + i * 60, D = (h) => 14 + h / 24 * 332;
  LEVELS.forEach((l, v) => svg.add('text', { x: X(v), y: 16, class: 'middle' }, l));
  const rows = ROWS.map((name, i) => {
    svg.add('text', { x: 10, y: Y(i) + 5, class: 'strong' }, name);
    svg.add('path', { d: `M${X(0)} ${Y(i)}H${X(3)}${[0, 1, 2, 3].map((v) => `M${X(v)} ${Y(i) - 5}v10`).join('')}`, class: 'f' });
    return { much: svg.add('path', { class: 'c', style: 'stroke-width:10;stroke-opacity:.55' }), need: svg.add('path', { class: 'd', style: 'stroke-width:10' }), ring: svg.add('circle', { cy: Y(i), r: 19, class: 'd dashed bold' }), halo: svg.add('circle', { r: 14, cy: Y(i), class: 'e halo' }), grip: svg.add('circle', { r: 8, cy: Y(i), class: 'e grip' }) };
  });
  svg.add('text', { x: 10, y: 222 }, 'a day, one ticket after the other');
  const day = svg.group(), lost = svg.add('path', { d: `M${D(LOST)} 226v38`, class: 'c bold' });
  for (const h of [0, 6, 12, 18, 24]) svg.add('text', { x: D(h) + (h === 24 ? 8 : h ? 0 : -6), y: 282, class: h === 24 ? 'end' : h ? 'middle' : '' }, `${h}:00`);
  const at = (i) => pulled[i] ?? may[i];
  stage.drawn(() => {
    if (!stage.held) pulled.fill(null);
    rows.forEach((r, i) => {
      const n = APPS[app].needs[i], v = at(i);
      svg.set(r.much, { d: v > n ? `M${X(n)} ${Y(i)}H${X(v)}` : '' });
      svg.set(r.need, { d: n && v > 0 ? `M${X(0)} ${Y(i)}H${X(Math.min(n, v))}` : '' });
      svg.set(r.ring, { cx: X(n) });
      for (const c of [r.halo, r.grip]) svg.set(c, { cx: X(v) });
    });
    day.clear();
    const t = TIMES[long], some = may.some(Boolean);
    for (let h = 0; h < 24; h += t) day.add('rect', { x: D(h) + 0.4, y: 232, width: D(t) - D(0) - 0.8, height: 26, rx: Math.min(6, t * 3), class: 'f area plain' });
    if (some) day.add('rect', { x: D(LOST), y: 232, width: D(over()) - D(LOST), height: 26, class: 'c solid plain', style: 'fill-opacity:.7' });
  });
  ROWS.forEach((name, i) => {
    const set = (v) => { may[i] = limit(Math.round(v), 0, 3); };
    stage.handle({ at: () => [X(at(i)), Y(i)], way: 'sideways', to: (x) => { pulled[i] = limit((x - 106) / 76, 0, 3); set(pulled[i]); }, axes: [{ label: `What the app may do with ${name}`, min: 0, max: 3, step: 1, get: () => may[i], set, say: (v) => LEVELS[v] }] });
  });
  const opens = () => ROWS.map((r, i) => (may[i] ? `${r} (${LEVELS[may[i]]})` : '')).filter(Boolean).join(', ') || 'nothing';
  stage.numbers(() => `${works() ? '[d:The app can work.]' : '[c:Not enough for the app.]'} | Lost at 10:20, the ticket opens until ${clock(over())}: [c:${opens()}]`);
  stage.choice({ label: 'The app', options: APPS.map((a) => a.name), get: () => app, set: (i) => { app = i; } });
  stage.slider({ label: 'A ticket counts for', color: 'c', min: 0, max: 6, get: () => long, set: (v) => { long = v; }, say: (v) => span(TIMES[v]) });
  const put = (a, levels, l) => () => { app = a; levels.forEach((v, i) => { may[i] = v; }); long = l; stage.update(); }, free = () => !stage.held;
  return {
    checks: { photos: () => free() && app === 0 && exact(), lessons: () => free() && app === 1 && exact(), short: () => free() && over() <= 11 && works() },
    solve: { photos: put(0, [1, 0, 0], 6), lessons: put(1, [0, 2, 0], 6), short: put(1, [0, 2, 0], 2) },
    test: { over, TIMES },
  };
});
