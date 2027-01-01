// My body, for small children: a face that senses, a heart beside a child that runs, a mouth with its teeth, and soap.
// 'first-body' is what moves, { lesson: 'senses' | 'heart' | 'teeth' | 'soap', … }; 'first-body-picture' draws pictures to choose from.
const { PAINT, MIX, PEOPLE, flat, line, head, sun, back } = art;
const skinOf = (who) => PEOPLE[who % PEOPLE.length].skin;
/** A color a little darker than that of a skin, for a nose or the lines of a hand. */
const shade = (skin, part = 24) => `color-mix(in srgb, #4a1f2c ${part}%, ${PAINT[skin]})`;
const fill = (color) => `fill:${color};stroke:none`;
const PINK = MIX('bad', 48, '#f0a0a0'), DARK = MIX('bad', 30, '#2a0f18'), LEMON = MIX('warn', 30, '#ffd94a'), GUM = MIX('bad', 38, '#e59a9a'), FOAM = MIX('info', 8, '#ffffff'), ICE = MIX('info', 42, '#eaf8ff');
const near = (a, b, x, y, r) => Math.hypot(a - x, b - y) < r;
const soft = (t) => t * t * (3 - 2 * t);

/** A part of the picture that is cut off at its edge: a group, and the shape that cuts. */
function cut(g, tag, attributes) {
  const id = `cut${Math.random().toString(36).slice(2, 9)}`, clip = g.add('clipPath', { id });
  clip.append(document.createElementNS('http://www.w3.org/2000/svg', tag));
  g.set(clip.firstChild, attributes);
  return g.group({ 'clip-path': `url(#${id})` });
}
/** Where a thing goes: a dashed ring. */
const ring = (g, x, y, r) => { for (const style of [UNDER, 'stroke:var(--accent);stroke-width:3.5;stroke-dasharray:7 7']) g.add('circle', { cx: x, cy: y, r, style }); };
/** Under a mark, so that it is seen on every color. */
const UNDER = 'stroke:var(--card);stroke-opacity:.6;stroke-width:6.5';
/** The dotted way there, from one place to another. */
function way(g, x1, y1, x2, y2, r1 = 34, r2 = 34) {
  const l = Math.hypot(x2 - x1, y2 - y1), [ux, uy] = [(x2 - x1) / l, (y2 - y1) / l], [ex, ey] = [x2 - ux * r2, y2 - uy * r2];
  if (l < r1 + r2 + 12) return;
  for (const style of [UNDER, 'stroke:var(--accent);stroke-width:4;stroke-dasharray:1 9']) g.add('path', { d: `M${x1 + ux * r1} ${y1 + uy * r1}L${ex - ux * 10} ${ey - uy * 10}`, style });
  g.add('path', { d: `M${ex} ${ey}L${ex - ux * 13 - uy * 8} ${ey - uy * 13 + ux * 8}L${ex - ux * 13 + uy * 8} ${ey - uy * 13 - ux * 8}Z`, style: fill('var(--accent)') });
}

/**
 * Something that a finger pulls: o has x and y. drop(o) is called when it was let go, and says whether it has found a place. If it hasn't, it goes
 * back to o.home, unless it was moved with keys, which go step by step. grip: how far the finger is from its middle. moved() is called for each move.
 */
function pulled(stage, halos, o, { label, size = 31, grip = [0, 0], box = [20, 20, 340, 320], drop, moved = () => {} }) {
  const halo = halos.add('circle', { r: size, class: 'halo e here' });
  const go = (x, y) => { o.x = limit(x, box[0], box[2]); o.y = limit(y, box[1], box[3]); o.used = o.fresh = true; o.keys = !stage.held; moved(o); };
  const handle = stage.handle({
    at: () => [o.x + grip[0], o.y + grip[1]], to: (x, y) => go(x - grip[0], y - grip[1]),
    axes: [
      { label: `${label}: left and right`, min: box[0], max: box[2], step: 10, get: () => o.x, set: (v) => go(v, o.y) },
      { label: `${label}: up and down`, min: box[1], max: box[3], step: 10, get: () => o.y, set: (v) => go(o.x, v) },
    ],
  });
  return {
    o,
    /** Before each picture. rest: it is where it belongs, and nothing says that it can be pulled. */
    settle(on = true, rest = () => false) {
      if (o.fresh && !stage.held) {
        o.fresh = false;
        // It is as at the start then, with what shows the way.
        if (!drop?.(o) && !o.keys && o.home) { [o.x, o.y] = o.home; o.used = false; }
      }
      handle.show(on);
      halos.set(halo, { cx: o.x + grip[0], cy: o.y + grip[1] });
      halos.show(halo, on && !rest());
      halo.classList.toggle('here', !o.used);
    },
  };
}

// ---- Things ----

const THINGS = {
  bell(g) {
    g.add('rect', { x: -4.5, y: -31, width: 9, height: 17, rx: 4, style: flat('wood') });
    g.add('circle', { cx: 0, cy: 18, r: 6, style: flat('wood') });
    g.add('path', { d: 'M-22 15Q-16 9 -14 -3Q-12 -18 0 -18Q12 -18 14 -3Q16 9 22 15Z', style: `${flat('sun')};stroke:${PAINT.sun};stroke-width:3` });
    g.add('path', { d: 'M-7 -9Q-9 -2 -10 5', style: line('white', 3) });
  },
  flower(g) {
    g.add('path', { d: 'M0 0Q3 16 -3 31', style: `stroke:${MIX('good', 75, '#3f7a4a')};stroke-width:4.5` });
    g.add('path', { d: 'M0 22Q10 10 18 13Q14 25 0 22Z', style: fill(MIX('good', 75, '#3f7a4a')) });
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; g.add('circle', { cx: 13.5 * Math.sin(a), cy: -8 - 13.5 * Math.cos(a), r: 8, style: `fill:${PINK};stroke:${MIX('bad', 65, '#c66')};stroke-width:1` }); }
    g.add('circle', { cx: 0, cy: -8, r: 8, style: flat('sun') });
  },
  lemon(g) {
    g.add('circle', { r: 26, style: fill(LEMON) });
    g.add('circle', { r: 21.5, style: flat('white') });
    for (let i = 0; i < 8; i++) { const a = (i + 0.07) / 8 * TAU, b = (i + 0.93) / 8 * TAU; g.add('path', { d: `M${3 * Math.sin((a + b) / 2)} ${-3 * Math.cos((a + b) / 2)}L${18 * Math.sin(a)} ${-18 * Math.cos(a)}A18 18 0 0 1 ${18 * Math.sin(b)} ${-18 * Math.cos(b)}Z`, style: `${fill(LEMON)};stroke:${LEMON};stroke-width:1` }); }
  },
  ice(g) {
    const edge = `stroke:${MIX('info', 70, '#8fc7e8')};stroke-width:2`;
    g.add('path', { d: 'M0 -26L23 -14V13L0 26L-23 13V-14Z', style: `fill:${ICE};${edge}` });
    g.add('path', { d: 'M0 -2L23 -14V13L0 26Z', style: `fill:${MIX('info', 60, '#bfe4f7')};${edge}` });
    g.add('path', { d: 'M0 -26L23 -14L0 -2L-23 -14Z', style: `fill:${FOAM};${edge}` });
    g.add('path', { d: 'M-16 -4V8', style: 'stroke:#fff;stroke-width:4' });
  },
};
const thing = (g, name, x, y, size = 1, turn = 0) => THINGS[name](g.group({ transform: `translate(${round(x, 1)} ${round(y, 1)}) rotate(${turn}) scale(${size})` }));

/** An open hand with its middle at [x], [y], 110 tall at size 1, the thumb on the left. nails: it is seen from its back. */
function palm(g, x, y, size, skin, { nails = false, sleeve } = {}) {
  const h = g.group({ transform: `translate(${x} ${y}) scale(${size})` }), c = PAINT[skin], pen = (w) => `stroke:${c};stroke-width:${w}`;
  h.add('path', { d: 'M0 20V74', style: pen(40) });
  if (sleeve) h.add('path', { d: 'M-27 62H27V104H-27Z', style: `${flat(sleeve)};stroke:${PAINT[sleeve]};stroke-width:6` });
  h.add('rect', { x: -32, y: -26, width: 64, height: 66, rx: 20, style: fill(c) });
  h.add('path', { d: 'M-20 22Q-36 14 -50 -12', style: pen(17) });
  for (const [x1, x2, y2] of FINGERS) h.add('path', { d: `M${x1} -16L${x2} ${y2}`, style: pen(14.5) });
  const fine = `stroke:${shade(skin, 30)};stroke-width:2`;
  if (nails) for (const [, x2, y2] of [...FINGERS, [0, -51, -13]]) h.add('ellipse', { cx: x2, cy: y2 - 1, rx: 4.3, ry: 5.2, style: fill(`color-mix(in srgb, #fff 45%, ${c})`) });
  else h.add('path', { d: 'M-25 0Q-4 -12 26 -9M-27 8Q-6 4 6 30', style: fine });
  return h;
}
const FINGERS = [[-24, -30, -56], [-8, -10, -70], [8.5, 11, -68], [24, 31, -53]];

// ---- The senses ----

/** A face, 190 tall with its middle at 180, 132. look: where its eyes go. eyes: open, shut or tight. hat: the height of its edge. mouth: tongue, smile. */
function face(g, { who = 1, look, eyes = 'open', hat, mouth = 'tongue', color = 'cloth' } = {}) {
  const { skin, hair } = PEOPLE[who], c = fill(PAINT[skin]), dark = shade(skin);
  if (who === 1 || who === 2) g.add('path', { d: 'M92 120Q92 36 180 36Q268 36 268 120Q268 190 280 226H80Q92 190 92 120Z', style: flat(hair) });
  g.add('path', { d: 'M66 340V282Q70 250 124 244L154 238H206L236 244Q290 250 294 282V340Z', style: flat(color) });
  g.add('path', { d: 'M156 206H204V238Q180 262 156 238Z', style: fill(shade(skin, 12)) });
  for (const s of [-1, 1]) {
    g.add('ellipse', { cx: 180 + s * 83, cy: 136, rx: 17, ry: 25, style: c });
    g.add('path', { d: `M${180 + s * 82} 124Q${180 + s * 95} 128 ${180 + s * 88} 139Q${180 + s * 82} 145 ${180 + s * 86} 151`, style: `stroke:${dark};stroke-width:3` });
  }
  g.add('ellipse', { cx: 180, cy: 134, rx: 79, ry: 90, style: c });
  g.add('path', { d: 'M99 130Q92 38 180 38Q268 38 261 130Q250 88 206 78Q140 74 118 92Q104 106 99 130Z', style: flat(hair) });
  for (const s of [-1, 1]) {
    const x = 180 + s * 33, y = 122;
    if (eyes === 'open') {
      const [dx, dy] = look ? [look[0] - x, look[1] - y] : [0, 0], l = Math.hypot(dx, dy) || 1, k = Math.min(4, l / 8) / l;
      g.add('ellipse', { cx: x, cy: y, rx: 14.5, ry: 16, style: 'fill:#fff;stroke:none' });
      g.add('circle', { cx: x + dx * k, cy: y + dy * k, r: 10.5, style: fill('#2b1f2b') });
      g.add('circle', { cx: x + dx * k - 3, cy: y + dy * k - 3.5, r: 3, style: fill('#fff') });
      g.add('path', { d: `M${x - 13} ${y - 27}Q${x} ${y - 34} ${x + 13} ${y - 27}`, style: `stroke:${PAINT[hair]};stroke-width:4.5` });
    } else if (eyes !== 'none') g.add('path', { d: eyes === 'shut' ? `M${x - 14} ${y + 3}Q${x} ${y - 13} ${x + 14} ${y + 3}` : `M${x + s * 12} ${y - 10}L${x - s * 9} ${y}L${x + s * 12} ${y + 10}`, style: 'stroke:#2b1f2b;stroke-width:5' });
  }
  g.add('path', { d: 'M180 134Q187 148 194 155Q199 168 180 168Q161 168 166 155Q173 148 180 134Z', style: fill(shade(skin, 16)) });
  for (const s of [-1, 1]) g.add('ellipse', { cx: 180 + s * 6.5, cy: 163, rx: 3.6, ry: 2.6, style: fill(shade(skin, 58)) });
  if (mouth === 'smile') g.add('path', { d: 'M145 180Q180 190 215 180Q206 212 180 212Q154 212 145 180Z', style: `${flat('white')};stroke:${DARK};stroke-width:4` });
  else {
    g.add('path', { d: 'M147 180Q180 188 213 180Q208 212 180 212Q152 212 147 180Z', style: fill(DARK) });
    g.add('path', { d: 'M156 183.5Q180 189 204 183.5L201 190Q180 194 159 190Z', style: flat('white') });
    g.add('path', { d: 'M163 204Q164 194 180 196Q196 194 197 204V212Q197 229 180 229Q163 229 163 212Z', style: fill(PINK) });
    g.add('path', { d: 'M180 203V217', style: `stroke:${MIX('bad', 60, '#b55')};stroke-width:2.5` });
  }
  if (hat !== undefined) {
    g.add('circle', { cx: 180, cy: 20, r: 13, style: flat('white') });
    g.add('path', { d: `M98 ${hat + 8}Q100 28 180 28Q260 28 262 ${hat + 8}Z`, style: flat('info') });
    g.add('rect', { x: 92, y: hat, width: 176, height: 27, rx: 13, style: fill(MIX('info', 60, '#fff')) });
  }
}
function butterfly(g, x, y, size = 1) {
  const b = g.group({ transform: `translate(${x} ${y}) scale(${size})` });
  for (const s of [-1, 1]) {
    b.add('path', { d: `M0 2Q${s * 8} -26 ${s * 25} -20Q${s * 30} -2 0 4Z`, style: flat('bad') });
    b.add('path', { d: `M0 4Q${s * 22} 2 ${s * 20} 15Q${s * 10} 25 0 8Z`, style: flat('warn') });
    b.add('circle', { cx: s * 17, cy: -11, r: 4, style: flat('white') });
    b.add('path', { d: `M0 -9Q${s * 3} -19 ${s * 8} -21`, style: line('ink', 2) });
  }
  b.add('path', { d: 'M0 -8V14', style: line('text', 5) });
}
/** What each thing is for: where it goes, which places take it, and how it lies there. */
const SENSES = {
  bell: { at: [44, 136], from: [[97, 136, 62], [263, 136, 40]], mark: [97, 136, 30], label: 'The bell' },
  flower: { at: [119, 187], from: [[180, 154, 46]], mark: [180, 154, 24], label: 'The flower', turn: 24 },
  lemon: { at: [180, 247], from: [[180, 216, 50]], mark: [180, 214, 24], label: 'The lemon' },
  ice: { at: [318, 208], from: [[318, 200, 58]], mark: [318, 200, 36], label: 'The ice' },
};

/** goals: eyes (the hat is pulled up), bell, or others, and things: what lies on the tray. Without a goal all of it is there. */
function senses(stage, { who = 1, things = Object.keys(SENSES) }) {
  const svg = stage.svg(360, 344, 'A face, a hand, and things to pull to them'), room = cut(svg, 'rect', { width: 360, height: 344, rx: 20 });
  const under = room.group(), halos = room.group(), over = room.group(), UP = 62, DOWN = 118;
  let goal = null, hat = UP, hatUsed = false, last = null, help = false, shown = things;
  const all = things.map((name) => ({ name, x: 0, y: 0, home: [0, 0], on: false }));
  const lay = () => {
    shown = goal === 'eyes' ? [] : goal === 'ears' ? ['bell'] : goal === 'others' ? ['flower', 'lemon', 'ice'] : things;
    let i = 0;
    for (const t of all) {
      t.on = t.used = t.fresh = false;
      if (!shown.includes(t.name)) continue;
      t.home = [[180], [110, 250], [70, 180, 290], [52, 137, 223, 308]][shown.length - 1][i++];
      [t.x, t.y] = t.home = [t.home, 302];
    }
  };
  const drop = (t) => {
    const s = SENSES[t.name];
    // The skin is everywhere: ice is felt on the arm, the hand, the head.
    t.on = s.from.some(([x, y, r]) => near(t.x, t.y, x, y, r)) || (t.name === 'ice' && near(t.x, t.y, 180, 134, 92));
    if (!t.on) return false;
    if (t.name !== 'ice' || near(t.x, t.y, ...s.from[0])) [t.x, t.y] = s.at;
    last = t;
    return true;
  };
  const take = (t) => { t.on = false; if (last === t) last = null; };
  const pulls = all.map((o) => pulled(stage, halos, o, { label: SENSES[o.name].label, drop, moved: take }));
  const edge = halos.add('circle', { r: 30, class: 'halo e' });
  const cuff = stage.handle({
    at: () => [180, hat + 13], way: 'upright', to: (_, y) => { hat = limit(y - 13, UP, DOWN); hatUsed = true; },
    axes: [{ label: 'The hat', min: 0, max: DOWN - UP, step: 7, get: () => DOWN - hat, set: (v) => { hat = DOWN - v; hatUsed = true; } }],
  });
  stage.drawn(() => {
    for (const p of pulls) p.settle(shown.includes(p.o.name), () => p.o.on);
    if (!stage.held && hat < DOWN - 22 && hat > UP) hat = hat < UP + 26 ? UP : hat;
    const wool = goal === 'eyes', sees = hat < UP + 26, held = all.find((t) => stage.held && t.fresh), skin = skinOf(who);
    cuff.show(wool);
    svg.show(edge, wool && !sees);
    svg.set(edge, { cx: 180, cy: hat + 13 });
    edge.classList.toggle('here', !hatUsed);
    under.clear();
    over.clear();
    under.add('rect', { width: 360, height: 344, style: flat('day') });
    const look = held ? [held.x, held.y] : wool ? [316, 56] : last ? [last.x, last.y] : null;
    face(under, { who, look, eyes: last && !held ? { lemon: 'tight', flower: 'shut' }[last.name] ?? 'open' : 'open', hat: wool ? hat : undefined });
    if (!wool) palm(under, 318, 216, 0.66, skin, { sleeve: 'cloth' });
    if (wool) {
      butterfly(under, 316, 56, 1.15);
      if (sees) under.add('path', { d: 'M230 108L286 76', style: 'stroke:var(--accent);stroke-width:4;stroke-dasharray:1 9' });
      else way(over, 180, hat + 13, 180, 34, 26, 0);
    } else under.add('rect', { x: 8, y: 262, width: 344, height: 78, rx: 24, style: `fill:${PAINT.face};stroke:${PAINT.soft};stroke-width:2` });
    for (const t of all) {
      if (!shown.includes(t.name)) continue;
      thing(over, t.name, t.x, t.y, 1, t.on ? SENSES[t.name].turn ?? 0 : 0);
      if (t.on) {
        const lit = (d) => { for (const style of ['stroke:var(--card);stroke-opacity:.6;stroke-width:8', 'stroke:var(--accent);stroke-width:4']) over.add('path', { d, style }); };
        if (t.name === 'bell') lit('M68 126Q73 136 68 146M76 120Q84 136 76 152');
        if (t.name === 'flower') lit('M138 166q6 -6 11 -1t11 -2M142 177q6 -6 11 -1t11 -2');
        if (t.name === 'lemon') lit('M138 226L128 231M222 226L232 231M142 240L134 248M218 240L226 248');
        if (t.name === 'ice') lit([[-36, -8], [36, -8], [-34, 12], [34, 12]].map(([a, b]) => `M${t.x + a * 0.86} ${t.y + b}l${a > 0 ? 7 : -7} 0`).join(''));
      } else if (!held || held === t) {
        const [x, y, r] = SENSES[t.name].mark;
        if (goal && (goal !== 'ears' || !t.used || help)) ring(over, x, y, r);
        if (goal === 'ears' && !t.used) way(over, t.x, t.y, x, y, 38, 36);
        if (help) way(over, t.x, t.y, x, y, 38, r + 4);
      }
    }
  });
  lay();
  stage.update();
  const on = () => !stage.held && all.every((t) => !shown.includes(t.name) || t.on), put = () => { for (const t of all) if (shown.includes(t.name)) { [t.x, t.y] = SENSES[t.name].at; t.on = t.used = true; last = t; } stage.update(); };
  const each = (film) => async (f) => { for (const n of film) await f.set(all.findIndex((t) => t.name === n), ...SENSES[n].at); };
  return {
    begin(name) { goal = name; hat = name === 'eyes' ? DOWN : UP; last = null; help = false; lay(); stage.update(); },
    show() { lay(); help = true; stage.update(); },
    checks: { eyes: () => !stage.held && hat === UP, ears: on, others: on, right: on },
    solve: { eyes: () => { hat = UP; hatUsed = true; stage.update(); }, ears: put, others: put, right: put },
    film: { ears: each(['bell']), others: each(['flower', 'lemon', 'ice']), eyes: async (f) => { await f.set(all.length, DOWN - UP); } },
  };
}

// ---- The heart ----

const heart = (g, x, y, size, style = flat('bad')) => g.add('path', { d: 'M0 11C-5 6 -12.5 1 -12.5 -5A6.4 6.4 0 0 1 0 -6.8A6.4 6.4 0 0 1 12.5 -5C12.5 1 5 6 0 11Z', transform: `translate(${round(x, 1)} ${round(y, 1)}) scale(${round(size, 3)})`, style });
/** Two parts of an arm or a leg from [x], [y]: how each leans, and how long it is. Gives its end. */
function limb(g, x, y, a, b, l, style) {
  const kx = x + l * Math.sin(a), ky = y + l * Math.cos(a), ex = kx + l * Math.sin(b), ey = ky + l * Math.cos(b);
  g?.add('path', { d: `M${round(x, 1)} ${round(y, 1)}L${round(kx, 1)} ${round(ky, 1)}L${round(ex, 1)} ${round(ey, 1)}`, style });
  return [ex, ey];
}
/**
 * A child from the side, 120 tall, on the ground at [x], [y]. pace: 0 rests, 1 walks, 2 runs. turn: how far it is in its step. wheels: it is in a wheelchair.
 * beat: how much its heart is swollen, 0 to 1.
 */
function mover(g, x, y, { who = 1, pace = 0, turn = 2.2, wheels = false, beat = 0, color = 'cloth' } = {}) {
  const p = g.group({ transform: `translate(${round(x, 1)} ${round(y, 1)})` }), skin = PAINT[skinOf(who)], trousers = `stroke:${MIX('info', 40, '#2a3350')};stroke-width:11`, sleeve = `stroke:${skin};stroke-width:8`;
  const chest = (b) => heart(b, 1, -21, 0.72 + 0.16 * beat, `${flat('bad')};stroke:${PAINT.white};stroke-width:2.5`);
  const shoe = ([a, b]) => p.add('path', { d: `M${round(a - 2, 1)} ${round(b, 1)}h7`, style: `stroke:${PAINT.bad ?? 'var(--bad)'};stroke-width:8` });
  const some = Math.min(pace, 1), fast = Math.max(pace - 1, 0), swing = 0.5 * some + 0.42 * fast;
  const body = (bx, by, lean) => {
    const b = p.group({ transform: `translate(${round(bx, 1)} ${round(by, 1)}) rotate(${lean})` });
    b.add('path', { d: 'M-8 -34H8L10 0H-10Z', style: `fill:${PAINT[color]};stroke:${PAINT[color]};stroke-width:9` });
    head(b, 2, -60, 20, { who });
    return b;
  };
  if (wheels) {
    const hip = -40, a = turn * 1.1, grey = 'stroke:var(--muted)';
    p.add('path', { d: `M-20 ${hip - 34}V${hip + 6}H14L20 -9H32`, style: `${grey};stroke-width:6` });
    p.add('circle', { cx: 24, cy: -8, r: 7, style: `fill:${PAINT.face};${grey};stroke-width:4` });
    shoe(limb(p, 0, hip, 1.45, 0.25, 23, trousers));
    const b = body(-2, hip, 3 + 5 * some);
    p.add('circle', { cx: -4, cy: -27, r: 26, style: `${grey};stroke-width:6` });
    for (let i = 0; i < 6; i++) p.add('path', { d: `M-4 -27L${round(-4 + 25 * Math.cos(a + i * TAU / 6), 1)} ${round(-27 + 25 * Math.sin(a + i * TAU / 6), 1)}`, style: `${grey};stroke-width:1.5` });
    const push = some ? 0.35 * Math.sin(turn * 1.1) : 0.1;
    limb(b, 0, -30, -0.55 + push, 0.7 + push, 17, sleeve);
    chest(b);
    return;
  }
  if (pace < 0.3) {
    shoe(limb(p, 4, -31, 1.5, 0.12, 23, trousers));
    const b = body(0, -33, 0);
    limb(b, 0, -30, 0.25, 1.1, 16, sleeve);
    chest(b);
    return;
  }
  const leg = (t) => { const a = swing * Math.sin(t) + 0.12 * fast, k = 0.1 + (0.5 * some + 1 * fast) * Math.max(0, Math.cos(t)); return [a, a - k]; };
  const [one, two] = [leg(turn), leg(turn + Math.PI)], hip = -3 - Math.max(limb(null, 0, 0, ...one, 23)[1], limb(null, 0, 0, ...two, 23)[1]) - 5 * fast * Math.abs(Math.sin(turn));
  const arm = (b, t) => { const a = -swing * Math.sin(t) * 1.1; limb(b, 0, -30, a, a + 0.3 + 1.2 * fast, 16, sleeve); };
  const lean = 3 * some + 7 * fast;
  arm(p.group({ transform: `translate(0 ${round(hip, 1)}) rotate(${lean})` }), turn + Math.PI);
  shoe(limb(p, 0, hip, ...two, 23, trousers));
  shoe(limb(p, 0, hip, ...one, 23, trousers));
  const b = body(0, hip, lean);
  arm(b, turn);
  chest(b);
}
function bench(g, x, y) {
  for (const s of [-26, 26]) g.add('path', { d: `M${x + s} ${y}V${y - 62}`, style: line('wood', 6) });
  for (const h of [30, 47, 61]) g.add('path', { d: `M${x - 37} ${y - h + 4}H${x + 37}`, style: line('wood', h === 30 ? 9 : 7) });
}
const tree = (g, x, y, size = 1) => {
  g.add('rect', { x: x - 5 * size, y: y - 50 * size, width: 10 * size, height: 50 * size, style: flat('wood') });
  for (const [a, b, r] of [[0, -78, 24], [-17, -58, 18], [17, -58, 18]]) g.add('circle', { cx: x + a * size, cy: y + b * size, r: r * size, style: flat('ground') });
};
/** How often the heart beats in a minute at rest, as is usual between 6 and 11 years, and when the child walks and runs: these two are only plausible. */
const RATES = [80, 120, 160], rateAt = (v) => 80 + 40 * v, SPAN = 3, ROW = [132, 338];

/** The heart beside a child that rests, walks or runs. goals: { <check>: { to, from } }, each 0, 1 or 2. */
function beats(stage, { who = 1, wheels = false, goals = {}, start = 0 }) {
  const svg = stage.svg(360, 330, 'A child, and its heart'), up = svg.group(), room = cut(svg, 'rect', { y: 150, width: 360, height: 180, rx: 20 }), scene = room.group(), halos = room.group(), over = room.group();
  const FLOOR = 306, seat = start;
  let v = start, goal = null, from = start, rate = rateAt(start), even = 0, list = [], since = 0, turn = 2.2, far = 0, benchX = 76, used = false, help = false, fresh = false;
  const x = () => 76 + v * 104;
  /** As if it had gone on like this for a while. */
  const steady = () => { rate = rateAt(v); even = 9; list = []; for (let t = 0.35; t < SPAN; t += 60 / rate) list.push(t); since = 0.35; benchX = v < 0.3 ? x() : -90; };
  const halo = halos.add('circle', { r: 46, class: 'halo e' });
  const settle = () => { if (!stage.held && fresh) { fresh = false; v = Math.round(v); if (goal && v !== goal.to) used = false; if (stage.calm) steady(); } };
  const set = (to) => { v = limit(to, 0, 2); used = fresh = true; };
  const draw = () => {
    const moving = v > 0.3 || (!wheels && Math.abs(benchX - x()) > 3);
    up.clear();
    scene.clear();
    over.clear();
    const beat = Math.exp(-since * 7);
    up.add('rect', { x: 110, y: 52, width: 250, height: 60, rx: 30, style: flat('face') });
    up.add('path', { d: `M130 82H${ROW[1]}`, style: `stroke:${MIX('bad', 30)};stroke-width:3` });
    for (const t of list) if (t < SPAN) heart(up, ROW[0] + 8 + t / SPAN * (ROW[1] - ROW[0] - 8), 83, 0.92);
    heart(up, 70, 84, 4.5 + 0.75 * beat);
    up.add('path', { d: 'M32 62Q34 46 48 46', style: `stroke:${MIX('bad', 35, '#fff')};stroke-width:7;opacity:.7` });
    scene.add('rect', { y: 150, width: 360, height: 180, style: flat('day') });
    sun(scene, 30, 178, 10);
    scene.add('rect', { y: FLOOR - 16, width: 360, height: 50, style: flat('ground') });
    for (const i of [0, 1, 2]) tree(scene, ((i * 170 + 150 - far) % 510 + 510) % 510 - 70, FLOOR - 14, 1);
    if (!wheels && benchX > -80) bench(scene, benchX, FLOOR);
    if (v > 1.5) scene.add('path', { d: `M${x() - 66} ${FLOOR - 74}h20M${x() - 76} ${FLOOR - 50}h24M${x() - 62} ${FLOOR - 26}h14`, style: 'stroke:var(--text);stroke-opacity:.45;stroke-width:4' });
    mover(scene, x(), FLOOR, { who, wheels, pace: moving ? Math.max(v, 0.9 * (v < 0.3 ? 1 : 0)) : 0, turn, beat });
    halos.set(halo, { cx: x(), cy: FLOOR - 62 });
    halos.show(halo, !stage.held && !(goal && v === goal.to));
    halo.classList.toggle('here', !used);
    if (goal && v !== goal.to && (!used || help || stage.held)) {
      const to = 76 + goal.to * 104;
      ring(over, to, FLOOR - 62, 44);
      if (!stage.held) way(over, x(), FLOOR - 62, to, FLOOR - 62, 50, 48);
    }
  };
  stage.drawn(() => { settle(); draw(); });
  stage.handle({ at: () => [x(), FLOOR - 62], way: 'sideways', to: (a) => set((a - 76) / 104), axes: [{ label: 'The child: rest, walk, run', min: 0, max: 2, step: 1, get: () => v, set, say: (n) => ['rests', 'walks', 'runs'][Math.round(n)] }] });
  const motion = stage.motion((s) => {
    // It takes a moment until the heart has found its pace, and longer when it slows down.
    const aim = rateAt(v);
    rate += (aim - rate) * (1 - Math.exp(-s / (aim > rate ? 0.7 : 1.5)));
    since += s;
    list = list.map((t) => t + s).filter((t) => t < SPAN);
    if (since > 60 / rate) { since = 0; list.push(0); }
    const back_ = v < 0.3 && !wheels && Math.abs(benchX - x()) > 3, pace = v > 0.3 ? 40 + 95 * v : back_ ? 150 : 0;
    if (v < 0.3) { if (back_ && benchX < x()) benchX = 400; if (back_) benchX = Math.max(x(), benchX - pace * s); } else benchX -= pace * s;
    far += pace * s;
    turn += pace * s / (v > 1.4 ? 20 : 17);
    draw();
    even = Math.abs(rate - aim) < 7 && !stage.held && !back_ ? even + s : 0;
    if (!told && reached()) { told = true; stage.update(); }
  }, { held: false });
  let told = false;
  // The row of hearts shows the new pace before it is said.
  const reached = (g = goal) => !!g && !stage.held && v === g.to && even > 1.6;
  steady();
  stage.update();
  const each = (make) => Object.fromEntries(Object.entries(goals).map(([n, g]) => [n, make(g, n)]));
  return {
    begin(name) { goal = goals[name] ?? null; told = used = help = false; from = goal?.from ?? seat; v = from; steady(); stage.update(); },
    show() { v = from; used = false; help = true; told = false; steady(); stage.update(); },
    // A question asks where the child is, also while the heart still changes its pace.
    checks: each((g, name) => () => (name === 'right' ? !stage.held && v === g.to : reached(g))),
    solve: each((g) => () => { v = g.to; used = true; steady(); stage.update(); }),
    stop: () => motion.rest(),
  };
}

// ---- The teeth ----

const MOUTH = { x: 180, y: 128, rx: 150, ry: 94 }, WIDE = [34, 34, 25, 26, 29, 29, 26, 25, 34, 34], TALL = { front: 40, side: 38, back: 34 };
/** The teeth of one row, from left to right: 10 as a child has, 4 in front, one beside them on each side, and 2 at the back on each side. */
const TEETH = (() => { let x = MOUTH.x - WIDE.reduce((a, b) => a + b) / 2; return WIDE.map((w, i) => { const t = { x: x + w / 2, w: w - 1.5, kind: i < 2 || i > 7 ? 'back' : i === 2 || i === 7 ? 'side' : 'front' }; x += w; return t; }); })();
const bowAt = (x) => { const u = Math.min(Math.abs(x - MOUTH.x) / MOUTH.rx, 1); return (1 - u ** 2.6) ** (1 / 2.6); };
const gumUp = (x) => MOUTH.y - MOUTH.ry * bowAt(x), openAt = (x) => Math.max(0, 2 * MOUTH.ry * bowAt(x) - 72), gumLow = (x, shut) => MOUTH.y + MOUTH.ry * bowAt(x) - shut * openAt(x);
/** A tooth that grows down from its middle at [x], [y], or up. */
function tooth(g, kind, x, y, w, h, up, color) {
  const a = w / 2, d = {
    front: `M${-a} 0V${h - 7}Q${-a} ${h} ${-a + 6} ${h}H${a - 6}Q${a} ${h} ${a} ${h - 7}V0Z`,
    side: `M${-a} 0V${h * 0.6}Q${-a + 2} ${h * 0.9} 0 ${h + 2}Q${a - 2} ${h * 0.9} ${a} ${h * 0.6}V0Z`,
    back: `M${-a} 0V${h - 9}Q${-a} ${h} ${-a * 0.55} ${h}Q${-a * 0.2} ${h} 0 ${h - 6}Q${a * 0.2} ${h} ${a * 0.55} ${h}Q${a} ${h} ${a} ${h - 9}V0Z`,
  }[kind];
  g.add('path', { d, transform: `translate(${round(x, 1)} ${round(y, 1)})${up ? ' scale(1 -1)' : ''}`, style: `fill:${color};stroke:${MIX('text', 30, '#8a7f86')};stroke-width:1.5` });
}
const TINT = { front: MIX('info', 42, '#fffdf8'), side: MIX('info', 42, '#fffdf8'), back: MIX('accent', 42, '#fffdf8') };
/** An open mouth. food(g) draws what is between the teeth. shut: 0 to 1. tint: front and back teeth in their colors. spots: where something sticks, [x, y, size]. */
function mouth(g, { who = 0, shut = 0, tint = false, spots = [], food } = {}) {
  const xs = Array.from({ length: 31 }, (_, i) => MOUTH.x + MOUTH.rx * Math.sin((i / 30 - 0.5) * Math.PI)), put = (list, f) => list.map((x) => `${round(x, 1)} ${round(f(x), 1)}`).join('L');
  const top = put(xs, gumUp), low = put([...xs].reverse(), (x) => gumLow(x, shut)), lip = MIX('bad', 42, shade(skinOf(who), 20)), gum = `stroke:${GUM};stroke-width:20`;
  g.add('path', { d: `M${top}L${low}Z`, style: `fill:${lip};stroke:${lip};stroke-width:42` });
  g.add('path', { d: `M${top}L${low}Z`, style: `fill:${DARK};stroke:${DARK};stroke-width:12` });
  const in_ = cut(g, 'path', { d: `M${top}L${low}Z` }), ty = gumLow(180, shut);
  in_.add('ellipse', { cx: 180, cy: ty - 20, rx: 82, ry: 46, style: fill(PINK) });
  in_.add('path', { d: `M180 ${ty - 54}V${ty - 26}`, style: `stroke:${MIX('bad', 60, '#b55')};stroke-width:3` });
  food?.(g);
  g.add('path', { d: `M${top}`, style: gum });
  g.add('path', { d: `M${low}`, style: gum });
  for (const t of TEETH) {
    const color = tint ? TINT[t.kind] : 'var(--tooth, #fffdf8)';
    tooth(g, t.kind, t.x, gumUp(t.x), t.w, TALL[t.kind], false, color);
    tooth(g, t.kind, t.x, gumLow(t.x, shut), t.w, TALL[t.kind], true, color);
  }
  for (const [x, y, size] of spots) if (size > 0.05) dirt(g, x, y, size);
}
/** What sticks to a tooth or a hand. */
const dirt = (g, x, y, size = 1, color = '#6b4a2b') => g.add('path', { d: 'M-10 -2Q-9 -9 -1 -8Q8 -11 10 -2Q12 6 4 7Q-2 11 -7 6Q-12 5 -10 -2Z', transform: `translate(${round(x, 1)} ${round(y, 1)}) scale(${round(size, 2)})`, style: fill(MIX('warn', 24, color)) });
const STICKS = [[1, 0], [4, 0], [8, 0], [0, 1], [5, 1], [9, 1]].map(([i, low]) => { const { x, kind } = TEETH[i]; return [x, low ? gumLow(x, 0) - TALL[kind] * 0.55 : gumUp(x) + TALL[kind] * 0.55]; });

function apple(g, x, y, size, bitten) {
  const a = g.group({ transform: `translate(${round(x, 1)} ${round(y, 1)}) scale(${round(size, 3)})` }), c = MIX('bad', 60, '#d8343f');
  a.add('path', { d: 'M0 -20Q2 -30 7 -35', style: line('wood', 4.5) });
  a.add('path', { d: 'M5 -27Q16 -39 25 -31Q18 -21 5 -27Z', style: fill(MIX('good', 75, '#3f7a4a')) });
  a.add('path', { d: 'M0 -20Q-14 -30 -27 -18Q-38 -4 -27 17Q-17 33 0 28Q17 33 27 17Q38 -4 27 -18Q14 -30 0 -20Z', style: fill(c) });
  a.add('path', { d: 'M-22 -10Q-27 0 -22 10', style: `stroke:${MIX('bad', 20, '#ffd5d0')};stroke-width:4` });
  if (bitten) a.add('path', { d: 'M33 -14Q20 -22 14 -12Q4 -8 10 2Q6 12 17 14Q22 21 30 12Q37 -2 33 -14Z', style: `fill:${MIX('warn', 14, '#fff6d8')};stroke:${MIX('bad', 30, '#f2c9a8')};stroke-width:2` });
}
const FOODS = {
  apple(g) { // a piece of it
    g.add('path', { d: 'M-16 -12Q0 -24 16 -12Q20 8 0 18Q-20 8 -16 -12Z', style: fill(MIX('warn', 14, '#fff6d8')) });
    g.add('path', { d: 'M-16 -12Q0 -24 16 -12', style: `stroke:${MIX('bad', 60, '#d8343f')};stroke-width:6` });
  },
  bread(g) {
    g.add('path', { d: 'M-15 16V-5Q-23 -8 -18 -15Q-9 -21 0 -18Q9 -21 18 -15Q23 -8 15 -5V16Z', style: `fill:${MIX('warn', 25, '#f4d9a8')};stroke:${MIX('warn', 50, '#9a6238')};stroke-width:4.5` });
  },
};
const crumbs = (g, x, y, food) => [[-12, -5], [-3, 3], [6, -6], [13, 3], [-8, 9], [3, 11], [0, -11]].forEach(([a, b], i) => g.add('circle', { cx: x + a, cy: y + b, r: i % 2 ? 4 : 3.2, style: fill(i % 3 || food !== 'apple' ? MIX('warn', 18, '#fbe6b8') : MIX('bad', 60, '#d8343f')) }));

/** goals: bite (the apple to the front teeth), chew (a piece to the back teeth), brush. Without a goal one can bite and chew. */
function teeth(stage, { who = 0, food = 'apple', right = 'chew' }) {
  const svg = stage.svg(360, 340, 'A mouth, wide open'), room = cut(svg, 'rect', { width: 360, height: 340, rx: 20 });
  const under = room.group(), halos = room.group(), over = room.group(), FRONT = [180, 130], BACK = [[72, 129], [288, 129]];
  const fruit = { x: 180, y: 296, home: [180, 296] }, piece = { x: 250, y: 296, home: [250, 296] }, brush = { x: 308, y: 300 };
  let goal = null, bitten = false, fine = null, acting = null, shut = 0, size = STICKS.map(() => 1), help = false, at = null, foam = 0;
  const bite = () => { bitten = true; fine = null; [fruit.x, fruit.y] = fruit.home = [104, 296]; [piece.x, piece.y] = piece.home = [250, 296]; piece.used = false; };
  const chew = (x = BACK[1]) => { fine = x; if (!goal) { bitten = false; [fruit.x, fruit.y] = fruit.home = [180, 296]; } };
  const act = (kind, where) => { if (stage.calm) return kind === 'bite' ? bite() : chew(where); acting = { kind, where, t: 0 }; motion.go(); };
  const scrub = (b) => {
    const [x, y] = [b.x + HEAD[0], b.y + HEAD[1]], by = at ? Math.hypot(x - at[0], y - at[1]) : 0;
    // Each spot goes as the brush goes to and fro over it.
    if (at) for (let k = 0; k <= 4; k++) STICKS.forEach(([a, c], i) => { if (near(at[0] + (x - at[0]) * k / 4, at[1] + (y - at[1]) * k / 4, a, c, 25)) size[i] = Math.max(0, size[i] - by / 5 * 0.035); });
    size = size.map((s) => (s < 0.25 ? 0 : s));
    at = [x, y];
    foam++;
  };
  const HEAD = [-30, -82];
  const pulls = {
    fruit: pulled(stage, halos, fruit, { label: 'The apple', size: 42, box: [20, 20, 340, 310], drop: (o) => { if (!near(o.x, o.y, ...FRONT, 66) || bitten) return false; [o.x, o.y] = FRONT; act('bite'); return true; } }),
    piece: pulled(stage, halos, piece, { label: food === 'bread' ? 'The bread' : 'The piece', size: 32, box: [20, 20, 340, 310], drop: (o) => { const to = BACK.find(([x, y]) => near(o.x, o.y, x, y, 58)); if (!to) return false; [o.x, o.y] = to; act('chew', to); return true; } }),
    brush: pulled(stage, halos, brush, { label: 'The brush', size: 25, box: [40, 90, 356, 326], drop: () => { at = null; return true; }, moved: scrub }),
  };
  const draw = () => {
    const brushing = goal === 'brush', has = bitten && fine === null && !acting;
    under.clear();
    over.clear();
    under.add('rect', { width: 360, height: 340, style: flat(skinOf(who)) });
    const between = acting?.kind === 'bite' ? (g) => apple(g, fruit.x, fruit.y - 50 * shut, 1)
      : acting ? (g) => FOODS[food](g.group({ transform: `translate(${round(piece.x, 1)} ${round(piece.y - 36 * shut, 1)}) scale(${round(1 - 0.25 * acting.t / 1.6, 3)} ${round(1 - 0.5 * shut, 3)})` })) : undefined;
    mouth(under, { who, shut, tint: !brushing, spots: brushing ? STICKS.map((s, i) => [...s, size[i]]) : [], food: between });
    under.add('rect', { y: 254, width: 360, height: 86, style: flat('face') });
    if (!brushing) {
      if (food === 'apple' && acting?.kind !== 'bite') apple(over, fruit.x, fruit.y, 1, bitten);
      if (has) FOODS[food](over.group({ transform: `translate(${round(piece.x, 1)} ${round(piece.y, 1)})` }));
      if (fine && !acting) crumbs(over, ...fine, food);
      if (goal && !acting && !stage.held) {
        if (goal === 'bite' && !bitten && !fruit.used) { ring(over, ...FRONT, 44); way(over, fruit.x, fruit.y, ...FRONT, 48, 48); }
        if (goal === 'chew' && fine === null && (!piece.used || help)) BACK.forEach(([x, y]) => { ring(over, x, y, 31); way(over, piece.x, piece.y, x, y, 38, 36); });
      }
    } else {
      const [x, y] = [brush.x, brush.y];
      const b = over.group({ transform: `translate(${round(x, 1)} ${round(y, 1)}) rotate(-20)` });
      b.add('rect', { x: -7, y: -74, width: 14, height: 118, rx: 7, style: flat('cloth') });
      b.add('rect', { x: -14, y: -100, width: 28, height: 33, rx: 9, style: `${flat('white')};stroke:${PAINT.cloth};stroke-width:3` });
      for (const a of [-7, 0, 7]) for (const c of [-93, -84, -75]) b.add('circle', { cx: a, cy: c, r: 2.4, style: flat('info') });
      if (foam && size.some((s) => s < 1)) for (const [a, c, r] of [[-20, -97, 7], [-15, -109, 6], [3, -112, 8], [18, -101, 7], [20, -86, 5]]) b.add('circle', { cx: a, cy: c, r, style: `fill:${FOAM};stroke:${PAINT.day};stroke-width:1.5` });
      b.add('circle', { cx: 0, cy: 0, r: 12, class: 'e grip' });
      if (!brush.used || help) STICKS.forEach(([a, c], i) => { if (size[i]) ring(over, a, c, 19); });
    }
  };
  stage.drawn(() => {
    const brushing = goal === 'brush';
    pulls.fruit.settle(!brushing && food === 'apple' && !acting && !bitten);
    pulls.piece.settle(!brushing && !acting && bitten && fine === null);
    pulls.brush.settle(brushing, () => !size.some(Boolean));
    draw();
  });
  const motion = stage.motion((s) => {
    if (!acting) return motion.rest();
    acting.t += s;
    const { kind, t, where } = acting, long = kind === 'bite' ? 0.9 : 1.6;
    shut = kind === 'bite' ? 0.62 * Math.sin(Math.PI * Math.min(t / long, 1)) ** 2 : 0.92 * Math.sin(Math.PI * t / 0.4) ** 2;
    if (t < long) return draw();
    acting = null;
    shut = 0;
    if (kind === 'bite') bite(); else chew(where);
    motion.rest();
    stage.update();
  }, { go: false });
  const reset = () => {
    acting = null; shut = 0; help = false; at = null; foam = 0;
    const bit = goal === 'chew' || food === 'bread';
    bitten = bit; fine = null; size = STICKS.map(() => 1);
    fruit.home = [bit ? 104 : 180, 296]; piece.home = [food === 'bread' ? 180 : 250, 296];
    for (const o of [fruit, piece]) { [o.x, o.y] = o.home; o.used = o.fresh = false; }
    Object.assign(brush, { x: 308, y: 300, used: false, fresh: false });
  };
  reset();
  stage.update();
  const done = { bite: () => !acting && !stage.held && bitten, chew: () => !acting && !stage.held && fine !== null, brush: () => !stage.held && !size.some(Boolean) };
  const solve = { bite: () => { fruit.used = true; bite(); stage.update(); }, chew: () => { piece.used = true; fine = BACK[1]; stage.update(); }, brush: () => { size = size.map(() => 0); Object.assign(brush, { used: true, x: 308, y: 300 }); foam = 1; stage.update(); } };
  return {
    begin(name) { goal = name === 'right' ? right : name; reset(); stage.update(); },
    show() { reset(); help = true; stage.update(); },
    // A question is answered as soon as the food is there, also while the mouth still chews.
    checks: { ...done, right: () => done[right]() || (!stage.held && acting?.kind === right) }, solve: { ...solve, right: solve[right] },
    film: {
      bite: async (f) => { await f.set(0, ...FRONT); await f.wait(1.1); }, chew: async (f) => { await f.set(1, ...BACK[1]); await f.wait(1.8); },
      brush: async (f) => { for (const i of [5, 2, 1, 0, 3, 4]) { const [x, y] = STICKS[i]; await f.set(2, x + 22 - HEAD[0], y - HEAD[1]); await f.set(2, x - 20 - HEAD[0], y - HEAD[1]); } },
    },
  };
}

// ---- Soap ----

/** The table under the bowl and the hands: a color that no skin has. */
const CLOTH = MIX('good', 44);
const BOWL = [180, 126, 108], SPECKS = Array.from({ length: 130 }, (_, i) => { const r = 100 * Math.sqrt((i + 0.5) / 130), a = i * 2.39996; return [r * Math.cos(a) + 5 * Math.sin(i * 7.3), r * Math.sin(a) + 5 * Math.cos(i * 5.1), 1.5 + (i * 7 % 5) * 0.28]; });
/** Where a speck of pepper is when the soap has touched the water at [x], [y] from the middle: straight away from there, near the edge. */
function fled([a, b], [x, y], i) {
  const l = Math.hypot(a - x, b - y) || 1, [ux, uy] = [(a - x) / l, (b - y) / l], r = 101 - (i * 11 % 8), m = x * ux + y * uy, t = -m + Math.sqrt(Math.max(0, m * m - x * x - y * y + r * r));
  return [x + ux * t, y + uy * t];
}
/** A bowl of water from above, with pepper on it. part: how far the pepper has gone from [spot]. */
function bowl(g, part = 0, spot = [0, 0]) {
  const [x, y, r] = BOWL;
  g.add('circle', { cx: x, cy: y, r: r + 13, style: `${flat('white')};stroke:${PAINT.soft};stroke-width:2` });
  g.add('circle', { cx: x, cy: y, r, style: fill(MIX('info', 42, '#dff1fb')) });
  const ink = fill('#2c2430');
  SPECKS.forEach((p, i) => { const q = part ? fled(p, spot, i) : p; g.add('circle', { cx: x + p[0] + (q[0] - p[0]) * part, cy: y + p[1] + (q[1] - p[1]) * part, r: p[2], style: ink }); });
}
/** A hand with one finger out, its tip at [x], [y]. */
function pointing(g, x, y, skin, soapy) {
  const h = g.group({ transform: `translate(${round(x, 1)} ${round(y, 1)})` }), c = PAINT[skin], pen = (w, color = c) => `stroke:${color};stroke-width:${w}`;
  h.add('path', { d: 'M22 130V260', style: pen(44) });
  h.add('path', { d: 'M22 186V280', style: pen(56, PAINT.info ?? 'var(--info)') });
  h.add('path', { d: 'M0 13V96', style: pen(25) });
  h.add('rect', { x: -12.5, y: 82, width: 70, height: 66, rx: 22, style: fill(c) });
  for (const a of [13, 29, 45]) h.add('path', { d: `M${a} 92V${a === 13 ? 112 : 108}`, style: pen(16) });
  for (const a of [21.5, 37.5]) h.add('path', { d: `M${a} 92V112`, style: pen(2, shade(skin, 30)) });
  h.add('path', { d: 'M-2 128Q14 120 26 124', style: pen(15) });
  h.add('path', { d: 'M0 136Q16 130 30 131', style: pen(2, shade(skin, 30)) });
  h.add('ellipse', { cx: 0, cy: 10, rx: 7, ry: 8, style: fill(`color-mix(in srgb, #fff 45%, ${c})`) });
  if (soapy) bubbles(h, 0, 8, 1.15);
}
const bubbles = (g, x, y, size = 1) => { for (const [a, b, r] of [[-9, 3, 8], [7, 6, 9], [0, -7, 8.5], [-2, 9, 7], [11, -6, 5.5], [-12, -7, 5]]) g.add('circle', { cx: round(x + a * size, 1), cy: round(y + b * size, 1), r: r * size, style: `fill:${FOAM};stroke:${MIX('info', 45, '#cfe6f2')};stroke-width:1.5` }); };
function soapBar(g, x, y) {
  const s = g.group({ transform: `translate(${round(x, 1)} ${round(y, 1)})` });
  s.add('rect', { x: -32, y: -19, width: 64, height: 40, rx: 17, style: fill(MIX('good', 42, '#a9d9b4')) });
  s.add('rect', { x: -32, y: -21, width: 64, height: 35, rx: 16, style: fill(MIX('good', 30, '#d4f0d9')) });
  s.add('rect', { x: -19, y: -13, width: 38, height: 18, rx: 9, style: `stroke:${MIX('good', 48, '#a9d9b4')};stroke-width:2.5` });
  bubbles(s, 27, -17, 0.7);
  bubbles(s, -28, 10, 0.5);
}
function can(g, x, y) {
  const c = g.group({ transform: `translate(${round(x, 1)} ${round(y, 1)})` }), blue = MIX('info', 65, '#5a8fc0');
  c.add('path', { d: 'M28 -18Q66 -26 62 4Q60 20 42 20', style: `stroke:${blue};stroke-width:7` });
  c.add('path', { d: 'M4 14L-24 -2', style: `stroke:${blue};stroke-width:10` });
  c.add('path', { d: 'M4 -18H42L46 26H2Z', style: `fill:${blue};stroke:${blue};stroke-width:8` });
  c.add('path', { d: 'M-34 6L-19 -14', style: `stroke:${blue};stroke-width:11` });
}
/** Two hands, one from inside and one from its back: the middle of each, and the places that want soap: fingers, between them, thumb, palm, wrist. */
const HANDS = [[104, 184], [268, 184]], BIG = 1.3, PLACES = HANDS.flatMap(([x, y]) => [[-29, -50], [-9, -62], [10, -61], [30, -47], [-17, -26], [0, -30], [17, -26], [-47, -7], [-24, 12], [-6, 2], [18, 4], [0, 30], [0, 48]].map(([a, b]) => [x + a * BIG, y + b * BIG]));
const DIRTY = [0, 2, 4, 6, 7, 9, 11, 14, 16, 18, 19, 20, 22, 24];
function washing(g, { who = 2, foam = [], dirty = [], hands = [0, 1] } = {}) {
  for (const i of hands) palm(g, ...HANDS[i], BIG, skinOf(who), { nails: !!i, sleeve: 'info' });
  for (const i of dirty) if (hands.includes(i < 13 ? 0 : 1)) dirt(g, ...PLACES[i], 0.95, who === 2 ? '#e0c89a' : undefined);
  for (const i of foam) if (hands.includes(i < 13 ? 0 : 1)) bubbles(g, ...PLACES[i], 1.02);
}

/** goals: plain (the finger into the water), soap (first to the soap), hands (soap all over). Without a goal the hands have foam, and water rinses it. */
function soap(stage, { who = 2, right = 'soap' }) {
  const svg = stage.svg(360, 340, 'Water, soap and hands'), room = cut(svg, 'rect', { width: 360, height: 340, rx: 20 });
  const under = room.group(), halos = room.group(), over = room.group();
  const tip = { x: 44, y: 196 }, bar = { x: 186, y: 308, home: [186, 308] }, water = { x: 280, y: 36 }, BAR = [296, 286];
  let goal = null, soapy = false, part = 0, spot = [0, 0], foam = [], dirty = DIRTY, help = false, flow = false;
  const inBowl = () => near(tip.x, tip.y, BOWL[0], BOWL[1], BOWL[2] - 8);
  const dip = (o) => {
    if (near(o.x, o.y, ...BAR, 46)) soapy = true;
    if (soapy && !part && inBowl()) { spot = [o.x - BOWL[0], o.y - BOWL[1]]; part = stage.calm ? 1 : 0.001; motion.go(); }
  };
  const rub = (o) => PLACES.forEach(([x, y], i) => { if (!foam.includes(i) && near(o.x, o.y, x, y, 31)) foam = [...foam, i]; });
  const pour = (o) => {
    flow = true;
    const gone = foam.filter((i) => Math.abs(PLACES[i][0] - (o.x - 32)) < 24);
    foam = foam.filter((i) => !gone.includes(i));
    dirty = dirty.filter((i) => !gone.includes(i)); // the dirt goes with the soap
  };
  const finger = pulled(stage, halos, tip, { label: 'The finger', size: 32, grip: [0, 40], box: [20, 22, 340, 300], drop: () => true, moved: dip });
  const block = pulled(stage, halos, bar, { label: 'The soap', size: 40, box: [24, 60, 336, 318], drop: () => true, moved: rub });
  const jug = pulled(stage, halos, water, { label: 'The water', size: 40, grip: [12, 0], box: [42, 34, 346, 44], drop: () => { flow = false; return true; }, moved: pour });
  const draw = () => {
    const dish = goal === 'plain' || goal === 'soap';
    under.clear();
    over.clear();
    under.add('rect', { width: 360, height: 340, style: fill(CLOTH) });
    if (dish) {
      bowl(under, soft(part), spot);
      if (goal === 'soap') soapBar(under, ...BAR);
      pointing(over, tip.x, tip.y, skinOf(who), soapy);
      const bowlNext = goal === 'plain' || soapy;
      if (!part && !inBowl()) {
        const [x, y, r] = bowlNext ? [BOWL[0], BOWL[1], 40] : [...BAR, 46];
        ring(over, x, y, r);
        if (!stage.held) way(over, tip.x + (bowlNext ? 0 : 26), tip.y + (bowlNext ? 0 : 40), x, y, bowlNext ? 14 : 20, r + 4);
      }
      return;
    }
    washing(under, { who, foam, dirty });
    // What was missed, when there is little left.
    const left = PLACES.filter((_, i) => !foam.includes(i));
    if (goal && !stage.held && left.length < 9) for (const [x, y] of left) ring(over, x, y, 16);
    if (goal) { soapBar(over, bar.x, bar.y); if (help || !bar.used) way(over, bar.x, bar.y, 186, 184, 44, 20); return; }
    if (flow) for (const a of [-7, 0, 7]) over.add('path', { d: `M${water.x - 32 + a} ${water.y + 10}V336`, style: `stroke:${MIX('info', 55, '#bfe4f7')};stroke-width:5;stroke-dasharray:26 9;stroke-dashoffset:${a * 2}` });
    can(over, water.x, water.y);
    if (!water.used) way(over, water.x, 36, 60, 36, 74, 0);
  };
  stage.drawn(() => {
    const dish = goal === 'plain' || goal === 'soap';
    finger.settle(dish);
    block.settle(goal === 'hands', () => foam.length === PLACES.length);
    jug.settle(!goal, () => !foam.length);
    draw();
  });
  const motion = stage.motion((s) => {
    part = Math.min(1, part + s / 0.8);
    draw();
    if (part === 1) { motion.rest(); stage.update(); }
  }, { go: false, held: false });
  const reset = () => {
    Object.assign(tip, { x: 44, y: 196, used: false }); Object.assign(bar, { x: 186, y: 308, used: false }); Object.assign(water, { x: 280, y: 36, used: false });
    soapy = false; part = 0; help = flow = false; dirty = DIRTY; foam = goal ? [] : PLACES.map((_, i) => i);
  };
  reset();
  stage.update();
  const done = { plain: () => !stage.held && inBowl(), soap: () => !stage.held && part === 1, hands: () => !stage.held && foam.length === PLACES.length };
  const solve = {
    plain: () => { Object.assign(tip, { x: 180, y: 126, used: true }); stage.update(); },
    soap: () => { Object.assign(tip, { x: 180, y: 126, used: true }); soapy = true; spot = [0, 0]; part = 1; stage.update(); },
    hands: () => { foam = PLACES.map((_, i) => i); bar.used = true; stage.update(); },
  };
  return {
    begin(name) { goal = name === 'right' ? right : name; reset(); stage.update(); },
    show() { reset(); help = true; stage.update(); },
    // A question is answered as soon as the soap is in the water, also while the pepper still moves.
    checks: { ...done, right: () => done[right]() || (right === 'soap' && !stage.held && part > 0) }, solve: { ...solve, right: solve[right] },
    film: {
      soap: async (f) => { await f.set(0, BAR[0] - 6, BAR[1] - 8); await f.set(0, 180, 126); await f.wait(1); },
      hands: async (f) => { for (const [x, y] of HANDS) for (const [a, b] of [[-30, -56], [30, -54], [-50, -12], [20, 4], [0, 44]]) await f.set(1, x + a * BIG, y + b * BIG); },
    },
  };
}

visual('first-body', (stage, o) => ({ senses, heart: beats, teeth, soap }[o.lesson](stage, o)));

// { show: 'part', part: 'eye' | 'ear' | 'nose' | 'tongue' | 'hand' } · { show: 'parts' }, all five · { show: 'thing', thing, hidden: behind a curtain } ·
// { show: 'child', pace: 0 to 2, who, wheels } · { show: 'beats', rate } · { show: 'tooth', kind: 'front' | 'back' } · { show: 'mouth', spots: [0 to 5] } ·
// { show: 'smile', who } · { show: 'bowl', soap: true } · { show: 'hand', foam: [0 to 12] } · { show: 'hands' }
const PARTS = { eye: [180, 118, 1.45], ear: [99, 134, 1.75], nose: [180, 152, 1.8], tongue: [180, 204, 1.75] };
function part(g, name, x, y, w, h, who = 1) {
  g.add('rect', { x: x - w, y: y - h, width: 2 * w, height: 2 * h, style: flat('day') });
  if (name === 'hand') return void palm(g, x + w * 0.1, y + h * 0.18, h / 76, skinOf(who));
  const [cx, cy, zoom] = PARTS[name], k = zoom * Math.min(w / 80, h / 52);
  face(g.group({ transform: `translate(${x} ${y}) scale(${round(k, 3)}) translate(${-cx} ${-cy})` }), { who, eyes: name === 'eye' ? 'open' : 'none' });
}
visual('first-body-picture', (stage, o) => {
  const size = { parts: [260, 172], beats: [160, 112], bowl: [160, 160], smile: [200, 176], hands: [260, 200], hand: [160, 184] }[o.show] ?? [160, 120], svg = stage.svg(...size), g = cut(svg, 'rect', { width: size[0], height: size[1], rx: 16 });
  if (o.show === 'part') part(g, o.part, 80, 60, 80, 60, o.who);
  else if (o.show === 'parts') Object.entries({ eye: [44, 43], ear: [130, 43], nose: [216, 43], tongue: [87, 129], hand: [173, 129] }).forEach(([name, [x, y]]) => part(cut(svg, 'circle', { cx: x, cy: y, r: 41 }), name, x, y, 41, 41, o.who));
  else if (o.show === 'thing') {
    back(g, 'day');
    if (o.hidden) {
      g.add('path', { d: 'M30 60Q22 46 30 32M18 66Q6 46 18 26M130 60Q138 46 130 32M142 66Q154 46 142 26', transform: 'translate(0 14)', style: 'stroke:var(--accent);stroke-width:5' });
      for (let i = 0; i < 5; i++) g.add('rect', { x: 40 + i * 16, y: 14, width: 17, height: 106, rx: 7, style: fill(i % 2 ? PAINT.cloth : MIX('accent', 58)) });
      g.add('path', { d: 'M30 14H130', style: line('wood', 7) });
    } else thing(g, o.thing, 80, 60, 1.6);
  } else if (o.show === 'child') {
    back(g, 'day');
    g.add('rect', { y: 104, width: 160, height: 20, style: flat('ground') });
    if (!o.pace && !o.wheels) bench(g, 78, 114);
    if (o.pace > 1.5) g.add('path', { d: 'M22 44h22M12 66h26M26 88h16', style: 'stroke:var(--text);stroke-opacity:.45;stroke-width:4' });
    mover(g.group({ transform: 'translate(82 114) scale(.86)' }), 0, 0, { ...o, turn: 2.2 });
  } else if (o.show === 'beats') {
    const n = Math.round(o.rate * SPAN / 60);
    heart(g, 80, 38, 2.9);
    g.add('path', { d: 'M8 94H152', style: `stroke:${MIX('bad', 30)};stroke-width:3` });
    for (let i = 0; i < n; i++) heart(g, 80 + (i - (n - 1) / 2) * 148 / n, 95, 0.74);
  } else if (o.show === 'tooth') {
    back(g, 'day');
    const wide = o.kind === 'back';
    tooth(g, o.kind, 80, 96, wide ? 82 : 46, 76, true, TINT[o.kind]);
    g.add('path', { d: 'M0 98Q40 86 80 92Q120 86 160 98V120H0Z', style: fill(GUM) });
  } else if (o.show === 'mouth') {
    g.add('rect', { width: 160, height: 120, style: flat(skinOf(o.who ?? 0)) });
    mouth(g.group({ transform: 'translate(80 60) scale(.455) translate(-180 -128)' }), { who: o.who ?? 0, spots: (o.spots ?? []).map((i) => [...STICKS[i], 1.5]) });
  } else if (o.show === 'smile') {
    g.add('rect', { width: 200, height: 176, style: flat('day') });
    const f = g.group({ transform: 'translate(-26 -16) scale(.7)' }), skin = PAINT[skinOf(o.who)];
    face(f, { who: o.who, mouth: 'smile', color: 'good' });
    const b = f.group({ transform: 'translate(190 193) rotate(112)' });
    f.add('path', { d: 'M290 262L282 228', style: `stroke:${PAINT.good ?? 'var(--good)'};stroke-width:34` });
    b.add('rect', { x: -6, y: -104, width: 12, height: 104, rx: 6, style: flat('cloth') });
    b.add('rect', { x: -12, y: -14, width: 24, height: 30, rx: 8, style: `${flat('white')};stroke:${PAINT.cloth};stroke-width:3` });
    f.add('circle', { cx: 272, cy: 226, r: 19, style: fill(skin) });
    for (const y of [-7, 1, 9]) f.add('path', { d: `M260 ${226 + y}h12`, style: `stroke:${shade(skinOf(o.who), 34)};stroke-width:2.5` });
  } else if (o.show === 'bowl') bowl(g.group({ transform: 'translate(80 80) scale(.64) translate(-180 -126)' }), o.soap ? 1 : 0, [0, 0]);
  else if (o.show === 'hand') {
    g.add('rect', { width: 160, height: 184, style: fill(CLOTH) });
    washing(g.group({ transform: 'translate(84 104) scale(.8) translate(-104 -184)' }), { who: o.who ?? 2, hands: [0], foam: o.foam ?? [], dirty: DIRTY.filter((i) => i < 13 && !o.foam?.includes(i)) });
  } else if (o.show === 'hands') {
    g.add('rect', { width: 260, height: 200, style: fill(CLOTH) });
    washing(g.group({ transform: 'translate(130 108) scale(.72) translate(-186 -184)' }), { who: o.who ?? 2, foam: PLACES.map((_, i) => i).filter((i) => i % 13 !== 9 && i % 13 !== 11) });
  } else throw new Error(`first-body-picture has no "${o.show}"`);
});
