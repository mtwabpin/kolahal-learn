// Roots on the ceiling, and the packages that hang from them. A root is pulled out, and what no other one holds hangs loose: it still takes room, until it is collected.
visual('programming-store-garbage', (stage) => {
  const W = 360, H = 300, BW = 94, BH = 42, IN = 64, OUT = 35, FALL = 0.8, MONO = 'font-family:var(--mono);font-size:13px;stroke:none;';
  const ROOTS = [['System before', 62, [0]], ['System now', 180, [1]], ['My project', 298, [2]]];
  const ALL = [
    ['git 2.48', 'b4m1', 'e', 62, 124, [3, 5], 50], ['git 2.49', 'w5n2', 'd', 180, 124, [4, 5], 50], ['python 3.13', 'z2k8', 'b', 298, 124, [4, 5], 100],
    ['zlib 1.2', 'n6y3', 'd', 62, 196, [5], 1], ['zlib 1.3', 'x0f4', 'a', 239, 196, [5], 1], ['glibc 2.41', 's9v5', 'b', 150, 268, [], 30],
  ];
  let held = [true, true, true], there = ALL.map(() => true), falls = [], drop = 0, freed = null, pull = null; // falls: those on their way out. drop: how far, 0 to 1. freed: what the last collecting gave, in MB
  /** All that can be reached from the roots that are in. */
  function reached() {
    const out = new Set(), go = (i) => { if (!out.has(i)) { out.add(i); ALL[i][5].forEach(go); } };
    ROOTS.forEach((r, k) => { if (held[k]) r[2].forEach(go); });
    return out;
  }
  const svg = stage.svg(W, H, 'Three roots at the top, and six packages that hang from them, directly or from another package');
  const g = svg.group();
  const text = (x, y, words, c = '', style = null, to = g) => to.add('text', { x, y, class: c, style }, words);
  const room = (list) => list.reduce((n, i) => n + ALL[i][6], 0), all = () => ALL.map((_, i) => i).filter((i) => there[i]);
  function start() { [held, there, falls, drop, freed] = [[true, true, true], ALL.map(() => true), [], 0, null]; }
  function collect() {
    const live = reached();
    falls = all().filter((i) => !live.has(i));
    freed = room(falls);
    falls.forEach((i) => { there[i] = false; });
    drop = 0;
    if (stage.calm || !falls.length) falls = []; else run.go();
  }
  /** A root can come back as long as all that it held is there. */
  function set(k, on) {
    if (on && !ROOTS[k][2].every(function whole(i) { return there[i] && ALL[i][5].every(whole); })) return;
    if (held[k] !== on) freed = null;
    held[k] = on;
  }
  const run = stage.motion((s) => {
    drop += s / FALL;
    if (drop >= 1) { falls = []; run.rest(); }
    draw();
  }, { go: false, held: false });
  const pin = (k) => (pull?.k === k ? pull.y : held[k] ? IN : OUT);
  function pack(i, loose, dy = 0) {
    const [name, hash, c, x, y] = ALL[i], turn = loose ? (i % 2 ? -5 : 5) : 0;
    const to = g.group({ transform: `translate(${x} ${y + (loose ? 7 : 0) + dy}) rotate(${turn + dy / 12})`, style: dy ? `opacity:${limit(1 - drop, 0, 1)}` : null });
    to.add('rect', { x: -BW / 2, y: -BH / 2, width: BW, height: BH, rx: 12, style: 'fill:var(--card);stroke:none' });
    to.add('rect', { x: -BW / 2, y: -BH / 2, width: BW, height: BH, rx: 12, class: loose ? 'f dashed bold' : `${c} area` });
    text(0, -3, hash, `${loose ? 'f' : c} middle`, `${MONO}fill:var(--c);font-weight:700`, to);
    text(0, 14, name, 'middle', `stroke:none;fill:var(${loose ? '--muted' : '--text'})`, to);
  }
  function draw() {
    if (pull && !stage.held) { const { k, y } = pull; pull = null; set(k, y > (IN + OUT) / 2); }
    g.clear();
    const live = reached();
    g.add('path', { d: 'M4 82H356', class: 'grid' });
    const line = (x1, y1, x2, y2, c) => g.add('path', { d: `M${x1} ${y1}L${x2} ${y2}`, class: c });
    ALL.forEach((p, i) => { if (there[i]) p[5].forEach((k) => { if (there[k]) line(p[3] + (ALL[k][3] - p[3]) * 0.2, p[4] + BH / 2, ALL[k][3] - (ALL[k][3] - p[3]) * 0.15, ALL[k][4] - BH / 2, live.has(i) ? 'e bold' : 'f dashed'); }); });
    ROOTS.forEach(([name, x, list], k) => {
      const y = pin(k), on = held[k] && pull?.k !== k;
      if (held[k]) list.forEach((i) => line(x, y, ALL[i][3], ALL[i][4] - BH / 2, 'e bold'));
      text(x, 14, name, 'middle', `fill:var(${held[k] ? '--text' : '--muted'})`);
      g.add('circle', { cx: x, cy: IN, r: 4, class: 'f' });
      g.add('circle', { cx: x, cy: y, r: 13, class: 'e halo' });
      g.add('circle', { cx: x, cy: y, r: 8, class: held[k] || !on ? 'e grip' : 'f' , style: held[k] ? null : 'fill:var(--card);stroke:var(--c);stroke-width:2.5' });
    });
    for (const i of all()) pack(i, !live.has(i));
    for (const i of falls) pack(i, true, 1 + drop * drop * 130);
  }
  stage.drawn(draw);
  ROOTS.forEach(([name], k) => stage.handle({
    at: () => [ROOTS[k][1], pin(k)], way: 'upright', to: (x, y) => { pull = { k, y: limit(y, OUT, IN) }; },
    axes: [{ label: `The root ${name}: 0 takes it out`, min: 0, max: 1, step: 1, get: () => Number(held[k]), set: (v) => set(k, v === 1) }],
  }));
  stage.numbers(() => {
    const live = reached(), loose = all().filter((i) => !live.has(i));
    return `In the store: **${room(all())} MB** | ${freed === null ? `loose: **${room(loose)} MB**` : `came free: **${freed} MB**`}`;
  });
  stage.buttons([['Collect garbage', collect], ['Start again', start]]);
  const go = (h, gone, f) => () => { run.rest(); [held, there, falls, freed, pull] = [h.map(Boolean), ALL.map((_, i) => !gone.includes(i)), [], f, null]; stage.update(); };
  const out = (film, k) => film.move([ROOTS[k][1], IN], [ROOTS[k][1], OUT], 0.9);
  return {
    checks: {
      loose: () => !pull && !held[0] && held[1] && held[2] && there[0],
      gone: () => !held[0] && held[1] && held[2] && !there[0] && !falls.length,
      shared: () => !pull && !held[1] && !held[2] && !there[4] && !falls.length,
    },
    solve: { loose: go([0, 1, 1], [], null), gone: go([0, 1, 1], [0, 3], 51), shared: go([0, 0, 0], [0, 1, 2, 3, 4, 5], 181) },
    film: {
      loose: (film) => out(film, 0),
      gone: async (film) => { await film.press('Collect garbage', 0.9); },
      shared: async (film) => { await out(film, 1); await film.wait(0.3); await out(film, 2); await film.press('Collect garbage', 0.9); },
    },
  };
});
