// If and else: parcels are dragged onto a condition, and the program sends each to one of two trucks.
visual('programming-if-else-parcels', (stage) => {
  const W = 360, H = 252, WEIGHTS = [2, 4, 5, 7, 9], QUEUE = 26, PANEL = 66, MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-size:15px';
  const SIGNS = ['>', '>=', '<', '<=', '=='];
  const TESTS = { '>': (a, b) => a > b, '>=': (a, b) => a >= b, '<': (a, b) => a < b, '<=': (a, b) => a <= b, '==': (a, b) => a === b };
  let sign = '>', number = 5, clock = 0;
  let went = WEIGHTS.map(() => null), last = -1, pulled = null; // pulled: the parcel under a finger, { i, x, y }

  const holds = (weight) => TESTS[sign](weight, number);
  const send = (i) => { went[i] = holds(WEIGHTS[i]) ? 'A' : 'B'; last = i; };
  const back = () => { went = WEIGHTS.map(() => null); last = -1; run.rest(); };
  const inTruck = (truck) => WEIGHTS.filter((_, i) => went[i] === truck).join();
  const all = () => went.every(Boolean);

  const svg = stage.svg(W, H, 'Five parcels, a program that decides with if and else, and two trucks');
  const home = (i) => [40 + i * 70, QUEUE];
  const panel = svg.add('rect', { x: 4, y: PANEL, width: 190, height: H - PANEL - 4, rx: 14, class: 'f area', style: 'fill-opacity:.12' });
  const under = svg.group(), over = svg.group();
  const row = (k) => PANEL + 28 + k * 42;
  const handles = WEIGHTS.map((weight, i) => stage.handle({
    at: () => (pulled?.i === i ? [pulled.x, pulled.y] : home(i)),
    to: (x, y) => { pulled = { i, x: limit(x, 20, W - 20), y: limit(y, 18, H - 18) }; },
    axes: [{ label: `Parcel of ${weight} kg: 1 sends it`, min: 0, max: 1, step: 1, get: () => 0, set: (v) => { if (v) send(i); } }],
  }));

  function parcel(x, y, weight, small, held) {
    const [w, h] = small ? [23, 28] : [48, 34];
    over.add('rect', { x: x - w / 2, y: y - h / 2, width: w, height: h, rx: 5, class: held ? 'e area bold' : 'e area' });
    over.add('text', { x, y: y + 5, class: 'middle', style: 'stroke:none;fill:var(--text);font-weight:600' }, small ? weight : `${weight} kg`);
  }
  function draw() {
    // Let go over the program, a parcel is decided on; anywhere else it goes back.
    if (pulled && !stage.held) { if (pulled.y > PANEL - 6) send(pulled.i); pulled = null; }
    handles.forEach((h, i) => h.show(!went[i]));
    svg.set(panel, { class: pulled && pulled.y > PANEL - 6 ? 'e area bold' : 'f area' });
    under.clear();
    over.clear();
    const taken = last < 0 ? null : went[last];
    const lines = [[0, `if weight ${sign} ${number}:`], [1, 'truck = "A"'], [0, 'else:'], [1, 'truck = "B"']];
    lines.forEach(([deep, words], k) => {
      const lit = taken && (k === 0 || k === (taken === 'A' ? 1 : 3));
      if (lit) under.add('rect', { x: 12 + deep * 26, y: row(k) - 16, width: 174 - deep * 26, height: 32, rx: 8, class: `${k === 0 ? 'e' : k === 1 ? 'a' : 'b'} area bold` });
      under.add('text', { x: 20 + deep * 26, y: row(k) + 5, style: MONO }, words);
    });
    [['A', 'a', row(1)], ['B', 'b', row(3)]].forEach(([name, c, y]) => {
      const on = taken === name;
      under.add('path', { d: `M198 ${y}H212M207 ${y - 5}L213 ${y}L207 ${y + 5}`, class: on ? `${c} bold` : 'f' });
      under.add('text', { x: 220, y: y - 28, class: `${c} strong` }, `Truck ${name}`);
      under.add('rect', { x: 218, y: y - 21, width: 136, height: 42, rx: 8, class: on ? `${c} bold` : c });
      WEIGHTS.filter((_, i) => went[i] === name).forEach((weight, k) => parcel(234 + k * 26, y, weight, true));
    });
    WEIGHTS.forEach((weight, i) => {
      if (went[i]) { over.add('rect', { x: home(i)[0] - 24, y: QUEUE - 17, width: 48, height: 34, rx: 5, class: 'grid dashed' }); return; }
      if (pulled?.i === i) parcel(pulled.x, pulled.y, weight, false, true); else parcel(...home(i), weight);
    });
  }
  const run = stage.motion((s) => {
    clock += s;
    if (clock < 0.7) return;
    clock = 0;
    const i = went.indexOf(null);
    if (i < 0) run.rest(); else { send(i); stage.update(); }
  }, { go: false });
  stage.drawn(draw);
  stage.numbers(() => {
    if (last < 0) return 'No parcel has been through yet';
    const yes = went[last] === 'A';
    return `weight is ${WEIGHTS[last]}: **${WEIGHTS[last]} ${sign} ${number}** is ${yes ? 'True' : 'False'}, truck ${went[last]}`;
  });
  stage.choice({ label: 'How to compare', options: SIGNS, get: () => SIGNS.indexOf(sign), set: (i) => { sign = SIGNS[i]; back(); } });
  stage.stepper({ label: 'Compare with', max: 10, get: () => number, set: (v) => { number = v; back(); } });
  stage.buttons([['Send all', () => { if (all()) back(); clock = 0.5; run.go(); }], ['Start again', back]]);
  const solve = (s, n) => () => { [sign, number] = [s, n]; back(); WEIGHTS.forEach((_, i) => send(i)); stage.update(); };
  return {
    checks: {
      asitis: () => all() && sign === '>' && number === 5,
      fivetoo: () => all() && inTruck('A') === '5,7,9',
      onlyfive: () => all() && inTruck('A') === '5',
    },
    solve: { asitis: solve('>', 5), fivetoo: solve('>=', 5), onlyfive: solve('==', 5) },
  };
});
