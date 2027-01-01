// An electromagnetic wave: E up and down, B across it, both in step. A finger moves a plane along the wave and reads both fields there, and the energy that goes through.
visual('engineering-physics-em-wave', (stage) => {
  const W = 360, H = 266, X0 = 44, X1 = 316, Y = 112, NM = 160 / 600, C = 3e8, MU = 4e-7 * Math.PI; // 160 units are 600 nm
  const INDEX = [1, 1.33, 1.5];
  let px = 98, e0 = 300, stuff = 0, phase = 0;

  // ---- The numbers ----
  const n = () => INDEX[stuff], long = () => 600 / n(); // the wavelength in nm
  const E = (x) => { const e = e0 * Math.sin(TAU * ((x - X0) / NM / long() - phase)); return Math.abs(e) < 1e-6 * e0 ? 0 : e; };
  const B = (e) => e * n() / C;
  const S = (e) => e * B(e) / MU;

  // Seen from the front and above: E goes up, B toward the one who looks. So E × B points to the right.
  const up = (e) => -e * 0.14, out = (e) => [-e * n() * 0.046, e * n() * 0.066];
  const svg = stage.svg(W, H, 'A wave that runs to the right: red arrows up and down for E, blue ones across for B, and a plane that can be moved along it');
  svg.add('path', { d: `M${X0} ${Y}H${X1}`, class: 'axis' });
  const bArrows = svg.add('path', { class: 'a', style: 'stroke-opacity:.5' }), bLine = svg.add('path', { class: 'a bold' });
  const plane = svg.add('path', { class: 'b area', style: 'fill-opacity:.14' });
  const eArrows = svg.add('path', { class: 'c', style: 'stroke-opacity:.5' }), eLine = svg.add('path', { class: 'c bold' });
  const arrows = { B: svg.arrow('a heavy'), E: svg.arrow('c heavy'), S: svg.arrow('d heavy') };
  const names = { B: svg.add('text', { class: 'a strong middle' }, 'B'), E: svg.add('text', { class: 'c strong middle' }, 'E'), S: svg.add('text', { class: 'd strong middle' }, 'S') };
  const stalk = svg.add('path', { class: 'b' }), grip = svg.add('circle', { r: 8, class: 'b grip', cy: 244 }), halo = svg.add('circle', { r: 14, class: 'b halo', cy: 244 });
  const spot = (x, y) => `${x.toFixed(1)} ${y.toFixed(1)}`;
  function draw() {
    let el = '', bl = '', ea = '', ba = '';
    for (let x = X0; x <= X1; x += 5) {
      const e = E(x), [bx, by] = out(e), pen = x === X0 ? 'M' : 'L';
      el += pen + spot(x, Y + up(e));
      bl += pen + spot(x + bx, Y + by);
      if ((x - X0) % 10 === 0) { ea += `M${x} ${Y}v${up(e).toFixed(1)}`; ba += `M${x} ${Y}l${spot(bx, by)}`; }
    }
    for (const [shape, d] of [[eLine, el], [bLine, bl], [eArrows, ea], [bArrows, ba]]) svg.set(shape, { d });
    const e = E(px), [bx, by] = out(e), s = S(e) * 0.062;
    svg.set(plane, { d: `M${px - 24} ${Y - 57}L${px + 24} ${Y - 125}V${Y + 57}L${px - 24} ${Y + 125}Z`, 'stroke-opacity': 0.6 });
    arrows.E.to(px, Y, px, Y + up(e));
    arrows.B.to(px, Y, px + bx, Y + by);
    arrows.S.to(px, Y, px + s, Y);
    const big = Math.abs(up(e)) > 26;
    for (const k of ['B', 'E', 'S']) svg.show(names[k], big);
    svg.set(names.E, { x: px + 13, y: Y + up(e) * 0.75 + 5 });
    svg.set(names.B, { x: px + bx - Math.sign(e) * 11, y: Y + by + Math.sign(e) * 7 + 5 });
    svg.set(names.S, { x: px + s + 10, y: Y + 17 });
    svg.set(stalk, { d: `M${px} ${Y + 91}V230` });
    for (const c of [grip, halo]) svg.set(c, { cx: px });
  }
  stage.drawn(draw);
  stage.numbers(() => { const e = E(px); return `[c:E] ${is(e, 0)} V/m | [a:B] ${is(B(e) * 1e6)} µT | [d:S] ${is(S(e), 0)} W/m² | Speed ${say(C / n() / 1000 - (C / n() / 1000) % 1000, 0).replace(/(\d)(?=(\d{3})+$)/g, '$1 ')} km/s`; });
  /** By a finger: close to a place where the fields are 0 or largest, it is put exactly there. */
  const to = (x) => { const q = long() * NM / 4, k = Math.round((x - X0) / q - phase * 4), best = X0 + (k + phase * 4) * q; px = limit(Math.abs(best - x) < 5 ? best : x, 44, 240); };
  stage.handle({ at: () => [px, 244], to, way: 'sideways', axes: [{ label: 'The plane along the wave', min: 44, max: 240, step: 2, get: () => px, set: (v) => { px = v; }, say: () => `E is ${say(E(px), 0)} volts per meter` }] });
  stage.slider({ label: 'E at its largest', letter: 'E₀', color: 'c', min: 100, max: 600, step: 50, get: () => e0, set: (v) => { e0 = v; }, say: (v) => `${v} V/m` });
  stage.choice({ label: 'What the wave is in', options: ['Vacuum', 'Water', 'Glass'], get: () => stuff, set: (v) => { stuff = v; } });
  let late = 0;
  // The picture moves with every frame, the words under it ten times a second: they cost more than the picture.
  const run = stage.motion((s) => { phase = (phase + s * 0.35) % 1; late += s; if (late < 0.1) draw(); else { late = 0; stage.update(); } }, { go: false });
  stage.buttons([[() => (run.on ? 'Stop the wave' : 'Let the wave run'), () => {
    if (run.on) { run.rest(); return; }
    if (stage.calm) phase = (phase + 0.25) % 1; else run.go();
  }]]);
  /** The place for the plane where the sine is at [part] of a wave. */
  const place = (part) => { const l = long() * NM; let x = X0 + (part + phase) * l; while (x - l >= 44) x -= l; while (x < 44) x += l; return x; };
  const set = (part, e = e0, s = stuff) => () => { [e0, stuff] = [e, s]; if (part !== null) px = place(part); stage.update(); };
  const ready = () => !stage.held && !run.on;
  return {
    checks: {
      zero: () => ready() && Math.abs(E(px)) < 0.06 * e0,
      down: () => ready() && E(px) < -0.97 * e0,
      four: () => ready() && e0 === 600,
      glass: () => ready() && stuff === 2,
    },
    solve: { zero: set(0.5), down: set(0.75), four: set(null, 600), glass: set(null, 600, 2) },
  };
});
