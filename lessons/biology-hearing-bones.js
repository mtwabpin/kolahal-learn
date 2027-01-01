// The middle ear, cut open: a finger pushes the air in the ear canal, the eardrum gives way, three small bones pass the push on to the snail, and a second
// window of the snail bulges out. Another finger makes the eardrum smaller, and without the bones nearly all of a sound is thrown back.
visual('biology-hearing-bones', (stage) => {
  const W = 360, H = 292, FOOT = 3, LEVER = 1.3, MY = 156, DRUM = 122, AIR = 415, WATER = 1.5e6;
  let push = 0, size = 60, bones = 0;

  // ---- The rules ----

  /** How many times the pressure on the eardrum reaches the liquid: the same force on a smaller area, and a lever. */
  const gain = () => (size / FOOT) * LEVER;
  /** The part of a sound's energy that goes from air into a liquid without bones, from their impedances in Pa s/m. */
  const PASS = 4 * AIR * WATER / (AIR + WATER) ** 2;
  const half = () => 62 * Math.sqrt(size / 60); // half the height of the eardrum in the drawing

  // ---- The drawing ----

  const svg = stage.svg(W, H, 'An ear cut open: ear canal, eardrum, three small bones, and the snail with its two windows');
  const wall = svg.add('path', { class: 'f area plain' });
  const air = svg.add('path', { class: 'a bold' });
  const back = svg.arrow('c bold'), through = svg.arrow('c');
  // The snail: its liquid, its winding, and the two windows at its left side.
  svg.add('path', { d: 'M238 112H262Q276 112 284 118M238 216H258', class: 'f', style: 'stroke-width:3' });
  let turns = 'M250 164';
  for (let k = 0; k <= 60; k++) { const a = Math.PI + k / 60 * 2.35 * TAU, r = 47 - 38 * k / 60; turns += `${k ? 'L' : 'M'}${(299 + r * Math.cos(a)).toFixed(1)} ${(164 + r * Math.sin(a)).toFixed(1)}`; }
  svg.add('path', { d: turns, style: 'stroke:var(--info);stroke-opacity:.3;stroke-width:15;stroke-linecap:round;fill:none' });
  svg.add('path', { d: 'M238 113H256Q262 140 262 164Q262 190 254 215H238Z', style: 'fill:var(--info);fill-opacity:.3;stroke:none' });
  let line = '';
  for (let k = 0; k <= 60; k++) { const a = Math.PI + k / 60 * 2.35 * TAU, r = 47 - 38 * k / 60; line += `${k ? 'L' : 'M'}${(299 + r * Math.cos(a)).toFixed(1)} ${(164 + r * Math.sin(a)).toFixed(1)}`; }
  svg.add('path', { d: line, class: 'a', style: 'stroke-opacity:.9' });
  svg.add('path', { d: 'M238 112V122M238 158V184M238 210V216', class: 'f', style: 'stroke-width:5' });
  const round2 = svg.add('path', { class: 'd heavy' }), flow = [svg.arrow('a bold'), svg.arrow('a bold')];
  const drum = svg.add('path', { class: 'e heavy' });
  // Hammer and anvil turn about one point, and the stirrup slides.
  const P = [158, 84], lever = svg.group();
  lever.add('path', { d: `M${DRUM + 3} ${MY}L146 100Q142 80 156 74Q168 70 172 82`, class: 'b', style: 'stroke-width:9' });
  lever.add('path', { d: 'M170 84Q186 78 188 94L190 138', style: 'stroke:var(--warn);stroke-opacity:.65;stroke-width:9' });
  lever.add('circle', { cx: P[0], cy: P[1], r: 3, style: 'fill:var(--card);stroke:none' });
  const stirrup = svg.group();
  stirrup.add('path', { d: 'M194 140Q212 122 234 126M194 140Q212 158 234 154', class: 'b', style: 'stroke-width:5' });
  stirrup.add('path', { d: 'M236 123V157', class: 'b', style: 'stroke-width:7' });
  const names = [[132, 61, 'hammer', 'b'], [186, 61, 'anvil', 'b'], [212, 178, 'stirrup', 'b middle']].map(([x, y, t, c]) => svg.add('text', { x, y, class: c }, t));
  svg.add('text', { x: 300, y: 104, class: 'a middle' }, 'snail');
  svg.add('text', { x: 230, y: 226, class: 'd end' }, 'round window');
  const drumName = svg.add('text', { class: 'e middle' }, 'eardrum');
  const halo = svg.add('circle', { r: 15, class: 'a halo' }), grip = svg.add('circle', { r: 8, class: 'a grip' });
  const halo2 = svg.add('circle', { r: 14, class: 'e halo' }), grip2 = svg.add('circle', { r: 8, class: 'e grip' });
  const big = svg.add('text', { x: W - 8, y: 18, class: 'strong end' }), small = svg.add('text', { x: 4, y: 18 });

  const at = () => 40 + push * 18;
  function draw() {
    const h = half(), on = bones === 0, u = on ? push * 11 : 0, v = u / LEVER;
    // The bone around the canal and the middle ear.
    svg.set(wall, { d: `M0 ${MY - 68}H${DRUM - 8}V${MY - h}H${DRUM + 6}V46H238V112H232V216H238V254H${DRUM + 6}V${MY + h}H${DRUM - 8}V${MY + 68}H0V${MY + 84}H${DRUM - 14}V270H252V216H238V112H252V30H${DRUM - 14}V${MY - 84}H0Z`, 'fill-rule': 'evenodd' });
    svg.set(drum, { d: `M${DRUM} ${MY - h}Q${DRUM + 6 + 2 * u} ${MY} ${DRUM} ${MY + h}` });
    svg.show(drum, on);
    svg.show(drumName, on);
    svg.set(drumName, { x: 62, y: MY + 62 });
    // The air: lines that are closer together where it is pressed.
    let d = '';
    const end = on ? DRUM - 8 + u : 226, from = at() + 20;
    for (let k = 0; k <= 7; k++) { const x = from + (end - from) * k / 7, l = on ? Math.min(44, x > DRUM - 22 ? h - 8 : 44) : x > DRUM - 16 && x < DRUM + 12 ? 44 : 30; d += `M${x.toFixed(1)} ${MY - l}V${MY + l}`; }
    svg.set(air, { d, class: 'a', style: `stroke-width:2;stroke-opacity:${(0.5 + 0.35 * push).toFixed(2)}` });
    const turn = -Math.asin(u / 72) * 360 / TAU;
    svg.set(lever.root, { transform: `rotate(${turn.toFixed(2)} ${P[0]} ${P[1]})` });
    svg.set(stirrup.root, { transform: `translate(${v.toFixed(2)} 0)` });
    for (const s of [lever.root, stirrup.root, ...names]) svg.show(s, on);
    svg.set(round2, { d: `M238 185Q${238 - 2.2 * v} 197 238 209` });
    const go = Math.abs(v) > 1.5;
    flow[0].to(250 - v, 140, 250 + v * 1.4, 140, 8);
    flow[1].to(250 + v, 197, 250 - v * 1.4, 197, 8);
    for (const f of flow) f.show(go);
    if (!on) { back.to(222, MY - 48, 142, MY - 48, 12); through.to(244, 140, 258, 140, 6); }
    back.show(!on);
    through.show(!on);
    for (const e of [halo, grip]) svg.set(e, { cx: at(), cy: MY });
    for (const e of [halo2, grip2]) { svg.set(e, { cx: DRUM, cy: MY + h }); svg.show(e, on); }
    svg.set(big, { class: `strong end ${on ? '' : 'c'}` }, on ? `pressure × ${say(gain(), 0)}` : 'thrown back');
    svg.set(small, {}, on ? 'from eardrum to liquid' : 'about 999 parts of 1000');
  }
  stage.drawn(draw);
  stage.numbers(() => (bones ? `Sound in air meets liquid: **${say(PASS * 100, 1)}%** of its energy goes in`
    : `Eardrum [e:${say(size, 0)} mm²] | footplate [b:${FOOT} mm²] | lever × ${LEVER}`));
  const press = (v) => { push = limit(snap(v, 0.1), -1, 1); }, grow = (v) => { size = limit(snap(v, 2), 20, 60); };
  stage.handle({ at: () => [at(), MY], way: 'sideways', to: (x) => press((x - 40) / 18), axes: [{ label: 'Push on the air in the ear canal', min: -1, max: 1, step: 0.1, get: () => push, set: press, say: (v) => `${Math.round(v * 100)}%` }] });
  const rim = stage.handle({ at: () => [DRUM, MY + half()], way: 'upright', to: (x, y) => grow(60 * (Math.max(0, y - MY) / 62) ** 2), axes: [{ label: 'Size of the eardrum', min: 20, max: 60, step: 2, get: () => size, set: grow, say: (v) => `${v} square millimeters` }] });
  stage.choice({ label: 'The way through the middle ear', options: ['With the bones', 'Without them'], get: () => bones, set: (i) => { bones = i; rim.show(!i); } });
  const go = (act) => () => { act(); stage.update(); }, still = (f) => () => !stage.held && f();
  return {
    checks: { push: still(() => !bones && push >= 0.8), small: still(() => !bones && size <= 30), none: () => bones === 1 },
    solve: { push: go(() => { push = 1; }), small: go(() => { size = 30; }), none: go(() => { bones = 1; rim.show(false); }) },
  };
});
