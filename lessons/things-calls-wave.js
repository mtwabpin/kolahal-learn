// A voice, the radio wave that carries it, and what a radio at the other end makes of it. A finger shapes the voice, by points on its curve. Everything is calculated from the one before.
visual('things-calls-wave', (stage) => {
  // The wave has WAVES full swings in the picture. AM: its height goes with the voice. FM: how often it swings goes with the voice, by up to DEEP more or fewer.
  const N = 680, WAVES = 26, DEEP = 16, HIGH = 0.75;
  const voice = [0.2, -0.5, 0.4, -0.3, 0.1];
  let fm = false, crackle = 0;
  /** The voice between its points, from −1 to 1: smooth, and never over a point. */
  function at(u) {
    const all = [0, ...voice, 0], p = limit(u, 0, 0.99999) * 6, k = Math.floor(p), t = p - k;
    return all[k] + (all[k + 1] - all[k]) * t * t * (3 - 2 * t);
  }
  // What a storm or a motor adds on the way: waves near to ours, each at a chance height and moment. The same each time.
  const noise = [[-11, 0.3], [-9.3, 4.1], [-7.1, 1.7], [-5.2, 5.5], [-3.4, 2.9], [3.1, 0.9], [4.7, 3.6], [6.6, 5.1], [8.9, 2.2], [11.3, 4.6]].map(([f, p], i) => [f, p, 0.7 + (i * 7 % 5) * 0.15]);
  function signal() {
    const list = [];
    let phase = 0;
    for (let i = 0; i <= N; i++) {
      const u = i / N, v = at(u), size = fm ? 0.62 : (1 + HIGH * v) / (1 + HIGH), k = crackle / 10 * 0.07;
      if (i) phase += TAU * (fm ? DEEP * v : 0) / N;
      // As an arrow that turns with the carrier: how long it is, and how far it is ahead.
      let [a, b] = [size * Math.cos(phase), size * Math.sin(phase)];
      for (const [f, p, s] of noise) { a += k * s * Math.cos(TAU * f * u + p); b += k * s * Math.sin(TAU * f * u + p); }
      list.push([a, b]);
    }
    return list;
  }
  /** What the radio hears: the height of the wave for AM, how quickly it swings for FM. Then it smooths out what is faster than a voice. */
  function heard(list) {
    const raw = list.map(([a, b], i) => {
      if (!fm) return (Math.hypot(a, b) * (1 + HIGH) - 1) / HIGH;
      const [c, d] = list[Math.max(0, i - 1)];
      return Math.atan2(b * c - a * d, a * c + b * d) * N / TAU / DEEP;
    });
    const wide = 17;
    return raw.map((_, i) => { let s = 0, w = 0; for (let k = -wide; k <= wide; k++) { const g = Math.exp(-4.5 * (k / wide) ** 2), v = raw[limit(i + k, 1, N)]; s += g * v; w += g; } return s / w; });
  }

  const W = 360, H = 318, L = 10, R = 350, X = (u) => L + u * (R - L), rows = [[62, 34], [168, 34], [272, 34]];
  const svg = stage.svg(W, H, 'Three curves one under the other: the voice, the wave in the air, and what the radio makes of it');
  ['the voice', 'the wave in the air', 'what the radio plays'].forEach((t, i) => svg.add('text', { x: L, y: rows[i][0] - rows[i][1] - 14, class: `${'bea'[i]} strong` }, t));
  for (const [y] of rows) svg.add('path', { d: `M${L} ${y}H${R}`, class: 'grid' });
  const spoken = svg.add('path', { class: 'b bold' }), hull = svg.add('path', { class: 'b dashed' }), air = svg.add('path', { class: 'e', style: 'stroke-width:1.8' });
  const wanted = svg.add('path', { class: 'b dashed' }), played = svg.add('path', { class: 'a bold' });
  const PX = (i) => X((i + 1) / 6), grips = voice.map(() => [svg.add('circle', { r: 14, class: 'b halo' }), svg.add('circle', { r: 8, class: 'b grip' })]);
  const path = (f, [y, h], n = 120) => Array.from({ length: n + 1 }, (_, i) => `${i ? 'L' : 'M'}${round(X(i / n), 1)} ${round(y - h * limit(f(i / n, i), -1.25, 1.25), 1)}`).join('');
  let wrong = 0;
  function draw() {
    const list = signal(), out = heard(list);
    svg.set(spoken, { d: path(at, rows[0]) });
    svg.set(air, { d: path((u, i) => { const [a, b] = list[i]; return a * Math.cos(TAU * WAVES * u) - b * Math.sin(TAU * WAVES * u); }, rows[1], N) });
    const top = (s) => path((u) => s * (1 + HIGH * at(u)) / (1 + HIGH), rows[1], 90);
    svg.set(hull, { d: fm ? '' : top(1) + top(-1) });
    svg.set(wanted, { d: path(at, rows[2]) });
    svg.set(played, { d: path((u) => out[Math.round(u * N)], rows[2], 170) });
    grips.forEach((g, i) => { for (const e of g) svg.set(e, { cx: PX(i), cy: rows[0][0] - rows[0][1] * voice[i] }); });
    let sum = 0;
    for (let i = 20; i < N - 20; i++) sum += (out[i] - at(i / N)) ** 2;
    wrong = Math.sqrt(sum / (N - 40));
  }
  stage.drawn(draw);
  voice.forEach((_, i) => {
    const set = (v) => { voice[i] = limit(snap(v, 0.1), -1, 1); };
    stage.handle({ at: () => [PX(i), rows[0][0] - rows[0][1] * voice[i]], way: 'upright', to: (_x, y) => set((rows[0][0] - y) / rows[0][1]), axes: [{ label: `Point ${i + 1} of the voice`, min: -1, max: 1, step: 0.1, get: () => voice[i], set }] });
  });
  stage.numbers(() => `${fm ? 'FM: [b:voice] in [e:how often] it swings' : 'AM: [b:voice] in [e:how high] it swings'} | off by ${say(wrong * 100, 0)}%`);
  stage.choice({ label: 'How the wave carries the voice', options: ['AM', 'FM'], get: () => (fm ? 1 : 0), set: (v) => { fm = v === 1; } });
  stage.slider({ label: 'Crackle on the way', color: 'c', min: 0, max: 10, step: 1, get: () => crackle, set: (v) => { crackle = v; } });
  const put = (f, c, v) => () => { fm = f; crackle = c; if (v !== undefined) voice[2] = v; stage.update(); };
  return {
    checks: { loud: () => !fm && voice.some((v) => v >= 0.9), crackle: () => !fm && crackle >= 8, clean: () => fm && crackle >= 8 },
    solve: { loud: put(false, 0, 1), crackle: put(false, 9), clean: put(true, 9) },
  };
});
