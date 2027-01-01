// A small loom with five warp threads. What is lifted when the weft goes through lies over it, and that is all there is to a weave. Two weft
// threads that go through the same gap have no crossing between them, so they slide together.
visual('things-cloth-weave', (stage) => {
  const W = 360, H = 306, N = 5, X = (i) => 32 + i * 59, FEW = 20, FAR = 27, MOST = 8, BOTTOM = 284;
  let up = [false, false, false, false, false], rows = [];
  const same = (a, b) => a.every((v, i) => v === b[i]), other = (a, b) => a.every((v, i) => v !== b[i]);
  const svg = stage.svg(W, H, 'A loom: five threads from top to bottom, which can be lifted, and a thread that goes across');
  const warp = svg.group(), weft = svg.group(), over = svg.group(), knobs = svg.group();
  // The pattern to copy: two over, two under, in blocks of four.
  const C = 11, PX = 312, PY = 90;
  svg.add('text', { x: PX + 2 * C, y: PY - 24, class: 'middle' }, 'small');
  svg.add('text', { x: PX + 2 * C, y: PY - 9, class: 'middle' }, 'checks');
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) svg.add('rect', { x: PX + c * C, y: PY + r * C, width: C - 1, height: C - 1, rx: 2, class: `${(r >> 1) + (c >> 1) & 1 ? 'b' : 'a'} solid plain` });
  const shown = up.map((_, i) => ({ line: knobs.add('path', { class: 'a', style: 'stroke-width:9;stroke-linecap:round' }), halo: knobs.add('circle', { r: 15, class: 'a halo' }), grip: knobs.add('circle', { r: 9, class: 'a grip' }) }));
  const knobY = (i) => (up[i] ? 22 : 46);
  function draw() {
    for (const g of [warp, weft, over]) g.clear();
    const ys = [];
    rows.forEach((r, k) => ys.push(k ? ys[k - 1] - (same(r, rows[k - 1]) ? FEW - 4 : FAR) : BOTTOM - 8));
    const lift = BOTTOM - 8 - FAR * 7 - 2, down = Math.max(0, lift - (ys.at(-1) ?? BOTTOM)); // the cloth is wound on when it gets long
    for (let i = 0; i < N; i++) warp.add('path', { d: `M${X(i)} 74V${H}`, class: 'a', style: 'stroke-width:9' });
    rows.forEach((r, k) => {
      const y = ys[k] + down;
      if (y > H - 6) return;
      weft.add('path', { d: `M10 ${y}H${X(N - 1) + 24}`, style: 'stroke:var(--card);stroke-width:15' });
      weft.add('path', { d: `M10 ${y}H${X(N - 1) + 24}`, class: 'b', style: 'stroke-width:10;stroke-linecap:round' });
      r.forEach((on, i) => {
        if (!on) return;
        over.add('path', { d: `M${X(i)} ${y - 9}v18`, style: 'stroke:var(--card);stroke-width:14' });
        over.add('path', { d: `M${X(i)} ${y - 10}v20`, class: 'a', style: 'stroke-width:9' });
      });
    });
    shown.forEach((s, i) => {
      svg.set(s.line, { d: `M${X(i)} ${knobY(i)}V76`, style: `stroke-width:${up[i] ? 11 : 9};stroke-linecap:round` });
      for (const e of [s.halo, s.grip]) svg.set(e, { cx: X(i), cy: knobY(i) });
    });
  }
  const pass = () => { rows = [...rows, [...up]].slice(-MOST); }, swap = () => { up = up.map((v) => !v); }, clear = () => { rows = []; };
  stage.drawn(draw);
  stage.numbers(() => `Lifted: **${up.filter(Boolean).length} of ${N}** | rows: ${rows.length}${rows.length === MOST ? ' or more' : ''}`);
  for (let i = 0; i < N; i++) {
    stage.handle({ at: () => [X(i), knobY(i)], way: 'upright', to: (x, y) => { up[i] = y < 34; }, axes: [{ label: `Thread ${i + 1}`, min: 0, max: 1, step: 1, get: () => Number(up[i]), set: (v) => { up[i] = v > 0.5; }, say: (v) => (v ? 'lifted' : 'down') }] });
    // A tap does the same as a pull.
    const { box } = stage.parts.at(-1);
    let from = null;
    box.addEventListener('pointerdown', (e) => { from = [e.clientX, e.clientY]; });
    box.addEventListener('pointerup', (e) => { if (from && Math.hypot(e.clientX - from[0], e.clientY - from[1]) < 7) { up[i] = !up[i]; stage.update(); } from = null; });
  }
  stage.buttons([['Throw', pass], ['Swap', swap], ['Clear', clear]]);
  const last = (n) => rows.slice(-n), mixed = (r) => r.some(Boolean) && !r.every(Boolean), step = (r) => r.every((v, i) => !i || v !== r[i - 1]), pairs = (r) => { const t = r.map(Number).join(''); return ['11001', '00110', '01100', '10011'].includes(t); };
  const PLAIN = [true, false, true, false, true], TWOS = [true, true, false, false, true], flip = (a) => a.map((v) => !v);
  const set = (list, now) => () => { rows = list; up = [...now]; stage.update(); };
  const lift = async (f, goal) => { for (let i = 0; i < N; i++) if (up[i] !== goal[i]) await f.set(i, Number(goal[i])); };
  return {
    checks: {
      plain: () => { const l = last(4); return l.length === 4 && l.every(step) && l.every((r, i) => !i || other(r, l[i - 1])); },
      twice: () => { const l = last(2); return l.length === 2 && mixed(l[0]) && same(...l); },
      checks: () => { const l = last(4); return l.length === 4 && l.every(pairs) && same(l[0], l[1]) && other(l[1], l[2]) && same(l[2], l[3]); },
    },
    solve: {
      plain: set([PLAIN, flip(PLAIN), PLAIN, flip(PLAIN)], flip(PLAIN)), twice: set([PLAIN, flip(PLAIN), PLAIN, flip(PLAIN), flip(PLAIN)], flip(PLAIN)),
      checks: set([TWOS, TWOS, flip(TWOS), flip(TWOS)], flip(TWOS)),
    },
    film: {
      plain: async (f) => { await lift(f, PLAIN); for (let k = 0; k < 4; k++) { await f.press('Throw', 0.2); if (k < 3) await f.press('Swap', 0.2); } },
      twice: async (f) => { await f.press('Throw', 0.5); },
      checks: async (f) => { await lift(f, TWOS); for (const b of ['Throw', 'Throw', 'Swap', 'Throw', 'Throw']) await f.press(b, 0.25); },
    },
  };
});
