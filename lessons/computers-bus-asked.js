// A mouse may speak only when the computer asks it. A finger puts a click anywhere in 20 ms and pulls the questions closer together or farther apart.
visual('computers-bus-asked', (stage) => {
  const LONG = 20, MOST = 10;
  let click = 6, every = 8; // ms
  const asked = () => Array.from({ length: Math.ceil(LONG / every) }, (_, k) => k * every), told = () => Math.ceil(click / every - 1e-9) * every, wait = () => round(told() - click, 6);

  const W = 360, H = 312, X0 = 20, MS = 16, X = (t) => X0 + t * MS, END = X(LONG), TOP = 52, ASK = 132, BUS = 222;
  const svg = stage.svg(W, H, 'A time line of 20 ms with a click, the questions to the mouse, and what runs on the cable');
  svg.add('text', { x: 8, y: 13, class: 'strong' }, 'The mouse');
  svg.add('path', { d: `M${X0} ${TOP}H${END}`, class: 'f' });
  const g = svg.group();
  stage.drawn(() => {
    g.clear();
    const t = told(), tx = X(Math.min(t, LONG + 0.9));
    // The click waits until the next question.
    if (wait()) g.add('rect', { x: X(click), y: TOP - 5, width: tx - X(click), height: 10, class: 'c area plain' });
    for (let k = 0; k * every <= LONG; k++) {
      const x = X(k * every), hit = k * every === t;
      g.add('path', { d: `M${x} ${ASK - 12}V${TOP + 9}`, class: `${hit ? 'd heavy' : 'b bold'}` });
      g.add('path', { d: `M${x - 5} ${TOP + 17}L${x} ${TOP + 8}L${x + 5} ${TOP + 17}`, class: `${hit ? 'd' : 'b'} bold`, style: 'fill:none' });
    }
    g.add('path', { d: `M${X0} ${ASK}H${END}`, class: 'f' });
    g.add('text', { x: 8, y: ASK + 42, class: 'strong' }, 'The computer asks');
    for (const [x, y, c] of [[X(click), TOP, 'a'], [X(every), ASK, 'b']]) { g.add('circle', { cx: x, cy: y, r: 14, class: `${c} halo` }); g.add('circle', { cx: x, cy: y, r: 8, class: `${c} grip` }); }
    g.add('text', { x: limit(X(click), 24, 336), y: TOP - 17, class: 'a middle strong' }, 'click');
    for (let f = 0; f < LONG; f++) {
      const q = f % every === 0;
      g.add('rect', { x: X(f) + (q ? 5 : 0.8), y: BUS, width: MS - (q ? 5.8 : 1.6), height: 26, rx: 2, class: 'f area plain' });
      if (q) g.add('rect', { x: X(f) + 0.8, y: BUS, width: 3.4, height: 26, class: 'b solid plain' });
    }
    g.add('text', { x: 8, y: BUS - 10, class: 'strong' }, 'On the cable');
    g.add('text', { x: X0, y: BUS + 44 }, '0');
    g.add('text', { x: END, y: BUS + 44, class: 'end' }, '20 ms');
    g.add('text', { x: 180, y: BUS + 44, class: 'middle' }, 'gray: a file is copied');
    g.add('text', { x: 180, y: BUS + 68, class: 'middle b' }, 'yellow: a question to the mouse');
  });
  stage.numbers(() => `The click waits **${say(wait(), 1)} ms** | asked every [b:${every} ms], [b:${asked().length}] times in 20 ms`);
  const setClick = (v) => { click = limit(snap(v, 0.2), 0, LONG); }, setEvery = (v) => { every = limit(Math.round(v), 1, MOST); };
  stage.handle({ at: () => [X(click), TOP], to: (x) => setClick((x - X0) / MS), way: 'sideways', axes: [{ label: 'When the button is pressed', min: 0, max: LONG, step: 0.2, get: () => click, set: setClick, say: (v) => `${say(v, 1)} ms` }] });
  stage.handle({ at: () => [X(every), ASK], to: (x) => setEvery((x - X0) / MS), way: 'sideways', axes: [{ label: 'Time between two questions', min: 1, max: MOST, step: 1, get: () => every, set: setEvery, say: (v) => `${say(v)} ms` }] });
  const go = (c, e) => () => { [click, every] = [c, e]; stage.update(); };
  return {
    checks: { long: () => !stage.held && every === 8 && wait() >= 7 - 1e-9, quick: () => !stage.held && every <= 2, fair: () => !stage.held && (every === 4 || every === 5) },
    solve: { long: go(8.4, 8), quick: go(8.4, 2), fair: go(8.4, 5) },
  };
});
