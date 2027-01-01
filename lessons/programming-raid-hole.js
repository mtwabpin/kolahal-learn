// The write hole: a note is saved in two writes, block and parity. The power goes out between them, then disk 4 breaks, and a photo that nobody touched comes out wrong.
visual('programming-raid-hole', (stage) => {
  const W = 360, H = 316, LEFT = 12, STEP = 85, WIDE = 81, TALL = 46, ROW = [24, 76], INK = 'stroke:none;fill:var(--text)';
  const MONO = `${INK};font-family:var(--mono);font-size:16px;font-weight:600`, LAST = 3; // disk 4 is the one that breaks
  const OLD = 0b1001, NEW = 0b0101, ONE = 0b1100, TWO = 0b0110;
  let own = 0, pen = 0, phase = 0; // own: a stripe of its own for each save. pen: how many writes are done. phase: 1 after the power cut, 2 with disk 4 broken
  const start = () => { [pen, phase] = [0, 0]; };
  const steps = () => (own ? ['Note', 'Parity', 'List'] : ['Note', 'Parity']);
  /** What is on the disks now: two rows of four places, each { name, v, c, fresh } or null for a free one. */
  function places() {
    const at = (name, v, c, fresh) => ({ name, v, c, fresh });
    if (!own) return [[at('Parity', (pen > 1 ? NEW : OLD) ^ ONE ^ TWO, 'b', pen > 1), at('Note', pen ? NEW : OLD, 'd', pen > 0), at('Photo 1', ONE, 'a'), at('Photo 2', TWO, 'a')], [null, null, null, null]];
    return [[at('Parity', OLD, 'b'), at('Note', OLD, 'd'), at('Parity', ONE ^ TWO, 'b'), at('Photo 1', ONE, 'a')],
      [at('Photo 2', TWO, 'a'), null, pen > 1 ? at('Parity', NEW, 'b', true) : null, pen ? at('Note', NEW, 'd', true) : null]];
  }
  /** The part of the photo that was on disk 4, worked out from what is left of its stripe. */
  const photo = () => { const [a, b] = places(); return own ? a[2].v ^ b[0].v : a[0].v ^ a[1].v ^ a[2].v; };
  const right = () => (own ? ONE : TWO), note = () => (pen >= (own ? 3 : 1) ? NEW : OLD), switched = () => own && pen > 2;
  const word = (v) => v.toString(2).padStart(4, '0');
  const X = (d) => LEFT + STEP * d, PEN = 296, stop = (n) => 42 + n * 86;
  const svg = stage.svg(W, H, 'Four disks with a note, a photo and their parity, what is read afterward, and how far the save has come');
  const g = svg.group(), arrow = svg.arrow('e bold'), over = svg.group();
  const text = (x, y, words, c = '', style = INK) => g.add('text', { x, y, class: c, style }, words);
  stage.drawn(() => {
    g.clear();
    over.clear();
    for (let d = 0; d < 4; d++) text(X(d) + WIDE / 2, 15, `Disk ${d + 1}`, 'middle');
    places().forEach((row, r) => row.forEach((p, d) => {
      const x = X(d), y = ROW[r], dead = d === LAST && phase > 1;
      g.add('rect', { x, y, width: WIDE, height: TALL, rx: 6, class: dead ? 'c dashed' : p ? `${p.c} area ${p.fresh ? 'bold' : ''}` : 'f dashed' });
      if (dead) { if (p) { text(x + WIDE / 2, y + 17, p.name, 'middle'); g.add('path', { d: `M${x + 32} ${y + 23}l17 17m0 -17l-17 17`, class: 'c bold' }); } return; }
      if (!p) { if (d !== 1 || switched()) text(x + WIDE / 2, y + 27, 'free', 'middle', null); return; }
      text(x + WIDE / 2, y + 17, p.name, 'middle');
      text(x + WIDE / 2, y + 36, word(p.v), 'middle', MONO);
    }));
    // The list knows where the note is.
    g.add('rect', { x: X(1) + 4, y: 142, width: 76, height: 26, rx: 6, class: 'e area' });
    text(X(1) + 42, 160, 'The list', 'middle');
    if (switched()) arrow.to(X(1) + 82, 155, X(3) + 24, ROW[1] + TALL + 3);
    else arrow.to(X(1) + 42, 141, X(1) + 42, ROW[0] + TALL + 3);
    text(LEFT, 192, phase > 1 ? 'Read without disk 4' : phase ? 'The power is back. Disk 4 still works' : 'What is read later');
    [['Note', note(), true], [own ? 'Photo 1' : 'Photo 2', photo(), photo() === right()]].forEach(([name, v, ok], i) => {
      const x = LEFT + i * 170;
      g.add('rect', { x, y: 200, width: 166, height: 42, rx: 6, class: phase < 2 ? 'f dashed' : ok ? 'd area' : 'c area bold' });
      if (phase < 2) return;
      text(x + 10, 226, name);
      text(x + 66, 227, word(v), '', MONO);
      text(x + 156, 226, i ? (ok ? 'right' : 'wrong') : v === NEW ? 'new' : 'old', 'end strong', INK);
    });
    const last = steps().length;
    g.add('path', { d: `M${stop(0)} ${PEN}H${stop(last)}`, class: 'axis' });
    ['Before', ...steps()].forEach((w, n) => {
      g.add('circle', { cx: stop(n), cy: PEN, r: 4, class: n <= pen ? 'e solid' : 'f solid' });
      text(stop(n), PEN - 18, n ? `${n}. ${w}` : w, 'middle');
    });
    if (phase) over.add('path', { d: `M${stop(pen) + 4} ${PEN - 14}l-12 16h7l-3 12l12 -16h-7z`, class: 'c solid' });
    else over.add('circle', { cx: stop(pen), cy: PEN, r: 8, class: 'e grip' });
  });
  const go = (n) => { if (!phase) pen = limit(Math.round(n), 0, steps().length); };
  const grip = stage.handle({
    at: () => [stop(pen), PEN], way: 'sideways', to: (x) => go((x - stop(0)) / 86),
    axes: [{ label: 'Writes that are done', min: 0, max: 3, step: 1, get: () => pen, set: go }],
  });
  const show = () => grip.show(!phase);
  stage.again.push(show);
  show();
  stage.choice({ label: 'Kind of stripes', options: ['Shared stripe', 'Own stripes'], get: () => own, set: (v) => { own = v; start(); } });
  stage.buttons([[() => ['Power cut', 'Break disk 4', 'Start again'][phase], () => { if (phase > 1) start(); else phase++; }]]);
  const to = (o, n) => () => { [own, pen, phase] = [o, n, 2]; stage.update(); };
  const both = async (film, n) => { await film.set(0, n); await film.press('Power cut', 0.2); await film.press('Break disk 4', 0.3); };
  return {
    checks: { hole: () => !own && pen === 1 && phase > 1, apart: () => own === 1 && pen > 0 && pen < 3 && phase > 1 },
    solve: { hole: to(0, 1), apart: to(1, 1) },
    film: {
      hole: (film) => both(film, 1),
      apart: async (film) => { await film.press('Own stripes', 0.2); await both(film, 1); },
    },
  };
});
