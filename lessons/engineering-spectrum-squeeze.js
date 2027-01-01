// A pulse and its spectrum, both to be pulled: the corner of the pulse, and the point one over its width on the frequency axis.
visual('engineering-spectrum-squeeze', (stage) => {
  // Times in ms, frequencies in kHz, heights in V. Both shapes have the area width times height.
  let wide = 1, high = 1, bell = 0;
  const pulse = (t) => high * (bell ? Math.exp(-Math.PI * (t / wide) ** 2) : Math.abs(t) <= wide / 2 ? 1 : 0);
  const spectrum = (f) => { const x = f * wide; return high * wide * (bell ? Math.exp(-Math.PI * x * x) : x ? Math.sin(Math.PI * x) / (Math.PI * x) : 1); };

  const svg = stage.svg(360, 318, 'Above a pulse over time, below its spectrum over positive and negative frequencies');
  const time = stage.plot({ svg, x: [-1.25, 1.25], y: [0, 4.5], box: [14, 8, 346, 122], xStep: 0.5, yStep: 1, numbers: false });
  for (const v of [-1, -0.5, 0, 0.5, 1]) svg.add('text', { x: time.X(v), y: 138, class: 'middle' }, v === 1 ? '1 ms' : say(v));
  for (const v of [1, 2, 3, 4]) svg.add('text', { x: 14, y: time.Y(v) + 4 }, `${v} V`);
  const freq = stage.plot({ svg, x: [-4.4, 4.4], y: [-0.5, 2.15], box: [14, 162, 346, 292], xStep: 1, yStep: 1, numbers: false });
  for (const v of [-4, -2, 0, 2, 4]) svg.add('text', { x: freq.X(v), y: 310, class: 'middle' }, v === 4 ? '4 kHz' : say(v));
  for (const v of [1, 2]) svg.add('text', { x: 14, y: freq.Y(v) + 4 }, v);
  const frame = time.inside.add('path', { class: 'f dashed' }), fill = time.inside.add('path', { class: 'a area bold' });
  const under = freq.area(spectrum, -4.4, 4.4, 'e area plain'), curve = freq.curve(spectrum, 'e bold');
  const at = [() => [time.X(wide / 2), time.Y(high)], () => [freq.X(1 / wide), freq.Y(0)]];
  const grips = ['a', 'b'].map((c) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]);

  stage.drawn(() => {
    const [l, r] = [time.X(-wide / 2), time.X(wide / 2)], y = time.Y(high), y0 = time.Y(0);
    let d = `M${l} ${y0}V${y}H${r}V${y0}Z`;
    svg.set(frame, { d });
    svg.show(frame, bell);
    if (bell) { d = `M${time.X(-1.5)} ${y0}`; for (let k = 0; k <= 144; k++) { const t = -1.5 + k / 48; // past both ends, where it is cut off
      d += `L${time.X(t).toFixed(1)} ${time.Y(pulse(t)).toFixed(1)}`; } d += `V${y0}Z`; }
    svg.set(fill, { d });
    under.redo(spectrum, -4.4, 4.4);
    curve.redo(spectrum);
    grips.forEach((g, i) => { for (const e of g) svg.set(e, { cx: at[i]()[0], cy: at[i]()[1] }); });
  });
  stage.numbers(() => `[a:Width] ${say(wide)} ms | area ${is(wide * high)} V · ms | [b:1 over width] ${is(1 / wide)} kHz`);
  // The area stays at 2 at most, so that the spectrum fits.
  const lift = (v) => { high = round(Math.min(snap(limit(v, 0.5, 4), 0.1), Math.floor(20 / wide + 1e-9) / 10), 1); };
  const widen = (v) => { wide = snap(limit(v, 0.25, 2), 0.05); lift(high); };
  stage.handle({
    at: at[0], to: (x, y) => { widen(time.xAt(x) * 2); lift(time.yAt(y)); },
    axes: [{ label: 'Width of the pulse', min: 0.25, max: 2, step: 0.05, get: () => wide, set: widen, say: (v) => `${say(v)} ms` }, { label: 'Height of the pulse', min: 0.5, max: 4, step: 0.1, get: () => high, set: lift, say: (v) => `${say(v, 1)} V` }],
  });
  stage.handle({ at: at[1], way: 'sideways', to: (x) => widen(1 / Math.max(0.3, freq.xAt(x))), axes: [{ label: 'One over the width', min: 0.5, max: 4, step: 0.25, get: () => 1 / wide, set: (v) => widen(1 / v), say: (v) => `${say(v)} kHz` }] });
  stage.choice({ label: 'Shape of the pulse', options: ['Box', 'Bell'], get: () => bell, set: (v) => { bell = v; } });
  const put = (w, h, b) => () => { bell = b; widen(w); lift(h); stage.update(); };
  return {
    checks: { half: () => !stage.held && !bell && wide === 0.5, push: () => !stage.held && !bell && wide === 0.25 && high > 3.95, bell: () => !stage.held && bell === 1 && wide >= 1.9 },
    solve: { half: put(0.5, 1, 0), push: put(0.25, 4, 0), bell: put(2, 1, 1) },
    test: { spectrum },
  };
});
