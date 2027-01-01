// Many charges, many colors: a giver of electrons takes vanadium down from +5. The finger gives the electrons, and each giver stops at the step its own voltage allows.
visual('chemistry-metal-charges', (stage) => {
  // How the eye sees light: the three curves of the CIE 1931 observer, as the sums of bells by Wyman, Sloan and Shirley (2013). [through] says how much of each wavelength passes.
  const bell = (v, m, a, b) => Math.exp(-0.5 * ((v - m) / (v < m ? a : b)) ** 2);
  const eye = (l) => [1.056 * bell(l, 599.8, 37.9, 31) + 0.362 * bell(l, 442, 16, 26.7) - 0.065 * bell(l, 501.1, 20.4, 26.2), 0.821 * bell(l, 568.8, 46.9, 40.5) + 0.286 * bell(l, 530.9, 16.3, 31.1), 1.217 * bell(l, 437, 11.8, 36) + 0.681 * bell(l, 459, 26, 13.8)];
  const screen = ([x, y, z]) => {
    let c = [3.2406 * x - 1.5372 * y - 0.4986 * z, -0.9689 * x + 1.8758 * y + 0.0415 * z, 0.0557 * x - 0.204 * y + 1.057 * z];
    // What a screen can't show gets a little paler, and no other color.
    const low = Math.min(...c), k = low < 0 ? y / (y - low) : 1;
    c = c.map((v) => Math.max(0, y + (v - y) * k));
    const top = Math.max(...c, 1);
    return c.map((v) => v / top).map((v) => Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)));
  };
  const css = (c) => `rgb(${c.join(' ')})`;
  const seen = (through) => {
    const sum = [0, 0, 0], white = [0, 0, 0];
    for (let l = 380; l <= 780; l += 5) eye(l).forEach((v, i) => { sum[i] += v * through(l); white[i] += v; });
    return screen(sum.map((v, i) => v / white[i] * [0.9505, 1, 1.089][i]));
  };
  // Standard potentials in volts, from charge +5 to +4, to +3, to +2, and those of three givers.
  const STEPS = [1, 0.337, -0.26], GIVERS = [['Iron(II)', 0.771, 1], ['Tin(II)', 0.151, 2], ['Zinc', -0.762, 3]], SLOPE = 0.0592;
  // What each kind takes in, [nm, width, how much]: schematic, set so that the colors are those that are seen.
  const BANDS = [[[340, 60, 400]], [[765, 90, 17], [625, 50, 10]], [[400, 55, 12], [600, 50, 6.5]], [[850, 90, 3], [560, 50, 4.5], [370, 35, 2.5]]], GLASS = 0.15;
  let giver = 2, given = 0;
  const end = () => GIVERS[giver][2];
  const parts = () => { const k = Math.min(Math.floor(given), 2), p = given - k; return [0, 1, 2, 3].map((i) => (i === k ? 1 - p : i === k + 1 ? p : 0)); };
  const through = (l) => { const p = parts(); return 10 ** (-GLASS * BANDS.reduce((s, list, i) => s + p[i] * list.reduce((t, [m, w, e]) => t + e * Math.exp(-(((l - m) / w) ** 2)), 0), 0)); };
  /** Nernst, with 1 mol/L of H⁺: the voltage while a share p of one kind has become the next. */
  const volts = (x) => { const k = Math.min(Math.floor(x), 2), p = limit(x - k, 1e-9, 1 - 1e-9); return STEPS[k] + SLOPE * Math.log10((1 - p) / p); };
  const height = (x) => (x >= end() ? GIVERS[giver][1] : limit(volts(x), GIVERS[giver][1], 1.25));

  const svg = stage.svg(360, 300, 'The voltage of a vanadium solution against the electrons it was given, and its color');
  const plot = { X: (x) => 48 + x * 63, Y: (e) => 122 - e * 84 };
  const { X, Y } = plot;
  for (const e of [1, 0.5, 0, -0.5]) { svg.add('line', { x1: X(0), x2: X(3) + 8, y1: Y(e), y2: Y(e), class: 'grid' }); svg.add('text', { x: 42, y: Y(e) + 4, class: 'end' }, `${e < 0 ? '−0.5' : e} V`); }
  svg.add('path', { d: `M${X(0)} 12V204H${X(3) + 8}`, class: 'axis' });
  for (const x of [0, 1, 2, 3]) { svg.add('line', { x1: X(x), x2: X(x), y1: 204, y2: 209, class: 'axis' }); svg.add('text', { x: X(x), y: 224, class: 'middle' }, x); }
  svg.add('text', { x: X(1.5), y: 242, class: 'middle' }, 'electrons given to each vanadium');
  svg.add('text', { x: 262, y: 276 }, 'charge');
  const charges = [5, 4, 3, 2].map((c, i) => [svg.add('circle', { cx: X(i), cy: 271, r: 17 }), svg.add('text', { x: X(i), y: 276, class: 'middle strong' }, `+${c}`)]);
  const level = svg.add('line', { x1: X(0), x2: X(3) + 8, class: 'a dashed bold' }), name = svg.add('text', { class: 'a', x: X(0) + 7 });
  const path = (from, to) => {
    let d = '';
    for (let k = Math.floor(from); k < to; k++) for (let i = 0; i <= 24; i++) {
      // Close together near the steps, where the curve is steep.
      const p = k + 0.5 - 0.5 * Math.cos(Math.PI * i / 24);
      if (p > to + 1e-6) break;
      d += `${d ? 'L' : 'M'}${round(X(p), 1)} ${round(Y(limit(p % 1 === 0 && p > 0 && p < 3 ? (STEPS[p - 1] + STEPS[p]) / 2 : volts(p), -0.9, 1.25)), 1)}`;
    }
    return d;
  };
  svg.add('path', { d: path(0, 3), class: 'grid', style: 'stroke-width:3;stroke:var(--muted);stroke-opacity:.45' });
  const curve = svg.add('path', { class: 'e heavy' }), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  // The flask.
  const liquid = svg.add('path', { d: 'M293 96L274 150Q270 164 284 164H340Q354 164 350 150L331 96Z', class: 'plain' });
  svg.add('path', { d: 'M302 34V72L270 150Q264 168 284 168H340Q360 168 354 150L322 72V34M297 34H327', class: 'f bold' });
  svg.add('text', { x: 312, y: 190, class: 'middle' }, 'vanadium');
  function draw() {
    const e = height(given), p = parts();
    liquid.style.fill = css(seen(through));
    svg.set(curve, { d: path(0, given) || 'M0 0' });
    svg.show(curve, given > 0);
    for (const c of [halo, grip]) svg.set(c, { cx: X(given), cy: Y(e) });
    const v = GIVERS[giver][1];
    svg.set(level, { y1: Y(v), y2: Y(v) });
    svg.set(name, { y: Y(v) + (v < 0 ? -7 : 16) }, GIVERS[giver][0]);
    charges.forEach(([c, t], i) => { svg.set(c, { class: p[i] > 0.001 ? 'e area' : 'f', style: p[i] > 0.001 ? `fill-opacity:${round(0.1 + 0.4 * p[i], 2)}` : 'stroke-opacity:.35' }); t.style.opacity = p[i] > 0.001 ? 1 : 0.6; });
  }
  stage.drawn(draw);
  const put = (v) => { given = limit(Math.round(v * 20) / 20, 0, end()); };
  stage.handle({ at: () => [X(given), Y(height(given))], way: 'sideways', to: (x) => put((x - 48) / 63), axes: [{ label: 'Electrons given to each vanadium', min: 0, max: 3, step: 0.05, get: () => given, set: put }] });
  stage.numbers(() => `electrons: [e:${say(given)}] | ${given >= end() ? `**${GIVERS[giver][0]}** gives no more` : `mean charge: +${say(round(5 - given, 2))}`}`);
  stage.choice({ label: 'What gives the electrons', options: GIVERS.map((g) => g[0]), get: () => giver, set: (v) => { giver = v; given = 0; } });
  const set = (g, x) => () => { [giver, given] = [g, x]; stage.update(); }, at = (g, x, room = 0.01) => () => !stage.held && giver === g && Math.abs(given - x) < room;
  return {
    checks: { half: at(2, 0.5, 0.11), iron: at(0, 1), tin: at(1, 2), zinc: at(2, 3) },
    solve: { half: set(2, 0.5), iron: set(0, 1), tin: set(1, 2), zinc: set(2, 3) },
  };
});
