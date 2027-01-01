// Halogens: a beaker with the ions of a salt, each with one electron too many, and a molecule of a halogen to put in. If its atoms
// pull harder they take two electrons, and the two atoms that lost them leave together as a molecule.
visual('chemistry-halogen-swap', (stage) => {
  // From the one that pulls hardest. r: the atom, ion: the ion, which is larger.
  const KINDS = [{ symbol: 'Cl', name: 'Chlorine', ionName: 'chloride', r: 13, ion: 17, color: 'd' }, { symbol: 'Br', name: 'Bromine', ionName: 'bromide', r: 15, ion: 19, color: 'b' }, { symbol: 'I', name: 'Iodine', ionName: 'iodide', r: 17, ion: 21, color: 'e' }];
  const HOME = (k) => [70 + k * 110, 44], COLUMN = [66, 168, 270], GAP = [117, 219, 319], ROW = [172, 262], MID = 217, TOP = 112, FLOOR = 300;
  let salt = 1, ions, free, guest, tried, held = null, at = null, swap = null;
  /** ions: what each pair of ions is now. free: the molecules that came out, by their pair. guest: a molecule that found nothing to take. */
  function fresh() { [ions, free, guest, tried, swap] = [[salt, salt, salt], [null, null, null], null, new Set(), null]; }
  fresh();
  function put(k, from) {
    guest = null;
    tried.add(k);
    let j = ions.indexOf(salt);
    // All are swapped: it begins again with new ions.
    if (j < 0) { ions = [salt, salt, salt]; free = [null, null, null]; j = 0; }
    if (k >= salt) { guest = k; return; }
    ions[j] = k;
    free[j] = salt;
    swap = { j, from, p: stage.calm ? 1 : 0 };
    if (!stage.calm) run.go();
  }
  function settle() {
    if (stage.held || held === null) return;
    const k = held, place = at;
    held = null;
    if (place[1] > TOP - 14) put(k, place);
  }

  const svg = stage.svg(360, 308, 'A beaker with ions of a salt, and three molecules above it: chlorine, bromine and iodine');
  const tint = svg.add('path', { d: `M14 ${TOP + 14}H346V${FLOOR - 10}q0 10 -10 10H24q-10 0 -10 -10Z`, class: 'plain' });
  svg.add('path', { d: `M11 ${TOP - 6}V${FLOOR - 9}q0 12 12 12H337q12 0 12 -12V${TOP - 6}`, class: 'heavy', style: 'stroke:var(--text);stroke-opacity:.7' });
  const things = svg.group(), tops = svg.group();
  const ball = (g, x, y, r, k, word) => { g.add('circle', { cx: x, cy: y, r, class: `${KINDS[k].color} solid`, style: 'stroke:var(--card);stroke-width:1.5' }); g.add('text', { x, y: y + 5, class: 'middle on' }, word ?? KINDS[k].symbol); };
  const pair = (g, x, y, k) => { ball(g, x - KINDS[k].r + 1, y, KINDS[k].r, k); ball(g, x + KINDS[k].r - 1, y, KINDS[k].r, k); };
  const standing = (g, x, y, k) => { ball(g, x, y - KINDS[k].r + 1, KINDS[k].r, k); ball(g, x, y + KINDS[k].r - 1, KINDS[k].r, k); };
  const mix = (a, b, p) => a + (b - a) * p;
  function draw() {
    settle();
    things.clear();
    tops.clear();
    const out = free.filter((f) => f !== null).length;
    svg.set(tint, { class: `${out ? KINDS[salt].color : 'a'} plain area`, style: `fill-opacity:${out ? 0.1 + out * 0.07 : 0.12}` });
    for (let j = 0; j < 3; j++) {
      const moving = swap?.j === j && swap.p < 1, p = moving ? swap.p * swap.p * (3 - 2 * swap.p) : 1, x = COLUMN[j];
      ROW.forEach((y, i) => {
        const k = ions[j], from = moving ? [swap.from[0] + (i ? 12 : -12), swap.from[1]] : [x, y];
        ball(things, mix(from[0], x, p), mix(from[1], y, p), mix(KINDS[k].r, KINDS[k].ion, p), k, p > 0.9 ? `${KINDS[k].symbol}⁻` : KINDS[k].symbol);
        if (free[j] !== null) { const o = KINDS[free[j]]; ball(things, mix(x, GAP[j], p), mix(y, MID + (i ? 1 : -1) * (o.r - 1), p), mix(o.ion, o.r, p), free[j]); }
        // The electron that makes it an ion stays where it was: the newcomer takes it over.
        things.add('circle', { cx: x + KINDS[k].ion * 0.78, cy: y - KINDS[k].ion * 0.78, r: 5.5, class: 'a dot', style: 'stroke-width:1.5' });
      });
    }
    if (guest !== null) standing(things, GAP[free.indexOf(null)], MID, guest);
    KINDS.forEach((k, i) => {
      const [x, y] = held === i ? at : HOME(i);
      pair(tops, x, y, i);
      tops.add('circle', { cx: x, cy: y, r: 2 * k.r + 2, class: `${k.color} halo` });
      if (held !== i) tops.add('text', { x, y: 94, class: `middle ${k.color}` }, `${k.symbol}₂`);
    });
  }
  const run = stage.motion((s) => { if (!swap || swap.p >= 1) { run.rest(); return; } swap.p = Math.min(1, swap.p + s * 1.1); stage.update(); }, { go: false });
  stage.drawn(draw);
  KINDS.forEach((k, i) => stage.handle({
    at: () => (held === i ? at : HOME(i)), to: (x, y) => { held = i; at = [limit(x, 36, 324), limit(y, 32, 270)]; },
    axes: [{ label: `Put a molecule of ${k.name.toLowerCase()} in`, min: 0, max: 1, step: 1, get: () => 0, set: (v) => { if (v) put(i, HOME(i)); }, say: (v) => (v ? 'in' : 'out') }],
  }));
  stage.numbers(() => {
    const s = KINDS[salt];
    if (!tried.size) return `In the water: ${s.ionName}, ${s.symbol}⁻, each with an [a:electron] extra`;
    if (guest !== null) return `**Nothing happens**: ${s.symbol}⁻ keeps its [a:electron]`;
    const k = KINDS[ions[swap.j]];
    return `${k.symbol}₂ + 2 ${s.symbol}⁻ → 2 ${k.symbol}⁻ + **${s.symbol}₂**`;
  });
  stage.choice({ label: 'The salt in the water', options: ['NaCl', 'NaBr', 'NaI'], get: () => salt, set: (v) => { salt = v; fresh(); } });
  const done = (k, s) => () => salt === s && swap?.p === 1 && free[swap.j] === s && ions[swap.j] === k;
  const into = (s, ...list) => () => { salt = s; fresh(); for (const k of list) put(k, HOME(k)); if (swap) swap.p = 1; stage.update(); };
  const film = (s, ...list) => async (film) => { if (salt !== s) await film.press(['NaCl', 'NaBr', 'NaI'][s], 0.3); for (const k of list) { await film.move(HOME(k), [150, 190], 0.8); await film.wait(k < s ? 1.2 : 0.3); } };
  return {
    checks: { bromine: done(0, 1), iodine: done(1, 2), none: () => salt === 0 && tried.size === 3 },
    solve: { bromine: into(1, 0), iodine: into(2, 1), none: into(0, 0, 1, 2) },
    film: { bromine: film(1, 0), iodine: film(2, 1), none: film(0, 0, 1, 2) },
  };
});
