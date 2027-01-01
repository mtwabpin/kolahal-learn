// Three quarks in a group. A finger pulls one out: the energy grows with the distance, until a new pair of quark and antiquark comes out of it and two groups are left.
visual('physics-particles-quarks', (stage) => {
  const W = 360, H = 288, CX = 84, CY = 92, FM = 130, BREAK = 1.25, TENSION = 1, PROTON = 0.938; // units for each fm; where the string tears, in fm; GeV for each fm; GeV
  const GROUPS = ['uuu', 'uud', 'udd', 'ddd'], SEATS = [[-22, -30], [36, 0], [-22, 30]];
  const third = (q) => (q === 'u' ? 2 : -1); // the charge in thirds
  let kind = 1, pull = null, torn = null, next = 1; // pull: { seat, x, y } of the quark in the finger; torn: { seat, pair, x, y } after the string tore; which pair comes next, 0 is u and 1 is d
  const quarks = () => [...GROUPS[kind]];
  /** The quarks that are left together, with the new one in the empty seat. */
  const rest = () => { const q = quarks(); if (torn) q[torn.seat] = torn.pair; return q; };
  const meson = () => torn && [quarks()[torn.seat], torn.pair]; // a quark and the antiquark of the new pair
  const charge = (q) => q.reduce((s, x) => s + third(x), 0) / 3, mesonCharge = () => (third(meson()[0]) - third(meson()[1])) / 3;
  const sign = (v) => (v > 0 ? `+${v}` : say(v));
  const seat = (i) => [CX + SEATS[i][0], CY + SEATS[i][1]];
  /** How far the pulled quark is from its seat, in fm. */
  const far = () => (pull ? Math.hypot(pull.x - seat(pull.seat)[0], pull.y - seat(pull.seat)[1]) / FM : 0);
  const fresh = (k = kind) => { kind = k; pull = torn = null; };
  const NAMES = { uuu: 'Δ⁺⁺', uud: 'proton', udd: 'neutron', ddd: 'Δ⁻' };
  const name = (q) => NAMES[[...q].sort().reverse().join('')];

  const svg = stage.svg(W, H, 'Three quarks in a group, and the energy that it takes to pull one of them out');
  const bag = svg.add('circle', { r: 64, class: 'f area', style: 'fill-opacity:.14' }), bag2 = svg.add('circle', { r: 42, class: 'f area', style: 'fill-opacity:.14' });
  const string = svg.add('path', { class: 'e', style: 'stroke-width:14;stroke-opacity:.35;stroke-linecap:round' });
  const ball = () => { const g = svg.group(); const c = g.add('circle', { r: 17 }), letter = g.add('text', { y: 1, class: 'middle on', style: 'font-size:15px' }), part = g.add('text', { y: 13, class: 'middle on', style: 'font-size:13px' }), bar = g.add('path', { d: 'M-4 -11H4', style: 'stroke:var(--card);stroke-width:1.8' }); return { g, c, letter, part, bar }; };
  const balls = [ball(), ball(), ball()], fresh1 = ball(), anti = ball();
  const put = ({ g, c, letter, part, bar }, q, x, y, isAnti = false) => {
    const t = third(q) * (isAnti ? -1 : 1);
    svg.show(g, true);
    svg.set(g.root, { transform: `translate(${round(x, 1)} ${round(y, 1)})` });
    svg.set(c, { class: `${q === 'u' ? 'a' : 'c'} ${isAnti ? 'area bold' : 'solid'}` });
    for (const e of [letter, part]) svg.set(e, { class: isAnti ? 'middle strong' : 'middle on', style: `font-size:13px${isAnti ? ';fill:var(--text);stroke:none' : ''}` });
    svg.set(bar, { style: `stroke:var(${isAnti ? '--text' : '--card'});stroke-width:1.6` });
    svg.show(bar, isAnti);
    svg.set(letter, {}, q);
    svg.set(part, {}, `${t > 0 ? '+' : '−'}${Math.abs(t) === 2 ? '⅔' : '⅓'}`);
  };
  const label = svg.add('text', { class: 'middle strong', x: CX, y: 182 }), label2 = svg.add('text', { class: 'middle strong' });
  const sub = svg.add('text', { class: 'middle', x: CX, y: 199 }), sub2 = svg.add('text', { class: 'middle' });
  // The energy, with the mass of a proton as a mark.
  const BX = 16, BW = 250, BY = 244, full = BREAK * TENSION;
  svg.add('text', { x: BX, y: BY - 9 }, 'energy of the pull');
  svg.add('rect', { x: BX, y: BY, width: BW, height: 16, rx: 5, class: 'f area', style: 'fill-opacity:.12' });
  const bar = svg.add('rect', { x: BX, y: BY, height: 16, rx: 5, class: 'e solid plain' }), value = svg.add('text', { x: BX + BW + 10, y: BY + 13, class: 'e strong' });
  const mark = BX + BW * PROTON / full;
  svg.add('path', { d: `M${mark} ${BY - 4}V${BY + 22}`, class: 'b bold' });
  svg.add('text', { x: mark, y: BY + 36, class: 'middle b' }, 'as much as a proton\'s mass');

  stage.drawn(() => {
    if (!stage.held && pull) pull = null;
    const q = quarks();
    svg.set(bag, { cx: CX, cy: CY });
    const held = pull ?? torn;
    svg.show(string, !!pull);
    if (pull) svg.set(string, { d: `M${seat(pull.seat).join(' ')}L${round(pull.x, 1)} ${round(pull.y, 1)}` });
    balls.forEach((b, i) => { const [x, y] = held?.seat === i ? [held.x, held.y] : seat(i); put(b, q[i], x, y); });
    for (const e of [bag2, label2, sub2]) svg.show(e, !!torn);
    if (torn) {
      put(fresh1, torn.pair, ...seat(torn.seat));
      put(anti, torn.pair, torn.x - 36, torn.y, true);
      svg.set(bag2, { cx: torn.x - 18, cy: torn.y });
      const up = torn.y > 110 ? -74 : 62;
      svg.set(label2, { x: torn.x - 18, y: torn.y + up }, `charge ${sign(Math.round(mesonCharge()))}`);
      svg.set(sub2, { x: torn.x - 18, y: torn.y + up + 17 }, 'a meson');
    } else for (const b of [fresh1, anti]) svg.show(b.g, false);
    const r = rest();
    svg.set(label, {}, pull ? '' : `charge ${sign(Math.round(charge(r)))}`);
    svg.set(sub, {}, pull ? '' : name(r));
    const e = torn ? full : far() * TENSION;
    svg.set(bar, { width: BW * Math.min(1, e / full) });
    svg.set(value, {}, `${e.toFixed(2)} GeV`);
  });
  stage.numbers(() => (torn ? `before: ${sign(Math.round(charge(quarks())))} | after: ${sign(Math.round(charge(rest())))} and ${sign(Math.round(mesonCharge()))}` : pull ? `pulled out: **${far().toFixed(2)} fm**` : `charge: ${quarks().map((x) => (x === 'u' ? '[a:+⅔]' : '[c:−⅓]')).join(' ')} = **${sign(Math.round(charge(quarks())))}**`));
  const hands = [0, 1, 2].map((i) => stage.handle({
    at: () => { const h = pull ?? torn; return h?.seat === i ? [h.x, h.y] : seat(i); },
    to: (x, y) => {
      if (torn) { if (torn.seat === i) { torn.x = limit(x, 236, W - 26); torn.y = limit(y, 50, 160); } return; }
      pull = { seat: i, x: limit(x, 22, W - 26), y: limit(y, 24, 166) };
      if (far() >= BREAK) { torn = { seat: i, pair: next ? 'd' : 'u', x: pull.x, y: pull.y }; next = 1 - next; pull = null; torn.x = limit(torn.x, 236, W - 26); torn.y = limit(torn.y, 50, 160); }
    },
  }));
  stage.again.push(() => hands.forEach((h, i) => h.show(!torn || torn.seat === i)));
  stage.choice({ label: 'The quarks in the group', options: GROUPS, get: () => kind, set: fresh });
  stage.buttons([['Together again', () => fresh()]]);
  const tear = (k, i, pair) => () => { fresh(k); torn = { seat: i, pair, x: 300, y: CY }; next = pair === 'd' ? 0 : 1; stage.update(); };
  return {
    checks: { neutron: () => !stage.held && kind === 2 && !torn, tear: () => !stage.held && !!torn, plus: () => !stage.held && !!torn && kind !== 2 && name(rest()) === 'neutron' },
    solve: { neutron: () => { fresh(2); stage.update(); }, tear: tear(2, 1, 'd'), plus: tear(1, 1, 'd') },
    film: {
      tear: async (film) => { await film.move(seat(1), [300, CY], 2); },
      plus: async (film) => { await film.press('uud', 0.3); next = 1; await film.move(seat(1), [300, CY], 2); },
    },
  };
});
