// Two plans for 60 trees that are in danger: 20 are saved for sure, or a chance of 1 in 3 for all. A finger pulls a lamp from what is saved to what is lost. The plans stay the same, and only the words change.
visual('people-misjudge-trees', (stage) => {
  const ROW = 232, WAY = [90, 180, 270], NAMES = ['saved', 'both', 'lost'];
  let view = 1, chosen = [null, null, null]; // 0: what is saved is told, 1: both, 2: what is lost; and what was taken in each
  const svg = stage.svg(360, 276, 'Left 60 trees of which 20 stay. Right three times 60 trees for three equally likely outcomes: all stay, or none, or none');
  const tree = (x, y, k) => `M${round(x, 1)} ${round(y - 6.2 * k, 1)}L${round(x + 4.8 * k, 1)} ${round(y + 2.6 * k, 1)}H${round(x - 4.8 * k, 1)}ZM${round(x, 1)} ${round(y + 2.6 * k, 1)}v${round(3 * k, 1)}`;
  const many = (x, y, across, from, to, stepX, stepY, k) => Array.from({ length: to - from }, (_, i) => tree(x + ((from + i) % across) * stepX, y + Math.floor((from + i) / across) * stepY, k)).join('');
  // Saved and lost are two colors, and the lost ones are empty.
  const green = 'd solid', bare = 'c';
  const A = [svg.add('path', { d: many(17, 44, 10, 0, 20, 15, 18, 1), class: green }), svg.add('path', { d: many(17, 44, 10, 20, 60, 15, 18, 1), class: bare })];
  const B = [0, 1, 2].map((k) => svg.add('path', { d: many(199, 42 + k * 36, 20, 0, 60, 7.8, 10, 0.62), class: k ? bare : green, style: 'stroke-width:1' }));
  const heads = [[85, 'The sure plan'], [273, 'The chance']].map(([x, t]) => svg.add('text', { x, y: 20, class: 'strong middle' }, t));
  const frames = [[4, 162], [188, 168]].map(([x, width]) => svg.add('rect', { x, y: 2, width, height: 198, rx: 12, class: 'e bold' }));
  const told = [0, 1, 2, 3].map((i) => svg.add('text', { x: i < 2 ? 85 : 273, y: i % 2 ? 188 : 168, class: 'middle' }));
  svg.add('path', { d: `M${WAY[0]} ${ROW}H${WAY[2]}`, class: 'f', style: 'stroke-width:4;stroke-opacity:.4' });
  WAY.forEach((x, i) => svg.add('text', { x, y: ROW + 34, class: 'middle' }, ['say what is saved', 'both', 'say what is lost'][i]));
  const halo = svg.add('circle', { cy: ROW, r: 14, class: 'b halo' }), grip = svg.add('circle', { cy: ROW, r: 8, class: 'b grip' });
  const WORDS = [['20 are saved', '', '1 in 3: all are saved', '2 in 3: none is saved'], ['20 are saved,', '40 are lost', '1 in 3: all saved', '2 in 3: all lost'], ['40 are lost', '', '1 in 3: none is lost', '2 in 3: all are lost']];
  stage.drawn(() => {
    const dim = (on) => (on ? 1 : 0.13);
    for (const [e, saved] of [[A[0], true], [A[1], false], [B[0], true], [B[1], false], [B[2], false]]) svg.set(e, { opacity: dim(view === 1 || (view === 0) === saved) });
    told.forEach((e, i) => { const w = WORDS[view][i]; svg.show(e, !!w); svg.set(e, { class: `middle ${view === 0 || (view === 1 && i % 2 === 0) ? 'd' : 'c'}` }, w); });
    frames.forEach((e, i) => svg.show(e, chosen[view] === i));
    for (const e of [halo, grip]) svg.set(e, { cx: WAY[view] });
  });
  const words = (i) => (chosen[i] === null ? '?' : ['the sure plan', 'the chance'][chosen[i]]);
  stage.numbers(() => `With [d:saved]: ${words(0)} | with [c:lost]: ${words(2)}`);
  const set = (v) => { view = limit(Math.round(v), 0, 2); };
  stage.handle({ at: () => [WAY[view], ROW], way: 'sideways', to: (x) => set((x - WAY[0]) / 90), axes: [{ label: 'What the words tell', min: 0, max: 2, step: 1, get: () => view, set, say: (v) => NAMES[v] }] });
  stage.buttons([['The sure plan', () => { chosen[view] = 0; }], ['The chance', () => { chosen[view] = 1; }]]);
  const go = (v, c) => () => { view = v; if (c !== undefined) chosen[v] = c; stage.update(); };
  const then = (v, press) => async (film) => { await film.set(0, v); await film.wait(0.6); if (press) await film.press(press, 0.7); };
  return {
    checks: { saved: () => !stage.held && view === 0 && chosen[0] !== null, lost: () => !stage.held && view === 2 && chosen[2] !== null, both: () => !stage.held && view === 1 && chosen[0] !== null && chosen[2] !== null },
    solve: { saved: go(0, 0), lost: go(2, 1), both: go(1) },
    film: { saved: then(0, 'The sure plan'), lost: then(2, 'The chance'), both: then(1) },
  };
});
