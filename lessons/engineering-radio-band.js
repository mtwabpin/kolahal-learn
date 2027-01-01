// A band with three other stations. The finger pulls the carrier, and the voice lies to both sides of it, or to one. Above, the wave that is sent, made of the same lines.
visual('engineering-radio-band', (stage) => {
  // Frequencies in kHz. The voice is eight tones up to 4 kHz, with fixed starts.
  const TOP = 4, VOICE = [0.5, 0.9, 1, 0.75, 0.55, 0.5, 0.35, 0.25].map((a, k) => ({ f: (k + 1) / 2, a, start: [0.3, 2.1, 4.4, 1.2, 5.3, 3.1, 0.9, 2.7][k] })), OTHERS = [12, 32, 47];
  let carrier = 29, one = 0;
  const ALL = VOICE.reduce((s, v) => s + v.a, 0) * 0.62;
  const voice = (t) => VOICE.reduce((s, v) => s + v.a * Math.cos(TAU * v.f * t + v.start), 0) / ALL; // within −1 to 1, t in ms
  const sent = (t) => (one ? VOICE.reduce((s, v) => s + v.a * Math.cos(TAU * (carrier + v.f) * t + v.start), 0) / ALL : (1 + voice(t)) / 2 * Math.cos(TAU * carrier * t));
  const range = () => [carrier - (one ? 0 : TOP), carrier + TOP];
  const hit = () => OTHERS.filter((c) => range()[0] < c + TOP - 1e-9 && range()[1] > c - TOP + 1e-9);

  const svg = stage.svg(360, 316, 'Above the wave that is sent. Below a band of frequencies with three stations and your own');
  const X = (f) => 18 + f * 5.8, Y = 250, MID = 50;
  svg.add('path', { d: `M18 ${MID}H342`, class: 'grid' });
  const wave = svg.add('path', { class: 'e' }), hull = svg.add('path', { class: 'd bold' });
  svg.add('text', { x: 342, y: 108, class: 'end' }, '1 ms of the wave');
  OTHERS.forEach((c, i) => {
    svg.add('path', { d: `M${X(c - 4)} ${Y}L${X(c - 1)} ${Y - 60}L${X(c)} ${Y - 34}L${X(c + 1)} ${Y - 60}L${X(c + 4)} ${Y}Z`, class: 'f area' });
    svg.add('path', { d: `M${X(c)} ${Y}V${Y - 84}`, class: 'f bold' });
    svg.add('text', { x: X(c), y: Y - 94, class: 'middle' }, 'ABC'[i]);
  });
  const clash = OTHERS.map(() => svg.add('rect', { y: Y - 88, height: 88, class: 'c area plain' }));
  const home = svg.add('path', { d: VOICE.map((v) => `M${X(v.f)} ${Y}v${-v.a * 56}`).join(''), class: 'd bold' });
  const low = svg.add('path', { class: 'd bold' }), high = svg.add('path', { class: 'd bold' }), tall = svg.add('path', { class: 'e heavy' }), stem = svg.add('path', { class: 'e dashed' });
  svg.add('path', { d: `M18 ${Y}H346`, class: 'axis' });
  for (const f of [0, 10, 20, 30, 40, 50]) { svg.add('path', { d: `M${X(f)} ${Y}v4`, class: 'axis' }); svg.add('text', { x: X(f), y: Y + 18, class: 'middle' }, f === 50 ? '50 kHz' : f); }
  const grips = [svg.add('circle', { r: 14, cy: 294, class: 'e halo' }), svg.add('circle', { r: 8, cy: 294, class: 'e grip' })];

  stage.drawn(() => {
    const list = (f) => Array.from({ length: 1297 }, (_, k) => `${k ? 'L' : 'M'}${round(18 + k / 4, 2)} ${(MID - 38 * f(k / 1296)).toFixed(1)}`).join('');
    svg.set(wave, { d: list(sent) });
    svg.show(hull, !one);
    svg.set(hull, { d: Array.from({ length: 82 }, (_, k) => `${k ? 'L' : 'M'}${18 + k * 4} ${(MID - 19 * (1 + voice(k / 81))).toFixed(1)}`).join('') });
    const at = (f, a) => `M${round(X(Math.abs(f)), 1)} ${Y}v${round(-a * 56, 1)}`;
    svg.set(low, { d: one ? '' : VOICE.map((v) => at(carrier - v.f, v.a)).join(''), class: carrier < TOP ? 'c bold' : 'd bold' });
    svg.set(high, { d: VOICE.map((v) => at(carrier + v.f, v.a)).join('') });
    svg.show(home, range()[0] >= TOP + 1);
    svg.set(tall, { d: one ? '' : `M${X(carrier)} ${Y}V${Y - 80}` });
    svg.set(stem, { d: `M${X(carrier)} ${Y + 4}V286` });
    const [a, b] = range();
    OTHERS.forEach((c, i) => { const from = Math.max(a, c - 4), to = Math.min(b, c + 4); svg.show(clash[i], to > from); svg.set(clash[i], { x: X(from), width: Math.max(0, (to - from) * 5.8) }); });
    for (const g of grips) svg.set(g, { cx: X(carrier) });
  });
  stage.numbers(() => `[e:Carrier] ${say(carrier)} kHz | [d:your station] ${say(Math.max(0, range()[0]))} to ${say(range()[1])} kHz`);
  const set = (v) => { carrier = snap(limit(v, 1, 52), 0.5); };
  stage.handle({ at: () => [X(carrier), 294], way: 'sideways', to: (x) => set((x - 18) / 5.8), axes: [{ label: 'Carrier', min: 1, max: 52, step: 0.5, get: () => carrier, set, say: (v) => `${say(v)} kHz` }] });
  stage.choice({ label: 'What is sent', options: ['Both sides', 'One side'], get: () => one, set: (v) => { one = v; } });
  const put = (f, k) => () => { one = k; set(f); stage.update(); }, free = () => !stage.held && !hit().length;
  return {
    checks: { gap: () => free() && !one && carrier > 16 && carrier < 28, narrow: () => free() && one === 1 && carrier > 32 && carrier < 43, folded: () => !stage.held && !one && carrier <= 3 },
    solve: { gap: put(22, 0), narrow: put(37.5, 1), folded: put(2.5, 0) },
  };
});
