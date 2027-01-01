// One folder for all libraries, or a store where each package has a path of its own. Two versions of a library are pulled up, and two programs look for the one they need.
visual('programming-store-side-by-side', (stage) => {
  const W = 360, H = 290, X = [92, 268], FROM = 250, SHELF = 156, WIDE = 136, MONO = 'font-family:var(--mono);font-size:13px;stroke:none;';
  const LIBS = [['libpng 1.5', 'm8v2', 'b'], ['libpng 1.6', 'q4s7', 'a']], PROGRAMS = [['tuxpaint 0.9', 'd1x6', 'e'], ['gimp 3.0', 'r9h3', 'd']];
  let mode = 0, one, both, wrote, pull = null; // one: the library in the shared folder. both: which are in the store. wrote: how often one was written over another
  const start = () => { [one, both, wrote] = [null, [false, false], 0]; };
  start();
  const svg = stage.svg(W, H, 'Two programs at the top, a place for libraries in the middle, and two versions of a library to pull there');
  const g = svg.group(), arrows = X.map(() => svg.arrow('bold')), over = svg.group();
  const text = (x, y, words, c = '', style = null, to = g) => to.add('text', { x, y, class: c, style }, words);
  /** A package: a box with the hash of its path, and its name. Without a hash it is a file in a folder that all share. */
  function pack(x, y, [name, hash, c], file, to = g) {
    to.add('rect', { x: x - WIDE / 2, y: y - 22, width: WIDE, height: 44, rx: 12, style: 'fill:var(--card);stroke:none' });
    to.add('rect', { x: x - WIDE / 2, y: y - 22, width: WIDE, height: 44, rx: 12, class: `${c} area` });
    text(x, y - 4, file ?? hash, 'middle', `${MONO}${file ? 'fill:var(--muted)' : 'font-weight:700;fill:var(--c)'}`, to).setAttribute('class', `${c} middle`);
    text(x, y + 14, name, 'middle', 'stroke:none;fill:var(--text);font-size:14px', to);
  }
  function install(i) {
    if (mode) { both[i] = true; return; }
    if (one !== null && one !== i) wrote++;
    one = i;
  }
  const runs = (i) => (mode ? both[i] : one === i);
  function draw() {
    if (pull && !stage.held) { const { i, y } = pull; pull = null; if (y < 215) install(i); }
    g.clear();
    over.clear();
    PROGRAMS.forEach((p, i) => {
      pack(X[i], 26, p, mode ? null : 'program');
      const empty = mode ? !both[i] : one === null;
      text(i ? 350 : 10, 68, runs(i) ? 'runs' : empty ? `needs ${LIBS[i][0].slice(-3)}` : 'wrong version', `strong ${i ? 'end ' : ''}${runs(i) ? 'd' : empty ? 'f' : 'c'}`, 'font-size:14px');
    });
    g.add('rect', { x: 4, y: 104, width: 352, height: 86, rx: 14, class: 'f area', style: 'fill-opacity:.12' });
    text(12, 98, mode ? '/nix/store' : '/usr/lib', '', `${MONO}fill:var(--text);font-size:14px`);
    const slot = (x, c = 'f') => g.add('rect', { x: x - WIDE / 2, y: SHELF - 24, width: WIDE, height: 48, rx: 12, class: `${c} dashed` });
    if (mode) X.forEach((x, i) => (both[i] ? pack(x, SHELF - 6, LIBS[i]) : slot(x).setAttribute('y', SHELF - 30)));
    else if (one === null) { slot(180).setAttribute('y', SHELF - 30); text(180, SHELF, 'libpng.so', 'middle', `${MONO}fill:var(--muted)`); } else pack(180, SHELF - 6, LIBS[one], 'libpng.so');
    arrows.forEach((a, i) => {
      const c = runs(i) ? 'd' : (mode ? !both[i] : one === null) ? 'f' : 'c';
      for (const e of [a.line, a.head]) e.setAttribute('class', `${c} bold${e === a.head ? ' solid' : ''}`);
      if (mode) a.to(X[i], 52, X[i], SHELF - 31); else a.to(X[i] + (i ? -24 : 24), 52, 180 + (i ? 30 : -30), SHELF - 31);
    });
    text(180, 218, 'Pull a library up to install it', 'middle');
    LIBS.forEach((lib, i) => {
      const held = pull?.i === i;
      if (held) over.add('rect', { x: X[i] - WIDE / 2, y: FROM - 22, width: WIDE, height: 44, rx: 12, class: 'f dashed' });
      pack(held ? pull.x : X[i], held ? pull.y : FROM, lib, mode ? null : 'libpng.so', over);
    });
  }
  stage.drawn(draw);
  LIBS.forEach(([name], i) => stage.handle({
    at: () => (pull?.i === i ? [pull.x, pull.y] : [X[i], FROM]), to: (x, y) => { pull = { i, x: limit(x, 70, 290), y: limit(y, 60, FROM + 15) }; },
    axes: [{ label: `Install ${name}: 1`, min: 0, max: 1, step: 1, get: () => Number(runs(i)), set: (v) => { if (v) install(i); } }],
  }));
  stage.numbers(() => `Programs that run: **${Number(runs(0)) + Number(runs(1))}** of 2`);
  stage.choice({ label: 'Where libraries go', options: ['One shared folder', 'The Nix store'], get: () => mode, set: (v) => { mode = v; } });
  stage.buttons([['Start again', start]]);
  const go = (m, o, w, b) => () => { [mode, one, wrote, both, pull] = [m, o, w, [...b], null]; stage.update(); };
  const up = (film, i) => film.move([X[i], FROM], [mode ? X[i] : 180, SHELF - 6], 1);
  return {
    checks: { over: () => !pull && !mode && wrote >= 1, back: () => !pull && !mode && wrote >= 2, both: () => !pull && mode === 1 && both.every(Boolean) },
    solve: { over: go(0, 1, 1, [false, false]), back: go(0, 0, 2, [false, false]), both: go(1, 0, 2, [true, true]) },
    film: {
      over: async (film) => { await up(film, 0); await film.wait(0.3); await up(film, 1); },
      back: (film) => up(film, one ? 0 : 1),
      both: async (film) => { await film.press('The Nix store', 0.3); await up(film, 0); await up(film, 1); },
    },
  };
});
