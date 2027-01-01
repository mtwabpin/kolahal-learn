// A set without its members (a Bloom filter): a name that is put in lights three of 24 bits, and nothing else of it is kept. A name is in the set,
// perhaps, when all three of its bits are lit. The bits come from a real hash of the letters.
visual('programming-maybe-bits', (stage) => {
  const W = 360, H = 328, BITS = 24, TIMES = 3, SEED = 1722, BIT = 29, BOTTOM = 148, ROW = 59;
  const NAMES = ['Ana', 'Ben', 'Chen', 'Dina', 'Emil', 'Fatma', 'Goran', 'Hana', 'Ivo', 'Juma', 'Kavi', 'Lena'];
  const mix = (x) => { x ^= x >>> 16; x = Math.imul(x, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); return (x ^ (x >>> 16)) >>> 0; };
  const hash = (word, seed) => [...word].reduce((x, c) => mix(Math.imul(x, 31) + c.charCodeAt(0)), mix(seed));
  const bitsOf = NAMES.map((name) => Array.from({ length: TIMES }, (_, j) => hash(name, SEED * TIMES + j) % BITS));
  let put = [], asked = 0; // the names put in, and the one that is looked at
  const lit = () => new Set(put.flatMap((i) => bitsOf[i])), says = (i) => { const on = lit(); return bitsOf[i].every((b) => on.has(b)); };
  const svg = stage.svg(W, H, '24 bits, twelve names, and lines from the chosen name to its three bits'), shapes = svg.group();
  const INK = 'stroke:none;fill:var(--text);font-weight:600';
  const bitAt = (b) => [6 + (b % 12) * BIT + BIT / 2, 4 + Math.floor(b / 12) * 32 + 14], nameAt = (i) => [(i % 4) * 90, BOTTOM + Math.floor(i / 4) * ROW];
  stage.drawn(() => {
    shapes.clear();
    const on = lit(), own = bitsOf[asked], yes = says(asked), inside = put.includes(asked), color = !yes ? 'c' : inside ? 'd' : 'b';
    for (const b of own) {
      const [x, y] = bitAt(b);
      shapes.add('path', { d: `M${W / 2} 100C${W / 2} 82 ${x} 92 ${x} ${y + 15}`, class: on.has(b) ? 'b bold' : 'c bold dashed' });
    }
    for (let b = 0; b < BITS; b++) {
      const [x, y] = bitAt(b), mine = own.includes(b);
      shapes.add('rect', { x: x - 12.5, y: y - 13, width: 25, height: 26, rx: 6, style: 'fill:var(--card);stroke:none' });
      shapes.add('rect', { x: x - 12.5, y: y - 13, width: 25, height: 26, rx: 6, class: on.has(b) ? 'b solid' : 'f', style: on.has(b) ? null : 'stroke-opacity:.6' });
      if (mine) shapes.add('rect', { x: x - 14, y: y - 14.5, width: 28, height: 29, rx: 7, style: 'stroke:var(--text);stroke-width:2.5' });
      shapes.add('text', { x, y: y + 5, class: on.has(b) ? 'on middle' : 'middle', style: on.has(b) ? null : 'stroke:none' }, on.has(b) ? 1 : 0);
    }
    shapes.add('rect', { x: 46, y: 100, width: W - 92, height: 36, rx: 12, class: `${color} area bold` });
    shapes.add('text', { x: W / 2, y: 123, class: 'middle', style: `${INK};font-size:15px` }, `Is ${NAMES[asked]} in the set? ${yes ? 'Perhaps.' : 'No.'}`);
    NAMES.forEach((name, i) => {
      const [x, y] = nameAt(i), inn = put.includes(i);
      shapes.add('rect', { x: x + 3, y: y + 4, width: 84, height: ROW - 8, rx: 12, class: inn ? 'd area bold' : 'f', style: inn ? null : 'stroke-opacity:.6' });
      if (i === asked) shapes.add('rect', { x: x + 1, y: y + 2, width: 88, height: ROW - 4, rx: 14, style: 'stroke:var(--text);stroke-width:2.5' });
      shapes.add('text', { x: x + 45, y: y + (inn ? 27 : 34), class: 'middle', style: `${INK};font-size:15px` }, name);
      if (inn) shapes.add('text', { x: x + 45, y: y + 44, class: 'd middle', style: 'stroke:none' }, 'put in');
    });
  });
  const ask = (i) => { asked = i; };
  const zones = NAMES.map((name, i) => {
    const [x, y] = nameAt(i), b = Object.assign(make('button'), { type: 'button' });
    b.style.cssText = `position:absolute;padding:0;margin:0;min-height:0;border:0;background:none;border-radius:12px;left:${x / W * 100}%;top:${y / H * 100}%;width:${90 / W * 100}%;height:${ROW / H * 100}%`;
    b.setAttribute('aria-label', `Ask for ${name}`);
    press(b, () => { ask(i); stage.update(); });
    stage.box.append(b);
    return b;
  });
  const look = () => zones.forEach((b, i) => b.setAttribute('aria-pressed', i === asked));
  stage.again.push(look);
  look();
  stage.numbers(() => `${put.length} ${put.length === 1 ? 'name' : 'names'} put in | [b:${lit().size} of ${BITS} bits are lit]`);
  const add = () => { if (!put.includes(asked)) put.push(asked); };
  stage.buttons([[() => (put.includes(asked) ? `${NAMES[asked]} is in` : `Put ${NAMES[asked]} in`), add], ['Start again', () => { put = []; }]]);
  const enough = () => put.length >= 4, FOUR = [0, 1, 3, 4];
  const stranger = (yes) => NAMES.findIndex((_, i) => !put.includes(i) && says(i) === yes);
  const fill = (yes) => { for (const i of [...FOUR, 2, 5, 6, 7, 8, 9]) { if (enough() && stranger(yes) >= 0) break; if (!put.includes(i)) put.push(i); } asked = stranger(yes); stage.update(); };
  const film = (yes) => async (film) => {
    for (const i of [...FOUR, 2, 5, 6, 7, 8, 9]) { if (enough() && stranger(yes) >= 0) break; if (!put.includes(i)) { if (asked !== i) await film.press(`Ask for ${NAMES[i]}`, 0.05); await film.press(`Put ${NAMES[i]} in`, 0.1); } }
    await film.press(`Ask for ${NAMES[stranger(yes)]}`, 0.6);
  };
  return {
    checks: { four: enough, no: () => enough() && !says(asked), false: () => enough() && !put.includes(asked) && says(asked) },
    solve: { four: () => { put = [...FOUR]; asked = 4; stage.update(); }, no: () => fill(false), false: () => fill(true) },
    film: { four: async (film) => { for (const i of FOUR) { if (asked !== i) await film.press(`Ask for ${NAMES[i]}`, 0.05); await film.press(`Put ${NAMES[i]} in`, 0.15); } }, no: film(false), false: film(true) },
  };
});
