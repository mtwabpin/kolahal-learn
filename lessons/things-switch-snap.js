// A rocker switch, cut open. A spring in the rocker presses a pin on a plate that tilts on its middle. As soon as the pin is past the middle the plate
// jumps, however slowly the finger goes. Without the spring the plate goes as slowly as the finger.
visual('things-switch-snap', (stage) => {
  const MOST = 11, TILT = 9; // degrees: the rocker, and the plate
  let rock = -MOST, plate = 1, seen = 1, loose = false, was = false, jumps = 0, slow = false; // plate: 1 is open (tilted to the right), -1 closed
  const rad = (d) => d * Math.PI / 180;
  const PX = 176, PY = 96, FY = 232, ARM = 84, PAD = 74, MM = 0.24; // where the rocker and the plate turn, and millimeters for a unit
  const pin = () => PX - Math.sin(rad(rock)) * 100; // where the pin is over the plate
  function set(v) {
    rock = limit(v, -MOST, MOST);
    if (loose) { const to = limit(-rock / MOST, -1, 1); if (to > plate && plate < -0.9) was = true; plate = to; if (plate <= -0.999) { slow = false; } return; }
    const side = pin() > PX + 2.5 ? 1 : pin() < PX - 2.5 ? -1 : plate;
    if (side !== plate) { plate = side; jumps++; run.go(); }
  }
  const turned = () => (loose ? plate : seen) * TILT, gap = () => Math.max(0, (Math.sin(rad(TILT)) + Math.sin(rad(turned()))) * PAD * MM);
  const on = () => gap() < 0.02, spark = () => loose && was && !on() && gap() < 1.5;

  /** From where the rocker turns to the foot of the pin, which stands on the plate wherever that is. The spring fills the rest: it is shortest in the middle. */
  function reach(rocked, tilted) {
    const r = rad(rocked), a = rad(tilted), X = -Math.sin(r), Y = Math.cos(r);
    for (let l = 60; l < 260; l += 0.25) {
      const x = X * l, y = PY + Y * l - FY, lx = Math.abs(x * Math.cos(a) + y * Math.sin(a)), ly = -x * Math.sin(a) + y * Math.cos(a);
      if (ly > (lx < 34 ? -3 : -3 + 4 * (lx - 34) / 50) - 7) return l;
    }
    return 260;
  }
  const LONG = reach(MOST, -TILT), pressed = () => Math.max(0, LONG - reach(rock, turned())) * MM;

  const W = 360, H = 306, svg = stage.svg(W, H, 'A light switch cut open: a rocker, a spring with a pin, and a metal plate that tilts');
  svg.add('path', { d: 'M58 92V286H296V92', class: 'f heavy' });
  const rocker = svg.group(), spring = svg.add('path', { class: 'b bold' }), pinShape = svg.add('path', { class: 'b solid' });
  rocker.add('path', { d: 'M-112 -22L0 -8L112 -22V-4Q112 4 100 6L22 14V62H10V18H-10V62H-22V14L-100 6Q-112 4 -112 -4Z', class: 'e area bold' });
  rocker.add('circle', { r: 4, class: 'e solid' });
  // The middle terminal, the one on the left, and their wires. Nothing is joined on the right.
  const wires = svg.add('path', { d: `M${PX} ${FY + 4}V298H340V212M340 188V10H34V25M${PX - PAD} 262V298H14V62H34V55`, class: 'd bold' });
  svg.add('circle', { cx: 340, cy: 200, r: 12, class: 'd bold' });
  svg.add('path', { d: 'M333 200q3.5 -7 7 0t7 0', class: 'd' });
  svg.add('path', { d: `M${PX - 9} ${FY + 20}L${PX} ${FY - 1}L${PX + 9} ${FY + 20}Z`, class: 'f solid' });
  svg.add('path', { d: `M${PX - PAD - 12} 257h24v7h-24z`, class: 'f solid' });
  svg.add('path', { d: `M${PX + PAD - 12} 257h24v7h-24z`, class: 'f area' });
  const tilting = svg.group();
  tilting.add('path', { d: `M${-ARM} 1L-34 -3H34L${ARM} 1`, class: 'd heavy', style: 'stroke-width:5' });
  tilting.add('circle', { cx: -PAD, cy: 6, r: 6, class: 'd solid' });
  const flash = svg.add('circle', { r: 13, class: 'b area plain', style: 'fill-opacity:.5' }), arc = svg.add('path', { class: 'b heavy' }), arcName = svg.add('text', { class: 'b strong', x: 70, y: 226 });
  // The lamp.
  const glow = svg.add('circle', { cx: 34, cy: 40, r: 30, class: 'b area plain' }), lamp = svg.add('circle', { cx: 34, cy: 40, r: 15, class: 'b bold' });
  svg.add('path', { d: 'M27 57h14', class: 'f bold' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const springName = svg.add('text', { x: PX + 36, y: 166, class: 'b' });
  const words = svg.add('text', { x: 296, y: 34, class: 'strong end' });
  const at = () => { const a = rad(rock); return [PX + 96 * Math.cos(a) + 20 * Math.sin(a), PY + 96 * Math.sin(a) - 20 * Math.cos(a)]; };

  function draw() {
    svg.set(rocker.root, { transform: `translate(${PX} ${PY}) rotate(${round(rock)})` });
    const t = turned(), a = rad(t);
    svg.set(tilting.root, { transform: `translate(${PX} ${FY}) rotate(${round(t)})` });
    const r = rad(rock), dir = [-Math.sin(r), Math.cos(r)], foot = reach(rock, t);
    const p = (l, s) => `${round(PX + dir[0] * l - dir[1] * s, 1)} ${round(PY + dir[1] * l + dir[0] * s, 1)}`;
    const top = 20, low = foot - 22;
    svg.set(wires, { class: on() || spark() ? 'd bold' : 'f bold' });
    svg.set(spring, { class: loose ? 'f' : 'b bold', style: loose ? 'stroke-width:9;stroke-linecap:butt' : null, d: loose ? `M${p(top, 0)}L${p(low + 1, 0)}` : `M${p(top, 0)}${Array.from({ length: 11 }, (_, k) => `L${p(top + 3 + (low - top - 6) * k / 10, k % 2 ? 7 : -7)}`).join('')}L${p(low, 0)}` });
    svg.set(pinShape, { d: `M${p(low, -7)}L${p(foot - 4, -5)}L${p(foot + 2, 0)}L${p(foot - 4, 5)}L${p(low, 7)}Z`, class: loose ? 'f solid' : 'b solid' });
    svg.set(springName, {}, loose ? 'stiff pin' : 'spring');
    for (const e of [halo, grip]) svg.set(e, { cx: at()[0], cy: at()[1] });
    svg.show(glow, on() || spark());
    svg.set(glow, { style: `fill-opacity:${spark() ? 0.3 : 0.45}` });
    svg.set(lamp, { class: on() || spark() ? 'b solid bold' : 'b bold' });
    const [cx, cy] = [PX - PAD * Math.cos(a) - 6 * Math.sin(a), FY - PAD * Math.sin(a) + 12 * Math.cos(a)];
    for (const e of [arc, flash]) svg.show(e, spark());
    svg.set(flash, { cx, cy: (cy + 257) / 2 });
    svg.set(arc, { d: `M${round(cx, 1)} ${round(cy, 1)}L${round(cx - 4, 1)} ${round(cy + (257 - cy) * 0.35, 1)}L${round(cx + 4, 1)} ${round(cy + (257 - cy) * 0.6, 1)}L${round(cx, 1)} 257` });
    svg.set(arcName, {}, spark() ? 'spark' : '');
    svg.set(words, {}, on() ? 'on' : spark() ? 'still on' : 'off');
  }
  const run = stage.motion((s) => {
    let busy = false;
    if (seen !== plate && !loose) { seen += Math.sign(plate - seen) * Math.min(Math.abs(plate - seen), s * 30); busy = true; }
    // The spring also throws the rocker itself to the nearer end when the finger lets go.
    if (!loose && !stage.held && Math.abs(rock) < MOST) { set(rock + Math.sign(pin() > PX ? -1 : pin() < PX ? 1 : -plate) * s * 160); busy = true; }
    if (!busy) run.rest();
    stage.update();
  }, { go: false, held: false });
  const settle = () => { if (loose) return; if (stage.calm) { seen = plate; if (!stage.held && Math.abs(rock) < MOST) { set(pin() > PX ? -MOST : MOST); seen = plate; } draw(); } else if (seen !== plate || (!stage.held && Math.abs(rock) < MOST)) run.go(); };
  stage.drawn(draw);
  stage.numbers(() => { settle(); return `Gap at the contact: **${say(gap(), 1)} mm** | ${loose ? 'The plate goes with the finger' : `Spring pressed by **${say(pressed(), 1)} mm** | Clicks: **${jumps}**`}`; });
  stage.handle({
    at, way: 'upright', to: (x, y) => set(Math.asin(limit((y - PY + 20) / 98, -0.5, 0.5)) * 180 / Math.PI),
    axes: [{ label: 'The rocker, from off to on', min: -MOST, max: MOST, step: 1, get: () => rock, set, say: () => (on() ? 'on' : 'off') }],
  });
  stage.choice({ label: 'The spring', options: ['With spring', 'Without spring'], get: () => (loose ? 1 : 0), set: (i) => { if (loose === (i === 1)) return; loose = i === 1; was = false; if (loose) plate = -rock / MOST; else { plate = plate > 0 ? 1 : -1; set(rock); } seen = plate; } });
  return {
    checks: { on: () => !loose && on() && jumps >= 1, off: () => !loose && !on() && jumps >= 2, spark },
    solve: {
      on() { loose = false; set(MOST); seen = plate; stage.update(); },
      off() { loose = false; set(MOST); set(-MOST); seen = plate; stage.update(); },
      spark() { loose = true; set(MOST); set(7); stage.update(); },
    },
    film: {
      on: async (f) => { await f.set(0, -2); await f.set(0, MOST); await f.wait(0.5); },
      off: async (f) => { await f.set(0, 2); await f.set(0, -MOST); await f.wait(0.5); },
      spark: async (f) => { await f.press('Without spring', 0.3); await f.set(0, MOST); await f.set(0, 7); await f.wait(0.6); },
    },
  };
});
