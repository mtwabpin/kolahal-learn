// A tent line with a taut-line hitch: the knot sits on its own rope. A hand slides it, and a pull on the line holds it in place.
// A simple model: each turn presses on the line as hard as the returning part pulls, and friction is a share of that. So it holds or slips
// whatever the size of the pull: only the turns and the roughness count.
visual('things-knot-tent-hitch', (stage) => {
  const W = 360, H = 272, GROUND = 232, ROUGH = [0.25, 0.07], LOW = 40, HIGH = 130, TAUT = 80, STIFF = 2.5, GUST = 300;
  let reach = 56, turns = 2, slick = 0, gust = 0, slid = false, last = '', blown = 0;
  /** Friction for each newton that the returning part pulls. From 1 on the knot holds. */
  const grip = () => ROUGH[slick] * TAU * turns, holds = () => grip() >= 1;
  const pull = () => Math.max(0, reach - TAUT) * STIFF;
  const PEG = [318, GROUND - 2], EAVE = [112, 92], LONG = Math.hypot(PEG[0] - EAVE[0], PEG[1] - EAVE[1]), UNIT = 1.45; // units for a centimeter
  const ux = (EAVE[0] - PEG[0]) / LONG, uy = (EAVE[1] - PEG[1]) / LONG, nx = -uy, ny = ux;
  const svg = stage.svg(W, H, 'A tent, and a line from it to a peg with a sliding knot');
  svg.add('path', { d: `M4 ${GROUND}H356`, class: 'd heavy' });
  const wall = svg.add('path', { class: 'f area bold' });
  svg.add('text', { x: 54, y: 150, class: 'middle' }, 'tent');
  svg.add('path', { d: `M${PEG[0] - 4} ${GROUND - 10}l12 26`, class: 'f heavy', style: 'stroke-width:6' });
  svg.add('text', { x: PEG[0] + 2, y: GROUND + 32, class: 'middle' }, 'peg');
  const line = svg.add('path', { class: 'a', style: 'stroke-width:4' }), back = svg.add('path', { class: 'b', style: 'stroke-width:4' });
  const coils = Array.from({ length: 5 }, () => [svg.add('path', { style: 'stroke:var(--card);stroke-width:9' }), svg.add('path', { class: 'b', style: 'stroke-width:6' })]), tail = svg.add('path', { class: 'b', style: 'stroke-width:4' });
  const wind = [0, 1, 2].map(() => svg.arrow('c bold')), word = svg.add('text', { x: 348, y: 40, class: 'end strong' }), force = svg.add('text', { x: 348, y: 20, class: 'end strong' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), knob = svg.add('circle', { r: 8, class: 'e grip' });
  const eave = () => [EAVE[0] - 14 * gust - (slid ? 8 * gust : 0) + Math.min(pull(), 100) * 0.03, EAVE[1] - 2 * gust];
  const spot = (cm = reach) => [PEG[0] + ux * cm * UNIT, PEG[1] + uy * cm * UNIT], hand = () => { const [x, y] = spot(); return [x + nx * 30, y + ny * 30]; };
  const P = (p) => p.map((v) => round(v, 1)).join(' ');
  function draw() {
    const e = eave(), h = spot(), sag = gust > 0.2 && !slid ? 0 : Math.max(0, TAUT - reach) * 0.9 * (1 - 0.8 * gust), side = [h[0] + nx * 9, h[1] + ny * 9], m = [(e[0] + h[0]) / 2, (e[1] + h[1]) / 2 + 2 * sag];
    svg.set(wall, { d: `M8 ${GROUND - 2}V40L36 30Q${round(70 - 5 * gust, 1)} ${round(56 - sag * 0.1, 1)} ${P(e)}L${round(96 - 6 * gust, 1)} ${GROUND - 2}Z` });
    svg.set(line, { d: `M${P(e)}Q${P(m)} ${P(h)}L${P(PEG)}` });
    svg.set(back, { d: `M${P(PEG)}Q${P([PEG[0] + nx * 10 + ux * 12, PEG[1] + ny * 10 + uy * 12])} ${P(side)}` });
    coils.forEach((pair, i) => pair.forEach((c) => {
      // The turns lie toward the peg, inside the loop. One more on the far side locks them.
      const on = i <= turns, d = (i ? -8 * i - 2 : 8);
      svg.show(c, on);
      const x = h[0] + ux * d, y = h[1] + uy * d;
      svg.set(c, { d: `M${P([x - nx * 6 - ux * 3, y - ny * 6 - uy * 3])}L${P([x + nx * 6 + ux * 3, y + ny * 6 + uy * 3])}` });
    }));
    const t = [h[0] + ux * 11 - nx * 6, h[1] + uy * 11 - ny * 6];
    svg.set(tail, { d: `M${P(t)}q${round(ux * 6 - nx * 10, 1)} ${round(uy * 6 - ny * 10, 1)} ${round(ux * 4 - nx * 20, 1)} ${round(uy * 4 - ny * 20 + 4, 1)}` });
    wind.forEach((a, i) => { if (gust > 0.05) a.to(92 - 4 * i, 116 + 30 * i, 92 - 4 * i - 62 * gust, 116 + 30 * i); else a.show(false); });
    svg.set(force, { class: 'a end strong' }, `line: ${say(Math.round(pull() + (slid ? 0 : GUST * gust)), 0)} N`);
    svg.set(word, { class: `${last === 'held' ? 'd' : 'c'} end strong` }, last === 'held' ? 'it held' : last === 'slid' ? 'it slipped' : last === 'loose' ? 'the line is loose' : '');
    for (const g of [halo, knob]) svg.set(g, { cx: hand()[0], cy: hand()[1] });
  }
  const move = (v) => { if (blown) return; reach = limit(Math.round(v), LOW, HIGH); last = ''; slid = false; };
  const settle = () => { blown = gust = 0; last = !holds() ? 'slid' : pull() > 0 ? 'held' : 'loose'; if (!holds()) reach = LOW; slid = false; };
  const run = stage.motion((s) => {
    blown += s;
    gust = Math.sin(Math.min(1, blown / 1.6) * Math.PI);
    if (!holds() && gust > 0.25) { slid = true; reach = Math.max(LOW, reach - 130 * s); }
    if (blown >= 1.6) { settle(); run.rest(); }
    stage.update();
  }, { go: false });
  const blow = () => { if (blown) return; last = ''; if (stage.calm) { settle(); } else { blown = 1e-6; run.go(); } };
  const other = (act) => { if (!blown) { act(); last = ''; } };
  stage.drawn(draw);
  stage.handle({ at: hand, to: (x, y) => move(((x - nx * 30 - PEG[0]) * ux + (y - ny * 30 - PEG[1]) * uy) / UNIT), axes: [{ label: 'How far the knot is from the peg, in centimeters', min: LOW, max: HIGH, step: 2, get: () => reach, set: move, say: (v) => `${v} cm` }] });
  stage.choice({ label: 'The rope', options: ['Rough rope', 'Slick rope'], get: () => slick, set: (i) => other(() => { slick = i; }) });
  stage.stepper({ label: 'Turns inside the loop', color: 'b', min: 1, max: 4, get: () => turns, set: (v) => other(() => { turns = v; }) });
  stage.buttons([['A gust of wind', blow]]);
  const tight = () => pull() >= 50;
  const solve = (k, n) => () => { slick = k; turns = n; reach = 110; slid = false; run.rest(); settle(); stage.update(); };
  const wait = async (f) => { await f.press('A gust of wind', 2.2); };
  return {
    checks: { tight: () => tight() && !stage.held && !blown, held: () => !slick && last === 'held', slick: () => slick === 1 && last === 'held' },
    solve: { tight() { slick = 0; turns = 2; reach = 110; last = ''; stage.update(); }, held: solve(0, 2), slick: solve(1, 3) },
    film: {
      held: async (f) => { if (!tight()) await f.set(0, 110); await wait(f); },
      slick: async (f) => { await f.press('Slick rope'); await f.set(2, 3); if (!tight()) await f.set(0, 110); await wait(f); },
    },
  };
});
