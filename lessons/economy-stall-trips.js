// How much to fetch at once (the economic order quantity): a stall uses one crate a day. The stock is a row of teeth. Larger teeth are fewer trips, and more crates that lie
// about. Each trip costs the same whatever is carried, and each crate kept for a day costs a third of a coin, so the area under the teeth is money too.
visual('economy-stall-trips', (stage) => {
  const DAYS = 24, KEEP = 1 / 3, TRIPS = [6, 24], SIZES = [1, 2, 3, 4, 6, 8, 12, 24], LONG = 150;
  let at = 1, far = 0;
  const size = () => SIZES[at], trips = (q = size()) => DAYS / q, going = (q = size(), t = TRIPS[far]) => trips(q) * t, keeping = (q = size()) => q / 2 * DAYS * KEEP;
  const best = (t) => SIZES.reduce((a, q) => (going(q, t) + keeping(q) < going(a, t) + keeping(a) ? q : a));

  const svg = stage.svg(360, 312, 'The stock of crates over 24 days, a row of teeth, and two bars for what the trips and the keeping cost');
  const plot = stage.plot({ svg, x: [0, DAYS], y: [0, 25], box: [46, 20, 348, 206], xStep: 6, yStep: 6, ySay: () => '' }), { X, Y } = plot;
  svg.add('text', { x: 64, y: 14 }, 'crates in stock');
  for (const v of [6, 12, 18, 24]) svg.add('text', { x: 26, y: Y(v) + 4, class: 'end' }, v); // clear of the handle
  svg.add('text', { x: 348, y: 236, class: 'end' }, 'days');
  const area = plot.inside.add('path', { class: 'c area plain' }), falls = plot.inside.add('path', { class: 'c bold' }), rises = svg.add('path', { class: 'b heavy' });
  const bars = [['b', 'trips', 250], ['c', 'keeping', 276]].map(([c, word, y]) => ({
    y, bar: svg.add('rect', { x: 76, y, height: 16, rx: 3, class: `${c} area`, style: 'fill-opacity:.6' }), name: svg.add('text', { x: 70, y: y + 13, class: `${c} end strong` }, word), sum: svg.add('text', { y: y + 13, class: `${c} strong` }),
    cut: svg.add('path', { d: `M${76 + LONG - 14} ${y + 20}l6 -24M${76 + LONG - 8} ${y + 20}l6 -24`, style: 'stroke:var(--card);stroke-width:3' }),
  }));
  const all = svg.add('text', { x: 348, y: 277, class: 'end strong', style: 'font-size:19px' });
  svg.add('text', { x: 348, y: 297, class: 'end' }, 'coins in all');
  const halo = svg.add('circle', { cx: X(0), r: 14, class: 'e halo' }), grip = svg.add('circle', { cx: X(0), r: 8, class: 'e grip' });

  stage.drawn(() => {
    const q = size(), starts = Array.from({ length: trips() }, (_, i) => i * q);
    svg.set(area, { d: starts.map((s) => `M${X(s)} ${Y(0)}V${Y(q)}L${X(s + q)} ${Y(0)}Z`).join('') });
    svg.set(falls, { d: starts.map((s) => `M${X(s)} ${Y(q)}L${X(s + q)} ${Y(0)}`).join('') });
    svg.set(rises, { d: starts.map((s) => `M${X(s)} ${Y(0)}V${Y(q)}`).join('') });
    [going(), keeping()].forEach((v, i) => {
      const { bar, sum, cut } = bars[i], wide = Math.min(v, LONG);
      svg.set(bar, { width: wide });
      svg.set(sum, { x: 82 + wide }, say(v));
      svg.show(cut, v > LONG); // longer than there is room for
    });
    svg.set(all, {}, say(going() + keeping()));
    for (const e of [halo, grip]) svg.set(e, { cy: Y(q) });
  });
  stage.numbers(() => `[e:${size()} at once] | [b:${trips()} trip${trips() > 1 ? 's' : ''} · ${TRIPS[far]} = ${say(going())}] | [c:${say(size() / 2, 1)} in stock on average]`);
  stage.handle({
    at: () => [X(0), Y(size())], way: 'upright',
    to: (x, y) => { const v = plot.yAt(y); at = SIZES.reduce((a, q, i) => (Math.abs(q - v) < Math.abs(SIZES[a] - v) ? i : a), 0); },
    axes: [{ label: 'Crates fetched at once', min: 0, max: SIZES.length - 1, step: 1, get: () => at, set: (i) => { at = i; }, say: (i) => `${SIZES[i]} crates` }],
  });
  stage.choice({ label: 'The market', options: TRIPS.map((t, i) => `${i ? 'Far' : 'Near'}: ${t} a trip`), get: () => far, set: (i) => { far = i; } });
  const put = (q, f) => () => { far = f; at = SIZES.indexOf(q); stage.update(); };
  return {
    checks: { once: () => !stage.held && size() === 24 && !far, best: () => !stage.held && !far && size() === best(TRIPS[0]), far: () => !stage.held && far === 1 && size() === best(TRIPS[1]) },
    solve: { once: put(24, 0), best: put(best(TRIPS[0]), 0), far: put(best(TRIPS[1]), 1) },
  };
});
