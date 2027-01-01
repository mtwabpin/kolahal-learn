// Light through a fingertip. With each heartbeat the small arteries hold more blood, and a little less light gets through. Two lines are pulled along the curve, and with two colors the oxygen shows.
visual('physics-inside-pulse', (stage) => {
  const W = 360, H = 315, L = 16, R = 346, LONG = 3, BEAT = 0.8, UNIT = (R - L) / LONG, GAP = 0.56, TOP = 158, LOW = 262, KNOB = 283; // seconds, and units for each second
  const RED = { full: 319.6, empty: 3226.56 }, INFRA = { full: 1214, empty: 693.44 }; // how strongly blood with and without oxygen takes up 660 nm and 940 nm
  let a = 0.9, b = 2.2, two = false, oxygen = 97;
  /** How full the arteries are, 0 to 1: a fast rise, a slower fall with a small second wave. */
  const hill = (t, m, w) => Math.exp(-(((t - m) / w) ** 2) / 2);
  const raw = (s) => { let v = 0; for (const k of [-1, 0, 1]) { const t = s + k; v += hill(t, 0.27, t < 0.27 ? 0.075 : 0.13) + 0.42 * hill(t, 0.56, 0.12); } return v; };
  const list = Array.from({ length: 200 }, (_, i) => raw(i / 200)), least = Math.min(...list), most = Math.max(...list), crest = list.indexOf(most) / 200 * BEAT;
  const full = (t) => (raw(((t / BEAT) % 1 + 1) % 1) - least) / (most - least);
  const takes = (c) => (c.full * oxygen + c.empty * (100 - oxygen)) / 100;
  /** The share of the light that is left, against the moment when the arteries are emptiest. The dip of infrared with much oxygen is set to 2%. */
  const light = (t, c) => Math.exp(-0.02 * full(t) * (two ? takes(c) / 1214 : 1)), dip = (c) => 1 - light(crest, c);
  const X = (t) => L + t * UNIT, deep = () => Math.max(0.02, two ? Math.max(dip(RED), dip(INFRA)) : 0), Y = (v) => TOP + 12 + (1 - v) / deep() * (LOW - TOP - 24);
  const put = (which, t) => { if (which) b = limit(t, a + GAP, LONG); else a = limit(t, 0, b - GAP); };
  const near = (t) => { const s = ((t - crest) / BEAT) % 1; return Math.min(Math.abs(s), Math.abs(1 - Math.abs(s))) * BEAT; };

  const svg = stage.svg(W, H, 'A fingertip between a lamp and a light sensor, and below a curve of the light that gets through, with two lines to pull');
  const beam = svg.add('path', { class: 'plain' });
  svg.add('path', { d: 'M20 52H196C232 52 248 66 248 84S232 116 196 116H20', class: 'c area' });
  svg.add('path', { d: 'M196 53C226 54 244 62 247 78L214 66Z', class: 'f area' });
  svg.add('path', { d: 'M20 76H168C186 76 186 92 168 92H20', class: 'f area', style: 'fill-opacity:.35' });
  const tubes = [64, 104].map((y) => ({ y, e: svg.add('path', { class: 'c solid plain' }) }));
  svg.add('rect', { x: 186, y: 18, width: 34, height: 18, rx: 5, class: 'b solid plain' }); svg.add('text', { x: 178, y: 32, class: 'end' }, 'lamp');
  svg.add('rect', { x: 182, y: 126, width: 42, height: 12, rx: 3, class: 'a solid plain' }); svg.add('text', { x: 174, y: 137, class: 'end' }, 'sensor');
  svg.add('text', { x: 28, y: 88 }, 'bone');
  const note = ['at line 1', '', ''].map((t, i) => svg.add('text', { x: 262, y: 66 + i * 18, class: i ? 'strong' : '' }, t));
  svg.add('rect', { x: L, y: TOP, width: R - L, height: LOW - TOP, rx: 8, class: 'f area plain', style: 'fill-opacity:.12' });
  svg.add('text', { x: L, y: TOP - 5 }, 'light that gets through');
  for (const s of [0, 1, 2, 3]) svg.add('text', { x: X(s), y: 309, class: s === 3 ? 'end' : s ? 'middle' : '' }, s ? `${s} s` : '0');
  const curves = [svg.add('path', { class: 'a heavy', style: 'fill:none' }), svg.add('path', { class: 'c bold', style: 'fill:none' })];
  const names = [svg.add('text', { class: 'a strong end' }, 'infrared'), svg.add('text', { class: 'c strong end' }, 'red')];
  const lines = ['d', 'e'].map((c, i) => ({ line: svg.add('line', { y1: TOP, y2: KNOB - 9, class: `${c} bold` }), halo: svg.add('circle', { cy: KNOB, r: 15, class: `${c} halo` }), grip: svg.add('circle', { cy: KNOB, r: 10, class: `${c} grip` }), text: svg.add('text', { y: TOP + 13, class: `${c} strong` }, `${i + 1}`) }));
  const path = (c) => { let d = ''; for (let k = 0; k <= 240; k++) d += `${k ? 'L' : 'M'}${round(X(k / 80), 1)} ${round(Y(light(k / 80, c)), 1)}`; return d; };
  stage.drawn(() => {
    const now = full(a), half = 2.5 + 5 * now;
    for (const { y, e } of tubes) svg.set(e, { d: `M20 ${y - half}H205C222 ${y - half} 222 ${y + half} 205 ${y + half}H20Z` });
    svg.set(beam, { d: `M190 36H216L${209 + 6 * (1 - now)} 126H${197 - 6 * (1 - now)}Z`, class: 'b solid plain', style: `fill-opacity:${round(0.75 - 0.45 * now, 2)}` });
    svg.set(note[1], {}, now > 0.9 ? 'most blood' : now < 0.1 ? 'least blood' : `blood ${Math.round(now * 100)}%`);
    svg.set(note[2], {}, `light ${(light(a, INFRA) * 100).toFixed(1)}%`);
    svg.set(curves[0], { d: path(INFRA) }); svg.show(curves[1], two);
    if (two) svg.set(curves[1], { d: path(RED) });
    names.forEach((n, i) => { svg.show(n, two); svg.set(n, { x: R - (i ? 0 : 34), y: TOP - 5 }); });
    [a, b].forEach((t, i) => { const l = lines[i]; svg.set(l.line, { x1: X(t), x2: X(t) }); svg.set(l.halo, { cx: X(t) }); svg.set(l.grip, { cx: X(t) }); svg.set(l.text, { x: X(t) + (t > 2.9 ? -12 : 5) }); });
  });
  stage.numbers(() => (two ? `red dips by **${(dip(RED) * 100).toFixed(1)}%** | infrared by **${(dip(INFRA) * 100).toFixed(1)}%**` : `from 1 to 2: **${(b - a).toFixed(2)} s** | 60 ÷ ${(b - a).toFixed(2)} = **${Math.round(60 / round(b - a, 2))} a minute**`));
  [[() => a, 0], [() => b, 1]].forEach(([get, i]) => stage.handle({ at: () => [X(get()), KNOB], to: (x) => put(i, round((x - L) / UNIT, 2)), way: 'sideways', axes: [{ label: `Line ${i + 1} in seconds`, min: 0, max: LONG, step: 0.02, get, set: (v) => put(i, v) }] }));
  stage.choice({ label: 'The lamp', options: ['One color', 'Two colors'], get: () => (two ? 1 : 0), set: (i) => { two = i === 1; } });
  const more = stage.slider({ label: 'Hemoglobin with oxygen', color: 'c', min: 60, max: 100, get: () => oxygen, set: (v) => { oxygen = v; }, say: (v) => `${v}%` });
  stage.again.push(() => more.show(two));
  more.show(two);
  const beat = () => near(a) < 0.045 && Math.abs(b - a - BEAT) < 0.045;
  return {
    checks: { full: () => !stage.held && near(a) < 0.045, beat: () => !stage.held && beat(), equal: () => !stage.held && two && Math.abs(takes(RED) / takes(INFRA) - 1) < 0.05 },
    solve: { full: () => { a = round(crest + BEAT, 2); if (b < a + GAP) b = a + GAP; stage.update(); }, beat: () => { a = round(crest + BEAT, 2); b = round(a + BEAT, 2); stage.update(); }, equal: () => { two = true; oxygen = 74; stage.update(); } },
  };
});
