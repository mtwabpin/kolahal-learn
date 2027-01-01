// Going through a list: a finger pulls a frame over five bars, one after the other, and a short program does its work with each. The bars can be pulled too.
visual('programming-list-walk', (stage) => {
  const W = 360, H = 328, FIRST = [4, 7, 2, 9, 3], UNIT = 12, BASE = 256, RAIL = 308, LIMIT = 4;
  const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-size:15px;white-space:pre';
  let nums = [...FIRST], at = 0, mode = 0; // at: how many of the bars have been through the loop

  // ---- The three programs ----

  const PROGRAMS = [
    { name: 'total', lines: ['total = 0', 'for n in nums:', '    total = total + n'] },
    { name: 'best', lines: ['best = 0', 'for n in nums:', '    if n > best:', '        best = n'] },
    { name: 'big', lines: ['big = []', 'for n in nums:', `    if n > ${LIMIT}:`, '        big.append(n)'] },
  ];
  /** What is in the variable after [count] rounds, which bars changed it, and the line that ran last. */
  function run(count) {
    let value = mode === 2 ? [] : 0, line = 0;
    const by = [];
    nums.slice(0, count).forEach((n, i) => {
      const yes = mode === 0 || n > (mode === 1 ? value : LIMIT);
      line = mode === 0 || !yes ? 2 : 3;
      if (!yes) return;
      by.push(i);
      value = mode === 0 ? value + n : mode === 1 ? n : [...value, n];
    });
    return { value, by, line };
  }
  const words = (value) => (Array.isArray(value) ? `[${value.join(', ')}]` : String(value));
  const ended = () => at === nums.length;

  // ---- The picture ----

  const svg = stage.svg(W, H, 'A short program, and five bars that go through its loop one by one');
  const X = (i) => 62 + i * 65, FRAME = (k) => (k ? X(k - 1) : 14);
  const shapes = svg.group();
  stage.drawn(() => {
    shapes.clear();
    const { lines, name } = PROGRAMS[mode], { value, by, line } = run(at);
    lines.forEach((code, i) => {
      if (i === line) shapes.add('rect', { x: 2, y: 3 + i * 23, width: 204, height: 23, rx: 7, class: 'e area plain' });
      shapes.add('text', { x: 9, y: 20 + i * 23, style: MONO }, code);
    });
    shapes.add('text', { x: 284, y: 18, class: 'middle strong' }, name);
    shapes.add('rect', { x: 216, y: 27, width: 138, height: 48, rx: 10, class: 'd area', style: 'stroke-width:2' });
    shapes.add('text', { x: 285, y: mode === 2 ? 56 : 59, class: 'middle', style: `${MONO};font-weight:700;font-size:${mode === 2 ? 14 : 22}px` }, words(value));
    if (at) shapes.add('rect', { x: FRAME(at) - 27, y: 118, width: 54, height: 174, rx: 12, class: 'e', style: 'stroke-width:3' });
    shapes.add('path', { d: `M14 ${RAIL}H${X(4)}`, class: 'grid', style: 'stroke-width:6' });
    shapes.add('path', { d: `M14 ${RAIL}H${FRAME(at)}`, class: 'e', style: 'stroke-width:6' });
    nums.forEach((n, i) => {
      const top = BASE - n * UNIT, through = i < at, used = through && by.includes(i) && (mode !== 1 || i === by.at(-1));
      const c = used ? 'd' : through ? 'f' : 'a';
      shapes.add('rect', { x: X(i) - 17, y: top, width: 34, height: n * UNIT, rx: 5, class: `${c} area${used ? ' bold' : ''}` });
      shapes.add('text', { x: X(i), y: BASE + 24, class: 'middle', style: 'stroke:none;fill:var(--text);font-size:19px;font-weight:600' }, n);
      shapes.add('path', { d: `M${X(i) - 10} ${top}h20`, class: c, style: 'stroke-width:6' });
    });
    shapes.add('circle', { cx: FRAME(at), cy: RAIL, r: 14, class: 'e halo' });
    shapes.add('circle', { cx: FRAME(at), cy: RAIL, r: 8, class: 'e grip' });
  });
  stage.numbers(() => {
    if (!at) return 'Nothing has been through the loop yet';
    const n = nums[at - 1], { value } = run(at - 1), now = run(at).value;
    if (mode === 0) return `n is **${n}** | ${value} + ${n} = **${now}**`;
    const than = mode === 1 ? value : LIMIT, yes = n > than;
    return `n is **${n}** | ${n} > ${than} is **${yes ? 'True' : 'False'}**${yes ? '' : ', so nothing changes'}`;
  });
  nums.forEach((_, i) => stage.handle({
    at: () => [X(i), BASE - nums[i] * UNIT], way: 'upright', to: (x, y) => { nums[i] = limit(Math.round((BASE - y) / UNIT), 1, 9); },
    axes: [{ label: `The number at index ${i}`, min: 1, max: 9, step: 1, get: () => nums[i], set: (v) => { nums[i] = v; } }],
  }));
  stage.handle({
    at: () => [FRAME(at), RAIL], way: 'sideways',
    to: (x) => { at = [0, 1, 2, 3, 4, 5].reduce((a, k) => (Math.abs(FRAME(k) - x) < Math.abs(FRAME(a) - x) ? k : a), 0); },
    axes: [{ label: 'Rounds of the loop', min: 0, max: 5, step: 1, get: () => at, set: (v) => { at = v; } }],
  });
  stage.choice({ label: 'What the program does', options: ['Add up', 'Largest', 'Keep some'], get: () => mode, set: (i) => { if (i !== mode) at = 0; mode = i; } });
  const go = (m, list) => () => { [mode, nums, at] = [m, [...list], 5]; stage.update(); };
  return {
    checks: {
      total: () => mode === 0 && ended(), best: () => mode === 1 && ended(),
      once: () => mode === 1 && ended() && run(5).by.length === 1, keep: () => mode === 2 && ended() && run(5).value.length === 4,
    },
    solve: { total: go(0, FIRST), best: go(1, FIRST), once: go(1, [9, 7, 2, 9, 3]), keep: go(2, [9, 7, 5, 9, 3]) },
  };
});
