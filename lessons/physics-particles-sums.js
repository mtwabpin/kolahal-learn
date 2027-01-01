// A particle and what it may turn into. Each product that is tapped goes as an arrow along four lines: charge, baryon number, electron number and muon number. What comes out has to end where it began, and it must not be heavier.
visual('physics-particles-sums', (stage) => {
  const W = 360, H = 328, MID = 236, UNIT = 42, ROWS = ['charge', 'baryon number', 'electron number', 'muon number'];
  // Name, [charge, baryon, electron, muon number], mass in MeV (Particle Data Group, 2024); a neutrino's is too small to count here.
  const P = {
    n: ['n', [0, 1, 0, 0], 939.565], p: ['p', [1, 1, 0, 0], 938.272], mu: ['μ⁻', [-1, 0, 0, 1], 105.658],
    em: ['e⁻', [-1, 0, 1, 0], 0.511], ep: ['e⁺', [1, 0, -1, 0], 0.511], ve: ['ν', [0, 0, 1, 0], 0, 'e'], ae: ['ν̄', [0, 0, -1, 0], 0, 'e'], vm: ['ν', [0, 0, 0, 1], 0, 'μ'], am: ['ν̄', [0, 0, 0, -1], 0, 'μ'],
  };
  const WORDS = { n: 'neutron', p: 'proton', mu: 'muon', em: 'electron', ep: 'positron', ve: 'electron neutrino', ae: 'electron antineutrino', vm: 'muon neutrino', am: 'muon antineutrino' };
  const CHIPS = ['p', 'n', 'em', 'ep', 've', 'ae', 'vm', 'am'], STARTS = ['n', 'mu', 'p'], COLOR = { p: 'c', n: 'f', em: 'a', ep: 'c', ve: 'd', ae: 'd', vm: 'b', am: 'b' };
  let from = 'n', out = ['p'];
  const sum = (k, list = out) => list.reduce((s, x) => s + P[x][1][k], 0), level = () => ROWS.every((_, k) => sum(k) === P[from][1][k]);
  /** What is left for motion, in MeV; less than 0: it is missing. */
  const spare = () => P[from][2] - out.reduce((s, x) => s + P[x][2], 0);
  const toggle = (x) => { if (x === from) return; out = out.includes(x) ? out.filter((y) => y !== x) : [...out, x]; };
  const X = (v) => MID + v * UNIT;

  const svg = stage.svg(W, H, 'Four number lines on which the products of a decay go as arrows, and eight particles to choose from');
  const rows = ROWS.map((name, k) => {
    const y = 26 + k * 40, text = svg.add('text', { x: 6, y: y + 5 }, name);
    svg.add('path', { d: `M${X(-2)} ${y}H${X(2)}${[-2, -1, 0, 1, 2].map((v) => `M${X(v)} ${y - 4}v8`).join('')}`, class: 'f', style: 'stroke-opacity:.6' });
    for (const v of [-2, -1, 0, 1, 2]) svg.add('text', { x: X(v), y: y + 20, class: 'middle' }, say(v));
    const goal = svg.add('circle', { cy: y, r: 11, class: 'e bold' });
    return { y, text, goal, arrows: Array.from({ length: 8 }, () => svg.arrow('bold')), end: svg.add('circle', { cy: y, r: 5 }) };
  });
  const energy = svg.add('text', { x: 180, y: 196, class: 'middle strong' });
  const chips = CHIPS.map((x, i) => {
    const g = svg.group({ role: 'button', tabindex: 0, 'aria-label': WORDS[x], style: 'cursor:pointer' }), cx = 48 + (i % 4) * 88, cy = 237 + Math.floor(i / 4) * 58;
    const box = g.add('rect', { x: cx - 41, y: cy - 26, width: 82, height: 52, rx: 14 }), text = g.add('text', { x: cx, y: cy + 7, class: 'middle', style: 'font-size:20px' }, P[x][0]);
    if (P[x][3]) text.append(Object.assign(document.createElementNS('http://www.w3.org/2000/svg', 'tspan'), { textContent: P[x][3] }));
    const low = text.querySelector('tspan');
    if (low) { low.setAttribute('dy', '5'); low.setAttribute('font-size', '13'); }
    g.root.addEventListener('keydown', (k) => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); toggle(x); stage.update(); } });
    return { x, g, box, text, cx, cy };
  });

  stage.drawn(() => {
    rows.forEach(({ y, goal, arrows, end, text }, k) => {
      const aim = P[from][1][k], right = sum(k) === aim;
      svg.set(goal, { cx: X(aim) });
      svg.set(text, { class: right ? 'd strong' : 'c strong' });
      let at = 0, used = 0;
      for (const a of arrows) a.show(false);
      for (const x of out) {
        const v = P[x][1][k];
        if (!v) continue;
        // One after another, each a little higher than the one before.
        const h = y - 3 + used * 5 - 3, a = arrows[used++];
        svg.set(a.line, { class: `${COLOR[x]} bold` }); svg.set(a.head, { class: `${COLOR[x]} bold solid` });
        a.to(X(at), h, X(at + v), h, 10);
        at += v;
      }
      svg.set(end, { cx: X(limit(at, -2.3, 2.3)), class: `${right ? 'd' : 'c'} solid plain` });
    });
    for (const { x, g, box, text } of chips) {
      const on = out.includes(x);
      svg.show(g, x !== from);
      g.root.setAttribute('aria-pressed', on);
      svg.set(box, { class: on ? `${COLOR[x]} solid plain` : 'f area', style: on ? null : 'fill-opacity:.14;stroke-opacity:.5' });
      svg.set(text, { class: on ? 'middle on' : 'middle', style: `font-size:20px${on ? '' : ';fill:var(--text);stroke:none'}` });
    }
    const e = spare();
    svg.set(energy, { class: `middle strong ${e >= 0 ? 'd' : 'c'}` }, e >= 0 ? `light enough: ${say(e, e < 10 ? 2 : 0)} MeV go into motion` : `too heavy: ${say(-e, -e < 10 ? 2 : 0)} MeV are missing`);
  });
  stage.numbers(() => `**${WORDS[from]}** → ${out.length ? out.map((x) => WORDS[x]).join(' + ') : 'nothing'}`);
  stage.tap((x, y) => { const c = chips.find((q) => Math.abs(q.cx - x) < 44 && Math.abs(q.cy - y) < 29); if (c) { toggle(c.x); stage.update(); } });
  stage.choice({ label: 'What decays', options: ['Neutron', 'Muon', 'Proton'], get: () => STARTS.indexOf(from), set: (i) => { from = STARTS[i]; out = []; } });
  const WANT = { neutron: ['n', ['p', 'em', 'ae']], muon: ['mu', ['em', 'ae', 'vm']], proton: ['p', ['n', 'ep', 've']] };
  const put = (name) => () => { [from, out] = [WANT[name][0], [...WANT[name][1]]]; stage.update(); };
  const film = (name) => async (film) => {
    const [who, list] = WANT[name];
    if (who !== from) await film.press(WORDS[who][0].toUpperCase() + WORDS[who].slice(1), 0.3);
    for (const x of list) if (!out.includes(x)) { const c = chips.find((q) => q.x === x); await film.tap(c.cx, c.cy); }
  };
  return {
    checks: { neutron: () => from === 'n' && level() && spare() >= 0, muon: () => from === 'mu' && level() && spare() >= 0, proton: () => from === 'p' && level() },
    solve: { neutron: put('neutron'), muon: put('muon'), proton: put('proton') },
    film: { neutron: film('neutron'), muon: film('muon'), proton: film('proton') },
  };
});
