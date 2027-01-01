// A line for what changes: six thermometers, one for each time of a day. A finger pulls each up or down, and a line joins their tops.
visual('primary-charts-line', (stage) => {
  const TIMES = ['6 am', '9 am', 'noon', '3 pm', '6 pm', '9 pm'], BASE = 224, DEGREE = 6, MOST = 30;
  const heat = [8, 12, 12, 22, 18, 14];
  const X = (i) => 62 + i * 54, Y = (v) => BASE - v * DEGREE, change = (i) => heat[i + 1] - heat[i];
  const svg = stage.svg(360, 284, 'Six thermometers, from 6 in the morning to 9 in the evening, and a line that joins their tops');
  for (let v = 0; v <= MOST; v += 10) {
    svg.add('path', { d: `M38 ${Y(v)}H352`, class: 'grid' });
    svg.add('text', { x: 32, y: Y(v) + 5, class: 'end' }, `${v}°`);
  }
  const tubes = TIMES.map((time, i) => {
    svg.add('rect', { x: X(i) - 5, y: Y(MOST) - 6, width: 10, height: MOST * DEGREE + 18, rx: 5, class: 'f' });
    const column = svg.add('rect', { x: X(i) - 5, width: 10, class: 'c area plain' });
    svg.add('circle', { cx: X(i), cy: BASE + 18, r: 14, class: 'c solid plain' });
    svg.add('text', { x: X(i), y: BASE + 53, class: 'middle' }, time);
    return { column, value: svg.add('text', { x: X(i), y: BASE + 25, class: 'on middle', style: 'font-size:15px' }) };
  });
  const words = TIMES.slice(1).map((_, i) => svg.add('text', { x: X(i) + 27, y: 20, class: 'a strong middle' }));
  const line = svg.add('path', { class: 'a heavy', style: 'stroke-linejoin:round' });
  const grips = TIMES.map(() => { const g = svg.group(); g.add('circle', { r: 14, class: 'a halo' }); g.add('circle', { r: 8, class: 'a grip' }); return g; });
  stage.drawn(() => {
    svg.set(line, { d: `M${heat.map((v, i) => `${X(i)} ${Y(v)}`).join('L')}` });
    heat.forEach((v, i) => {
      svg.set(tubes[i].column, { y: Y(v), height: v * DEGREE + 8 });
      svg.set(tubes[i].value, {}, v);
      svg.set(grips[i].root, { transform: `translate(${X(i)} ${Y(v)})` });
    });
    words.forEach((w, i) => { const d = change(i); svg.set(w, {}, d ? `${d > 0 ? '↑' : '↓'} ${Math.abs(d)}` : 'same'); });
  });
  TIMES.forEach((time, i) => stage.handle({
    at: () => [X(i), Y(heat[i])], way: 'upright', to: (_, y) => { heat[i] = limit(Math.round((BASE - y) / DEGREE), 0, MOST); },
    axes: [{ label: `Temperature at ${time}`, min: 0, max: MOST, step: 1, get: () => heat[i], set: (v) => { heat[i] = v; }, say: (v) => `${v} degrees` }],
  }));
  return {
    checks: {
      noon: () => heat[2] === 20, level: () => heat[3] === heat[4],
      steep: () => [1, 2, 3, 4].every((i) => change(0) > Math.abs(change(i))) && change(0) > 0,
    },
    solve: {
      noon: () => { heat[2] = 20; stage.update(); }, level: () => { heat[4] = heat[3]; stage.update(); },
      // Wherever the others are, a finger can do it too: the first one down, the second one up, and then the rest nearer to it.
      steep: () => { heat[0] = 4; heat[1] = 18; for (let i = 2; i < 6; i++) heat[i] = limit(heat[i], heat[i - 1] - 13, heat[i - 1] + 13); stage.update(); },
    },
  };
});
