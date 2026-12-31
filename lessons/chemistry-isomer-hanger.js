// Isomers in 3D: one carbon is loose, with its hydrogens, and is hung on any of the others. The formula stays, the molecule changes, or
// it is the same one seen from its other end.
visual('chemistry-isomer-hanger', (stage) => {
  // By the number of carbons and the most bonds between carbons that one of them has: the name, and where it boils in °C.
  const KNOWN = {
    '4 2': ['butane', -0.5], '4 3': ['2-methylpropane', -11.7],
    '5 2': ['pentane', 36.1], '5 3': ['2-methylbutane', 27.8], '5 4': ['2,2-dimethylpropane', 9.5],
  };
  // The carbons that stay, as a list of who is bonded to whom, and which of them has the loose one. tried: where it has hung.
  let n = 4, fixed = [[0, 1], [1, 2]], on = 2, tried = new Set();
  const edges = () => [...fixed, [on, n - 1]];
  const near = (list, i) => list.flatMap(([a, b]) => (a === i ? [b] : b === i ? [a] : []));
  const most = () => forks(edges()), known = () => KNOWN[`${n} ${most()}`];
  const hang = (i) => { on = i; tried.add(i); };
  function begin(count) { n = count; fixed = Array.from({ length: n - 2 }, (_, i) => [i, i + 1]); on = n - 2; tried = new Set(); }
  /** The most bonds that a carbon has in a list of them: 2 for a straight chain. */
  const forks = (list) => Math.max(...Array.from({ length: n }, (_, i) => near(list, i).length)), without = (i) => edges().filter((e) => !e.includes(i));
  /** Loosens another end, one that leaves a differently shaped rest where there is one. The rest gets new numbers, along its longest way. */
  function other() {
    const all = edges(), ends = Array.from({ length: n }, (_, i) => i).filter((i) => near(all, i).length === 1), others = ends.filter((i) => i !== n - 1), loose = others.find((i) => forks(without(i)) !== forks(fixed)) ?? others[0];
    const rest = without(loose), hold = near(all, loose)[0];
    const walk = (i, last) => near(rest, i).filter((k) => k !== last).map((k) => [i, ...walk(k, i)]).reduce((a, b) => (b.length > a.length ? b : a), [i]);
    const left = Array.from({ length: n }, (_, i) => i).filter((i) => i !== loose), way = left.map((i) => walk(i, -1)).reduce((a, b) => (b.length > a.length ? b : a));
    const order = [...way, ...left.filter((i) => !way.includes(i))];
    fixed = rest.map((e) => e.map((i) => order.indexOf(i)));
    on = order.indexOf(hold);
    tried = new Set();
  }

  const unit = (v) => { const l = Math.hypot(...v); return v.map((c) => c / l); }, mix = (...parts) => [0, 1, 2].map((k) => parts.reduce((s, [v, t]) => s + v[k] * t, 0));
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const CC = 1.54, CH = 1.09, SIDE = Math.sqrt(8) / 3;
  /** Places in space, in ångström: every angle is that of a tetrahedron, and neighbors are turned so that nothing is behind anything. */
  function build() {
    const all = edges(), at = Array(n), hydrogens = [];
    const deep = (i, last) => 1 + Math.max(0, ...near(all, i).filter((k) => k !== last).map((k) => deep(k, i)));
    const start = Array.from({ length: n }, (_, i) => i).filter((i) => near(all, i).length === 1).sort((a, b) => deep(b, -1) - deep(a, -1))[0];
    const put = (i, p, last, w, was) => {
      at[i] = p;
      const e1 = unit(mix([was, 1], [w, -dot(was, w)])), e2 = cross(w, e1), next = near(all, i).filter((k) => k !== last).sort((a, b) => deep(b, i) - deep(a, i));
      [0, 1, -1].forEach((k, j) => {
        const t = k * TAU / 3, v = mix([w, 1 / 3], [e1, SIDE * Math.cos(t)], [e2, SIDE * Math.sin(t)]);
        if (next[j] === undefined) hydrogens.push([i, mix([p, 1], [v, CH])]); else put(next[j], mix([p, 1], [v, CC]), i, v, w);
      });
    };
    const w = unit([1, 0.7, 0]), was = [1, 0, 0], second = near(all, start)[0], e1 = unit(mix([was, 1], [w, -dot(was, w)])), e2 = cross(w, e1);
    at[start] = [0, 0, 0];
    for (const t of [TAU / 2, TAU / 6, -TAU / 6]) hydrogens.push([start, mix([w, -CH / 3], [e1, CH * SIDE * Math.cos(t)], [e2, CH * SIDE * Math.sin(t)])]);
    put(second, mix([w, CC]), start, w, was);
    return { at, hydrogens };
  }

  const model = stage.solid({ height: 262, label: 'A molecule of carbon and hydrogen in 3D, with one carbon in another color', turn: [0.25, 0.35], spin: false });
  const numbers = Array.from({ length: 4 }, () => model.label([0, 0, 0], ''));
  function draw() {
    const { at, hydrogens } = build(), middle = mix(...at.map((p) => [p, 1 / n])), move = (p) => mix([p, 1], [middle, -1]), color = (i) => (i === n - 1 ? 'b' : 'f');
    const balls = at.map((p, i) => ({ p: move(p), r: 0.42, color: color(i), name: i === n - 1 ? 'The loose carbon' : `Carbon ${i + 1}` })), bars = [];
    for (const [a, b] of edges()) bars.push({ a: move(at[a]), b: move(at[b]), r: 0.12, color: color(a), to: color(b), hidden: [0.42, 0.42] });
    for (const [i, p] of hydrogens) {
      balls.push({ p: move(p), r: 0.25, color: [0.86, 0.86, 0.9], name: 'Hydrogen' });
      bars.push({ a: move(at[i]), b: move(p), r: 0.08, color: color(i), to: [0.86, 0.86, 0.9], hidden: [0.42, 0.25] });
    }
    model.load({ balls, bars, around: 3.2 });
    numbers.forEach((e, i) => { e.say(i < n - 1 ? String(i + 1) : ''); if (i < n - 1) e.move(move(at[i])); });
  }
  stage.drawn(draw);
  model.picked = (i) => { if (i >= 0 && i < n - 1) { hang(i); stage.update(); } };
  stage.numbers(() => `**${known()[0]}** | boils at ${say(known()[1], 1)} °C`);
  const places = [3, 4].map((max) => stage.stepper({ label: 'Hang it on carbon', color: 'b', min: 1, max, get: () => on + 1, set: (v) => hang(v - 1) }));
  const steppers = () => places.forEach((s, k) => s.show(n === k + 4));
  steppers();
  stage.choice({ label: 'The formula', options: ['C₄H₁₀', 'C₅H₁₂'], get: () => n - 4, set: (v) => { begin(v + 4); steppers(); } });
  stage.buttons([['Loosen another end', other]]);
  const show = (act) => () => { act(); steppers(); stage.update(); };
  return {
    checks: { branched: () => n === 4 && most() === 3, twice: () => n === 5 && forks(fixed) === 2 && tried.has(1) && tried.has(2) && most() === 3, ball: () => most() === 4 },
    solve: {
      branched: show(() => { begin(4); hang(1); }), twice: show(() => { begin(5); hang(2); hang(1); }),
      ball: show(() => { begin(5); hang(1); other(); hang(1); }),
    },
    film: {
      twice: async (film) => { await film.press('C₅H₁₂'); await film.set(1, 3); await film.wait(0.6); await film.set(1, 2); },
      ball: async (film) => { await film.press('Loosen another end'); await film.wait(0.6); await film.set(1, 2); },
    },
  };
});
