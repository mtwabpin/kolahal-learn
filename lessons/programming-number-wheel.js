// Below zero in bits: the sixteen patterns of four bits on a wheel. A point is pulled round it, one step for each 1 that is added or taken away.
visual('programming-number-wheel', (stage) => {
  const W = 360, H = 306, CX = 180, CY = 153, R = 100, N = 16, INK = 'stroke:none;fill:var(--text)', MONO = `font-family:var(--mono);font-variant-ligatures:none;${INK}`;
  const STARTS = [0, 5];
  let from = 0, walked = 0; // from: which start. walked: steps from there, below zero the other way round
  const now = () => (STARTS[from] + walked) & (N - 1), bits = (v) => v.toString(2).padStart(4, '0');
  /** Four bits read with a sign: the first place is worth -8 and not 8. */
  const signed = (v) => (v & 7) - (v & 8);
  const angle = (i) => (i / N) * TAU - TAU / 4, on = (i, r = R) => [CX + r * Math.cos(angle(i)), CY + r * Math.sin(angle(i))];
  const set = (v) => { walked = limit(Math.round(v), 1 - N, N - 1); };
  const svg = stage.svg(W, H, 'A wheel with the sixteen patterns of four bits, and inside the number that each of them means');
  const g = svg.group(), text = (x, y, s, c = '', style = null) => g.add('text', { x, y, class: c, style }, s);
  stage.drawn(() => {
    g.clear();
    const at = now();
    g.add('circle', { cx: CX, cy: CY, r: R, class: 'f bold' });
    // Between 7 and -8 the numbers jump.
    const [jx, jy] = on(7.5, R - 36), [kx, ky] = on(7.5, R + 14);
    g.add('path', { d: `M${jx} ${jy}L${kx} ${ky}`, class: 'c dashed bold' });
    if (walked) {
      const [x, y] = on(STARTS[from]), [u, v] = on(at);
      g.add('path', { d: `M${x} ${y}A${R} ${R} 0 ${Math.abs(walked) > 8 ? 1 : 0} ${walked > 0 ? 1 : 0} ${u} ${v}`, class: 'e heavy' });
    }
    for (let i = 0; i < N; i++) {
      const s = signed(i), [x, y] = on(i, R + 30), [u, v] = on(i, R - 23), here = i === at, [p, q] = on(i);
      g.add('circle', { cx: p, cy: q, r: 4, class: `${s < 0 ? 'c' : 'a'} solid` });
      text(x, y + 5, bits(i), 'middle', `${MONO};font-size:${here ? 17 : 14}px;font-weight:${here ? 700 : 400}`);
      text(u, v + 5, say(s), `middle ${s < 0 ? 'c' : 'a'} ${here ? 'strong' : ''}`);
    }
    const [x, y] = on(STARTS[from]);
    g.add('circle', { cx: x, cy: y, r: 8, class: 'e', style: 'fill:var(--card)' });
    const [u, v] = on(at);
    g.add('circle', { cx: u, cy: v, r: 15, class: 'e halo' });
    g.add('circle', { cx: u, cy: v, r: 8, class: 'e grip' });
    text(CX, CY - 12, bits(at), 'middle', `${MONO};font-size:26px;font-weight:700`);
    text(CX, CY + 16, `means ${say(signed(at))}`, `middle strong ${signed(at) < 0 ? 'c' : 'a'}`);
    text(CX, CY + 36, `or ${at}, without sign`, 'middle');
  });
  stage.handle({
    at: () => on(now()),
    to: (x, y) => { const i = (Math.atan2(y - CY, x - CX) + TAU / 4) / TAU * N, by = ((Math.round(i) - now()) % N + N + N / 2) % N - N / 2; if (Math.abs(walked + by) < N) walked += by; },
    axes: [{ label: 'Steps', min: 1 - N, max: N - 1, step: 1, get: () => walked, set, say: (v) => `${say(v)} steps, at ${say(signed(now()))}` }],
  });
  stage.numbers(() => `From ${STARTS[from]}: **${Math.abs(walked)}** ${Math.abs(walked) === 1 ? 'step' : 'steps'} ${walked < 0 ? 'back' : 'on'} | arrived at **${say(signed(now()))}**`);
  stage.choice({ label: 'Start', options: ['Start at 0', 'Start at 5'], get: () => from, set: (i) => { from = i; walked = 0; } });
  const go = (f, w) => () => { [from, walked] = [f, w]; stage.update(); };
  return {
    checks: { back: () => from === 0 && walked === -1, over: () => from === 0 && walked === 8, add: () => from === 1 && walked === 13 },
    solve: { back: go(0, -1), over: go(0, 8), add: go(1, 13) },
  };
});
