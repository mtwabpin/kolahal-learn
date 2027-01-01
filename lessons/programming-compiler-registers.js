// Instructions for few registers: a list of instructions, and beside it how long each register holds something. The line that loads 15 is pulled down the list.
visual('programming-compiler-registers', (stage) => {
  const W = 360, ROW = 24, TOP = 42, H = TOP + 12 * ROW + 2, INK = 'stroke:none;fill:var(--text)';
  const MONO = `font-family:var(--mono);font-variant-ligatures:none;white-space:pre;${INK};font-size:15px`;
  // The work without the 15, in order. A value has a name here: c is the 15, p and q the two 60, m their product, h, and n all of it times h.
  const load = (d, text) => ({ d, text }), times = (d, a, b) => ({ d, a, b, op: '*' });
  const CODES = [
    [load('p', '60'), load('q', '60'), times('m', 'p', 'q'), load('h', 'h'), times('n', 'm', 'h'), { d: 't', a: 'c', b: 'n', op: '+' }],
    [load('m', '3600'), load('h', 'h'), times('n', 'm', 'h'), { d: 't', a: 'c', b: 'n', op: '+' }],
  ];
  const LABELS = { c: '15', p: '60', q: '60', m: '3600', h: 'h', n: '3600h', t: 't' };
  let code = 0, count = 3, place = 0; // count: how many registers there are. place: how many lines come before the one that loads 15
  const last = (c = code) => CODES[c].length - 1;
  /**
   * Gives each value a register, line by line: the lowest free one. When all are taken, the value that is needed again latest goes to memory,
   * and comes back before it is used. Gives the lines, and the bars: which place held which value from which line to which.
   */
  function allot(at = place) {
    const work = [...CODES[code]], lines = [], bars = [], where = {}, open = {}; // where: the place of a value. open: its bar that isn't finished
    work.splice(at, 0, load('c', '15'));
    const next = (v, i) => { const k = work.findIndex((w, j) => j >= i && (w.a === v || w.b === v)); return k < 0 ? Infinity : k; };
    const put = (v, to) => { where[v] = to; open[v] = { v, in: to, from: lines.length }; bars.push(open[v]); };
    const end = (v) => { open[v].to = lines.length; delete where[v]; };
    const free = (kind, most) => Array.from({ length: most }, (_, k) => `${kind}${k + 1}`).find((r) => !Object.values(where).includes(r));
    /** A free register. What is needed for line i stays where it is. */
    function room(i, keep = []) {
      const r = free('r', count);
      if (r) return r;
      const out = Object.keys(where).filter((v) => where[v][0] === 'r' && !keep.includes(v)).sort((a, b) => next(b, i) - next(a, i))[0], from = where[out], to = free('m', 2);
      end(out);
      put(out, to);
      lines.push({ text: `${to} = ${from}`, extra: true });
      return from;
    }
    work.forEach((w, i) => {
      const needs = [w.a, w.b].filter(Boolean);
      for (const v of needs) if (where[v][0] === 'm') { const r = room(i, needs), from = where[v]; end(v); put(v, r); lines.push({ text: `${r} = ${from}`, extra: true }); }
      const [a, b] = needs.map((v) => where[v]);
      if (a) for (const v of needs) end(v);
      const r = room(i, needs);
      put(w.d, r);
      lines.push({ text: a ? `${r} = ${a} ${w.op} ${b}` : `${r} = ${w.text}`, fifteen: w.d === 'c' });
    });
    end('t');
    lines.push({ text: `t = ${bars.at(-1).in}` });
    return { lines, bars, extra: lines.filter((l) => l.extra).length, used: new Set(bars.map((b) => b.in).filter((r) => r[0] === 'r')).size };
  }
  const svg = stage.svg(W, H, 'A list of instructions, and beside it bars that show from which line to which each register is taken');
  const g = svg.group(), Y = (i) => TOP + i * ROW, LANES = { r1: 206, r2: 251, r3: 296, m1: 338, m2: 338 };
  const text = (x, y, s, c = '', style = null) => g.add('text', { x, y, class: c, style }, s);
  const row = (at = place) => allot(at).lines.findIndex((l) => l.fifteen);
  function draw() {
    const { lines, bars, extra } = allot(), from = row();
    g.clear();
    text(36, 14, 'Instructions');
    text(251, 14, 'Registers', 'middle');
    for (let k = 1; k <= 3; k++) {
      const x = LANES[`r${k}`], on = k <= count;
      if (on) g.add('rect', { x: x - 20, y: TOP - 2, width: 40, height: lines.length * ROW + 2, rx: 7, class: 'f area plain', style: 'fill-opacity:.1' });
      text(x, 33, on ? `r${k}` : extra ? '' : 'none', 'middle', on ? MONO : null);
    }
    if (extra) text(LANES.m1, 33, 'memory', 'middle');
    g.add('rect', { x: 2, y: Y(from) + 1, width: 168, height: ROW - 2, rx: 7, class: 'b area bold' });
    lines.forEach((l, i) => {
      if (l.extra) g.add('rect', { x: 32, y: Y(i) + 1, width: 138, height: ROW - 2, rx: 7, class: 'c area plain' });
      text(40, Y(i) + 17, l.text, '', MONO);
    });
    for (const b of bars) {
      const memory = b.in[0] === 'm', x = LANES[b.in] + (b.in === 'm2' ? 9 : memory && bars.some((o) => o.in === 'm2') ? -9 : 0), wide = memory ? 14 : 34;
      const top = Y(b.from) + 13, tall = (b.to - b.from) * ROW - 2;
      g.add('rect', { x: x - wide / 2, y: top, width: wide, height: tall, rx: 5, class: memory ? 'c area dashed' : `${b.v === 'c' ? 'b' : 'a'} area`, style: 'fill-opacity:.3' });
      if (!memory) g.add('text', { x, y: top + tall / 2 + 4.5, class: 'middle', style: `${INK};font-size:${b.v === 'n' ? 11.5 : 13}px` }, LABELS[b.v]);
    }
    const y = Y(from) + ROW / 2;
    g.add('circle', { cx: 18, cy: y, r: 13, class: 'e halo' });
    g.add('circle', { cx: 18, cy: y, r: 7, class: 'e grip' });
  }
  stage.drawn(draw);
  const set = (v) => { place = limit(Math.round(v), 0, last()); };
  stage.handle({
    at: () => [18, Y(row()) + ROW / 2], way: 'upright',
    to: (x, y) => { const far = (p) => Math.abs(Y(row(p)) + ROW / 2 - y), all = CODES[code].map((_, p) => p); place = all.sort((a, b) => far(a) - far(b))[0]; },
    axes: [{ label: 'Lines before 15 is loaded', min: 0, max: 5, step: 1, get: () => place, set }],
  });
  stage.numbers(() => { const { lines, extra } = allot(); return `Lines: **${lines.length}** | extra lines: **${extra}**`; });
  stage.choice({ label: 'Registers', options: ['3 registers', '2 registers'], get: () => 3 - count, set: (v) => { count = 3 - v; } });
  stage.choice({ label: 'Code', options: ['As written', '60 × 60 folded'], get: () => code, set: (v) => { if (v !== code) place = 0; code = v; } });
  const go = (c, k, p) => () => { [code, count, place] = [c, k, p]; stage.update(); };
  const fits = () => count === 2 && allot().extra === 0;
  return {
    checks: { few: () => count === 2 && code === 0 && place === 0, late: () => fits() && code === 0, folded: () => fits() && code === 1 },
    solve: { few: go(0, 2, 0), late: go(0, 2, 5), folded: go(1, 2, 3) },
    film: { folded: async (film) => { await film.press('60 × 60 folded', 0.8); await film.set(0, 3); await film.wait(0.5); } },
  };
});
