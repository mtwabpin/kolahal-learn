// Why two trade: Nia is quicker at bread and at bowls than Ben. Each has 8 hours to share out, and then they swap 8 loaves for some bowls.
visual('economy-choosing-both-gain', (stage) => {
  const HOURS = 8, LOT = 8, TWO = [{ name: 'Nia', bread: 4, bowls: 4, y: 4 }, { name: 'Ben', bread: 2, bowls: 1, y: 182 }];
  const bake = [4, 4]; // the hours that each spends on bread. The rest goes to bowls
  let price = 0; // how many bowls Ben gets for 8 loaves. 0: no swap
  const LEFT = 52, CELL = 36, UNIT = 9;
  const made = (i, h = bake[i]) => [h * TWO[i].bread, (HOURS - h) * TWO[i].bowls], ALONE = [made(0, 4), made(1, 4)];
  const able = () => price > 0 && made(1)[0] >= LOT && made(0)[1] >= price;
  const has = (i) => { const [l, b] = made(i), s = able() ? (i ? -1 : 1) : 0; return [l + s * LOT, b - s * price]; };
  const sum = (k) => made(0)[k] + made(1)[k];
  const edge = (i) => LEFT + bake[i] * CELL;

  const svg = stage.svg(360, 294, 'The eight hours of Nia and of Ben, shared between bread and bowls, and under each what they have in the end');
  const rows = TWO.map(({ name, bread, bowls, y }, i) => {
    svg.add('circle', { cx: 22, cy: y + 15, r: 8, class: 'e solid' });
    svg.add('path', { d: `M9 ${y + 42}v-5a13 13 0 0 1 26 0v5z`, class: 'e solid' });
    svg.add('text', { x: 22, y: y + 58, class: 'strong middle' }, name);
    const cells = Array.from({ length: HOURS }, (_, h) => ({
      box: svg.add('rect', { x: LEFT + h * CELL + 1, y: y + 8, width: CELL - 2, height: 36, rx: 4 }), say: svg.add('text', { x: LEFT + (h + 0.5) * CELL, y: y + 31, class: 'middle' }),
    }));
    // What each has: a loaf or a bowl for each piece, and a mark where it was when both worked only for themselves.
    const loaves = Array.from({ length: 40 }, (_, k) => svg.add('path', { d: `M${LEFT + k * UNIT + 0.8} ${y + 78}v-8a3.5 4 0 0 1 7 0v8z`, class: 'b solid plain' }));
    const pots = Array.from({ length: 34 }, (_, k) => svg.add('path', { d: `M${LEFT + k * UNIT + 0.6} ${y + 92}h7.6a3.8 9 0 0 1 -7.6 0z`, class: 'a solid plain' }));
    const marks = [0, 1].map((k) => svg.add('line', { x1: LEFT + ALONE[i][k] * UNIT, x2: LEFT + ALONE[i][k] * UNIT, y1: y + (k ? 87 : 62), y2: y + (k ? 105 : 81), class: 'bold' }));
    const counts = [0, 1].map((k) => svg.add('text', { x: 46, y: y + (k ? 102 : 78), class: `${k ? 'a' : 'b'} strong end` }));
    return { bread, bowls, cells, loaves, pots, marks, counts, halo: svg.add('circle', { cy: y + 26, r: 14, class: 'e halo' }), grip: svg.add('circle', { cy: y + 26, r: 8, class: 'e grip' }) };
  });
  // The swap between them.
  const up = svg.arrow('b heavy'), down = svg.arrow('a heavy'), words = [svg.add('text', { x: 142, y: 149, class: 'b strong end' }, `${LOT} loaves`), svg.add('text', { x: 222, y: 149, class: 'a strong' })];
  const none = svg.add('text', { x: 180, y: 149, class: 'middle' });

  stage.drawn(() => {
    rows.forEach((r, i) => {
      const mine = has(i);
      r.cells.forEach((c, h) => {
        const b = h < bake[i];
        svg.set(c.box, { class: `${b ? 'b' : 'a'} area` });
        // The two numbers beside the grip make room for it.
        svg.set(c.say, { class: `${b ? 'b' : 'a'} middle`, x: LEFT + (h + 0.5) * CELL + (h === bake[i] - 1 ? -6 : h === bake[i] ? 6 : 0) }, b ? r.bread : r.bowls);
      });
      r.loaves.forEach((e, k) => svg.show(e, k < mine[0]));
      r.pots.forEach((e, k) => svg.show(e, k < mine[1]));
      r.counts.forEach((e, k) => svg.set(e, {}, mine[k]));
      r.marks.forEach((e, k) => svg.set(e, { style: `stroke:var(--${mine[k] > ALONE[i][k] ? 'good' : mine[k] < ALONE[i][k] ? 'bad' : 'text'})` }));
      for (const e of [r.halo, r.grip]) svg.set(e, { cx: edge(i) });
    });
    const on = able();
    svg.show(none, !on);
    svg.set(none, {}, price ? 'too little for this swap' : 'no swap yet');
    up.show(false);
    down.show(false);
    if (on) { up.to(160, 170, 160, 124); down.to(204, 124, 204, 170); }
    for (const w of words) svg.show(w, on);
    svg.set(words[1], {}, `${price} ${price === 1 ? 'bowl' : 'bowls'}`);
  });
  stage.numbers(() => `together | [b:${sum(0)} loaves] | [a:${sum(1)} bowls]`);
  TWO.forEach(({ name, y }, i) => {
    const set = (v) => { bake[i] = limit(Math.round(v), 0, HOURS); };
    stage.handle({
      at: () => [edge(i), y + 26], to: (x) => set((x - LEFT) / CELL), way: 'sideways',
      axes: [{ label: `Hours that ${name} bakes`, min: 0, max: HOURS, step: 1, get: () => bake[i], set, say: (v) => `${v} hours of bread, ${HOURS - v} of bowls` }],
    });
  });
  stage.slider({ label: 'Bowls for 8 loaves', color: 'a', min: 0, max: 10, get: () => price, set: (v) => { price = v; }, say: (v) => (v ? String(v) : 'no swap') });
  const put = (a, b, p) => () => { bake[0] = a; bake[1] = b; price = p; stage.update(); };
  const than = (i) => { const h = has(i), a = ALONE[i]; return h[0] < a[0] || h[1] < a[1] ? -1 : h[0] + h[1] > a[0] + a[1] ? 1 : 0; };
  return {
    checks: { more: () => sum(0) >= 24 && sum(1) > 20, most: () => sum(0) >= 24 && sum(1) === 24, both: () => able() && than(0) > 0 && than(1) > 0, limit: () => able() && price === 8 && than(0) === 0 && than(1) > 0 },
    solve: { more: put(3, 6, 0), most: put(2, 8, 0), both: put(2, 8, 6), limit: put(2, 8, 8) },
  };
});
