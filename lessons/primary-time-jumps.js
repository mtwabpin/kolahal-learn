// A line of time from half past 8 to half past 11. Two ends are pulled along it, and the way between them is drawn in jumps: first to the full hour.
visual('primary-time-jumps', (stage) => {
  const FROM = 510, TO = 690, X0 = 15, LINE = 136, LOW = [182, 242]; // minutes of the day, the line, and how deep the two grips hang
  let ends = [585, 590];
  const X = (t) => X0 + (t - FROM) * (330 / (TO - FROM)), clock = (t) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  const long = (m) => [m >= 60 ? `${Math.floor(m / 60)} h` : '', m % 60 ? `${m % 60} min` : ''].filter(Boolean).join(' ');
  /** The jumps from a to b: [from, to, color]. To the full hour, then whole hours, then the rest. */
  function jumps(a, b) {
    const up = Math.ceil(a / 60) * 60, down = Math.floor(b / 60) * 60;
    if (up > b) return [[a, b, 'c']];
    const list = up > a ? [[a, up, 'c']] : [];
    for (let t = up; t < down; t += 60) list.push([t, t + 60, 'a']);
    if (b > down) list.push([down, b, 'd']);
    return list;
  }
  /** One end never passes the other. */
  const put = (i, t) => { ends[i] = i ? limit(snap(t, 5), ends[0] + 5, TO) : limit(snap(t, 5), FROM, ends[1] - 5); };

  const svg = stage.svg(360, 264, 'A line of time with a start, an end and the jumps between them');
  const stems = ends.map(() => svg.add('path', { class: 'e' })); // behind the times under the line
  let small = '';
  for (let t = FROM; t <= TO; t += 5) if (t % 60) small += `M${round(X(t), 1)} ${LINE - (t % 15 ? 3 : 6)}v${t % 15 ? 6 : 12}`;
  svg.add('path', { d: small, class: 'axis', style: 'stroke-width:1.2' });
  svg.add('path', { d: `M8 ${LINE}H352`, class: 'axis bold' });
  for (let t = 540; t <= TO; t += 60) {
    svg.add('path', { d: `M${X(t)} ${LINE - 11}V${LINE + 11}`, style: 'stroke:var(--text);stroke-width:3' });
    svg.add('text', { x: X(t), y: LINE + 27, class: 'strong middle' }, clock(t));
  }
  const arcs = svg.group();
  const grips = ends.map((_, i) => {
    const g = svg.group();
    g.add('circle', { r: 16, class: 'e halo', style: 'fill:var(--card)' });
    g.add('circle', { r: 12, class: 'e grip' });
    g.add('path', { d: i ? 'M-4 -5V5H5V-5Z' : 'M-4 -6L6 0L-4 6Z', style: 'fill:var(--card);stroke:none' });
    return g;
  });
  const words = ends.map(() => svg.add('text', { class: 'e strong', style: 'font-size:17px' }));
  stage.drawn(() => {
    arcs.clear();
    const list = jumps(...ends);
    list.forEach(([a, b, c], i) => {
      const x1 = X(a), x2 = X(b), high = Math.min(74, 14 + (x2 - x1) * 0.55), one = list.length === 1;
      arcs.add('path', { d: `M${x1} ${LINE}C${x1 + (x2 - x1) * 0.1} ${LINE - high * 1.33} ${x2 - (x2 - x1) * 0.1} ${LINE - high * 1.33} ${x2} ${LINE}Z`, class: `${c} area bold` });
      // The words stand over their jump. Those of a short one at the side go away from the middle, so that the next jump doesn't touch them.
      const side = one || c === 'a' ? 'middle' : i ? '' : 'end';
      arcs.add('text', { x: side === 'middle' ? limit((x1 + x2) / 2, 26, 334) : side ? Math.max(x2 - 3, 46) : Math.min(x1 + 3, 314), y: LINE - high - 7, class: `${c} strong ${side}` }, long(b - a));
    });
    ends.forEach((t, i) => {
      const x = X(t), right = i ? x < 290 : x < 64;
      svg.set(stems[i], { d: `M${x} ${LINE}V${LOW[i]}` });
      svg.set(grips[i].root, { transform: `translate(${round(x, 1)} ${LOW[i]})` });
      svg.set(words[i], { x: x + (right ? 22 : -22), y: LOW[i] + 6, class: `e strong${right ? '' : ' end'}` }, clock(t));
    });
  });
  stage.numbers(() => { const list = jumps(...ends), all = long(ends[1] - ends[0]); return list.length > 1 ? `${list.map(([a, b, c]) => `[${c}:${long(b - a)}]`).join(' + ')} = **${all}**` : `**${all}**`; });
  ['Start', 'End'].forEach((name, i) => stage.handle({
    at: () => [X(ends[i]), LOW[i]], to: (x) => put(i, FROM + (x - X0) * (TO - FROM) / 330), way: 'sideways',
    axes: [{ label: name, min: FROM, max: TO, step: 5, get: () => ends[i], set: (t) => put(i, t), say: clock }],
  }));
  const set = (a, b) => () => { ends = [a, b]; stage.update(); }, is = (a, b) => () => !stage.held && ends[0] === a && ends[1] === b;
  return { checks: { hour: is(585, 600), bell: is(585, 670), film: is(530, 620) }, solve: { hour: set(585, 600), bell: set(585, 670), film: set(530, 620) } };
});
