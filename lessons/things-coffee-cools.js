// A mug of coffee that cools, and cold milk that is poured in at a minute that the finger sets. Heat leaves with the vapor (Lewis' relation between heat
// and vapor in air) and through the mug; added up second by second. The mug, the draft and the lid are chosen values.
visual('things-coffee-cools', (stage) => {
  const ROOM = 20, HOT = 90, COLD = 5, CUP = 250, MILK = 50, END = 15, TOP = 0.005, SIDE = 0.02, AIR = 8;
  const steamP = (T) => 0.6108 * Math.exp(17.27 * T / (T + 237.3)); // kPa
  let pour = 6, lid = false;
  const loss = (T, covered) => { const vapor = TOP * AIR * 16.5 * (steamP(T) - 0.5 * steamP(ROOM)) * (covered ? 0.08 : 1); return { vapor: Math.max(0, vapor), wall: (SIDE * 9 + TOP * (covered ? 7 : 13)) * (T - ROOM) }; };
  /** The temperature for every quarter of a minute, with the milk at minute [at] (null: no milk). */
  function cool(at, covered) {
    let T = HOT, m = CUP; const list = [], dt = 5;
    for (let s = 0; s <= END * 60; s += dt) { if (at !== null && m === CUP && s >= at * 60) { T = (T * m + COLD * MILK) / (m + MILK); m += MILK; } if (s % 15 === 0) list.push([s / 60, T]); const l = loss(T, covered); T -= (l.vapor + l.wall) * dt / (m * 4.18); }
    return list;
  }
  const last = (list) => list.at(-1)[1];
  const W = 360, H = 322, svg = stage.svg(W, H, 'A mug with its heat leaving as steam and through the sides, and its temperature over 15 minutes');
  const P = stage.plot({ svg, x: [0, END], y: [40, 92], box: [40, 130, 340, 262], xStep: 5, yStep: 10, xSay: (v) => (v ? `${v} min` : '0'), ySay: (v) => `${v}°` });
  const PY = 304; svg.add('path', { d: `M${P.X(0)} ${PY}H${P.X(END)}`, class: 'f heavy' });
  const ref = P.points([[0, 40]], 'b dashed bold'), mine = P.points([[0, 40]], 'e heavy');
  const guide = svg.add('path', { class: 'a dashed' }), h = [svg.add('circle', { cy: 0, r: 15, class: 'a halo' }), svg.add('circle', { cy: 0, r: 9, class: 'a grip' })];
  // The mug.
  const MX = 120, MY = 36; svg.add('path', { d: `M${MX} ${MY + 14}H${MX + 84}V${MY + 64}Q${MX + 84} ${MY + 76} ${MX + 72} ${MY + 76}H${MX + 12}Q${MX} ${MY + 76} ${MX} ${MY + 64}Z`, style: 'fill:color-mix(in srgb, var(--warn) 45%, black);stroke:none' });
  svg.add('path', { d: `M${MX} ${MY}V${MY + 64}Q${MX} ${MY + 76} ${MX + 12} ${MY + 76}H${MX + 72}Q${MX + 84} ${MY + 76} ${MX + 84} ${MY + 64}V${MY}M${MX} ${MY + 20}h-8q-14 0 -14 18t14 18h8`, class: 'f heavy' });
  const cap = svg.add('path', { d: `M${MX - 6} ${MY}H${MX + 90}M${MX + 34} ${MY - 7}h16`, class: 'd heavy' }), deg = svg.add('text', { x: MX + 42, y: MY + 50, class: 'middle strong', style: 'fill:white;stroke:none' });
  const up = [0, 1, 2].map(() => svg.arrow('c')), side = svg.arrow('c'), wU = svg.add('text', { x: 14, y: 30 }), wS = svg.add('text', { x: 244, y: 62 });
  const at = () => { const l = cool(null, lid); return l[Math.round(pour * 4)][1]; };
  function draw() {
    const black = at(), l = loss(black, lid), now = cool(pour, lid);
    mine.redo(now); ref.redo(cool(0, false));
    svg.set(guide, { d: `M${P.X(pour)} ${P.Y(black)}V${P.bottom}` }); for (const e of h) svg.set(e, { cx: P.X(pour), cy: PY });
    svg.show(cap, lid); svg.set(deg, {}, `${Math.round(black)} °C`);
    up.forEach((a, i) => { const k = l.vapor / 45; a.to(MX + 20 + i * 22, MY - (lid ? 10 : 2), MX + 20 + i * 22, MY - (lid ? 10 : 2) - 5 - 27 * k, 9); a.line.style.strokeWidth = round(1.5 + 6 * k, 1); });
    side.to(MX + 90, MY + 44, MX + 96 + l.wall * 1.4, MY + 44, 9); side.line.style.strokeWidth = round(1.5 + l.wall / 7, 1);
    svg.set(wU, {}, `vapor ${Math.round(l.vapor)} W`); svg.set(wS, {}, `mug ${Math.round(l.wall)} W`);
  }
  stage.drawn(draw);
  stage.numbers(() => `Milk after [a:${say(pour, 1)} min] | After 15 min: [e:${say(last(cool(pour, lid)), 1)} °C] | Milk at once, no lid: [b:${say(last(cool(0, false)), 1)} °C]`);
  const setP = (v) => { pour = limit(Math.round(v * 2) / 2, 0, END - 0.5); };
  stage.handle({ at: () => [P.X(pour), PY], way: 'sideways', to: (x) => setP(P.xAt(x)), axes: [{ label: 'When the milk goes in', min: 0, max: END - 0.5, step: 0.5, get: () => pour, set: setP, say: (v) => `after ${v} minutes` }] });
  stage.choice({ label: 'Lid', options: ['No lid', 'Lid on'], get: () => Number(lid), set: (v) => { lid = v === 1; } });
  const go = (p, l) => () => { pour = p; lid = l; stage.update(); };
  return {
    checks: { late: () => !stage.held && !lid && pour >= 13, early: () => !stage.held && !lid && pour <= 0.5, lid: () => !stage.held && lid && pour <= 0.5 },
    solve: { late: go(14, false), early: go(0, false), lid: go(0, true) },
  };
});
