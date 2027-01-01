// Three files come over one connection, piece by piece. A finger picks the piece that gets lost, and below is how long each piece waits before the browser may use it.
visual('computers-http-streams', (stage) => {
  const FILES = [{ name: 'picture', color: 'a', pieces: 9 }, { name: 'style', color: 'b', pieces: 3 }, { name: 'script', color: 'd', pieces: 3 }], ALL = 15;
  const LATE = 6, NAMES = ['HTTP/1.1', 'HTTP/2', 'HTTP/3']; // LATE: after how many steps a lost piece comes again
  let kind = 0, lost = ALL; // ALL: nothing gets lost
  /** The pieces in the order they are sent: one file after the other, or in turn. */
  function order(k = kind) {
    if (!k) return FILES.flatMap((f, i) => Array.from({ length: f.pieces }, (_, n) => ({ file: i, n })));
    const list = [];
    for (let n = 0; n < 9; n++) FILES.forEach((f, i) => { if (n < f.pieces) list.push({ file: i, n }); });
    return list;
  }
  /** When each piece comes in, and when the browser gets it: in order over the whole connection with TCP, or in order within its file with QUIC. */
  function run(k = kind, l = lost) {
    const list = order(k).map((p, i) => ({ ...p, comes: i }));
    if (l < ALL) { for (const p of list) if (p.comes >= l + LATE) p.comes++; list[l].comes = l + LATE; }
    list.forEach((p, i) => { p.used = Math.max(...list.slice(0, i + 1).filter((q) => k < 2 || q.file === p.file).map((q) => q.comes)); });
    return list;
  }
  const done = (k, l) => FILES.map((_, i) => Math.max(...run(k, l).filter((p) => p.file === i).map((p) => p.used)) + 1);
  /** How many of the files have a piece that waits, the lost one counted too. */
  const held = () => { const list = run(), s = new Set(list.filter((p) => p.used > p.comes).map((p) => p.file)); if (lost < ALL) s.add(list[lost].file); return s.size; };

  const W = 360, H = 318, L = 58, S = 13.4, X = (t) => L + t * S, WIRE = 62, ROW = 11.5, TOP = 102, PARK = 21.3;
  const svg = stage.svg(W, H, 'Pieces of three files on one line, and below each piece a bar from when it comes in until the browser may use it');
  svg.add('text', { x: 4, y: WIRE + 13, style: 'fill:var(--text)' }, 'the line');
  const Y = (file, n) => TOP + [0, 9, 12][file] * ROW + file * 12 + n * ROW;
  svg.add('path', { d: Array.from({ length: 22 }, (_, t) => `M${X(t)} ${TOP - 6}V${H - 24}`).join(''), class: 'grid' });
  FILES.forEach((f, i) => svg.add('text', { x: 4, y: Y(i, f.pieces / 2) + 5, class: `${f.color} strong`, style: 'font-size:14px' }, f.name));
  svg.add('text', { x: W - 4, y: H - 4, class: 'end' }, 'time');
  svg.add('text', { x: L, y: H - 4, class: 'c' }, 'here, but must wait');
  svg.add('rect', { x: L - 18, y: H - 14, width: 13, height: 9, rx: 2, class: 'c area' });
  const shapes = svg.group(), link = svg.add('path', { class: 'c dashed' });
  const halo = svg.add('circle', { r: 14, class: 'c halo' }), grip = svg.add('circle', { r: 8, class: 'c grip' }), word = svg.add('text', { y: 32, class: 'c' });
  function draw() {
    shapes.clear();
    const list = run();
    const box = (t, c) => shapes.add('rect', { x: X(t) + 0.7, y: WIRE, width: S - 1.4, height: 18, rx: 2.5, class: `${c} solid plain` });
    for (const p of list) box(p.comes, FILES[p.file].color);
    if (lost < ALL) {
      const c = FILES[list[lost].file].color, x = X(lost);
      shapes.add('rect', { x: x + 1, y: WIRE, width: S - 2, height: 18, rx: 2.5, class: `${c} dashed`, style: 'stroke-dasharray:2 3' });
      shapes.add('path', { d: `M${x + 2.5} ${WIRE + 5}l8 8m0 -8l-8 8`, class: 'c bold' });
      shapes.add('rect', { x: X(lost + LATE) - 1, y: WIRE - 2, width: S + 2, height: 22, rx: 4, class: 'c bold' });
    }
    svg.set(link, { d: lost < ALL ? `M${X(lost + 0.5)} ${WIRE + 20}Q${X(lost + 0.5 + LATE / 2)} ${WIRE + 42} ${X(lost + LATE + 0.5)} ${WIRE + 22}` : '' });
    for (const p of list) {
      const y = Y(p.file, p.n), c = FILES[p.file].color;
      if (p.used > p.comes) shapes.add('rect', { x: X(p.comes) + 1, y: y + 1.5, width: (p.used - p.comes) * S - 1, height: ROW - 3, rx: 2, class: 'c area' });
      shapes.add('rect', { x: X(p.used) + 0.7, y: y + 0.7, width: S - 1.4, height: ROW - 1.4, rx: 2, class: `${c} solid plain` });
    }
    // Where each file is complete.
    done().forEach((t, i) => shapes.add('path', { d: `M${X(t) + 1} ${Y(i, 0) - 2}V${Y(i, FILES[i].pieces) + 2}`, class: `${FILES[i].color} heavy` }));
    const x = X((lost < ALL ? lost : PARK - 0.5) + 0.5), right = lost < 12;
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: 28 });
    svg.set(word, { x: x + (right ? 20 : -20), class: `c ${right ? '' : 'end'}` }, lost < ALL ? 'this piece gets lost' : 'nothing gets lost');
  }
  stage.drawn(draw);
  const set = (v) => { lost = limit(Math.round(v), 0, ALL); };
  stage.handle({ at: () => [X((lost < ALL ? lost : PARK - 0.5) + 0.5), 28], way: 'sideways', to: (x) => { const v = (x - L) / S - 0.5; set(v > ALL + 2 ? ALL : Math.min(v, ALL - 1)); }, axes: [{ label: 'Which piece gets lost', min: 0, max: ALL, step: 1, get: () => lost, set, say: (v) => (v === ALL ? 'none' : `number ${v + 1}, of the ${FILES[order()[v].file].name}`) }] });
  stage.numbers(() => { const d = done(); return `complete after | ${FILES.map((f, i) => `[${f.color}:${f.name}]\u00a0${d[i]}`).join(' | ')}`; });
  stage.choice({ label: 'Version', options: NAMES, get: () => kind, set: (i) => { kind = i; } });
  const put = (k, l) => () => { kind = k; lost = l; stage.update(); };
  return {
    checks: { turns: () => !stage.held && kind === 1, all: () => !stage.held && kind === 1 && held() === 3, one: () => !stage.held && kind === 2 && lost < ALL },
    solve: { turns: put(1, ALL), all: put(1, 3), one: put(2, 3) },
    film: {
      // The film may leave out the second task, so all files are seen to wait here, before HTTP/3 lets the others go on.
      one: async (f) => { await f.set(0, 3); await f.wait(1.6); await f.press('HTTP/3', 1); },
    },
    test: { done, held, put: (k, l) => { kind = k; lost = l; } },
  };
});
