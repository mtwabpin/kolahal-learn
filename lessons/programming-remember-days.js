// What has to be remembered: five days with pay, and never work on two days in a row. One plan kept isn't enough, two are: the best that works today, and the best that rests.
visual('programming-remember-days', (stage) => {
  const W = 360, N = 5, MOST = 9, U = 13, BASE = 152, H = 262, START = [3, 8, 2, 4, 6];
  const pay = [...START], X = (i) => 76 + i * 62;
  let two = false;
  const sum = (plan) => plan.reduce((s, i) => s + pay[i], 0);
  /** Keeps one plan: each day it rests, or it works and gives up yesterday for that if yesterday was work and paid less. */
  function onePlan() {
    let plan = [];
    return pay.map((p, i) => {
      if (plan.at(-1) !== i - 1) plan = [...plan, i]; else if (p > pay[i - 1]) plan = [...plan.slice(0, -1), i];
      return plan;
    });
  }
  /** Keeps two plans for each day: the best that works on it, and the best that rests. */
  function twoPlans() {
    const days = [];
    for (let i = 0; i < N; i++) { const b = days[i - 1] ?? { work: [], rest: [] }; days.push({ work: [...b.rest, i], rest: sum(b.work) > sum(b.rest) ? b.work : b.rest }); }
    return days;
  }
  const best = () => { const { work, rest } = twoPlans().at(-1); return sum(work) >= sum(rest) ? work : rest; };
  const plan = () => (two ? best() : onePlan().at(-1));
  const svg = stage.svg(W, H, 'Five days with a bar for the pay of each, the days that the program chooses, and what it remembers'), shapes = svg.group();
  stage.drawn(() => {
    shapes.clear();
    const chosen = plan();
    shapes.add('line', { x1: 44, x2: W - 6, y1: BASE, y2: BASE, class: 'axis' });
    shapes.add('text', { x: 2, y: BASE - 48 }, 'pay');
    pay.forEach((p, i) => {
      const on = chosen.includes(i), y = BASE - p * U;
      shapes.add('rect', { x: X(i) - 20, y, width: 40, height: p * U, rx: 6, class: on ? 'd area bold' : 'f area', style: on ? 'fill-opacity:.45' : 'fill-opacity:.12' });
      shapes.add('text', { x: X(i), y: BASE + 17, class: `middle ${on ? 'd strong' : ''}` }, on ? 'work' : 'rest');
      shapes.add('circle', { cx: X(i), cy: y, r: 14, class: 'e halo' });
      shapes.add('circle', { cx: X(i), cy: y, r: 10, class: 'e grip' });
      shapes.add('text', { x: X(i), y: y - 19, class: 'middle strong' }, p);
    });
    // What is kept after each day.
    const cell = (i, y, v, kind, on) => {
      shapes.add('rect', { x: X(i) - 20, y: y - 13, width: 40, height: 26, rx: 8, class: `${kind} ${on ? 'area bold' : ''}` });
      shapes.add('text', { x: X(i), y: y + 5, class: 'middle', style: 'stroke:none;fill:var(--text);font-weight:600;font-size:15px' }, v);
    };
    if (!two) {
      shapes.add('text', { x: 2, y: 216 }, 'kept');
      onePlan().forEach((p, i) => { cell(i, 211, sum(p), 'a', true); if (i) shapes.arrow('a').to(X(i - 1) + 22, 211, X(i) - 22, 211, 7); });
      return;
    }
    const days = twoPlans(), YW = 196, YR = 244, last = best();
    shapes.add('text', { x: 2, y: YW + 5, class: 'd' }, 'works');
    shapes.add('text', { x: 2, y: YR + 5, class: 'a' }, 'rests');
    days.forEach(({ work, rest }, i) => {
      if (i) {
        const b = days[i - 1], from = sum(b.work) > sum(b.rest);
        shapes.arrow('d').to(X(i - 1) + 21, YR - 8, X(i) - 21, YW + 6, 7);
        shapes.arrow('a').to(X(i - 1) + 21, from ? YW + 8 : YR, X(i) - 21, from ? YR - 6 : YR, 7);
      }
      cell(i, YW, sum(work), 'd', last.includes(i));
      cell(i, YR, sum(rest), 'a', !last.includes(i));
    });
  });
  pay.forEach((_, i) => stage.handle({
    at: () => [X(i), BASE - pay[i] * U], way: 'upright', to: (x, y) => { pay[i] = limit(Math.round((BASE - y) / U), 1, MOST); },
    axes: [{ label: `Pay on day ${i + 1}`, min: 1, max: MOST, step: 1, get: () => pay[i], set: (v) => { pay[i] = v; }, say: (v) => `${v} coins` }],
  }));
  stage.numbers(() => `[d:the program's plan: ${sum(plan())} coins] | ${sum(plan()) < sum(best()) ? `[c:the best plan: ${sum(best())}]` : `the best plan: ${sum(best())}`}`);
  stage.choice({ label: 'What is kept each day', options: ['Keep one plan', 'Keep two plans'], get: () => (two ? 1 : 0), set: (v) => { two = !!v; } });
  const wrong = () => sum(onePlan().at(-1)) < sum(best());
  /** Two days of rest in a row, and no plan without that is as good. */
  const pause = () => { let most = 0; for (let m = 0; m < 2 ** N; m++) { const p = [...Array(N).keys()].filter((i) => m >> i & 1); let ok = true; for (let i = 0; i < N - 1; i++) if (p.includes(i) === p.includes(i + 1)) ok = false; if (ok) most = Math.max(most, sum(p)); } return [0, 1, 2, 3].some((i) => !best().includes(i) && !best().includes(i + 1)) && sum(best()) > most; };
  const set = (list, t) => () => { pay.splice(0, N, ...list); two = t; stage.update(); };
  return {
    checks: { wrong: () => !stage.held && !two && wrong(), right: () => !stage.held && two && wrong(), pause: () => !stage.held && two && pause() },
    solve: { wrong: set([6, 8, 6, 4, 6], false), right: set([6, 8, 6, 4, 6], true), pause: set([4, 8, 2, 4, 9], true) },
  };
});
