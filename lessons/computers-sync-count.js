// Three phones count guests at three doors. An envelope is pulled from one to another and carries all that the phone knows. Put together by the larger number of each door, or by adding the totals.
visual('computers-sync-count', (stage) => {
  const INK = 'stroke:none;fill:var(--text)', NAMES = ['Ana', 'Ben', 'Cleo'], C = ['a', 'b', 'd'], FIRST = [3, 2, 1], MOST = 9, W = 116, H = 92;
  const P = [[66, 60], [294, 60], [180, 216]], E = P.map(([x, y]) => [x, y + H / 2 + 22]); // the phones, and where their envelopes wait
  let add = 0, real, know, sum, drag = null, last = null; // know[i][k]: what phone i knows of door k. sum[i]: its one total, for the other rule
  const reset = () => { real = [...FIRST]; know = FIRST.map((_, i) => FIRST.map((v, k) => (i === k ? v : 0))); sum = [...FIRST]; last = null; };
  reset();
  const all = (list) => list.reduce((a, b) => a + b, 0), total = (i) => (add ? sum[i] : all(know[i]));
  /** What phone i knows arrives at phone j. */
  const send = (i, j) => {
    const before = total(j);
    if (add) sum[j] += sum[i]; else know[j] = know[j].map((v, k) => Math.max(v, know[i][k]));
    last = { i, j, changed: total(j) !== before };
  };
  const under = ([x, y], i) => P.findIndex(([u, v], j) => j !== i && Math.abs(x - u) < W / 2 + 6 && Math.abs(y - v) < H / 2 + 24);
  const svg = stage.svg(360, 312, 'Three phones, each with what it knows of three doors, and an envelope at each'), g = svg.group();
  const text = (x, y, words, c = 'middle', style = null) => g.add('text', { x, y, class: c, style }, words);
  stage.drawn(() => {
    if (drag && !stage.held) { const j = under(drag.at, drag.i); if (j >= 0) send(drag.i, j); drag = null; }
    g.clear();
    const aim = drag ? under(drag.at, drag.i) : -1, sure = all(real);
    P.forEach(([x, y], i) => {
      const t = total(i), good = t === sure, left = x - W / 2;
      g.add('rect', { x: left, y: y - H / 2, width: W, height: H, rx: 14, class: `${C[i]} ${aim === i ? 'area heavy' : 'bold'}` });
      text(left + 12, y - 25, NAMES[i], `${C[i]} strong`);
      if (!add) text(x + W / 2 - 12, y - 25, `= ${t}`, `${good ? 'd' : t > sure ? 'c' : ''} end strong`);
      if (add) { text(x, y + 21, t, `middle strong ${good ? 'd' : t > sure ? 'c' : 'f'}`, 'font-size:30px'); return; }
      know[i].forEach((v, k) => {
        const u = x + (k - 1) * 34, h = v * 4.6;
        g.add('line', { x1: u - 12, x2: u + 12, y1: y + 23, y2: y + 23, class: C[k] });
        if (v) g.add('rect', { x: u - 9, y: y + 23 - h, width: 18, height: h, rx: 3, class: `${C[k]} area` });
        text(u, y + 39, v, `${v ? C[k] : 'f'} middle`, 'font-weight:600');
      });
    });
    P.forEach((_, i) => {
      const [x, y] = drag?.i === i ? drag.at : E[i];
      g.add('rect', { x: x - 20, y: y - 14, width: 40, height: 28, rx: 6, style: 'fill:var(--card);stroke:none' });
      g.add('path', { d: `M${x - 18} ${y - 12}h36v24h-36zl18 14l18 -14`, class: `${C[i]} area bold` });
    });
  });
  P.forEach((_, i) => {
    const others = [0, 1, 2].filter((j) => j !== i);
    stage.handle({
      at: () => (drag?.i === i ? drag.at : E[i]), to: (x, y) => { drag = { i, at: [limit(x, 20, 340), limit(y, 16, 298)] }; },
      axes: [{ label: `Send what ${NAMES[i]} knows: 1 to ${NAMES[others[0]]}, 2 to ${NAMES[others[1]]}`, min: 0, max: 2, step: 1, get: () => 0, set: (v) => { if (v) send(i, others[v - 1]); }, say: (v) => (v ? `to ${NAMES[others[v - 1]]}` : 'not sent') }],
    });
  });
  stage.numbers(() => `Really counted: **${all(real)}** | ${last ? `${NAMES[last.i]} to ${NAMES[last.j]}: **${last.changed ? 'changed' : 'nothing new'}**` : 'Nothing sent yet'}`);
  stage.buttons(NAMES.map((name, i) => [`${name} +1`, () => { if (real[i] < MOST) { real[i]++; know[i][i]++; sum[i]++; last = null; } }]));
  stage.choice({ label: 'How a phone puts it together', options: ['Larger of each', 'Add the totals'], get: () => add, set: (v) => { add = v; reset(); } });
  const right = () => P.every((_, i) => total(i) === all(real));
  const run = (rule, list) => () => { add = rule; reset(); for (const [i, j] of list) send(i, j); stage.update(); };
  const ROUND = [[0, 1], [1, 2], [2, 0], [2, 1]];
  const mail = async (film, i, j) => { await film.move(E[i], P[j], 0.9); await film.wait(0.25); };
  return {
    checks: { all: () => !stage.held && !add && right(), again: () => !stage.held && !add && right() && !!last && !last.changed, twice: () => !stage.held && add === 1 && P.some((_, i) => sum[i] > all(real)) },
    solve: { all: run(0, ROUND), again: run(0, [...ROUND, [2, 1]]), twice: run(1, [[0, 1], [1, 0]]) },
    film: {
      all: async (film) => { for (const [i, j] of ROUND) await mail(film, i, j); },
      again: (film) => mail(film, 2, 1),
      twice: async (film) => { await film.press('Add the totals', 0.3); await mail(film, 0, 1); await mail(film, 1, 0); },
    },
  };
});
