// All the water on Earth in a bucket of 10 liters. A finger takes the salty water out, and what is left fills a glass. Then the ice, and what is left
// fills a cup. Then the water in the ground. Each time the finger goes nearly to the bottom, and in the end 20 drops are left.
visual('primary-water-bucket', (stage) => {
  // Each vessel: what all of it is in mL, how much stays, and what is taken out. Of all water 97.5% is salty. Of the other 250 mL, 68.9% are ice (172) and
  // 30.8% in the ground with frozen and damp soil (77). Rivers and lakes are 0.3%, rounded up to 1 mL.
  const LOW = 272, POTS = [
    { x: 18, w: 132, h: 210, all: 10000, low: 250, step: 250, out: 'salty', c: 'a', name: '10 liters' },
    { x: 200, w: 72, h: 148, all: 250, low: 78, step: 2, out: 'ice', c: 'f', name: '1 glass' },
    { x: 306, w: 48, h: 126, all: 78, low: 1, step: 1, out: '', c: 'b', name: '78 mL' },
  ];
  let left = POTS.map((p) => p.all), now = 0;
  // The last strip is thinner than a line: it is drawn 3 units high.
  const Y = (p, ml) => LOW - Math.max(3, ml / p.all * p.h), empty = (i) => left[i] === POTS[i].low;

  const svg = stage.svg(360, 312, 'A bucket, a glass and a cup in a row');
  svg.add('path', { d: `M2 ${LOW + 3}H358`, class: 'f' });
  const zoom = svg.add('path', { class: 'd dashed' }), pots = POTS.map((p, i) => {
    const g = svg.group(), gone = g.add('rect', { x: p.x, y: LOW - p.h, width: p.w, class: `${p.c} solid plain`, style: 'fill-opacity:.16' }), full = g.add('rect', { x: p.x, width: p.w });
    g.add('path', { d: `M${p.x} ${LOW - p.h - 12}V${LOW - 2}q0 3 3 3h${p.w - 6}q3 0 3 -3V${LOW - p.h - 12}`, style: 'stroke:var(--text);stroke-width:3;stroke-opacity:.8' });
    if (!i) g.add('path', { d: `M${p.x} ${LOW - p.h - 10}Q${p.x + p.w / 2} ${LOW - p.h - 62} ${p.x + p.w} ${LOW - p.h - 10}`, style: 'stroke:var(--text);stroke-width:3;stroke-opacity:.8' });
    g.add('text', { x: p.x + p.w / 2, y: LOW + 22, class: 'strong middle' }, p.name);
    return { p, gone, full, word: g.add('text', { x: p.x + p.w / 2, y: LOW - p.h * 0.6, class: 'strong middle', style: 'fill:var(--text)' }, p.out) };
  });
  const line = svg.add('path', { class: 'e bold' }), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const notes = [svg.add('text', { x: 356, y: LOW - POTS[1].h - 20, class: 'strong end b' }, 'in the ground'), svg.add('text', { x: 356, y: LOW + 38, class: 'strong end d' }, 'rivers, lakes')];
  const over = () => now === 2 && empty(2) && !stage.held;
  function draw() {
    // Let go at the bottom: what is left fills the next one.
    if (!stage.held && empty(now) && now < 2) now++;
    pots.forEach(({ p, gone, full, word }, i) => {
      const y = Y(p, left[i]);
      for (const e of [gone, full, word]) svg.show(e, i <= now);
      svg.set(gone, { height: y - LOW + p.h });
      svg.set(full, { y, height: LOW - y, class: `${empty(i) ? 'd' : p.c} solid plain`, style: empty(i) ? null : 'fill-opacity:.55' });
    });
    svg.show(zoom, now > 0);
    svg.set(zoom, { d: POTS.slice(0, now).map((p, i) => { const q = POTS[i + 1]; return `M${p.x + p.w + 2} ${Y(p, p.low)}L${q.x - 2} ${LOW - q.h}M${p.x + p.w + 2} ${LOW - 2}H${q.x - 2}`; }).join('') });
    const p = POTS[now], y = Y(p, left[now]);
    for (const e of [line, halo, grip]) svg.show(e, !over());
    svg.set(line, { d: `M${p.x} ${y}h${p.w}` });
    for (const e of [halo, grip]) svg.set(e, { cx: p.x, cy: y });
    svg.show(notes[0], now === 2);
    svg.show(notes[1], now === 2 && empty(2));
  }
  stage.drawn(draw);
  const take = (ml) => { const p = POTS[now]; left[now] = limit(snap(ml, p.step), p.low, p.all); };
  const pull = stage.handle({
    at: () => [POTS[now].x, Y(POTS[now], left[now])], way: 'upright', to: (x, y) => take((LOW - y) / POTS[now].h * POTS[now].all),
    axes: [{
      label: 'Taken out, as a part of 100', min: 0, max: 100, step: 5, get: () => { const p = POTS[now]; return (p.all - left[now]) / (p.all - p.low) * 100; },
      set: (v) => { const p = POTS[now]; take(p.all - v / 100 * (p.all - p.low)); },
    }],
  });
  const ml = (v) => `**${v >= 10000 ? '10 000' : v} mL**`;
  stage.numbers(() => `Taken out: ${ml(POTS[now].all - left[now])} | Left: ${ml(left[now])}`);
  const again = stage.buttons([['Start again', () => { left = POTS.map((p) => p.all); now = 0; }]]);
  const both = () => { pull.show(!over()); again.show(now > 0); };
  stage.again.push(both);
  both();
  const done = (i) => () => !stage.held && empty(i), go = (n) => () => { left = POTS.map((p, i) => (i <= n ? p.low : p.all)); now = n; stage.update(); };
  // A short film leaves the second task out: then the third one takes out the ice first.
  const film = (i) => async (f) => { for (let k = now; k <= i; k++) { const p = POTS[k]; await f.move([p.x, LOW - p.h], [p.x, LOW], k < i ? 1.2 : 1.8); } await f.wait(0.8); };
  return { checks: { salt: done(0), ice: done(1), ground: done(2) }, solve: { salt: go(0), ice: go(1), ground: go(2) }, film: { salt: film(0), ice: film(1), ground: film(2) } };
});
