// A yes can be shown, a no has to be proven: six weights go up or down, until both sides weigh the same. For the second set no split is even, and only trying all shows it.
visual('programming-hard-split', (stage) => {
  const W = 360, H = 318, N = 6, U = 60, X0 = 0, MID = 106, K = 5.3, SETS = [[16, 17, 18, 10, 11, 4], [16, 17, 18, 6, 11, 4]], STRIP = 292, ALL = 2 ** (N - 1);
  let which = 0, up, tried, going = false, at = 0, all = false; // tried: gap -> how many different splits gave it. at: the next split of the machine
  const list = () => SETS[which], bits = () => up.reduce((s, v, i) => s + (v ? 2 ** i : 0), 0), total = () => list().reduce((a, b) => a + b, 0);
  const upper = (m = bits()) => list().reduce((s, v, i) => s + (m >> i & 1 ? v : 0), 0), gap = (m = bits()) => Math.abs(2 * upper(m) - total());
  // A split and its mirror image are the same split.
  const same = (m) => Math.min(m, 2 ** N - 1 - m), note = () => tried.add(same(bits()));
  const start = () => { [up, tried, going, at, all] = [[1, 1, 1, 0, 0, 0], new Set(), false, 0, false]; note(); };
  start();
  const svg = stage.svg(W, H, 'Six weights, each over or under a line, two bars with the weight of each side, and a scale with the differences found so far'), shapes = svg.group(), INK = 'stroke:none;fill:var(--text);font-weight:600';
  const G = (g) => 20 + g * 4;
  stage.drawn(() => {
    shapes.clear();
    const even = gap() === 0;
    list().forEach((v, i) => {
      const x = X0 + i * U + 4, h = v * K, y = up[i] ? MID - h : MID;
      shapes.add('rect', { x, y: 6, width: U - 8, height: 204, rx: 8, class: 'grid', style: 'stroke-opacity:.7' });
      shapes.add('rect', { x: x + 2, y: y + (up[i] ? 0 : 2), width: U - 12, height: h - 2, rx: 6, class: `${up[i] ? 'a' : 'b'} area bold` });
      shapes.add('text', { x: x + U / 2 - 4, y: y + h / 2 + 5, class: 'middle', style: `${INK};font-size:15px` }, v);
    });
    shapes.add('line', { x1: 2, x2: W - 2, y1: MID, y2: MID, class: 'f heavy' });
    [[upper(), 'a', 218], [total() - upper(), 'b', 236]].forEach(([w, kind, y]) => {
      shapes.add('rect', { x: 46, y, width: w * 3.4, height: 14, rx: 3, class: `${kind} area` });
      shapes.add('text', { x: 40, y: y + 12, class: `${kind} end strong` }, w);
    });
    const half = 46 + total() / 2 * 3.4;
    shapes.add('line', { x1: half, x2: half, y1: 213, y2: 255, class: even ? 'd heavy' : 'f dashed' });
    // All differences that were found: a dot for each split, piled up.
    const pile = {};
    for (const m of tried) { const g = gap(m), k = pile[g] = (pile[g] ?? 0) + 1; shapes.add('circle', { cx: G(g), cy: STRIP - 1 - k * 6, r: 2.7, class: g ? 'f solid plain' : 'd solid plain' }); }
    shapes.add('line', { x1: 12, x2: W - 6, y1: STRIP, y2: STRIP, class: 'axis' });
    for (const g of [0, 20, 40, 60]) shapes.add('text', { x: G(g), y: STRIP + 21, class: g ? 'middle' : 'd middle strong' }, g);
    shapes.add('text', { x: W - 4, y: STRIP + 21, class: 'end' }, 'difference');
    shapes.add('path', { d: `M${G(gap())} ${STRIP}l-5 8h10z`, class: 'e solid' });
  });
  const zones = list().map((_, i) => {
    const b = Object.assign(make('button'), { type: 'button' });
    b.style.cssText = `position:absolute;padding:0;margin:0;min-height:0;min-width:0;border:0;background:none;border-radius:10px;left:${(X0 + i * U) / W * 100}%;top:${4 / H * 100}%;width:${U / W * 100}%;height:${208 / H * 100}%`;
    b.setAttribute('aria-label', `Weight ${i + 1}`);
    press(b, () => { going = false; up[i] = up[i] ? 0 : 1; note(); stage.update(); });
    stage.box.append(b);
    return b;
  });
  stage.again.push(() => zones.forEach((b, i) => b.setAttribute('aria-pressed', !!up[i])));
  stage.numbers(() => `difference: ${gap() ? gap() : '[d:0, an even split]'} | tried: ${tried.size} of ${ALL} splits${all ? ` | ${[...tried].some((m) => !gap(m)) ? '[d:one of them is even]' : '[c:none of them is even]'}` : ''}`);
  stage.choice({ label: 'The weights', options: ['First set', 'Second set'], get: () => which, set: (i) => { which = i; start(); } });
  const split = () => { up = up.map((_, i) => at >> i & 1); note(); at++; if (at >= ALL) { going = false; all = true; } };
  let wait = 0;
  const clock = stage.motion((s) => { if (!going) { clock.rest(); return; } wait += s; while (wait > 0.12 && going) { wait -= 0.12; split(); } stage.update(); }, { go: false });
  stage.buttons([[() => (going ? 'Stop' : 'Try all splits'), () => {
    if (going) { going = false; return; }
    if (at >= ALL) at = 0;
    [going, wait] = [true, 0];
    if (stage.calm) { while (going) split(); } else clock.go();
  }], ['Start again', start]]);
  const put = (s, m) => () => { if (which !== s) { which = s; start(); } up = up.map((_, i) => m >> i & 1); note(); stage.update(); };
  const find = (s, g) => { const t = SETS[s].reduce((a, b) => a + b, 0); for (let m = 0; m < ALL; m++) if (Math.abs(2 * SETS[s].reduce((x, v, i) => x + (m >> i & 1 ? v : 0), 0) - t) === g) return m; return 0; };
  const flip = (s, m) => async (film) => { if (which !== s) await film.press('Second set'); for (let i = 0; i < N; i++) if (up[i] !== (m >> i & 1)) await film.press(`Weight ${i + 1}`, 0.25); };
  return {
    checks: { even: () => which === 0 && !going && gap() === 0, near: () => which === 1 && !going && gap() === 2, all: () => which === 1 && all },
    solve: { even: put(0, find(0, 0)), near: put(1, find(1, 2)), all: () => { which = 1; start(); going = true; while (going) split(); stage.update(); } },
    film: { even: flip(0, find(0, 0)), near: flip(1, find(1, 2)), all: async (film) => { if (which !== 1) await film.press('Second set'); await film.press('Try all splits', 4.3); } },
  };
});
