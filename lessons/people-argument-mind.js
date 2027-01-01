// "The ride takes between … and … minutes." Two edges to pull, and the rides that fit or speak against it.
visual('people-argument-mind', (stage) => {
  const FROM = 10, TO = 60, X = (m) => 26 + (m - FROM) * 6.16, RIDES = [24, 27, 22, 29, 25, 41], FIVE = [22, 29], TOP = 148, STEP = 23, LOW = TOP + 6 * STEP;
  let lo = 23, hi = 26, more = false;
  const seen = () => (more ? RIDES : RIDES.slice(0, 5)), fits = (m) => m >= lo && m <= hi, against = () => seen().filter((m) => !fits(m)).length, is = (a, b) => !stage.held && lo === a && hi === b;
  const svg = stage.svg(360, 322, 'A band from the shortest to the longest time that is claimed, and a point for each ride');
  const claim = document.createElementNS('http://www.w3.org/2000/svg', 'tspan');
  claim.setAttribute('style', 'fill:var(--accent)');
  svg.add('text', { x: 14, y: 18, class: 'strong' }, '"The ride takes between ').append(claim);
  const band = svg.add('rect', { y: 30, height: LOW - 30, class: 'e area plain' }), edges = [0, 1].map(() => svg.add('path', { class: 'e bold' }));
  svg.add('path', { d: `M${X(FROM)} ${LOW}H${X(TO)}`, class: 'axis' });
  for (let m = FROM; m <= TO; m += 10) { svg.add('path', { d: `M${X(m)} ${LOW}v5`, class: 'axis' }); svg.add('text', { x: X(m), y: LOW + 20, class: 'middle' }, m); }
  const dots = svg.group(), grips = [56, 112].map((cy) => [svg.add('circle', { cy, r: 14, class: 'e halo' }), svg.add('circle', { cy, r: 8, class: 'e grip' })]);
  stage.drawn(() => {
    claim.textContent = `${lo} and ${hi} minutes."`;
    svg.set(band, { x: X(lo), width: X(hi) - X(lo) });
    [lo, hi].forEach((v, i) => { svg.set(edges[i], { d: `M${X(v)} 30V${LOW}` }); for (const c of grips[i]) svg.set(c, { cx: X(v) }); });
    dots.clear();
    seen().forEach((m, i) => {
      const y = TOP + i * STEP, ok = fits(m), right = m > 45;
      if (ok) dots.add('circle', { cx: X(m), cy: y, r: 7, class: 'd dot' });
      else dots.add('path', { d: `M${X(m) - 6} ${y - 6}l12 12m0 -12l-12 12`, class: 'c heavy' });
      dots.add('text', { x: X(m) + (right ? -12 : 12), y: y + 5, class: `${ok ? 'd' : 'c'} strong ${right ? 'end' : ''}` }, m);
    });
  });
  stage.numbers(() => `Rides against it: **${against()}** of ${seen().length} | Times it rules out: **${TO - FROM - (hi - lo)}** of ${TO - FROM} min`);
  const GAP = 2, set = [(v) => { lo = limit(Math.round(v), FROM, hi - GAP); }, (v) => { hi = limit(Math.round(v), lo + GAP, TO); }];
  [0, 1].forEach((i) => stage.handle({ at: () => [X(i ? hi : lo), i ? 112 : 56], way: 'sideways', to: (x) => set[i]((x - 26) / 6.16 + FROM), axes: [{ label: i ? 'The longest time' : 'The shortest time', min: FROM, max: TO, step: 1, get: () => (i ? hi : lo), set: set[i], say: (v) => `${v} minutes` }] }));
  stage.buttons([[() => (more ? 'Take the last ride away' : 'One more ride'), () => { more = !more; }]]);
  const go = (a, b, m) => () => { [lo, hi, more] = [a, b, m]; stage.update(); };
  const pull = async (film, a, b) => { if (lo !== a) await film.set(0, a); if (hi !== b) await film.set(1, b); };
  return {
    checks: { all: () => is(FROM, TO), five: () => !more && is(...FIVE), more: () => !stage.held && more && !fits(RIDES[5]), again: () => more && is(FIVE[0], RIDES[5]) },
    solve: { all: go(FROM, TO, false), five: go(22, 29, false), more: go(22, 29, true), again: go(22, 41, true) },
    film: { all: (film) => pull(film, FROM, TO), five: (film) => pull(film, 22, 29), more: (film) => film.press('One more ride', 0.8), again: (film) => pull(film, 22, 41) },
  };
});
