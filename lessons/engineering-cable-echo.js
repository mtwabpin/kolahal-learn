// 10 V and 0.2 A arrive at the end of a cable, and the load there wants another ratio. A finger pulls the echo up or down until voltage and current at the end fit the load.
visual('engineering-cable-echo', (stage) => {
  const Z = 50, COMES = 10, LOADS = [0, 50, 150, Infinity], WORDS = ['0 Ω', '50 Ω', '150 Ω', 'Open']; // Ω, V
  let echo = 0, load = 2;
  const need = () => (LOADS[load] === Infinity ? 1 : (LOADS[load] - Z) / (LOADS[load] + Z)) * COMES;
  const volts = () => COMES + echo, amps = () => (COMES - echo) / Z, fits = () => Math.abs(echo - need()) < 0.01; // at the end, V and A

  const W = 360, H = 318, svg = stage.svg(W, H, 'The voltage along a cable and, below it, the current, with an echo that runs back from the end');
  const X0 = 34, BACK = 178, END = 290, V = (v) => 140 - v * 5.6, I = (i) => 298 - i * 280;
  svg.add('text', { x: X0, y: 14, class: 'a' }, 'voltage in V');
  svg.add('text', { x: X0, y: 172, class: 'c' }, 'current in A');
  for (const v of [10, 20]) { svg.add('path', { d: `M${X0} ${V(v)}H${END}`, class: 'grid' }); svg.add('text', { x: X0 - 6, y: V(v) + 5, class: 'end' }, v); }
  for (const i of [0.2, 0.4]) { svg.add('path', { d: `M${X0} ${I(i)}H${END}`, class: 'grid' }); svg.add('text', { x: X0 - 6, y: I(i) + 5, class: 'end' }, i); }
  const both = [svg.add('rect', { x: X0, class: 'a area plain' }), svg.add('rect', { x: X0, class: 'c area plain' })];
  const parts = [svg.add('rect', { x: BACK, width: END - BACK, class: 'b area plain', style: 'fill-opacity:.45' }), svg.add('rect', { x: BACK, width: END - BACK, class: 'b area plain', style: 'fill-opacity:.45' })];
  const lines = [svg.add('path', { class: 'a heavy', style: 'fill:none' }), svg.add('path', { class: 'c heavy', style: 'fill:none' })];
  svg.add('path', { d: `M${X0} ${V(0)}H${END}M${X0} ${I(0)}H${END}`, class: 'axis' });
  svg.add('path', { d: `M${END} 22V${V(0)}M${END} 180V${I(0)}`, class: 'f bold' });
  const go = [svg.arrow('a bold'), svg.arrow('b bold')];
  go[0].to(56, V(3.5), 96, V(3.5), 9);
  const atEnd = [svg.add('text', { x: END + 8, class: 'a strong' }), svg.add('text', { x: END + 8, class: 'c strong' })];
  const halo = svg.add('circle', { cx: 222, r: 14, class: 'b halo' }), grip = svg.add('circle', { cx: 222, r: 8, class: 'b grip' });
  stage.drawn(() => {
    const e = echo, v = [V(COMES), V(volts())], i = [I(COMES / Z), I(amps())];
    svg.set(both[0], { y: v[0], width: END - X0, height: V(0) - v[0] });
    svg.set(both[1], { y: i[0], width: END - X0, height: I(0) - i[0] });
    svg.set(parts[0], { y: Math.min(...v), height: Math.abs(v[0] - v[1]) });
    svg.set(parts[1], { y: Math.min(...i), height: Math.abs(i[0] - i[1]) });
    svg.set(lines[0], { d: `M${X0} ${v[0]}H${BACK}V${v[1]}H${END}` });
    svg.set(lines[1], { d: `M${X0} ${i[0]}H${BACK}V${i[1]}H${END}` });
    if (e) go[1].to(BACK - 6, (v[0] + v[1]) / 2, BACK - 36, (v[0] + v[1]) / 2, 9); else go[1].show(false);
    svg.set(atEnd[0], { y: v[1] + 5 }, `${say(volts(), 0)} V`);
    svg.set(atEnd[1], { y: i[1] + 5 }, `${say(amps(), 2)} A`);
    for (const c of [halo, grip]) svg.set(c, { cy: v[1] });
  });
  const ratio = () => (amps() < 1e-9 ? 'open' : `${exact(volts() / amps(), 0) ? '' : '≈ '}${say(volts() / amps(), 0)} Ω`);
  stage.numbers(() => `[b:echo] ${echo > 0 ? '+' : ''}${say(echo, 0)} V | at the end ${ratio()} | ${fits() ? '[d:fits the load]' : `load ${WORDS[load].toLowerCase().replace('ω', 'Ω')}`}`);
  const set = (v) => { echo = limit(Math.round(v), -COMES, COMES); };
  stage.handle({ at: () => [222, V(volts())], to: (x, y) => set((140 - y) / 5.6 - COMES), way: 'upright', axes: [{ label: 'Voltage of the echo', min: -COMES, max: COMES, step: 1, get: () => echo, set, say: (v) => `${say(v, 0)} V` }] });
  stage.choice({ label: 'Load at the end', options: WORDS, get: () => load, set: (i) => { load = i; } });
  const at = (k) => () => !stage.held && load === k && fits(), solve = (k) => () => { load = k; echo = need(); stage.update(); };
  return { checks: { large: at(2), open: at(3), short: at(0), none: at(1) }, solve: { large: solve(2), open: solve(3), short: solve(0), none: solve(1) } };
});
