// The right wing of a pigeon from above, with its bones and its large feathers. A finger pulls the wrist: elbow and wrist bend together, the feathers slide over
// each other like a fan, and the area of the wing says how slowly the bird can glide.
visual('biology-birds-wing', (stage) => {
  // A pigeon of 0.4 kg, 0.06 square meters with both wings spread, and a lift coefficient of 1.3: rounded values.
  const W = 360, H = 262, MASS = 0.4, FULL = 0.06, LIFT = 1.3, AIR = 1.2, S = [52, 92], ARM = [56, 72, 60];
  let open = 1;

  // ---- The bones and feathers: open is 1 for a spread wing and 0 for a folded one ----

  const mix = (a, b) => b + (a - b) * open, rad = (a) => a / 360 * TAU, go = ([x, y], a, l) => [x + l * Math.cos(rad(a)), y + l * Math.sin(rad(a))];
  /** Shoulder, elbow, wrist, fingertip. The two forearm bones work like a parallel ruler, so the wrist bends as the elbow does. */
  function bones() {
    const e = go(S, mix(28, 74), ARM[0]), w = go(e, mix(-24, -74), ARM[1]), t = go(w, mix(8, 78), ARM[2]);
    return [S, e, w, t];
  }
  const between = (a, b, p) => [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
  function feathers() {
    const [s, e, w, t] = bones(), list = [];
    for (let k = 0; k < 4; k++) list.push({ kind: 'd', at: between(s, e, 0.25 + k * 0.24), a: mix(92 - k * 2, 84 - k), l: 62 + k * 3 });
    for (let k = 0; k < 11; k++) list.push({ kind: 'a', at: between(e, w, 0.04 + k * 0.092), a: mix(86 - k * 0.9, 82 - k * 0.3), l: 76 + k * 0.8 });
    for (let k = 0; k < 10; k++) list.push({ kind: 'e', at: between(w, t, 0.05 + k * 0.105), a: mix(74 - k * 6.4, 80 + k * 0.2), l: 86 + k * 2.6 - (k > 7 ? (k - 7) * 6 : 0) });
    return list;
  }
  function area() {
    const [s, e, w, t] = bones(), edge = [[s[0] - 18, s[1]], s, w, t, ...feathers().reverse().map((f) => go(f.at, f.a, f.l)), [s[0] - 18, s[1] + 70]];
    void e;
    return Math.abs(edge.reduce((sum, p, i) => { const q = edge[(i + 1) % edge.length]; return sum + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
  }
  const whole = area(), part = () => area() / whole;
  /** The slowest glide that still carries the bird, in m/s: lift = half of density times area times speed squared times the coefficient. */
  const slowest = () => Math.sqrt(2 * MASS * 9.81 / (AIR * FULL * part() * LIFT));

  // ---- The drawing ----

  const svg = stage.svg(W, H, 'The wing of a pigeon from above, with its bones and feathers, joined to the body at the left');
  svg.add('path', { d: 'M0 6Q17 8 17 25Q16 38 13 48Q36 58 45 88Q50 124 40 162Q30 200 17 222L22 256H0Z', class: 'f area' });
  svg.add('circle', { cx: 10, cy: 20, r: 2, style: 'fill:var(--text);stroke:none' });
  const vanes = feathers().map(() => { const g = svg.group(); return { vane: g.add('path', {}), quill: g.add('path', { style: 'stroke:var(--card);stroke-width:1.2' }) }; });
  const skin = svg.add('path', { class: 'f area plain' });
  const limbs = [svg.add('path', {}), svg.add('path', {}), svg.add('path', {}), svg.add('path', {})], BONE = 'stroke:var(--text);stroke-width:';
  const joints = [0, 1].map(() => svg.add('circle', { r: 5.5, style: 'fill:var(--card);stroke:var(--text);stroke-width:2.5' }));
  const halo = svg.add('circle', { r: 16, class: 'b halo' }), grip = svg.add('circle', { r: 9, class: 'b grip' });
  const names = [['upper arm', 'd'], ['forearm', 'a'], ['hand', 'e']].map(([t, c]) => svg.add('text', { class: `${c} middle` }, t));
  const speed = svg.add('text', { x: W - 8, y: 22, class: 'strong end' }), says = svg.add('text', { x: W - 8, y: 40, class: 'end' }, 'slowest glide');
  void says;

  function draw() {
    const [s, e, w, t] = bones(), txt = (p) => p.map((v) => v.toFixed(1)).join(' ');
    feathers().forEach((f, i) => {
      const tip = go(f.at, f.a, f.l), n = [-Math.sin(rad(f.a)), Math.cos(rad(f.a))], r = f.kind === 'e' ? 6.4 : 7, side = (p, k) => { const q = between(f.at, tip, p); return txt([q[0] + n[0] * k, q[1] + n[1] * k]); };
      svg.set(vanes[i].vane, { class: `${f.kind} area`, style: 'fill-opacity:.62;stroke-width:1', d: `M${txt(f.at)}C${side(0.25, r)} ${side(0.85, r * 1.25)} ${txt(tip)}C${side(0.9, -r)} ${side(0.25, -r)} ${txt(f.at)}Z` });
      svg.set(vanes[i].quill, { d: `M${txt(f.at)}L${side(0.93, 0)}` });
    });
    svg.set(skin, { d: `M${txt(s)}L${txt(w)}L${txt(e)}Z` });
    const n = [-(w[1] - e[1]) / ARM[1], (w[0] - e[0]) / ARM[1]], off = (p, k) => txt([p[0] + n[0] * k, p[1] + n[1] * k]);
    [`M${txt(s)}L${txt(e)}`, `M${off(e, 3)}Q${off(between(e, w, 0.5), 9)} ${off(w, 3)}`, `M${off(e, -3)}L${off(w, -3)}`, `M${txt(w)}L${txt(t)}`].forEach((d, i) => svg.set(limbs[i], { d, style: BONE + [6, 4.5, 3, 5.5][i] }));
    svg.set(joints[0], { cx: s[0], cy: s[1] });
    svg.set(joints[1], { cx: e[0], cy: e[1] });
    for (const g of [halo, grip]) svg.set(g, { cx: w[0], cy: w[1] });
    // Under the tips of the feathers that each part carries, and over the hand.
    [[s, e, 4, 98], [e, w, 6, 106], [w, t, 10, -14]].forEach(([a, b, x, y], i) => { const m = between(a, b, 0.5); svg.set(names[i], { x: m[0] + x, y: m[1] + y }); svg.show(names[i], open > 0.72); });
    svg.set(speed, {}, `${say(slowest(), 1)} m/s`);
  }
  stage.drawn(draw);
  stage.numbers(() => `Wing **${Math.round(part() * 100)}%** open | [e:10] feathers on the hand, [a:11] on the forearm`);
  const put = (v) => { open = limit(snap(v, 0.02), 0, 1); };
  /** How far the wing is open when the wrist is nearest to the finger. */
  function near(x) { const was = open; let best = was, far = Infinity; for (let k = 0; k <= 50; k++) { open = k / 50; const d = Math.abs(bones()[2][0] - x); if (d < far) [far, best] = [d, open]; } open = was; return best; }
  stage.handle({ at: () => bones()[2], way: 'sideways', to: (x) => put(near(x)), axes: [{ label: 'How far the wing is open', min: 0, max: 1, step: 0.02, get: () => open, set: put, say: (v) => `${Math.round(v * 100)}%` }] });
  const to = (v) => () => { open = v; stage.update(); }, still = (f) => () => !stage.held && f();
  /** The opening at which the slowest glide is nearest to a speed. */
  const at = (v) => { const was = open; let best = 1, far = Infinity; for (let k = 0; k <= 50; k++) { open = k / 50; const d = Math.abs(slowest() - v); if (d < far) [far, best] = [d, open]; } open = was; return best; };
  return {
    checks: { fold: still(() => open <= 0.06), fast: still(() => slowest() >= 11.4 && slowest() <= 12.6), land: still(() => open >= 0.94) },
    solve: { fold: to(0), fast: to(at(12)), land: to(1) },
  };
});
