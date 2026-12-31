// Bacteria in a bowl of food through one night: a finger turns the hand of the clock, and the dish in the middle shows how many
// there are. A second mark on the rim says when the bowl goes into the fridge. From there on they divide far less often.
visual('biology-germs-overnight', (stage) => {
  const W = 360, H = 326, CX = 180, CY = 163, HAND = 93, RIM = 141, DISH = 71, NIGHT = 10, STEP = 1 / 3, BLOCK = 1024;
  // Hours since 10 in the evening: what the clock shows, and when the bowl goes into the fridge.
  let now = 1, fridge = NIGHT;

  // ---- How many there are ----

  const WARM = 3, COLD = 0.2; // doublings in an hour
  const doublings = () => WARM * Math.min(now, fridge) + COLD * Math.max(0, now - fridge);
  const count = () => Math.floor(2 ** doublings() + 1e-6);
  const clock = (h) => { const m = Math.round(h * 60) + 22 * 60, hour = Math.floor(m / 60) % 24; return `${hour}:${String(m % 60).padStart(2, '0')}`; };
  const words = (n) => (n < 10000 ? say(n) : n < 1e6 ? `≈ ${say(Math.round(n / 1000))} 000` : n < 1e9 ? `≈ ${say(n / 1e6, n < 1e7 ? 1 : 0)} million` : `≈ ${say(n / 1e9, 1)} billion`);

  // ---- The picture ----

  const svg = stage.svg(W, H, 'A clock with a dish of bacteria in the middle');
  const mix = (part) => `fill:color-mix(in srgb, var(--c) ${part}%, var(--card))`;
  const at = (h, r) => { const a = (h + 10) / 12 * TAU; return [CX + r * Math.sin(a), CY - r * Math.cos(a)]; };
  const arc = (from, to, r) => { if (to - from < 0.01) return ''; const [a, b] = [at(from, r), at(to, r)]; return `M${a[0].toFixed(1)} ${a[1].toFixed(1)}A${r} ${r} 0 ${to - from > 6 ? 1 : 0} 1 ${b[0].toFixed(1)} ${b[1].toFixed(1)}`; };
  svg.add('path', { d: arc(0, NIGHT, HAND), class: 'grid', style: 'stroke-width:10' });
  const warm = svg.add('path', { class: 'c', style: 'stroke-width:10' }), cold = svg.add('path', { class: 'a', style: 'stroke-width:10' });
  svg.add('circle', { cx: CX, cy: CY, r: DISH + 6, class: 'f', style: mix(8) });
  for (let h = 0; h <= NIGHT; h++) { const [x, y] = at(h, 117); svg.add('text', { x, y: y + 5, class: 'middle' }, (h + 9) % 12 + 1); }
  svg.add('path', { d: arc(0, NIGHT, RIM), class: 'a dashed' });
  const cells = svg.add('path', { class: 'd solid plain' });
  const hand = svg.add('path', { style: 'stroke:var(--text);stroke-width:3' });
  const grip = [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })];
  const flake = svg.group();
  flake.add('circle', { r: 14, class: 'a halo' });
  flake.add('circle', { r: 11, class: 'a solid', style: 'stroke:var(--card);stroke-width:2' });
  flake.add('path', { d: 'M0 -7V7M-6 -3.5L6 3.5M-6 3.5L6 -3.5', style: 'stroke:var(--card);stroke-width:2' });
  const each = [[8, 18], [8, 34]].map(([x, y]) => svg.add('text', { x, y }));

  function draw() {
    const n = count(), level = n <= BLOCK ? 0 : n <= BLOCK ** 2 ? 1 : 2, dots = Math.min(BLOCK, Math.floor(n / BLOCK ** level)), gap = limit(DISH * 1.72 / Math.sqrt(dots), 3.8, 17);
    // Each next one lies a little further out, a golden angle on: that packs them evenly at any number.
    let d = '';
    for (let i = 0; i < dots; i++) {
      const r = gap * 0.56 * Math.sqrt(i + (dots > 1 ? 0.4 : 0)), a = i * 2.39996, x = CX + r * Math.cos(a), y = CY + r * Math.sin(a);
      if (level) { const s = gap * 0.42; d += `M${(x - s).toFixed(1)} ${y.toFixed(1)}a${s} ${s} 0 1 0 ${2 * s} 0a${s} ${s} 0 1 0 ${-2 * s} 0`; } else {
        // A rod, turned its own way.
        const t = i * 1.7, l = gap * 0.24, w = gap * 0.2, [u, v] = [Math.cos(t), Math.sin(t)], p = (k, s) => `${(x + u * k * l - v * s * w).toFixed(1)} ${(y + v * k * l + u * s * w).toFixed(1)}`, turn = `A${w} ${w} 0 0 0 `;
        d += `M${p(-1, -1)}L${p(1, -1)}${turn.replace('0 0 0', '0 0 1')}${p(1, 1)}L${p(-1, 1)}${turn.replace('0 0 0', '0 0 1')}${p(-1, -1)}Z`;
      }
    }
    svg.set(cells, { d });
    svg.set(warm, { d: arc(0, Math.min(now, fridge), HAND) });
    svg.set(cold, { d: arc(fridge, now, HAND) });
    const tip = at(now, HAND), from = at(now, DISH + 6), mark = at(fridge, RIM);
    svg.set(hand, { d: `M${from}L${tip}` });
    for (const c of grip) svg.set(c, { cx: tip[0], cy: tip[1] });
    svg.set(flake.root, { transform: `translate(${mark[0]} ${mark[1]})` });
    svg.set(each[0], {}, 'each dot:');
    svg.set(each[1], {}, ['1 bacterium', '1024 of them', 'a million'][level]);
  }
  stage.drawn(draw);
  stage.numbers(() => `**${clock(now)}** | ${fridge < NIGHT ? `in the [a:fridge] from ${clock(fridge)}` : 'in the warm all night'} | [d:bacteria]: **${words(count())}**`);
  /** The hour under a finger, or the old one when it goes across the part of the clock that isn't in this night. */
  const hour = (x, y, old) => {
    let h = (Math.atan2(x - CX, CY - y) / TAU * 12 + 14) % 12;
    if (h > NIGHT) h = h > NIGHT + 1 ? 0 : NIGHT;
    return Math.abs(h - old) > 5 ? old : snap(h, STEP);
  };
  const axis = (label, get, set, min) => ({ label, min, max: NIGHT, step: STEP, get, set: (v) => set(limit(snap(v, STEP), min, NIGHT)), say: () => clock(get()) });
  const setNow = (v) => { now = v; }, setFridge = (v) => { fridge = v; };
  stage.handle({ at: () => at(now, HAND), to: (x, y) => setNow(hour(x, y, now)), axes: [axis('The time', () => now, setNow, 0)] });
  stage.handle({ at: () => at(fridge, RIM), to: (x, y) => setFridge(hour(x, y, fridge)), axes: [axis('Into the fridge at', () => fridge, setFridge, 0)] });
  const go = (n, f) => () => { [now, fridge] = [n, f]; stage.update(); };
  return {
    checks: { thousand: () => count() >= 1000, million: () => count() >= 1e6, cold: () => now >= NIGHT - 0.01 && fridge > 0 && count() < 1000 },
    solve: { thousand: go(10 * STEP, NIGHT), million: go(20 * STEP, NIGHT), cold: go(NIGHT, 7 * STEP) },
  };
});
