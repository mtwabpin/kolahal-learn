// A light bridge that hangs from a cable, and a cart on it. The cable keeps its length and takes another shape for each place of the cart.
visual('engineering-arches-cable', (stage) => {
  // Meters and kilonewtons. The towers are 60 m apart, and the cable hangs 12 m deep without the cart. The cart weighs 30 kN. The deck only hangs: it has no stiffness.
  const L = 60, SAG = 12, CART = 30, N = 120, UNIT = 5, LEFT = 30, TOP = 34, DECK = 128;
  let at = 30, own = 1;
  const before = (x) => 4 * SAG * x * (L - x) / L ** 2, step = L / N;
  const length = (f) => { let s = 0, y = 0; for (let i = 1; i <= N; i++) { const v = f(i * step); s += Math.hypot(step, v - y); y = v; } return s; }, LONG = length(before);
  const moment = (x) => own * x * (L - x) / 2 + CART * (x < at ? x * (L - at) : at * (L - x)) / L;
  /** The cable's shape is the moment of a beam divided by the pull to the side. That pull is searched for, until the cable is as long as it was. */
  let key = '', found;
  function now() {
    const k = `${at} ${own}`;
    if (k === key) return found;
    let low = 10, high = 1e5;
    for (let i = 0; i < 40; i++) { const h = Math.sqrt(low * high); if (length((x) => moment(x) / h) > LONG) low = h; else high = h; }
    key = k;
    return (found = { pull: low, down: (x) => moment(x) / low - before(x) });
  }
  const most = () => { let [low, high] = [0, 0]; for (let i = 0; i <= N; i++) { const v = now().down(i * step); low = Math.max(low, v); high = Math.max(high, -v); } return { low, high }; };
  const X = (x) => LEFT + x * UNIT, path = (f, from, every = 2) => Array.from({ length: N / every + 1 }, (_, i) => `${i ? 'L' : 'M'}${X(i * every * step)} ${round(from + f(i * every * step) * UNIT, 1)}`).join('');

  const svg = stage.svg(360, 236, 'A bridge deck on a cable between two towers, with a cart on it, and its shape without the cart as a dashed line');
  svg.add('path', { d: 'M0 226H360', class: 'a bold' });
  for (const x of [0, L]) svg.add('path', { d: `M${X(x)} ${TOP - 6}V226`, class: 'f', style: 'stroke-width:9' });
  svg.add('path', { d: `M0 ${DECK}H${LEFT}M${X(L)} ${DECK}H360`, class: 'f heavy' });
  svg.add('path', { d: `M${X(0)} ${TOP}L0 ${TOP + 40}M${X(L)} ${TOP}L360 ${TOP + 40}`, class: 'e bold' });
  svg.add('path', { d: `${path(before, TOP)}M${X(0)} ${DECK}H${X(L)}`, class: 'f dashed' });
  const hangers = svg.add('path', { class: 'f' }), cable = svg.add('path', { class: 'e heavy' }), deck = svg.add('path', { class: 'b' });
  const cart = svg.group();
  cart.add('rect', { x: -15, y: -25, width: 30, height: 18, rx: 3, class: 'c area' });
  for (const x of [-8, 8]) cart.add('circle', { cx: x, cy: -5, r: 4.5, class: 'c dot' });
  cart.add('path', { d: 'M0 4V46', class: 'c dashed' });
  cart.add('circle', { cy: 60, r: 14, class: 'c halo' });
  cart.add('circle', { cy: 60, r: 8, class: 'c grip' });

  function draw() {
    const { down } = now();
    svg.set(cable, { d: path((x) => before(x) + down(x), TOP) });
    svg.set(deck, { d: path(down, DECK), style: `stroke-width:${round(3 + own * 0.6, 1)}` });
    svg.set(hangers, { d: Array.from({ length: 11 }, (_, i) => { const x = (i + 1) * 5, d = down(x); return `M${X(x)} ${round(TOP + (before(x) + d) * UNIT, 1)}V${round(DECK + d * UNIT, 1)}`; }).join('') });
    svg.set(cart.root, { transform: `translate(${X(at)} ${round(DECK + down(at) * UNIT - 1, 1)})` });
  }
  stage.drawn(draw);
  stage.numbers(() => { const { low, high } = most(); return `Deepest ${is(low, 2)} m down | highest ${is(high, 2)} m up | [e:Cable] pulls with ${is(now().pull, 0)} kN to the side`; });
  const move = (v) => { at = limit(Math.round(v), 5, 55); };
  stage.handle({ at: () => [X(at), DECK + now().down(at) * UNIT + 59], way: 'sideways', to: (x) => move((x - LEFT) / UNIT), axes: [{ label: 'Place of the cart', min: 5, max: 55, step: 1, get: () => at, set: move, say: (v) => `${v} m from the left tower` }] });
  stage.slider({ label: 'Weight of the deck', color: 'b', min: 1, max: 12, step: 1, get: () => own, set: (v) => { own = v; }, say: (v) => `${v} kN for each meter` });
  const put = (a, w) => () => { at = a; own = w; stage.update(); }, off = () => Math.min(at, L - at);
  return {
    checks: { lift: () => !stage.held && own === 1 && most().high >= 1.6, heavy: () => !stage.held && off() >= 10 && off() <= 20 && most().low < 0.5 && most().high < 0.5 },
    solve: { lift: put(14, 1), heavy: put(14, 9) },
  };
});
