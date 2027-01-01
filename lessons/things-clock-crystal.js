// A quartz clock: a small fork of crystal, a row of switches that each halve the count, and a motor that moves the hand when the last one has gone around.
// A finger counts by hand first, one vibration at a time. Then the crystal does it, as fast as it is let.
visual('things-clock-crystal', (stage) => {
  const MOST = 15;
  let count = 0, steps = 0, bend = 0, side = -1, speed = 0, switches = MOST, angle = 0, seen = 0, blur = 0, since = 0;
  const rate = () => (speed ? 2 ** (speed - 1) : 0); // vibrations in a second
  const jumps = () => rate() / 2 ** switches;
  /** The crystal has swung n times more: each switch flips when the one before it goes out. */
  function swing(n) { const all = count + n, over = 2 ** switches; steps += Math.floor(all / over); count = all % over; }
  const on = (k) => Math.floor(count / 2 ** k) % 2 === 1;

  const W = 360, H = 318, FX = 62, TOP = 16, BASE = 132, DX = 291, DY = 72;
  const svg = stage.svg(W, H, 'A crystal with two prongs, fifteen lamps in two rows, and a dial with a second hand and its motor');
  // The crystal in its can, and a wire on each side.
  svg.add('rect', { x: FX - 46, y: 4, width: 92, height: 150, rx: 24, class: 'f', style: 'stroke-opacity:.6' });
  const ghost = svg.add('path', { class: 'a area plain' }), fork = svg.add('path', { class: 'a area bold' });
  const halo = svg.add('circle', { r: 14, class: 'a halo' }), grip = svg.add('circle', { r: 8, class: 'a grip' });
  // The motor: a coil whose iron holds a round magnet, which goes half a turn with each pulse.
  const coil = svg.group(), rotor = svg.group(), MX = 166, MY = 78;
  coil.add('path', { d: `M${MX - 30} ${MY - 14}V${MY - 50}H${MX + 30}V${MY - 14}M${MX - 30} ${MY - 20}V${MY + 14}M${MX + 30} ${MY - 20}V${MY + 14}`, class: 'f', style: 'stroke-width:10' });
  const winding = coil.add('path', { d: Array.from({ length: 7 }, (_, k) => `M${MX - 18 + k * 6} ${MY - 58}v16`).join(''), class: 'b heavy' });
  rotor.add('path', { d: 'M0 -19A19 19 0 0 1 0 19Z', class: 'c solid plain' });
  rotor.add('path', { d: 'M0 -19A19 19 0 0 0 0 19Z', class: 'a solid plain' });
  rotor.add('text', { x: 9, y: 5, class: 'on middle' }, 'N');
  rotor.add('text', { x: -9, y: 5, class: 'on middle' }, 'S');
  svg.add('text', { x: MX, y: MY + 42, class: 'middle' }, 'motor');
  svg.add('circle', { cx: DX, cy: DY, r: 64, class: 'f bold' });
  svg.add('path', { class: 'f', d: Array.from({ length: 60 }, (_, k) => { const a = k * TAU / 60, l = k % 5 ? 5 : 10; return `M${round(DX + 60 * Math.sin(a))} ${round(DY - 60 * Math.cos(a))}L${round(DX + (60 - l) * Math.sin(a))} ${round(DY - (60 - l) * Math.cos(a))}`; }).join('') });
  const hand = svg.add('path', { class: 'd heavy' });
  svg.add('circle', { cx: DX, cy: DY, r: 5, class: 'd solid' });
  // The switches, and how many vibrations it takes each to go on and out again.
  const LX = (k) => 31 + (k % 8) * 42.6, LY = (k) => 186 + Math.floor(k / 8) * 66, wires = svg.group();
  const lamps = Array.from({ length: MOST }, (_, k) => {
    const g = svg.group();
    if (k % 8) g.add('path', { d: `M${LX(k) - 30} ${LY(k)}h16`, class: 'f' });
    const r = g.add('circle', { cx: LX(k), cy: LY(k), r: 14, class: 'b bold' }), lit = g.add('circle', { cx: LX(k), cy: LY(k), r: 14, class: 'b solid plain' });
    g.add('text', { x: LX(k), y: LY(k) + 31, class: 'middle', style: 'font-size:12.5px' }, 2 ** (k + 1));
    return { g, r, lit };
  });
  wires.add('path', { d: `M${FX} 154V164H8V${LY(0)}h9`, class: 'f' });
  wires.add('path', { d: `M${LX(7) + 14} ${LY(7)}h6v36H8V${LY(8)}h9`, class: 'f' });
  const out = svg.add('path', { class: 'f' }), flash = svg.add('path', { class: 'd bold' });

  const prongs = (b) => {
    const s = b * 9, arm = (d, k) => `M${FX + d * 5} ${BASE - 14}Q${FX + d * 5 + k * 0.15} ${(TOP + BASE) / 2} ${FX + d * 7 + k} ${TOP + 4}L${FX + d * 23 + k} ${TOP + 4}Q${FX + d * 21 + k * 0.15} ${(TOP + BASE) / 2} ${FX + d * 21} ${BASE - 14}Z`;
    return `${arm(1, s)}${arm(-1, -s)}M${FX - 21} ${BASE - 14}H${FX + 21}V${BASE + 12}H${FX - 21}Z`;
  };
  const tip = () => [FX + 15 + bend * 12, TOP + 18];
  function draw() {
    const fast = rate() > 8;
    svg.set(fork, { d: prongs(fast ? 0 : bend * 1.3) });
    svg.set(ghost, { d: fast ? `${prongs(1)}${prongs(-1)}` : '' });
    const [x, y] = tip();
    for (const e of [halo, grip]) { svg.set(e, { cx: x, cy: y }); svg.show(e, !speed); }
    lamps.forEach(({ g, lit }, k) => {
      svg.show(g, k < switches);
      // One that flips faster than an eye can follow looks half bright.
      const quick = rate() / 2 ** k > 16;
      lit.style.opacity = quick ? 0.5 : on(k) ? 1 : 0.06;
    });
    const k = switches - 1, x0 = LX(k) + 14, y0 = LY(k), d = `M${x0} ${y0}H${k % 8 === 7 ? x0 + 4 : 352}V150H${MX + 48}V${MY - 50}H${MX + 32}`;
    svg.set(out, { d });
    svg.set(flash, { d: blur > 0 ? d : '' });
    winding.style.strokeOpacity = blur > 0 ? 1 : 0.5;
    svg.set(rotor.root, { transform: `translate(${MX} ${MY}) rotate(${round(steps % 2 * 180 + 20)})` });
    const a = steps * TAU / 60;
    svg.set(hand, { d: `M${DX - 12 * Math.sin(a)} ${DY + 12 * Math.cos(a)}L${DX + 50 * Math.sin(a)} ${DY - 50 * Math.cos(a)}` });
  }
  const run = stage.motion((s) => {
    if (!speed && blur <= 0) return run.rest();
    const before = steps;
    if (speed) {
      angle += rate() * s;
      since += s;
      if (rate() <= 8) bend = Math.sin(angle * TAU);
      const whole = Math.floor(angle);
      swing(whole);
      angle -= whole;
    }
    blur = steps !== before ? 0.15 : blur - s;
    seen += steps - before;
    stage.update();
  }, { go: false, held: false });
  function setSpeed(v) {
    if (v === speed) return;
    speed = v; seen = 0; since = 0; angle = 0; bend = 0; side = -1;
    if (!speed) count = 0; // by hand one begins to count anew
    if (stage.calm) { const before = steps; swing(rate()); seen = steps - before; since = 1; } else run.go();
  }
  /** One vibration is once to the right and back. It counts when the prong is on its way out again. */
  function pull(v) {
    bend = limit(v, -1, 1);
    if (side < 0 && bend > 0.6) { side = 1; const was = steps; swing(1); if (steps > was) { blur = 0.15; if (!stage.calm) run.go(); } } else if (side > 0 && bend < -0.1) side = -1;
  }
  const fast = (v) => (v >= 1024 ? String(v).replace(/(\d{3})$/, ',$1') : String(v));
  stage.drawn(draw);
  stage.numbers(() => `[a:Vibrations] ${speed ? `${fast(rate())} in a second` : fast(count)} | [d:Hand] ${speed ? jumps() < 1 ? `1 jump in ${fast(1 / jumps())} s` : `${is(jumps())} ${jumps() === 1 ? 'jump' : 'jumps'} in a second` : `${steps} ${steps === 1 ? 'jump' : 'jumps'}`}`);
  const hold = stage.handle({
    at: tip, way: 'sideways', to: (x) => pull((x - FX - 15) / 12),
    axes: [{ label: 'Prong of the crystal', min: -1, max: 1, step: 0.5, get: () => bend, set: pull }],
  });
  stage.again.push(() => hold.show(!speed));
  stage.slider({ label: 'Crystal swings', color: 'a', min: 0, max: 16, step: 1, get: () => speed, set: setSpeed, say: () => (speed ? `${fast(rate())} in a second` : 'by hand') });
  stage.stepper({ label: 'Switches', color: 'b', min: 11, max: MOST, get: () => switches, set: (n) => { if (n !== switches) { switches = n; count = 0; seen = 0; since = 0; if (stage.calm && speed) swing(rate()); } } });
  return {
    checks: { four: () => !speed && count >= 4, second: () => speed === 16 && switches === MOST && seen >= 1, quick: () => speed === 16 && switches === 13 },
    solve: {
      four() { setSpeed(0); count = 4; stage.update(); },
      second() { switches = MOST; speed = 16; steps++; seen = 1; if (!stage.calm) run.go(); stage.update(); },
      quick() { speed = 16; switches = 13; if (!stage.calm) run.go(); stage.update(); },
    },
    film: {
      four: async (f) => { for (let k = 0; k < 4; k++) { await f.set(0, 1); if (k < 3) await f.set(0, -0.5); } },
      second: async (f) => { await f.set(1, 16); await f.wait(2.2); },
      quick: async (f) => { await f.set(2, 13); await f.wait(2.5); },
    },
  };
});
