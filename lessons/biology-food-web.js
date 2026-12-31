// Energy in a food web: each one passes on a tenth of what it takes in. A finger takes one out of the web, and the numbers
// of all the others follow. The yellow areas are true to scale.
visual('biology-food-web', (stage) => {
  const GRASS = 10000, OUT = 314, HALF = 58;
  // eats: whom it feeds on. The order is from the grass up, so each can be worked out from those before it.
  const LIFE = {
    grass: { name: 'Grass', x: 118, y: 292, eats: [] }, hopper: { name: 'Grasshopper', x: 60, y: 208, eats: ['grass'] }, mouse: { name: 'Mouse', x: 196, y: 208, eats: ['grass'] },
    frog: { name: 'Frog', x: 60, y: 122, eats: ['hopper'] }, weasel: { name: 'Weasel', x: 182, y: 122, eats: ['mouse'] }, owl: { name: 'Owl', x: 118, y: 36, eats: ['frog', 'weasel', 'mouse'] },
  };
  const CAN = ['weasel', 'frog', 'mouse', 'hopper', 'grass'], out = new Set();
  let drag = null;
  const park = (id) => [OUT, 48 + 58 * CAN.indexOf(id)];

  /** What each takes in, in kJ: a tenth of what its food took in, shared by all that eat the same. */
  function energy() {
    const e = {}, flows = [];
    for (const id of Object.keys(LIFE)) {
      if (out.has(id)) { e[id] = 0; continue; }
      e[id] = id === 'grass' ? GRASS : 0;
      for (const food of LIFE[id].eats.filter((f) => !out.has(f))) {
        const eaters = Object.keys(LIFE).filter((o) => LIFE[o].eats.includes(food) && !out.has(o)), part = e[food] / 10 / eaters.length;
        e[id] += part;
        flows.push([food, id, part]);
      }
    }
    return { e, flows };
  }

  const svg = stage.svg(360, 316, 'A food web: grass, a grasshopper, a mouse, a frog, a weasel and an owl');
  svg.add('rect', { x: OUT - 44, y: 2, width: 88, height: 312, rx: 20, class: 'f dashed' });
  svg.add('text', { x: OUT, y: 20, class: 'middle' }, 'Taken out');
  const all = svg.group();
  const place = (id) => (drag?.id === id ? [drag.x, drag.y] : out.has(id) ? park(id) : [LIFE[id].x, LIFE[id].y]);
  const link = { 'mouse owl': (a, b) => `M${a[0] + 40} ${a[1] - 20}C${a[0] + 66} 130 ${a[0] + 60} 60 ${b[0] + HALF + 12} ${b[1] + 6}` };
  function draw() {
    if (drag && !stage.held) { if (drag.x > 236) out.add(drag.id); else out.delete(drag.id); drag = null; }
    all.clear();
    const { e, flows } = energy();
    for (const [food, id, part] of flows) {
      const a = [LIFE[food].x, LIFE[food].y], b = [LIFE[id].x, LIFE[id].y];
      const x1 = food === 'grass' ? b[0] : a[0], y1 = a[1] - 20, y2 = b[1] + 27, x2 = b[0] + limit(x1 - b[0], -34, 34);
      const bent = link[`${food} ${id}`]?.(a, b), head = bent ? [b[0] + HALF + 3, b[1] + 5] : [x2, y2 - 6];
      const look = part ? { class: 'b', style: `stroke-width:${limit(Math.sqrt(part) / 3.2, 1.4, 10)}` } : { class: 'f dashed' };
      all.add('path', { d: bent ?? `M${x1} ${y1}L${x2} ${y2}`, ...look });
      all.add('path', { d: bent ? `M${head[0]} ${head[1]}l11 -5v10Z` : `M${head[0]} ${head[1]}l-6 11h12Z`, class: part ? 'b solid' : 'f solid', style: 'stroke:none' });
    }
    for (const [id, { name }] of Object.entries(LIFE)) {
      const [x, y] = place(id), away = out.has(id) && drag?.id !== id, grass = id === 'grass', wide = grass && !away ? 200 : away ? 80 : 2 * HALF, high = away ? 34 : 40;
      if (away) {
        all.add('rect', { x: x - 40, y: y - 17, width: 80, height: 34, rx: 17, style: 'fill:var(--tile);stroke:none' });
        all.add('text', { x, y: y + 4.5, class: 'middle' }, name);
        continue;
      }
      if (drag?.id === id) all.add('rect', { x: LIFE[id].x - wide / 2, y: LIFE[id].y - 20, width: wide, height: 40, rx: 14, class: 'f dashed' });
      const none = !e[id];
      all.add('rect', { x: x - wide / 2, y: y - high / 2, width: wide, height: high, rx: grass ? 6 : 14, class: none ? 'c' : 'f', style: `fill:color-mix(in srgb, var(--c) 14%, var(--card));stroke-width:${none ? 2 : 1}` });
      // 0.8 square units for each kJ: the grass fills its whole box.
      const side = Math.sqrt(0.8 * e[id]);
      if (grass) all.add('rect', { x: x - 100, y: y - 20, width: 200, height: 40, rx: 6, class: 'b', style: 'fill:color-mix(in srgb, var(--c) 45%, var(--card));stroke:none' });
      else all.add('rect', { x: x - 40 - side / 2, y: y - side / 2, width: side, height: side, class: 'b solid', style: 'stroke:none' });
      const tx = grass ? x : x + 17;
      all.add('text', { x: tx, y: y - 3, class: 'middle', style: `fill:var(--text);stroke:none;${name.length > 8 ? 'font-size:12.5px' : ''}` }, name);
      all.add('text', { x: tx, y: y + 13, class: 'middle', style: `fill:var(--text);stroke:none;font-weight:600` }, none ? 'no food' : grass ? '10 000 kJ' : `${say(e[id], 1)} kJ`);
    }
  }
  stage.drawn(draw);
  stage.numbers(() => `The owl gets **${say(energy().e.owl, 1)} kJ** of 10 000 kJ`);
  for (const id of CAN) {
    stage.handle({
      at: () => place(id), to: (x, y) => { drag = { id, x: limit(x, 50, 320), y: limit(y, 20, 296) }; },
      axes: [{ label: LIFE[id].name, min: 0, max: 1, step: 1, get: () => Number(out.has(id)), set: (v) => { if (v) out.add(id); else out.delete(id); }, say: (v) => (v ? 'taken out' : 'in the web') }],
    });
  }
  // The boxes are wide: a finger can take them at their ends too.
  for (const id of CAN) {
    for (const side of [-1, 1]) {
      const aside = () => side * (out.has(id) ? 20 : id === 'grass' ? 60 : 36);
      let from = 0;
      stage.handle({
        at: () => { const [x, y] = place(id); if (!stage.held) from = aside(); return [x + from, y]; },
        to: (x, y) => { drag = { id, x: limit(x - from, 50, 320), y: limit(y, 20, 296) }; },
      });
      // The film moves each one by its middle only.
      stage.parts.pop();
    }
  }
  const only = (...ids) => () => { out.clear(); for (const id of ids) out.add(id); stage.update(); };
  const settled = () => !drag && out.size === 1;
  return {
    checks: { more: () => settled() && energy().e.owl > 33, least: () => settled() && out.has('mouse'), all: () => settled() && out.has('grass') },
    solve: { more: only('weasel'), least: only('mouse'), all: only('grass') },
  };
});
