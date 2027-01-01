// A spark beside two wires. A finger brings it nearer and pulls the wires apart: each wire catches noise by its distance, and the receiver takes the difference.
visual('computers-bus-two-wires', (stage) => {
  const BITS = [1, 0, 0, 1, 1, 0, 1, 0], CATCH = 14, VOLT = 0.5; // a wire at d mm catches CATCH / d volts at most
  let near = 40, gap = 2; // mm: from the spark to wire A, and from A to B
  /** The noise over time, in bits: bursts that swing and fade. Its largest value is about 1. */
  const noise = (t) => [[0.9, 1], [2.25, 1], [4.3, -1], [6.3, -1]].reduce((n, [at, s]) => n + (t < at ? 0 : s * 1.25 * Math.exp(-(t - at) * 1.5) * Math.sin((t - at) * 6.3)), 0);
  const onA = () => CATCH / near, onB = () => CATCH / (near + gap), sign = (t) => (BITS[limit(Math.floor(t), 0, 7)] ? 1 : -1);
  const a = (t) => sign(t) * VOLT + noise(t) * onA(), b = (t) => -sign(t) * VOLT + noise(t) * onB(), both = (t) => a(t) - b(t);
  const read = (f) => BITS.map((_, i) => Number(f(i + 0.5) > 0)), wrong = (f) => read(f).filter((v, i) => v !== BITS[i]).length;

  const W = 360, H = 326, MM = 1.5, SPARK = 18, AX = 64, BX = 268, T0 = 40, T = 38, wireA = () => SPARK + near * MM, wireB = () => wireA() + gap * MM;
  const svg = stage.svg(W, H, 'A spark beside two wires, the voltages on both, and their difference'), g = svg.group();
  const X = (t) => T0 + t * T;
  const trace = (f, mid, scale, most, c) => {
    let d = '';
    for (let k = 0; k <= 320; k++) { const t = Math.min(7.9999, k / 40); d += `${k ? 'L' : 'M'}${round(X(t), 1)} ${round(mid - limit(f(t), -most, most) * scale, 1)}`; }
    g.add('path', { d, class: `${c} bold`, style: 'fill:none;stroke-width:2' });
  };
  const bits = (f, y) => read(f).forEach((v, i) => g.add('text', { x: X(i + 0.5), y, class: `middle strong ${v === BITS[i] ? '' : 'c'}` }, v));
  stage.drawn(() => {
    g.clear();
    const ya = wireA(), yb = wireB();
    for (let r = 1; r <= 3; r++) g.add('circle', { cx: 180, cy: SPARK, r: 8 + r * 7, class: 'c', style: `fill:none;stroke-opacity:${0.7 - r * 0.17}` });
    g.add('path', { d: `M183 ${SPARK - 11}l-9 12h6l-3 10 9 -12h-6z`, class: 'c solid' });
    g.add('path', { d: `M8 ${ya}H352`, class: 'a bold' });
    g.add('path', { d: `M8 ${yb}H352`, class: 'b bold' });
    g.add('text', { x: 8, y: ya - 7, class: 'a strong' }, 'A');
    g.add('text', { x: 346, y: yb + 15, class: 'b strong end' }, 'B');
    for (const [x, y, c] of [[AX, ya, 'a'], [BX, yb, 'b']]) { g.add('circle', { cx: x, cy: y, r: 14, class: `${c} halo` }); g.add('circle', { cx: x, cy: y, r: 8, class: `${c} grip` }); }
    g.add('text', { x: 4, y: 156, class: 'strong' }, 'Wire A alone');
    g.add('path', { d: `M${T0} 196H${X(8)}`, class: 'f dashed' });
    for (let i = 0; i <= 8; i++) g.add('path', { d: `M${X(i)} 164V228M${X(i)} 254V302`, class: 'grid' });
    trace(a, 196, 14, 2.2, 'a');
    bits(a, 156 + 88);
    g.add('text', { x: 4, y: 200 }, '0 V');
    g.add('path', { d: `M${T0} 280H${X(8)}`, class: 'f dashed' });
    trace(both, 280, 9, 2.6, 'e');
    bits(both, 321);
    g.add('text', { x: 4, y: 284 }, 'A−B');
  });
  const tell = (f) => { const n = wrong(f); return n ? `[c:${n} of 8 wrong]` : '**all right**'; };
  stage.numbers(() => `A alone: ${tell(a)} | A − B: ${tell(both)}`);
  const setNear = (v) => { near = limit(Math.round(v), 6, 48); gap = Math.min(gap, 74 - near); }, setGap = (v) => { gap = limit(Math.round(v), 2, Math.min(40, 74 - near)); }, mm = (v) => `${say(v, 0)} mm`;
  stage.handle({ at: () => [AX, wireA()], to: (x, y) => setNear((y - SPARK) / MM), way: 'upright', axes: [{ label: 'From the spark to wire A', min: 6, max: 48, step: 1, get: () => near, set: setNear, say: mm }] });
  stage.handle({ at: () => [BX, wireB()], to: (x, y) => setGap((y - wireA()) / MM), way: 'upright', axes: [{ label: 'From wire A to wire B', min: 2, max: 40, step: 1, get: () => gap, set: setGap, say: mm }] });
  const go = (n, d) => () => { [near, gap] = [n, d]; stage.update(); };
  return {
    checks: { alone: () => !stage.held && wrong(a) > 0 && !wrong(both), apart: () => !stage.held && wrong(both) > 0, close: () => !stage.held && near <= 8 && wrong(a) > 0 && !wrong(both) },
    solve: { alone: go(10, 2), apart: go(10, 40), close: go(6, 2) },
  };
});
