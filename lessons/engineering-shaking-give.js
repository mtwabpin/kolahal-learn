// A jack pushes the roof of a frame to and fro, and the force over the way is drawn as it goes. A tough frame bends and stays; a brittle one is stronger, and breaks.
visual('engineering-shaking-give', (stage) => {
  // Both frames take 100 kN for the first centimeter. The tough one gives way at 200 kN and keeps this force. The brittle one breaks at 300 kN.
  const STIFF = 100, YIELD = 200, BREAK = 300, MOST = 10, GOAL = 50;
  let brittle = 0, way = 0, force = 0, taken = 0, broken = false, freed = false, far = 0, path = [[0, 0]];
  const fresh = () => { [way, force, taken, broken, freed, far, path] = [0, 0, 0, false, false, 0, [[0, 0]]]; };
  const note = () => { path.push([way, force]); if (path.length > 900) path.splice(1, 100); };
  /** The jack goes to [to] cm. Elastic as far as the frame can, and then it gives way at the same force: that part of the work stays in the steel as heat. */
  function shove(to) {
    if (broken) return;
    freed = false;
    const step = to - way, free = force + step * STIFF;
    if (!step) return;
    if (brittle) {
      if (Math.abs(free) >= BREAK) { way = Math.sign(free) * BREAK / STIFF; force = Math.sign(free) * BREAK; note(); taken = BREAK * BREAK / STIFF / 200; force = 0; broken = true; way = to; note(); return; }
      [way, force] = [to, free];
    } else {
      const held = limit(free, -YIELD, YIELD), slip = (free - held) / STIFF;
      if (slip) { way = to - slip; force = held; note(); taken += Math.abs(slip) * YIELD / 100; }
      [way, force] = [to, held];
    }
    far = Math.max(far, Math.abs(way));
    note();
  }
  const letGo = () => { if (broken) return; way = round(way - force / STIFF, 4); force = 0; note(); freed = true; };

  const svg = stage.svg(360, 306, 'A frame whose roof a jack pushes to and fro, and a curve of the force over the way');
  const X = 92, HALF = 44, GROUND = 214, ROOF = 84, U = 4.2;
  svg.add('path', { d: `M8 ${GROUND}H184`, class: 'f heavy' });
  svg.add('path', { d: `M${X - HALF} ${GROUND}V${ROOF}H${X + HALF}V${GROUND}`, class: 'f dashed' });
  const legs = svg.add('path', { class: 'b heavy', style: 'stroke-width:7' }), roof = svg.add('rect', { width: 2 * HALF + 20, height: 20, rx: 3, class: 'f', style: 'fill:color-mix(in srgb, var(--muted) 35%, var(--card))' });
  const hot = [0, 1, 2, 3].map(() => svg.add('circle', { class: 'c area' })), push = svg.arrow('e heavy');
  const grip = [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })];
  const plot = stage.plot({ svg, x: [-10.5, 10.5], y: [-330, 330], box: [212, 30, 352, 214], numbers: false, xStep: 5, yStep: 100 });
  const loop = svg.add('path', { class: 'e area', style: 'fill-opacity:.16' }), dot = svg.add('circle', { r: 5, class: 'e dot' });
  for (const v of [-10, 0, 10]) svg.add('text', { x: plot.X(v) + (v ? -Math.sign(v) * 8 : 0), y: 231, class: 'middle' }, v === 10 ? '10 cm' : say(v));
  svg.add('text', { x: 212, y: 21 }, 'force, ±300 kN');
  const BX = 20, BW = 320, KJ = (v) => BX + Math.min(1, v / 60) * BW;
  svg.add('text', { x: BX, y: 262, class: 'c strong' }, 'Energy taken');
  svg.add('rect', { x: BX, y: 272, width: BW, height: 16, rx: 2, class: 'f' });
  const bar = svg.add('rect', { x: BX, y: 272, height: 16, rx: 2, class: 'c solid plain', style: 'fill-opacity:.8' });
  svg.add('path', { d: `M${KJ(GOAL)} 266v28`, class: 'bold' });
  svg.add('text', { x: KJ(GOAL), y: 261, class: 'middle' }, `${GOAL} kJ`);
  function draw() {
    const d = way * U, fall = broken ? 74 : 0, x = X + d;
    let p = '';
    for (const s of [-1, 1]) {
      const b = X + s * HALF;
      if (broken) p += `M${b} ${GROUND}L${b + d * 0.3} ${GROUND - 44}M${b + d * 0.3 + Math.sign(d) * 12} ${GROUND - 36}L${b + d + Math.sign(d) * 8} ${ROOF + fall + 10}`;
      // Bent like a spring as far as it is elastic, and with a kink at both ends for what stays.
      else { const e = force / STIFF * U, k = d - e; p += `M${b} ${GROUND}C${b + k * 0.33} ${GROUND - 43} ${b + k * 0.67 + e} ${ROOF + 43} ${b + d} ${ROOF + 8}`; }
    }
    svg.set(legs, { d: p });
    svg.set(roof, { x: x - HALF - 10, y: ROOF - 10 + fall, transform: broken ? `rotate(${Math.sign(d) * 6} ${round(x, 1)} ${ROOF + fall})` : null });
    hot.forEach((e, i) => { const up = i > 1; svg.set(e, { cx: X + (i % 2 ? HALF : -HALF) + (up ? d : 0), cy: up ? ROOF + 16 : GROUND - 6, r: 4 + Math.min(8, taken / 7) }); svg.show(e, !brittle && taken > 0.5); });
    for (const e of grip) { svg.set(e, { cx: x, cy: ROOF - 34 }); svg.show(e, !broken); }
    const long = Math.abs(force) * 0.11, s = Math.sign(force);
    push.to(x - s * long / 2, ROOF, x + s * long / 2, ROOF, 11);
    svg.set(loop, { d: path.map(([a, b], k) => `${k ? 'L' : 'M'}${round(plot.X(a), 1)} ${round(plot.Y(b), 1)}`).join('') });
    svg.set(dot, { cx: plot.X(way), cy: plot.Y(force) });
    svg.set(bar, { width: KJ(taken) - BX });
  }
  stage.drawn(draw);
  stage.numbers(() => (broken ? `[c:Broken] at ${BREAK} kN and 3 cm | ${say(taken, 1)} kJ taken` : `Roof ${say(way, 1)} cm aside | [e:Jack] ${say(force, 0)} kN | ${say(taken, 1)} kJ taken`));
  const jack = (v) => shove(limit(snap(v, 0.5), -MOST, MOST));
  const hand = stage.handle({ at: () => [X + way * U, ROOF - 34], way: 'sideways', to: (x) => jack((x - X) / U), axes: [{ label: 'Where the jack pushes the roof', min: -MOST, max: MOST, step: 0.5, get: () => way, set: jack, say: (v) => `${say(v, 1)} cm` }] });
  stage.buttons([['Let go', letGo], ['A fresh frame', fresh]]);
  stage.choice({ label: 'The frame', options: ['Tough', 'Brittle'], get: () => brittle, set: (i) => { brittle = i; fresh(); } });
  const look = () => hand.show(!broken);
  stage.again.push(look);
  const begin = (b) => { brittle = b; fresh(); };
  return {
    checks: { bent: () => !brittle && freed && Math.abs(way) >= 1, loop: () => !stage.held && !brittle && taken >= GOAL, brittle: () => !!brittle && broken },
    solve: { bent: () => { begin(0); shove(7); letGo(); stage.update(); }, loop: () => { begin(0); for (const v of [9, -9, 9]) shove(v); stage.update(); }, brittle: () => { begin(1); shove(5); stage.update(); } },
    film: {
      bent: async (f) => { await f.set(0, 7); await f.press('Let go', 1); },
      loop: async (f) => { for (const v of [9, -9, 9]) await f.set(0, v); },
      brittle: async (f) => { await f.set(2, 1); await f.set(0, 5); },
    },
  };
});
