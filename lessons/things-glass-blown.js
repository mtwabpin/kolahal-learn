// A bubble of glass on a pipe. How fast it gives way follows from the viscosity of common glass, log10 η = −2.585 + 4215 / (T − 263) in Pa·s, T in °C. It loses heat
// by radiation, faster where it is thin. The amount of glass stays the same. Time runs faster than in a workshop.
visual('things-glass-blown', (stage) => {
  const W = 360, H = 266, S = 8, CY = 128, REST = 122, IN = 158, SOLID = 40 * 3 / (4 * Math.PI), FIRE = 1120, STIFF = 700, FREE = 870;
  let heat = 1050, size = 2.5, sag = 0, push = 0, still = false, want = null, turn = 0, cooled = false, again = false; // whether it was stiff once, and then hot again
  const thick = (r = size) => r - Math.cbrt(r ** 3 - SOLID);
  const give = (t = heat) => (t < 560 ? 0 : 1 / (1 + 10 ** (-2.585 + 4215 / (t - 263) - 4.6))); // 1 for glass that gives way at once, 0 for stiff glass
  const svg = stage.svg(W, H, 'A pipe with a bubble of glass, and the opening of a furnace on the right');
  const oven = svg.group();
  oven.add('rect', { x: 226, y: 44, width: 128, height: 168, rx: 16, class: 'f area plain' });
  oven.add('rect', { x: 236, y: 54, width: 118, height: 148, rx: 12, class: 'b solid plain', style: 'fill-opacity:.3' });
  oven.add('rect', { x: 250, y: 68, width: 104, height: 120, rx: 10, class: 'b solid plain', style: 'fill-opacity:.45' });
  oven.add('text', { x: 290, y: 34, class: 'middle' }, 'furnace');
  const pipe = svg.add('path', { class: 'f', style: 'stroke-width:8;stroke-linecap:round' }), mark = svg.add('path', { style: 'stroke:var(--card);stroke-width:3' });
  const glass = svg.add('path', { class: 'bold' }), hollow = svg.add('path', { style: 'stroke:none' }), shine = svg.add('path', { style: 'stroke:var(--card);stroke-opacity:.7;stroke-width:3;stroke-linecap:round' });
  const wide = svg.add('path', { class: 'd' }), word = svg.add('text', { class: 'd strong middle' });
  const halo = svg.add('circle', { r: 15, class: 'a halo' }), grip = svg.add('circle', { r: 9, class: 'a grip' }), halo2 = svg.add('circle', { r: 15, class: 'e halo' }), grip2 = svg.add('circle', { r: 9, class: 'e grip' });
  const cx = () => REST + push, low = () => CY + size * S * (1 + 0.5 * sag) + sag * 14;
  /** A drop that hangs: round when sag is 0. */
  function drop(r, lean) {
    const pts = [];
    for (let i = 0; i < 48; i++) { const a = i / 48 * TAU, c = Math.cos(a), s = Math.sin(a), down = Math.max(0, s); pts.push(`${round(cx() + r * c * (1 - 0.18 * lean * (1 - down)) + lean * 5 * down, 1)} ${round(CY + r * s * (1 + 0.5 * lean * down) + lean * 14 * (0.3 + 0.7 * (s + 1) / 2), 1)}`); }
    return `M${pts.join('L')}Z`;
  }
  function draw() {
    const x = cx(), R = size * S, glow = limit((heat - 480) / 560, 0, 1), color = `color-mix(in srgb, var(--warn) ${Math.round(glow * 100)}%, var(--info))`;
    svg.set(pipe, { d: `M${x - 104} ${CY}H${x - R + 5}` });
    svg.set(mark, { d: `M${x - 58} ${round(CY - 3.2 * Math.cos(turn), 1)}H${x - R - 12}` });
    svg.show(mark, Math.sin(turn) > -0.2 && x - R - 12 > x - 58);
    svg.set(glass, { d: drop(R, sag), style: `stroke:${color};fill:${color};fill-opacity:${round(0.35 + 0.45 * glow, 2)}` });
    svg.set(hollow, { d: drop(Math.max(2, R - thick() * S), sag), style: `stroke:none;fill:color-mix(in srgb, ${color} ${Math.round(18 + glow * 45)}%, var(--card))` });
    svg.set(shine, { d: R > 24 ? `M${round(x - R * 0.55, 1)} ${round(CY - R * 0.25, 1)}Q${round(x - R * 0.5, 1)} ${round(CY - R * 0.5, 1)} ${round(x - R * 0.2, 1)} ${round(CY - R * 0.6, 1)}` : '' });
    const top = CY - R - 12;
    svg.set(wide, { d: `M${x - R} ${top + 5}v-10M${x + R} ${top + 5}v-10M${x - R} ${top}H${x + R}` });
    svg.set(word, { x, y: top - 10 }, `${say(size * 2, 1)} cm`);
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: low() + 15 });
    for (const e of [halo2, grip2]) svg.set(e, { cx: x - 90, cy: CY });
  }
  const inside = () => push > 110;
  function step(s) {
    if (inside()) heat += (FIRE - heat) * (1 - Math.exp(-s * 1.1));
    else heat = Math.max(20, heat - s * 34 * ((heat + 273) / 1300) ** 4 * Math.min(4, 0.4 / thick()) ** 0.8);
    if (heat < STIFF) cooled = true; else if (cooled && heat > 900) again = true;
    if (want !== null && !inside()) size = limit(size + limit(want - size, 0, 3 * s) * give(), 2.5, 6);
    if (still) sag = limit(sag + s * 0.7 * give(), 0, 1); else sag = limit(sag - s * 0.9 * give(), 0, 1);
    if (!still && heat > 300) turn = (turn + s * 6) % TAU;
  }
  const clock = stage.motion((s) => { step(s); if (!stage.held) want = null; if (heat < 320 && !inside() || inside() && heat > FIRE - 8 && !stage.held && (!still || sag === 1)) clock.rest(); stage.update(); }, { go: false, held: false });
  const wake = () => { if (!clock.on) clock.go(); };
  const move = (v) => { push = limit(v, 0, IN); wake(); };
  stage.drawn(draw);
  const stiff = () => heat < STIFF;
  stage.numbers(() => `**${Math.round(heat / 10) * 10} °C**, ${heat > FREE ? 'soft' : stiff() ? 'stiff' : 'firm'} | wall ${thick() * 10 < 2 ? say(thick() * 10, 1) : Math.round(thick() * 10)} mm`);
  stage.handle({ at: () => [cx(), low() + 15], way: 'upright', to: (x, y) => { want = (y - 15 - CY - sag * 14) / S / (1 + 0.5 * sag); wake(); }, axes: [{ label: 'Blow: half the width in cm', min: 2.5, max: 6, step: 0.1, get: () => size, set: (v) => { if (v > size && !inside()) size = limit(size + (v - size) * give(), 2.5, 6); wake(); }, say: (v) => `${say(v, 1)} cm, ${Math.round(heat)} degrees` }] });
  stage.handle({ at: () => [cx() - 90, CY], way: 'sideways', to: (x) => move(x + 90 - REST), axes: [{ label: 'Move the pipe toward the furnace', min: 0, max: IN, step: 8, get: () => push, set: move, say: () => (inside() ? 'in the furnace' : 'outside') }] });
  stage.choice({ label: 'The pipe', options: ['Turn the pipe', 'Hold it still'], get: () => Number(still), set: (v) => { still = v === 1; wake(); } });
  const set = (t, r, g, p, s) => () => { heat = t; size = r; sag = g; push = p; still = s; cooled = true; again = t > STIFF; stage.update(); };
  return {
    checks: { stiff: () => !stage.held && stiff() && size >= 3.2 && !inside(), big: () => !stage.held && again && size >= 5 && sag < 0.3 && !inside(), sag: () => still && sag > 0.75 },
    solve: { stiff: set(660, 4.1, 0, 0, false), big: set(780, 5.3, 0, 0, false), sag: set(1000, 5.3, 1, IN, true) },
    film: {
      stiff: async (f) => { await f.set(0, 4.3); for (let i = 0; i < 24 && !stiff(); i++) await f.wait(0.25); },
      big: async (f) => { await f.set(1, IN); await f.wait(1.6); await f.set(1, 0); await f.set(0, 6); for (let i = 0; i < 4 && size < 5; i++) { await f.set(0, 6); } await f.wait(0.4); },
      sag: async (f) => { await f.press('Hold it still', 0.2); await f.set(1, IN); for (let i = 0; i < 16 && sag <= 0.8; i++) await f.wait(0.25); },
    },
  };
});
