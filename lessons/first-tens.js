// Tens and ones for small children: sticks that are tied into bundles of ten.
// 'first-tens' is what moves: do: 'tie' (a band gathers loose sticks), 'build' (bundles and sticks are pulled onto a mat), 'tower' (a tower is pulled
// up and down beside another one), 'field' (a frog jumps on the numbers 1 to 100). 'first-tens-picture' draws the pictures to choose from.
const { PAINT, MIX, flat, line } = art;
const STICK = MIX('warn', 50, '#f3d3a0');
/** How many tens and how many ones a number has. */
const parts = (n) => [Math.floor(n / 10), n % 10];

// ---- Sticks ----

/** A stick, [w] wide and [h] long, with its middle at [x], [y], turned by [turn] degrees. */
const stick = (g, x, y, w, h, turn = 0) => g.add('rect', { x: x - w / 2, y: y - h / 2, width: w, height: h, rx: w / 2, transform: turn ? `rotate(${round(turn, 1)} ${round(x, 1)} ${round(y, 1)})` : null, style: `fill:${STICK};stroke:${PAINT.wood};stroke-width:${limit(w * 0.2, 0.8, 1.6)}` });
/** The places of the ten sticks of a bundle from its middle: five behind, whose ends are seen, and five in front. */
const inBundle = (i, w) => (i < 5 ? [(i - 2) * w + w / 2, -w] : [(i - 7) * w - w / 2, w * 0.4]);
const wide = (w) => w * 6;
/** The band round a bundle. */
const band = (g, x, y, w, h) => g.add('rect', { x: x - wide(w) / 2 - w * 0.1, y: y - h * 0.09, width: wide(w) + w * 0.2, height: h * 0.18, rx: h * 0.05, style: flat('accent') });
/** Ten sticks with a band. */
function bundle(g, x, y, w, h) {
  for (let i = 0; i < 10; i++) { const [dx, dy] = inBundle(i, w); stick(g, x + dx, y + dy, w, h); }
  band(g, x, y, w, h);
}
/** A number in sticks from [x] on: bundles, then single ones. Gives how wide that is. */
function sticks(g, x, y, n, w, h) {
  const [tens, ones] = parts(n), step = wide(w) + w * 1.4;
  for (let i = 0; i < tens; i++) bundle(g, x + wide(w) / 2 + i * step, y, w, h);
  const from = x + tens * step + (tens ? w * 1.2 : 0);
  for (let i = 0; i < ones; i++) stick(g, from + w / 2 + i * w * 1.9, y, w, h);
  return from - x + (ones ? ones * w * 1.9 - w * 0.9 : -w * 2.6);
}
/** A number: the tens in the color of the bands, the ones in another. */
function digits(g, x, y, n, size) {
  const [tens, ones] = parts(n), t = g.add('text', { x, y: y + size * 0.35, class: 'middle', style: `font-size:${size}px;font-weight:600;stroke:none` });
  for (const [v, color] of [[tens || '', 'accent'], [ones, 'info']]) if (v !== '') t.append(Object.assign(document.createElementNS(SVG, 'tspan'), { textContent: v })), t.lastChild.setAttribute('style', `fill:var(--${color})`);
}
/** Where loose sticks lie: [x, y, turn] for each, from the left. Always the same for the same number. */
function heap(n, left, right, y, up) {
  return Array.from({ length: n }, (_, i) => {
    const r = (k) => { const s = Math.sin((i + 1) * 12.9898 + k * 78.233 + n) * 43758.5453; return s - Math.floor(s); };
    return [left + (right - left) * (n > 1 ? i / (n - 1) : 0.5), y + (r(1) - 0.5) * up, (i % 2 ? 1 : -1) * (14 + r(2) * 44)];
  });
}
/** A card for a number: with a dashed edge as long as it is a goal. */
const card = (g, x, y, w, h, yes) => g.add('rect', { x, y, width: w, height: h, rx: 18, style: `fill:${yes ? MIX('good', 26) : PAINT.face};stroke:${yes ? 'var(--good)' : 'var(--accent)'};stroke-width:2.5${yes ? '' : ';stroke-dasharray:6 6'}` });

// ---- What the drawings have in common ----

/** Things glide to where they belong: glide(name, { x, y }) gives where one is now. With hold: true it is there at once. */
function glider(stage) {
  const all = new Map();
  let busy = false;
  const motion = stage.motion((s) => {
    busy = false;
    for (const one of all.values()) for (const k of Object.keys(one.to)) {
      const d = one.to[k] - one.now[k];
      if (Math.abs(d) < 0.3) one.now[k] = one.to[k]; else { one.now[k] += d * (1 - Math.exp(-s * 11)); busy = true; }
    }
    if (!busy) motion.rest();
    stage.draw();
  }, { go: false, held: false });
  return (name, to, hold = false) => {
    const one = all.get(name);
    if (!one || hold || stage.calm) { all.set(name, { now: { ...to }, to: { ...to } }); return to; }
    one.to = { ...to };
    if (!motion.on && Object.keys(to).some((k) => one.now[k] !== to[k])) motion.go();
    return one.now;
  };
}
/** What a finger holds, with a ring that shows where to pull as long as nothing was moved. */
function gripper(svg, color = 'e') {
  const halo = svg.add('circle', { r: 22, class: `halo ${color}` }), grip = svg.add('circle', { r: 15, class: `grip ${color}` });
  return (x, y, waiting, on = true) => { for (const s of [halo, grip]) { svg.set(s, { cx: x, cy: y }); svg.show(s, on); } halo.classList.toggle('here', waiting); };
}
/** A dotted way with an arrow at its end, straight. */
function way(g, x1, y1, x2, y2, color = 'accent') {
  const l = Math.hypot(x2 - x1, y2 - y1), [ux, uy] = [(x2 - x1) / l, (y2 - y1) / l], p = (a, b) => `${round(x2 - ux * a - uy * b, 1)} ${round(y2 - uy * a + ux * b, 1)}`;
  g.add('path', { d: `M${x1} ${y1}L${p(14, 0)}`, style: `${line(color, 4)};stroke-dasharray:1 9` });
  g.add('path', { d: `M${p(0, 0)}L${p(14, 8)}V0`.replace('V0', `L${p(14, -8)}Z`), style: flat(color) });
}

const DO = {
  // ---- A band gathers loose sticks, and ties ten ----
  tie(stage, { goals = {}, start = 16 }, svg) {
    const W = 9, H = 84, Y = 84, GRIP = 180, LEFT = 32, RIGHT = 334;
    const under = svg.group(), grip = gripper(svg), count = svg.add('text', { class: 'middle on', style: 'font-size:19px' }), glide = glider(stage);
    let n = start, all = [], p = LEFT, goal = null, help = false, moved = false, round_ = 0;
    /** How many sticks the band has gathered when it is at [p]. */
    const gathered = () => all.filter(([x]) => x <= p + 4).length;
    const tied = () => Math.floor(gathered() / 10);
    const reached = () => !stage.held && tied() === parts(n)[0];
    const lay = (many) => { n = many; all = heap(n, 66, 318, Y, 40); p = LEFT; moved = help = false; round_++; };
    lay(n);
    stage.drawn(() => {
      const have = gathered(), full = tied(), over = reached() && full > 0, [tens, ones] = parts(n);
      under.clear();
      under.add('rect', { x: 2, y: 4, width: 356, height: 160, rx: 20, style: flat('face') });
      if (help && !over) { const x = (all[9][0] + (all[10]?.[0] ?? 340)) / 2; under.add('line', { x1: x, y1: 14, x2: x, y2: GRIP, style: `${line('accent', 4)};stroke-dasharray:1 9` }); }
      const all_ = tens * 68 - 14 + ones * 24, from = over ? 180 - all_ / 2 + 27 : 40, park = (k) => from + k * 68, bands = [], hand = Math.max(p, 34), pulled = !over && (have % 10 || !have || stage.held);
      // The band is open: its back lies behind the sticks, its front before them.
      if (pulled && !(have && have % 10 === 0)) under.add('path', { d: `M${hand - 30} ${Y}A30 11 0 0 1 ${hand + 30} ${Y}`, style: line('accent', 6) });
      all.forEach(([x, y, turn], i) => {
        const k = Math.floor(i / 10), [dx, dy] = inBundle(i % 10, W);
        let to;
        if (i < have && k < full) { // tied: it goes to the left, unless the finger still holds it
          const away = !stage.held || have > (k + 1) * 10, bx = away ? park(k) : p;
          to = { x: bx + dx, y: Y + dy, turn: 0 };
          if (i % 10 === 9) bands.push([k, bx]);
        } else if (over) to = { x: park(tens) - 18 + (i - tens * 10) * 24, y: Y, turn: 0 };
        else if (i < have) to = { x: hand + dx, y: Y + dy, turn: 0 };
        else to = { x, y, turn };
        const at = glide(`${round_}-${i}`, to);
        stick(under, at.x, at.y, W, H, at.turn);
      });
      for (const [k, bx] of bands) { const at = glide(`${round_}-band-${k}`, { x: bx }); band(under, at.x, Y, W, H); }
      const now = have - (have && have % 10 === 0 ? have - 10 : full * 10);
      if (pulled) {
        if (!(have && have % 10 === 0)) under.add('path', { d: `M${hand - 30} ${Y}A30 11 0 0 0 ${hand + 30} ${Y}`, style: line('accent', 6) });
        under.add('line', { x1: p, y1: Y + 11, x2: p, y2: GRIP, style: line('accent', 4) });
      }
      if (!moved && !over) way(under, p + 32, GRIP, help ? (all[9][0] + (all[10]?.[0] ?? 340)) / 2 : 330, GRIP);
      grip(p, GRIP, !moved, !over);
      svg.show(count, !over && now > 0);
      svg.set(count, { x: p, y: GRIP + 7 }, now);
      if (over) { card(under, 120, 212, 120, 78, true); digits(under, 180, 251, n, 56); } else {
        for (let i = 0; i < 10; i++) under.add('circle', { cx: 46 + i * 28 + (i > 4 ? 16 : 0), cy: 250, r: 11, style: i < now ? flat('accent') : `fill:none;stroke:${PAINT.pale};stroke-width:2.5` });
      }
    });
    stage.handle({
      at: () => [p, GRIP], way: 'sideways', to: (x) => { p = limit(x, LEFT, RIGHT); moved = true; },
      axes: [{ label: 'The band', min: LEFT, max: RIGHT, step: 1, get: () => p, set: (v) => { p = v; moved = true; }, say: () => `${gathered()} sticks` }],
    });
    stage.tap((x, y) => { if (!reached() && y > 0) { p = limit(x, LEFT, RIGHT); moved = true; stage.update(); } });
    return {
      begin(name) { goal = goals[name] ?? null; lay(goal?.n ?? start); stage.update(); },
      show() { p = LEFT; moved = false; help = true; stage.update(); },
      checks: () => reached(),
      solve: (g) => { const many = parts(g.n)[0] * 10; p = many < g.n ? (all[many - 1][0] + all[many][0]) / 2 : RIGHT; moved = true; },
    };
  },

  // ---- Bundles and sticks are pulled up onto a mat ----
  build(stage, { goals = {}, start = 0 }, svg) {
    const KINDS = [{ most: 5, w: 5.6, home: [66, 294], color: 'accent', left: 6, width: 212 }, { most: 9, w: 7, home: [294, 294], color: 'info', left: 226, width: 128 }];
    const under = svg.group(), rings = KINDS.map((_, k) => svg.add('circle', { r: 30, class: `halo ${k ? 'a' : 'e'}` })), top = svg.group(), glide = glider(stage);
    const have = parts(start), handles = [];
    /** What the finger has of each kind: where it is, or null when it lies in its place. */
    const hand = [null, null];
    /** Whether a finger took one and has it still: with two fingers, the first one that lifts lets go for both, and the other one must not go on adding. */
    const took = [false, false];
    let goal = null, help = false, round_ = 0;
    const want = () => parts(goal.n);
    const reached = () => !stage.held && !!goal && want().every((v, k) => v === have[k]);
    const free = () => !goal || goal.free;
    /** The place on the mat of the next one of a kind. */
    const slot = (k, i) => (k ? [242 + i * 12, 82] : [35 + i * 38.5, 82]);
    const draw = (g, k, x, y, size = 1) => (k ? stick(g, x, y, KINDS[1].w * size, 112 * size) : bundle(g, x, y, KINDS[0].w * size, 112 * size));
    const may = (k) => have[k] < (free() ? KINDS[k].most : want()[k]);
    const put = (k) => { if (may(k)) have[k]++; };
    const settle = () => {
      if (stage.held) return;
      // Let go over the mat, it stays there. Else it goes back.
      hand.forEach((at, k) => { if (at) { if (at[1] < 232) put(k); hand[k] = null; took[k] = false; } });
    };
    stage.drawn(() => {
      settle();
      const yes = reached() && !goal.free, done = yes && goal.beside;
      under.clear();
      top.clear();
      KINDS.forEach(({ left, width, color, home }, k) => {
        under.add('rect', { x: left, y: 4, width, height: 212, rx: 20, style: `fill:${MIX(color, 10)};stroke:${MIX(color, 45)};stroke-width:2.5` });
        if (goal && (goal.mark || help)) for (let i = have[k]; i < want()[k]; i++) { const [x, y] = slot(k, i), w = k ? 8 : 35; under.add('rect', { x: x - w / 2, y: y - 54, width: w, height: 110, rx: k ? 4 : 8, style: `fill:none;stroke:var(--${color});stroke-width:2;stroke-dasharray:4 4` }); }
        under.add('text', { x: left + width / 2, y: 204, class: 'middle', style: `font-size:56px;font-weight:600;stroke:none;fill:${have[k] ? `var(--${color})` : PAINT.pale}` }, have[k]);
        const on = !done && may(k);
        svg.show(rings[k], on && !hand[k] && !(goal && !goal.free && !may(k)));
        svg.set(rings[k], { cx: home[0], cy: home[1] });
        rings[k].classList.toggle('here', !have[0] && !have[1] && !hand[k]);
        if (!yes) {
          under.add('rect', { x: home[0] - 46, y: 232, width: 92, height: 108, rx: 20, style: flat('face') });
          if (on && goal?.mark && !have[k] && !hand[k]) way(under, k ? 328 : 66, 228, k ? 328 : 66, 158, color);
          // More of them lie in the box.
          if (on) { draw(under, k, home[0] + (k ? 9 : 4), home[1] - 8, 0.72); draw(under, k, home[0] - (k ? 9 : 4), home[1] - 8, 0.72); }
        }
        for (let i = 0; i < have[k]; i++) { const [x, y] = slot(k, i), at = glide(`${round_}-${k}-${i}`, { x, y }); draw(top, k, at.x, at.y); }
        // The one in the hand is where the next one starts from.
        if (on) { const at = hand[k] ?? [home[0], home[1] - 8]; glide(`${round_}-${k}-${have[k]}`, { x: at[0], y: at[1] }, true); draw(top, k, at[0], at[1], hand[k] ? 1 : 0.72); }
      });
      if (done) {
        under.add('rect', { x: 46, y: 234, width: 268, height: 106, rx: 20, style: flat('face') });
        sticks(under, 74, 287, goal.beside, 5.4, 76);
        digits(under, 262, 287, goal.beside, 46);
      } else if (goal) { card(under, 130, 246, 100, 80, yes); digits(under, 180, 286, goal.n, 52); }
      for (const [k, h] of handles.entries()) h.show(!done && may(k));
    });
    KINDS.forEach(({ home, most }, k) => {
      const at = () => hand[k] ?? [home[0], home[1] - 8];
      handles.push(stage.handle({
        at, to: (x, y) => { if (took[k] && may(k)) hand[k] = [limit(x, 20, 340), limit(y, 60, 300)]; },
        axes: [{
          label: k ? 'Sticks on the mat' : 'Bundles on the mat', min: 0, max: most, step: 1, get: () => have[k],
          // Between two full numbers the next one is on its way from the box to the mat.
          set(v) {
            const full = Math.floor(v + 1e-6), part = v - full;
            have[k] = full;
            if (part > 1e-6) { const [x, y] = slot(k, full); hand[k] = [home[0] + (x - home[0]) * part, home[1] - 8 + (y - home[1] + 8) * part]; } else hand[k] = null;
          },
        }],
      }));
      // A tap on the box puts one on the mat, too.
      let from = null;
      const box = stage.parts.at(-1).box;
      box.addEventListener('pointerdown', (e) => { from = [e.clientX, e.clientY]; took[k] = true; });
      box.addEventListener('pointerup', (e) => { if (from && Math.hypot(e.clientX - from[0], e.clientY - from[1]) < 8) { hand[k] = null; put(k); stage.update(); } from = null; });
    });
    // A tap on the mat takes one off again.
    stage.tap((x, y) => { const k = x < 222 ? 0 : 1; if (y < 216 && have[k] && !(reached() && !goal.free)) { have[k]--; stage.update(); } });
    const film = async (film, g) => { for (const k of [0, 1]) for (let i = 1; i <= parts(g.n)[k]; i++) await film.set(k, i); };
    stage.update();
    return {
      begin(name) { goal = goals[name] ?? null; if (goal) goal = { free: name === 'right', ...goal }; have.fill(0); hand.fill(null); help = false; round_++; stage.update(); },
      show() { have.fill(0); hand.fill(null); help = true; goal.free = false; round_++; stage.update(); },
      checks: () => reached(),
      solve: (g) => { parts(g.n).forEach((v, k) => { have[k] = v; hand[k] = null; }); },
      film,
    };
  },

  // ---- A tower is pulled up and down beside another one ----
  tower(stage, { goals = {}, start = { other: 23, from: 30, step: 10, min: 0, max: 40 } }, svg) {
    const UNIT = 5, FLOOR = 282, X = [98, 246], WIDE = 84, high = (v) => FLOOR - v * UNIT;
    const ids = ['a', 'b'].map((n) => `tower-${n}-${Math.random().toString(36).slice(2, 7)}`), defs = ids.map((id) => { const c = svg.add('clipPath', { id }), r = document.createElementNS(SVG, 'rect'); c.append(r); return r; });
    const under = svg.group(), rising = svg.group({ 'clip-path': `url(#${ids[0]})` }), still = svg.group(), over_ = svg.group(), grip = gripper(svg), glide = glider(stage);
    let goal = start, v = start.from, moved = false, help = false;
    const value = () => limit(Math.round((v - goal.min) / goal.step) * goal.step + goal.min, goal.min, goal.max);
    const reached = () => !stage.held && (goal.smaller ? value() < goal.other : value() > goal.other);
    /** Sticks that lie on each other, [n] of them with the lowest at height [from]: tens have a band. */
    const pile = (g, x, from, n, tens) => {
      for (let i = 0; i < n; i++) { const w = (tens ? WIDE : WIDE - 20) - (i % 2 ? 3 : 0); g.add('rect', { x: x - w / 2, y: high(from + i + 1) + 0.4, width: w, height: UNIT - 0.8, rx: 2, style: `fill:${STICK};stroke:${PAINT.wood};stroke-width:.8` }); }
      if (tens) for (let i = 0; i < n; i += 10) g.add('rect', { x: x - 13, y: high(from + i + 10) + 2, width: 26, height: UNIT * 10 - 4, rx: 5, style: flat('accent') });
    };
    stage.drawn(() => {
      const n = value();
      if (!stage.held) v = n;
      const at = glide('top', { v: v * UNIT }, stage.held).v / UNIT, [tens, ones] = parts(n), [otherTens, otherOnes] = parts(goal.other), yes = reached();
      for (const g of [under, rising, still, over_]) g.clear();
      under.add('rect', { x: 8, y: FLOOR, width: 344, height: 8, rx: 4, style: flat('wood') });
      pile(still, X[0], 0, otherTens * 10, true);
      pile(still, X[0], otherTens * 10, otherOnes, false);
      // The tower comes up out of the table, as far as it is pulled. When only ones are pulled, they come up behind the tens.
      const base = goal.step === 1 ? tens * 10 : 0;
      svg.set(defs[0], { x: 0, y: -40, width: 360, height: high(base) + 40 });
      if (goal.step === 1) { pile(still, X[1], 0, base, true); const many = Math.ceil(at - base - 1e-6); pile(rising, X[1], at - many, many, false); } else {
        const many = Math.ceil((at - ones) / 10 - 1e-6) * 10;
        pile(rising, X[1], at - ones - many, many, true);
        pile(rising, X[1], at - ones, ones, false);
      }
      // How high the other one is.
      under.add('line', { x1: X[0] + WIDE / 2 + 6, y1: high(goal.other), x2: 350, y2: high(goal.other), style: `${line('info', 3)};stroke-dasharray:${help ? '10 6' : '3 7'}` });
      const from = high(at);
      if (!moved) { const down = goal.smaller; way(over_, X[1] + 66, from + (down ? 6 : 20), X[1] + 66, limit(down ? high(goal.other) + 40 : high(goal.other) - 14, 12, 270)); }
      grip(X[1], from, !moved, true);
      [[goal.other, X[0], goal.other > n], [n, X[1], n > goal.other]].forEach(([number, x, larger]) => {
        under.add('rect', { x: x - 44, y: 294, width: 88, height: 50, rx: 16, style: `fill:${larger ? MIX(yes ? 'good' : 'accent', 28) : 'none'};stroke:${larger ? `var(--${yes ? 'good' : 'accent'})` : PAINT.soft};stroke-width:2.5` });
        digits(under, x, 319, number, 40);
      });
    });
    stage.handle({
      at: () => [X[1], high(stage.held ? v : value())], way: 'upright', to: (x, y) => { v = limit((FLOOR - y) / UNIT, goal.min, goal.max); moved = true; },
      axes: [{ label: 'The tower', min: 0, max: 50, step: 1, get: () => v, set: (to) => { v = limit(Math.abs(to - v) === 1 && !stage.held ? v + (to - v) * goal.step : to, goal.min, goal.max); moved = true; }, say: () => String(value()) }],
    });
    return {
      begin(name) { goal = goals[name] ?? start; v = goal.from; moved = help = false; glide('top', { v: v * UNIT }, true); stage.update(); },
      show() { v = goal.from; moved = false; help = true; stage.update(); },
      checks: () => reached(),
      solve: (g) => { v = g.to; moved = true; },
    };
  },

  // ---- A frog on the numbers from 1 to 100 ----
  field(stage, { goals = {}, start = 12 }, svg) {
    const W = 34.4, H = 25.6, LEFT = 8, TOP = 3, place = (n) => [LEFT + ((n - 1) % 10 + 0.5) * W, TOP + (Math.floor((n - 1) / 10) + 0.5) * H];
    const under = svg.group(), cells = Array.from({ length: 100 }, (_, i) => {
      const [x, y] = place(i + 1);
      return [svg.add('rect', { x: x - W / 2 + 1, y: y - H / 2 + 1, width: W - 2, height: H - 2, rx: 6 }), svg.add('text', { x, y: y + 5.8, class: 'middle', style: 'font-size:16.5px;font-weight:500;stroke:none;fill:var(--text)' }, i + 1)];
    }), over = svg.group(), halo = svg.add('circle', { r: 21, class: 'halo d' }), frog_ = svg.group(), low = svg.group(), glide = glider(stage);
    frog(frog_, 0, 0, 13.5);
    let n = start, from = start, at = null, goal = null, help = false, moved = false;
    const reached = () => !stage.held && !!goal && n === goal.to;
    /** The number under a place of the drawing. */
    const under_ = (x, y) => Math.floor(limit((y - TOP) / H, 0, 9.99)) * 10 + Math.floor(limit((x - LEFT) / W, 0, 9.99)) + 1;
    /** Near to the number that is wanted, the frog lands on it: the places are smaller than a finger. */
    const land = () => { if (goal && at && Math.hypot(at[0] - place(goal.to)[0], at[1] - place(goal.to)[1]) < 19) n = goal.to; at = null; };
    stage.drawn(() => {
      if (!stage.held) land();
      const yes = reached(), [tens, ones] = parts(n), marked = goal && (goal.mark || help) && !yes;
      cells.forEach(([box, text], i) => {
        const k = i + 1, to = goal && k === goal.to, color = k > n ? null : k > tens * 10 ? 'info' : 'accent';
        svg.set(box, { style: `fill:${color ? MIX(color, 26) : PAINT.face};stroke:${to && (marked || yes) ? `var(--${yes ? 'good' : 'accent'})` : 'none'};stroke-width:3;stroke-dasharray:${yes ? 'none' : '4 3'}` });
        text.style.fontWeight = to && marked ? 700 : 500;
      });
      // A jump for each row, then a step for each number beside it.
      over.clear();
      const row = (k) => Math.floor((k - 1) / 10), rows = row(n) - row(from), side = n - from - rows * 10, bow_ = (a, b, dx, dy, color) => { const [[x1, y1], [x2, y2]] = [a, b].map((v) => place(v).map((c, k) => c + (dx ? [13, 0] : [0, -8])[k])); over.add('path', { d: `M${x1} ${y1}Q${(x1 + x2) / 2 + dx} ${(y1 + y2) / 2 + dy} ${x2} ${y2}`, style: line(color, 3.5) }); over.add('circle', { cx: x2, cy: y2, r: 3, style: flat(color) }); };
      for (let i = 0; i < Math.abs(rows); i++) bow_(from + Math.sign(rows) * i * 10, from + Math.sign(rows) * (i + 1) * 10, 11, 0, 'accent');
      for (let i = 0; i < Math.abs(side); i++) bow_(from + rows * 10 + Math.sign(side) * i, from + rows * 10 + Math.sign(side) * (i + 1), 0, -13, 'info');
      if (!moved && goal?.mark) { const [x1, y1] = place(n), [x2, y2] = place(goal.to); if (x1 === x2 && y2 - y1 > 50) way(over, x1 + 13, y1 + 16, x2 + 13, y2); }
      const [px, py] = at ?? place(n), now = glide('frog', { x: px, y: py }, stage.held);
      svg.set(frog_.root, { transform: `translate(${round(now.x, 1)} ${round(now.y, 1)})` });
      svg.set(halo, { cx: now.x, cy: now.y });
      halo.classList.toggle('here', !moved);
      low.clear();
      sticks(low, 12, 304, n, 2.9, 56);
      card(low, 284, 268, 70, 70, yes).style.strokeDasharray = 'none';
      if (!yes) low.root.lastChild.style.stroke = PAINT.soft;
      if (n === 100) art.number(low, 319, 303, 100, 34); else digits(low, 319, 303, n, 44);
    });
    const go = (x, y) => { at = [limit(x, LEFT + 8, 352), limit(y, TOP + 8, TOP + H * 10 - 8)]; n = under_(...at); moved = true; };
    stage.handle({
      at: () => at ?? place(n), to: go,
      axes: ['across', 'down'].map((name, k) => ({
        label: k ? 'The frog, row' : 'The frog, place in the row', min: 0, max: 9, step: 1, get: () => (at ? limit(k ? (at[1] - TOP) / H - 0.5 : (at[0] - LEFT) / W - 0.5, 0, 9) : k ? Math.floor((n - 1) / 10) : (n - 1) % 10),
        set(v) { const [x, y] = at ?? place(n); go(k ? x : LEFT + (v + 0.5) * W, k ? TOP + (v + 0.5) * H : y); if (!stage.held) at = null; }, say: () => String(n),
      })),
    });
    stage.tap((x, y) => { if (y < TOP + H * 10) { go(x, y); land(); stage.update(); } });
    return {
      begin(name) { goal = goals[name] ?? null; n = from = goal?.from ?? start; at = null; moved = help = false; stage.update(); },
      show() { n = from; at = null; moved = false; help = true; stage.update(); },
      checks: () => reached(),
      solve: (g) => { n = g.to; at = null; moved = true; },
    };
  },
};

/** A frog that sits, seen from the front, [r] large. */
function frog(g, x, y, r) {
  const dark = `color-mix(in srgb, var(--good) 62%, #17301f)`, at = (a, b) => `${round(x + a * r, 1)} ${round(y + b * r, 1)}`;
  for (const s of [-1, 1]) {
    g.add('ellipse', { cx: x + s * r * 0.78, cy: y + r * 0.42, rx: r * 0.42, ry: r * 0.5, style: `fill:${dark};stroke:none` });
    g.add('path', { d: `M${at(s * 0.5, 0.85)}H${round(x + s * r * 1.25, 1)}`, style: `stroke:${dark};stroke-width:${r * 0.24}` });
    g.add('circle', { cx: x + s * r * 0.46, cy: y - r * 0.62, r: r * 0.36, style: flat('good') });
  }
  g.add('ellipse', { cx: x, cy: y + r * 0.1, rx: r * 0.92, ry: r * 0.76, style: flat('good') });
  g.add('ellipse', { cx: x, cy: y + r * 0.5, rx: r * 0.52, ry: r * 0.34, style: `fill:${MIX('good', 30, '#fffbe6')};stroke:none` });
  for (const s of [-1, 1]) {
    g.add('circle', { cx: x + s * r * 0.46, cy: y - r * 0.66, r: r * 0.24, style: flat('white') });
    g.add('circle', { cx: x + s * r * 0.44, cy: y - r * 0.62, r: r * 0.13, style: flat('ink') });
  }
  g.add('path', { d: `M${at(-0.48, -0.06)}Q${at(0, 0.3)} ${at(0.48, -0.06)}`, style: line('ink', r * 0.09) });
}

visual('first-tens', (stage, o) => {
  const svg = stage.svg(360, { tie: 296, build: 346, tower: 348, field: 344 }[o.do], { tie: 'Loose sticks. A band gathers them.', build: 'A mat for bundles and sticks', tower: 'Two towers of sticks', field: 'The numbers from 1 to 100, and a frog' }[o.do]);
  const drawn = DO[o.do](stage, o, svg), goals = o.goals ?? {}, each = (make) => Object.fromEntries(Object.entries(goals).map(([name, g]) => [name, make(g)]));
  return {
    begin: drawn.begin, show: drawn.show, checks: each(() => () => drawn.checks()), solve: each((g) => () => { drawn.solve(g); stage.update(); }),
    ...(drawn.film ? { film: each((g) => (film) => drawn.film(film, g)) } : {}),
  };
});

// { show: 'sticks', n, w }, w for how wide one is · { show: 'loose', n } · { show: 'number', n } · { show: 'both', n }: sticks and the number ·
// { show: 'tie' }: ten loose ones and a bundle · { show: 'towers', n: [28, 30] } · { show: 'jump', n, rows }: a frog, and how far it jumps
visual('first-tens-picture', (stage, o) => {
  const svg = stage.svg(...{ sticks: [160, 110], loose: [160, 110], number: [160, 90], both: [260, 110], tie: [260, 110], towers: [260, 190], jump: [200, 44 * (o.rows + 1) + 28] }[o.show]);
  /** Sticks in the middle of a width. */
  const middle = (n, from, to, y, w, h) => { const probe = svg.group(), is = sticks(probe, 0, y, n, w, h); svg.set(probe.root, { transform: `translate(${round((from + to - is) / 2, 1)} 0)` }); };
  if (o.show === 'sticks') middle(o.n, 0, 160, 57, o.w ?? 4.2, 90);
  else if (o.show === 'loose') for (const [x, y, turn] of heap(o.n, 24, 136, 55, 24)) stick(svg, x, y, 5, 64, turn);
  else if (o.show === 'number') digits(svg, 80, 45, o.n, 68);
  else if (o.show === 'both') { middle(o.n, 0, 160, 57, 4.2, 84); digits(svg, 212, 55, o.n, 60); }
  else if (o.show === 'tie') {
    for (const [x, y, turn] of heap(10, 24, 124, 55, 26)) stick(svg, x, y, 6.5, 66, turn);
    svg.add('path', { d: 'M152 55H176M168 45L179 55L168 65', style: line('pale', 5) });
    bundle(svg, 222, 57, 8, 84);
  } else if (o.show === 'towers') {
    svg.add('rect', { x: 10, y: 142, width: 240, height: 6, rx: 3, style: flat('wood') });
    o.n.forEach((n, k) => {
      const x = k ? 180 : 80, u = 3.4, [tens] = parts(n);
      for (let i = 0; i < n; i++) svg.add('rect', { x: x - (i < tens * 10 ? 30 : 23), y: 142 - (i + 1) * u, width: i < tens * 10 ? 60 : 46, height: u - 0.5, rx: 1.4, style: `fill:${STICK};stroke:${PAINT.wood};stroke-width:.7` });
      for (let i = 0; i < tens; i++) svg.add('rect', { x: x - 9, y: 142 - (i + 1) * 10 * u + 1.2, width: 18, height: 10 * u - 2.4, rx: 4, style: flat('accent') });
      digits(svg, x, 169, n, 34);
    });
  } else if (o.show === 'jump') {
    // A part of the field: three numbers across, and as many rows as the frog jumps, and one.
    const w = 50, h = 44, x0 = 25, y0 = 26, middle_ = (c, r) => [x0 + (c + 0.5) * w, y0 + (r + 0.5) * h];
    for (let r = 0; r <= o.rows; r++) for (let c = 0; c < 3; c++) {
      const [x, y] = middle_(c, r), to = r === o.rows && c === 1;
      svg.add('rect', { x: x - w / 2 + 2, y: y - h / 2 + 2, width: w - 4, height: h - 4, rx: 9, style: to ? `fill:${PAINT.face};stroke:var(--accent);stroke-width:3;stroke-dasharray:6 5` : c === 1 && !r ? flat('soft') : flat('face') });
      if (!r) svg.add('text', { x, y: y + 9, class: 'middle', style: `font-size:24px;font-weight:600;stroke:none;fill:var(--${c === 1 ? 'accent' : 'muted'})` }, o.n + c - 1);
    }
    for (let r = 0; r < o.rows; r++) { const [x, y] = middle_(1, r); svg.add('path', { d: `M${x + 18} ${y}Q${x + 36} ${y + h / 2} ${x + 20} ${y + h - 5}`, style: line('accent', 5) }); svg.add('circle', { cx: x + 18, cy: y + h, r: 6, style: flat('accent') }); }
    frog(svg, x0 + w * 1.5, 16, 14);
  }
});
