// A pocket in a block, seen from above. A turning cutter clears it, and a round one leaves a round corner.
visual('engineering-parts-mill', (stage) => {
  // Lengths in mm. The pocket is 64 by 44, the cutters are 20, 12 and 6 thick.
  const PW = 64, PH = 44, K = 4.2, X0 = 46, Y0 = 32, SIZES = [20, 12, 6];
  let size = 0, x = 32, y = 22, left = new Uint8Array(PW * PH).fill(1), ways = [];
  const d = () => SIZES[size], r = () => d() / 2, X = (v) => X0 + v * K, Y = (v) => Y0 + v * K;
  function cut() {
    for (let j = Math.max(0, Math.floor(y - r())); j < Math.min(PH, y + r()); j++) for (let i = Math.max(0, Math.floor(x - r())); i < Math.min(PW, x + r()); i++) if (Math.hypot(i + 0.5 - x, j + 0.5 - y) <= r()) left[j * PW + i] = 0;
  }
  /** Moves the cutter along a straight line, and cuts on its way. Its edge stays inside the pocket. */
  function move(u, v) {
    u = limit(round(u, 1), r(), PW - r()); v = limit(round(v, 1), r(), PH - r());
    const a = x, b = y, n = Math.max(1, Math.ceil(Math.hypot(u - a, v - b)));
    for (let k = 1; k <= n; k++) { x = a + (u - a) * k / n; y = b + (v - b) * k / n; cut(); }
    x = u; y = v;
    const way = ways.at(-1), last = way?.at.at(-1);
    if (!way || way.d !== d()) ways.push({ d: d(), at: [[x, y]] });
    else if (Math.hypot(last[0] - x, last[1] - y) >= 0.5) way.at.push([x, y]);
  }
  const fresh = () => { left.fill(1); ways = []; size = 0; x = 32; y = 22; move(x, y); };
  const rest = () => left.reduce((s, v) => s + v, 0);
  /** What is in the way of a block that fills the pocket and has corners with a radius of 6 mm. A cell counts when it is more than half a millimeter inside. */
  function blocked() {
    let n = 0;
    for (let j = 0; j < PH; j++) for (let i = 0; i < PW; i++) if (left[j * PW + i]) {
      const a = Math.min(i + 0.5, PW - i - 0.5), b = Math.min(j + 0.5, PH - j - 0.5);
      if (a > 6 || b > 6 ? a > 1 && b > 1 : Math.hypot(6 - a, 6 - b) < 5.2) n++;
    }
    return n;
  }
  const svg = stage.svg(360, 250, 'A metal block from above with a rectangular pocket, and a turning cutter in it');
  svg.add('rect', { x: 14, y: 4, width: 332, height: 242, rx: 6, class: 'a', style: 'fill:var(--c);fill-opacity:.38' });
  const cuts = svg.group(), wall = svg.add('rect', { x: X0, y: Y0, width: PW * K, height: PH * K, class: 'f dashed bold' });
  const mark = svg.add('path', { d: `M${X(PW) - 30} ${Y(0) - 12}H${X(PW) + 12}V${Y(0) + 30}`, class: 'd heavy' });
  const disc = svg.add('circle', { class: 'b area bold' }), teeth = svg.add('path', { class: 'b bold' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  let shapes = [];
  function draw() {
    if (shapes.length > ways.length) { cuts.clear(); shapes = []; }
    ways.forEach((w, i) => {
      shapes[i] ??= cuts.add('path', { style: `stroke:var(--card);stroke-width:${w.d * K}` });
      svg.set(shapes[i], { d: `M${w.at.map((p) => `${round(X(p[0]), 1)} ${round(Y(p[1]), 1)}`).join('L')}${w.at.length < 2 ? 'h.01' : ''}` });
    });
    const turn = (x + y) / 6;
    svg.set(disc, { cx: X(x), cy: Y(y), r: r() * K });
    svg.set(teeth, { d: [0, 1, 2, 3].map((k) => { const a = turn + k * TAU / 4, q = r() * K; return `M${round(X(x) + Math.cos(a) * q * 0.55, 1)} ${round(Y(y) + Math.sin(a) * q * 0.55, 1)}L${round(X(x) + Math.cos(a) * q, 1)} ${round(Y(y) + Math.sin(a) * q, 1)}`; }).join('') });
    for (const e of [halo, grip]) svg.set(e, { cx: X(x), cy: Y(y) });
    svg.show(halo, size < 2);
  }
  fresh();
  stage.drawn(draw);
  stage.numbers(() => `Left to cut: ${round(100 * rest() / PW / PH, 1)}% | ${['the stiffest cutter', 'bends 8 times as far', 'bends 120 times as far'][size]}`);
  stage.handle({
    at: () => [X(x), Y(y)], to: (u, v) => move((u - X0) / K, (v - Y0) / K),
    axes: [{ label: 'The cutter, to the side', min: 0, max: PW, step: 1, get: () => x, set: (v) => move(v, y), say: (v) => `${round(v)} mm` }, { label: 'The cutter, up and down', min: 0, max: PH, step: 1, get: () => y, set: (v) => move(x, v), say: (v) => `${round(v)} mm` }],
  });
  const choose = (i) => { size = i; move(x, y); };
  stage.choice({ label: 'Cutter', options: SIZES.map((v) => `${v} mm`), get: () => size, set: choose });
  stage.buttons([['New block', fresh]]);
  const lanes = (q, step) => { const out = []; for (let v = q, k = 0; ; v = Math.min(v + step, PH - q), k++) { out.push(k % 2 ? [PW - q, v] : [q, v], k % 2 ? [q, v] : [PW - q, v]); if (v >= PH - q) return out; } };
  const round4 = (q) => [[q, q], [PW - q, q], [PW - q, PH - q], [q, PH - q], [q, q]];
  const clear = async (f) => { for (const p of lanes(10, 12)) await f.set(0, ...p); };
  return {
    checks: { clear: () => !stage.held && size === 0 && rest() <= 0.05 * PW * PH, fit: () => !stage.held && blocked() === 0, sharp: () => !stage.held && size === 2 && x >= PW - 3.6 && y <= 3.6 },
    solve: {
      clear: () => { fresh(); for (const p of lanes(10, 12)) move(...p); stage.update(); },
      fit: () => { fresh(); for (const p of lanes(10, 12)) move(...p); choose(1); for (const p of round4(6)) move(...p); stage.update(); },
      sharp: () => { choose(2); move(PW - 3, 3); stage.update(); },
    },
    film: {
      clear,
      fit: async (f) => { await f.set(1, 1); for (const p of round4(6)) await f.set(0, ...p); },
      sharp: async (f) => { await f.set(1, 2); await f.set(0, PW - 3, 3); await f.wait(0.5); },
    },
  };
});
