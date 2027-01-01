// Many centers, few mirror pictures: two carbons with an OH each, which a finger pulls to the other side. Every form that is found is kept. With equal ends, two of the four are one.
visual('chemistry-space-forms', (stage) => {
  // The chain stands upright and goes back into the page at both ends; what is left and right comes toward us.
  const KINDS = [{ name: 'Ends different', ends: [['CHO', 2], ['CH₂OH', 1]] }, { name: 'Ends equal', ends: [['COOH', 3], ['COOH', 3]] }], MIDDLE = 1.5; // rank of each end beside the other carbon
  let kind = 0, side = [1, 1], flipped = false, tried = new Set(['1,1']), turned = false, spin = 0, drag = null, was = false;
  const key = (a, b) => `${a},${b}`;
  /** Left and right as they are when the first end is on top. */
  const upright = () => (flipped ? [-side[1], -side[0]] : side);
  const same = () => kind === 1 && side[0] === side[1];
  /** With equal ends a form is the same as itself turned half around. */
  const form = (a, b) => (kind === 1 && a === b ? '1,1' : key(a, b));
  const forms = () => (kind ? ['-1,1', '1,-1', '1,1'] : ['-1,1', '1,-1', '1,1', '-1,-1']);
  const found = () => new Set([...tried].map((k) => form(...k.split(',').map(Number))));
  /** R or S, from the places in space: [up, down, right, left] with the ranks of what is there. */
  function name(top, bottom, oh) {
    const list = [[[0, 1, -0.7], top], [[0, -1, -0.7], bottom], [[oh, 0, 0.7], 9], [[-oh, 0, 0.7], 0]].sort((a, b) => b[1] - a[1]).map((x) => x[0]), [a, b, c] = list;
    // Above zero, 1 → 2 → 3 runs counterclockwise for an eye opposite to the fourth.
    return (a[1] * b[2] - a[2] * b[1]) * c[0] + (a[2] * b[0] - a[0] * b[2]) * c[1] + (a[0] * b[1] - a[1] * b[0]) * c[2] > 0 ? 'S' : 'R';
  }
  const names = (a, b) => { const [p, q] = KINDS[kind].ends; return [name(p[1], MIDDLE, a), name(MIDDLE, q[1], b)]; };

  const svg = stage.svg(360, 306, 'A molecule with two centers, and the forms that were found');
  const X0 = 98, Y = [92, 156], MID = 124, ARM = 54, card = svg.group(), shelf = svg.group();
  const around = (x, y, t) => { const a = t * TAU / 2, [u, v] = [x - X0, y - MID]; return [X0 + u * Math.cos(a) - v * Math.sin(a), MID + u * Math.sin(a) + v * Math.cos(a)]; };
  function keep() { const [a, b] = upright(); tried.add(key(a, b)); }
  function settle() {
    if (stage.held) { was = true; return; }
    if (!was) return;
    was = false;
    if (drag) { const [i, x] = drag; if (Math.abs(x - X0) > 12) { const to = x > X0 ? 1 : -1; if (to !== side[i]) turned = false; side[i] = to; } drag = null; keep(); }
  }
  function draw() {
    settle();
    card.clear();
    const ends = flipped ? [...KINDS[kind].ends].reverse() : KINDS[kind].ends, t = spin;
    const line = (a, b, c, style) => card.add('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], class: c, style });
    const put = (x, y, text, c, r) => { const [u, v] = around(x, y, t); card.add('circle', { cx: u, cy: v, r, class: 'plain', style: 'fill:var(--card)' }); card.add('text', { x: u, y: v + 5, class: `${c} strong middle` }, text); };
    line(around(X0, 42, t), around(X0, Y[0], t), 'dashed heavy');
    line(around(X0, Y[1], t), around(X0, 206, t), 'dashed heavy');
    line(around(X0, Y[0], t), around(X0, Y[1], t), 'heavy', 'stroke:var(--text)');
    Y.forEach((y, i) => {
      const x = drag?.[0] === i ? drag[1] : X0 + side[i] * ARM, other = 2 * X0 - x;
      for (const e of [x, other]) {
        // A wedge: wide where it is near to us.
        const [a, b, c] = [around(X0, y, t), around(e, y - 5, t), around(e, y + 5, t)];
        card.add('path', { d: `M${a.join(' ')}L${b.join(' ')}L${c.join(' ')}Z`, class: 'solid plain', style: 'fill:var(--text)' });
      }
      put(other, y, 'H', 'f', 11);
      const [u, v] = around(x, y, t);
      card.add('circle', { cx: u, cy: v, r: 20, class: 'c halo', style: 'fill:var(--card)' });
      card.add('text', { x: u, y: v + 5, class: 'c strong middle' }, 'OH');
      card.add('circle', { ...Object.fromEntries(['cx', 'cy'].map((k, n) => [k, around(X0, y, t)[n]])), r: 5, class: 'dot' });
    });
    put(X0, 30, ends[0][0], 'd', 15);
    put(X0, 218, ends[1][0], kind ? 'd' : 'b', 15);
    if (same() && !drag && !t) { card.add('line', { x1: 18, x2: 178, y1: MID, y2: MID, class: 'e dashed bold' }); card.add('text', { x: 180, y: MID + 20, class: 'e end' }, 'mirror'); }
    // The forms found so far.
    shelf.clear();
    const got = found(), now = form(...upright());
    forms().forEach((f, i) => {
      const x = 210 + (i % 2) * 74, y = 12 + Math.floor(i / 2) * 136, [a, b] = f.split(',').map(Number), on = got.has(f);
      shelf.add('rect', { x, y, width: 66, height: 106, rx: 12, class: on && f === now && !drag ? 'e bold' : on ? 'f' : 'f dashed', style: on ? 'fill:var(--tile)' : 'stroke-opacity:.6' });
      if (!on) return;
      const m = x + 33;
      shelf.add('line', { x1: m, x2: m, y1: y + 12, y2: y + 76, class: 'bold', style: 'stroke:var(--text)' });
      shelf.add('circle', { cx: m, cy: y + 12, r: 5, class: 'd dot' });
      shelf.add('circle', { cx: m, cy: y + 76, r: 5, class: `${kind ? 'd' : 'b'} dot` });
      [[a, y + 34], [b, y + 54]].forEach(([s, v]) => { shelf.add('line', { x1: m - 15, x2: m + 15, y1: v, y2: v, class: 'bold', style: 'stroke:var(--text)' }); shelf.add('circle', { cx: m + s * 17, cy: v, r: 6, class: 'c dot' }); });
      shelf.add('text', { x: m, y: y + 98, class: 'middle' }, names(a, b).join(', '));
    });
    shelf.add('text', { x: 280, y: 134, class: 'middle' }, 'mirror images');
    shelf.add('text', { x: kind ? 243 : 280, y: 270, class: 'middle' }, kind ? 'its own' : 'mirror images');
    if (kind) shelf.add('text', { x: 243, y: 286, class: 'middle' }, 'mirror image');
  }
  stage.drawn(draw);
  Y.forEach((y, i) => stage.handle({
    at: () => [drag?.[0] === i ? drag[1] : X0 + side[i] * ARM, y], way: 'sideways',
    to: (x) => { drag = [i, limit(x, X0 - ARM, X0 + ARM)]; },
    axes: [{ label: `${i ? 'Lower' : 'Upper'} OH, left or right`, min: -1, max: 1, step: 2, get: () => side[i], set: (v) => { const to = v > 0 ? 1 : -1; if (to !== side[i]) turned = false; side[i] = to; keep(); }, say: (v) => (v > 0 ? 'right' : 'left') }],
  }));
  const motion = stage.motion((s) => { spin = Math.min(0, spin + s * 1.1); if (!spin) motion.rest(); draw(); }, { go: false });
  const half = () => { if (spin) return; side = [-side[1], -side[0]]; flipped = !flipped; turned = true; if (!stage.calm) { spin = -1; motion.go(); } };
  stage.numbers(() => `${names(...upright()).join(', ')} | forms found: **${found().size}**${same() ? ' | its own mirror image' : ''}`);
  stage.buttons([['Turn it half around', half]]);
  const choose = (v) => { kind = v; side = [1, 1]; if (v) side = [1, -1]; flipped = turned = false; tried = new Set(); keep(); };
  stage.choice({ label: 'The two ends', options: KINDS.map((k) => k.name), get: () => kind, set: choose });
  const all = () => { for (const a of [1, -1]) for (const b of [1, -1]) { side = [a, b]; keep(); } };
  const pull = async (film, i, to) => { if (side[i] !== to) await film.move([X0 + side[i] * ARM, Y[i]], [X0 + to * ARM, Y[i]], 0.6); };
  const tour = async (film, k) => { if (kind !== k) await film.set(3, k); for (let n = 0; n < 3; n++) await pull(film, n % 2, -side[n % 2]); };
  return {
    checks: { four: () => !stage.held && kind === 0 && found().size === 4, three: () => !stage.held && kind === 1 && tried.size === 4, half: () => !stage.held && kind === 1 && same() && turned },
    solve: { four: () => { if (kind) choose(0); all(); stage.update(); }, three: () => { if (!kind) choose(1); all(); stage.update(); }, half: () => { if (!kind) choose(1); side = [1, 1]; keep(); half(); stage.update(); } },
    film: { four: (film) => tour(film, 0), three: (film) => tour(film, 1), half: async (film) => { if (!kind) await film.set(3, 1); await pull(film, 1, side[0]); await film.press('Turn it half around', 1.2); } },
  };
});
