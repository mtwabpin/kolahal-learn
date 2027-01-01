// Keeping the body at 37 °C: a finger does what the brain does without being asked. It widens the vessels of the skin, lets sweat out
// and makes the muscles shiver, until as much heat leaves the body as is made in it.
visual('biology-skin-balance', (stage) => {
  const W = 360, H = 322, SKIN = 104, RIGHT = 240;
  const PLACES = [
    { name: 'Room, 24 °C', air: 24, made: 100 }, { name: 'Running, 20 °C', air: 20, made: 600 },
    { name: 'Desert, 42 °C', air: 42, made: 100 }, { name: 'Frost, −10 °C', air: -10, made: 100 },
  ];
  const SWEAT = 800, SHIVER = 300;
  // How wide the vessels are and how hard the muscles shiver, from 0 to 1, and the heat that sweat takes away, in watts.
  let where = 0, wide = 0, sweat = 0, shiver = 0, time = 0;

  // ---- The heat, in watts ----

  /** What the skin gives off without sweat. Below zero: the warm air heats the body. */
  const dry = () => (3 + 11 * wide) * (37 - PLACES[where].air);
  const gains = () => PLACES[where].made + shiver + Math.max(0, -dry());
  const losses = () => Math.max(0, dry()) + sweat;
  const net = () => gains() - losses(), even = () => Math.abs(net()) <= 12;
  /** 70 kg that take 3.5 kJ for each kilogram and degree. */
  const drift = () => net() * 600 / (70 * 3500);

  // ---- The drawing ----

  const svg = stage.svg(W, H, 'A piece of skin cut open, with a blood vessel, a sweat gland and a muscle below, and two columns: heat in and heat out');
  const mix = (part, c = '--c') => `fill:color-mix(in srgb, var(${c}) ${part}%, var(--card))`;
  const waves = Array.from({ length: 12 }, (_, k) => `q5 ${k % 2 ? 4 : -4} 10 0t10 0`).join('');
  svg.add('path', { d: `M0 ${SKIN}${waves}V240H0Z`, class: 'b plain', style: mix(12) });
  svg.add('path', { d: `M0 ${SKIN}${waves}V${SKIN + 16}H0Z`, class: 'b plain', style: mix(30) });
  svg.add('path', { d: `M0 ${SKIN}${waves}`, class: 'b', style: 'stroke-width:2' });
  const airText = svg.add('text', { x: 4, y: 14, style: 'fill:var(--text)' });
  svg.add('text', { x: 232, y: SKIN + 34, class: 'b end' }, 'skin');
  // The muscle, which trembles.
  const muscle = svg.group();
  muscle.add('rect', { x: 0, y: 254, width: RIGHT, height: 62, rx: 8, class: 'f plain', style: mix(24) });
  for (let y = 264; y < 316; y += 11) muscle.add('path', { d: `M6 ${y}H${RIGHT - 6}`, class: 'f', style: 'stroke-opacity:.5' });
  svg.add('text', { x: 6, y: 249 }, 'muscle');
  const trunk = svg.add('path', { class: 'c' }), trunkIn = svg.add('path', {});
  svg.add('text', { x: 10, y: 214, class: 'c' }, 'blood');
  const duct = svg.add('path', { d: `M176 206C158 196 160 222 176 218S198 198 184 194S170 184 178 176V${SKIN - 2}`, class: 'a', style: 'stroke-width:5' });
  const drops = svg.group(), heat = svg.arrow('c heavy'), steam = svg.arrow('a heavy');
  const words = [svg.add('text', { x: 98, class: 'c strong' }), svg.add('text', { x: 194, class: 'a strong' })];
  const ring = (c) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })];
  const grips = [ring('c'), ring('a'), ring('f')], shake = svg.add('path', { class: 'f', style: 'stroke-width:3' });
  const columns = svg.group();

  const loopTop = () => 188 - 56 * wide, sweatAt = () => 190 - 56 * sweat / SWEAT, shiverAt = () => 28 + 176 * shiver / SHIVER;
  function draw() {
    svg.set(airText, {}, `air: ${say(PLACES[where].air)} °C`);
    const y = loopTop(), d = `M0 230H50C76 230 60 ${y} 80 ${y}S84 230 110 230H${RIGHT}`, thick = 6 + 11 * wide;
    svg.set(trunk, { d, style: `stroke-width:${thick + 3.5};stroke-linecap:butt` });
    svg.set(trunkIn, { d, style: `stroke:color-mix(in srgb, var(--bad) 26%, var(--card));stroke-width:${thick};stroke-linecap:butt` });
    // Heat that leaves is drawn upward, and heat that comes in downward.
    const show = (arrow, x, w, i) => {
      const l = Math.sign(w) * (8 + Math.abs(w) * 0.085);
      if (Math.abs(w) < 1) arrow.show(false); else if (w > 0) arrow.to(x, SKIN - 10, x, SKIN - 10 - l, 13); else arrow.to(x, SKIN - 10 + l - 6, x, SKIN - 8, 13);
      svg.set(words[i], { y: SKIN - 20 }, Math.abs(w) < 1 ? '' : `${say(Math.abs(w), 0)} W`);
    };
    show(heat, 80, dry(), 0);
    show(steam, 178, sweat, 1);
    drops.clear();
    for (let k = 0; k < Math.ceil(sweat / 90); k++) drops.add('path', { d: `M${178 + (k % 2 ? 1 : -1) * (6 + 10 * (k >> 1))} ${SKIN - 6}q-5 7 0 9q5 -2 0 -9Z`, class: 'a solid', style: 'stroke-width:1' });
    [[80, y], [178, sweatAt()], [shiverAt(), 285]].forEach(([cx, cy], i) => { for (const e of grips[i]) svg.set(e, { cx, cy }); });
    svg.set(muscle.root, { transform: `translate(${shiver && !stage.calm ? (Math.sin(time * 50) * 2.4 * shiver / SHIVER).toFixed(2) : 0} 0)` });
    svg.set(shake, { d: shiver > 5 ? [-1, 1].map((s) => `M${shiverAt() + s * 22} 275q${s * 5} 5 0 10t0 10`).join('') : '' });

    columns.clear();
    const bottom = 292, most = 262, scale = Math.min(0.36, most / Math.max(gains(), losses()));
    const column = (x, name, parts) => {
      let at = bottom;
      for (const [w, c] of parts) {
        if (w < 1) continue;
        columns.add('rect', { x, y: at - w * scale, width: 38, height: w * scale, class: `${c} area` });
        at -= w * scale;
      }
      columns.add('text', { x: x + 19, y: at - 7, class: 'strong middle' }, say(parts.reduce((sum, [w]) => sum + Math.max(0, w), 0), 0));
      columns.add('text', { x: x + 19, y: bottom + 17, class: 'middle' }, name);
    };
    column(264, 'made', [[PLACES[where].made, 'b'], [shiver, 'f'], [-dry(), 'c']]);
    column(316, 'lost', [[dry(), 'c'], [sweat, 'a']]);
    if (dry() < 0) columns.root.querySelectorAll('text.middle:not(.strong)')[0].textContent = 'gained';
    columns.add('path', { d: `M258 ${bottom}H360`, class: 'axis' });
    if (even()) columns.add('path', { d: `M258 ${bottom - gains() * scale}H360`, class: 'd bold dashed' });
  }
  stage.drawn(draw);
  stage.numbers(() => (even() ? '[d:The body stays at 37 °C]' : `The body ${net() > 0 ? '[c:warms up' : '[a:cools down'} by ${say(Math.max(0.1, Math.abs(drift())), 1)} °C] in 10 minutes`));
  stage.handle({
    at: () => [80, loopTop()], to: (x, y) => { const v = limit((188 - y) / 56, 0, 1); wide = v < 0.04 ? 0 : v; }, way: 'upright',
    axes: [{ label: 'Width of the vessels in the skin', min: 0, max: 1, step: 0.05, get: () => wide, set: (v) => { wide = v; }, say: (v) => `${say(v * 100, 0)}%` }],
  });
  stage.handle({
    at: () => [178, sweatAt()], to: (x, y) => { sweat = limit(Math.round((190 - y) / 56 * SWEAT / 10) * 10, 0, SWEAT); }, way: 'upright',
    axes: [{ label: 'Sweat', min: 0, max: SWEAT, step: 10, get: () => sweat, set: (v) => { sweat = v; }, say: (v) => `takes away ${v} watts` }],
  });
  stage.handle({
    at: () => [shiverAt(), 285], to: (x) => { shiver = limit(Math.round((x - 28) / 176 * SHIVER / 5) * 5, 0, SHIVER); }, way: 'sideways',
    axes: [{ label: 'Shivering', min: 0, max: SHIVER, step: 5, get: () => shiver, set: (v) => { shiver = v; }, say: (v) => `makes ${v} watts` }],
  });
  stage.choice({ label: 'Where the body is', options: PLACES.map((p) => p.name), get: () => where, set: (v) => { where = v; } });
  stage.motion((s) => { if (!shiver) return; time += s; draw(); }, { held: false });
  const go = (...v) => () => { [where, wide, sweat, shiver] = v; stage.update(); };
  return {
    checks: {
      room: () => where === 0 && even() && !sweat && !shiver, run: () => where === 1 && even() && !shiver,
      desert: () => where === 2 && even() && !shiver, frost: () => where === 3 && even() && !sweat && !wide,
    },
    solve: { room: go(0, 0.43, 0, 0), run: go(1, 1, 360, 0), desert: go(2, 0, 120, 0), frost: go(3, 0, 0, 40) },
  };
});
