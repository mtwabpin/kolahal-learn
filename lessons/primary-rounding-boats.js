// 43 each time: children who need boats for ten (up to 5), oranges for full boxes of ten (down to 4), and a lock that opens at 43 and at nothing near it.
visual('primary-rounding-boats', (stage) => {
  const ALL = 43, TEN = 10, TRACK = 282, X0 = 40, X1 = 320, SKIN = ['#8d5a3b', '#c98f63', '#e8b98f', '#6b4430'];
  let scene = 0, count = [0, 0], dial = 36;
  const svg = stage.svg(360, 312, '43 children on a shore and boats for ten each, or 43 oranges and boxes, or a lock with a number'), many = svg.group(), lock = svg.group();
  const range = () => (scene < 2 ? [0, 6] : [34, 50]), value = () => (scene < 2 ? count[scene] : dial), X = () => { const [a, b] = range(); return X0 + (value() - a) / (b - a) * (X1 - X0); };
  svg.add('path', { d: `M${X0} ${TRACK}H${X1}`, class: 'f heavy' }); const gone = svg.add('path', { class: 'e heavy' }), ticks = svg.add('path', { class: 'f bold' });
  const grips = [svg.add('circle', { cy: TRACK, r: 15, class: 'e halo' }), svg.add('circle', { cy: TRACK, r: 9, class: 'e grip' })];
  const thing = (x, y, i) => {
    if (scene) { many.add('circle', { cx: x, cy: y, r: 7.4, style: 'fill:#ee9a3a;stroke:#b86a1a;stroke-width:1' }); many.add('path', { d: `M${x} ${y - 6}l3 -3`, style: 'stroke:#5f9a4a;stroke-width:2' }); } else { many.add('circle', { cx: x, cy: y, r: 7.2, style: `fill:${SKIN[i % 4]};stroke:none` }); many.add('path', { d: `M${x - 7.2} ${y - 0.5}a7.2 7.2 0 0 1 14.4 0q-7 -5 -14.4 0z`, style: `fill:${i % 3 ? '#3a2a22' : '#7a4a25'};stroke:none` }); }
  };
  const BOX = (k) => [14 + (k % 3) * 114, 92 + Math.floor(k / 3) * 84], left = () => Math.max(0, ALL - count[scene] * TEN);
  stage.drawn(() => {
    many.clear(); lock.clear();
    if (scene < 2) {
      const n = count[scene];
      many.add('rect', { x: 4, y: 4, width: 352, height: 70, rx: 12, class: `${scene ? 'd' : 'b'} area plain` });
      if (!scene) many.add('rect', { x: 4, y: 80, width: 352, height: 168, rx: 12, class: 'a area plain' });
      for (let i = 0; i < left(); i++) thing(33 + (i % 15) * 21, 20 + Math.floor(i / 15) * 20, i);
      for (let k = 0; k < n; k++) {
        const [x, y] = BOX(k), inside = limit(ALL - k * TEN, 0, TEN);
        if (scene) many.add('path', { d: `M${x} ${y}h104v58h-104z`, style: 'fill:#c9a06a;fill-opacity:.45;stroke:#a67a42;stroke-width:3' });
        for (let i = 0; i < inside; i++) thing(x + 14 + (i % 5) * 19, y + 18 + Math.floor(i / 5) * 20, i + k * 7);
        if (!scene) many.add('path', { d: `M${x - 2} ${y + 40}H${x + 106}L${x + 92} ${y + 66}H${x + 12}Z`, style: 'fill:#a8553a;stroke:none' });
      }
    } else {
      const open = dial === ALL;
      lock.add('path', { d: open ? 'M140 124V76A40 40 0 0 1 220 76V92' : 'M140 124V86A40 40 0 0 1 220 86V124', class: 'f', style: 'stroke-width:14;fill:none' });
      lock.add('rect', { x: 100, y: 120, width: 160, height: 116, rx: 20, class: `${open ? 'd' : 'f'} area bold` });
      lock.add('rect', { x: 130, y: 144, width: 100, height: 68, rx: 12, style: 'fill:var(--card);stroke:none' });
      lock.add('text', { x: 180, y: 194, class: 'middle strong', style: 'font-size:44px;stroke:none' }, String(dial));
    }
    const x = X(), [a, b] = range(); svg.set(gone, { d: `M${X0} ${TRACK}H${round(x, 1)}` }); for (const g of grips) svg.set(g, { cx: x });
    svg.set(ticks, { d: Array.from({ length: b - a + 1 }, (_, i) => `M${round(X0 + i / (b - a) * (X1 - X0), 1)} ${TRACK + 14}v7`).join('') });
  });
  stage.numbers(() => {
    if (scene === 2) return `Number: **${dial}** | ${dial === ALL ? '[d:Open]' : 'Shut'}`;
    const full = Math.min(count[scene], Math.floor(ALL / TEN));
    return scene ? `Full boxes: **${full}** | Left over: **${ALL - full * TEN}**` : `Boats: **${count[0]}** | Still on the shore: **${left()}**`;
  });
  const set = (v) => { const [a, b] = range(), to = limit(Math.round(v), a, b); if (scene < 2) count[scene] = to; else dial = to; };
  stage.choice({ label: 'What the number is for', options: ['Boats', 'Boxes', 'Lock'], get: () => scene, set: (i) => { scene = i; } });
  // Its axis has places from 0 to 16 in each scene: the boats and the boxes use 0 to 6.
  stage.handle({ at: () => [X(), TRACK], way: 'sideways', to: (x) => { const [a, b] = range(); set(a + (x - X0) / (X1 - X0) * (b - a)); },
    axes: [{ label: 'How many', min: 0, max: 16, step: 1, get: () => value() - range()[0], set: (v) => set(range()[0] + v), say: () => String(value()) }] });
  const go = (s, v) => () => { scene = s; set(v); stage.update(); };
  return {
    checks: { boats: () => !stage.held && scene === 0 && count[0] === 5, boxes: () => !stage.held && scene === 1 && count[1] === 4, lock: () => !stage.held && scene === 2 && dial === ALL },
    solve: { boats: go(0, 5), boxes: go(1, 4), lock: go(2, ALL) },
    film: { lock: async (f) => { await f.set(0, 2); await f.set(1, 6); await f.wait(0.5); await f.set(1, 9); await f.wait(0.5); } },
  };
});
