// Tests and error messages: a finger puts number cards into a list, and the function is called with it. One version is silently wrong, one stops with a message, one is right.
visual('programming-test-cards', (stage) => {
  const W = 360, H = 328, CARDS = [7, 4, -2, -5], STEP = 17.5, TRAY = 176, SHELF = 228, OUT = 254;
  const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-size:14px;white-space:pre';
  let version = 0, on = [true, true, false, false], held = null, tried = new Set(); // held: the card under a finger, { i, y }

  // ---- The function, in three versions ----

  const LOOP = ['    for n in nums:', '        if n > best:', '            best = n', '    return best'];
  const VERSIONS = [
    ['def largest(nums):', '    best = 0', ...LOOP],
    ['def largest(nums):', '    best = nums[0]', ...LOOP],
    ['def largest(nums):', '    if len(nums) == 0:', '        return None', '    best = nums[0]', ...LOOP],
  ];
  const nums = () => CARDS.filter((_, i) => on[i]), written = (v) => (v === null ? 'None' : String(v));
  /** What the function gives, or 'error' when it stops. */
  function largest(list) {
    if (!list.length) return [0, 'error', null][version];
    let best = version ? list[0] : 0;
    for (const n of list) if (n > best) best = n;
    return best;
  }
  const should = (list) => (list.length ? Math.max(...list) : null);
  /** Keeps in mind which of the two difficult cases this version has been tried with. */
  const note = () => { if (!nums().length) tried.add('empty'); else if (nums().every((n) => n < 0)) tried.add('below'); };
  const put = (i, v) => { on[i] = v; note(); };

  // ---- The picture ----

  const svg = stage.svg(W, H, 'A function, number cards to call it with, and what it gives');
  const X = (i) => 92 + i * 70, shapes = svg.group(), mix = (part) => `fill:color-mix(in srgb, var(--c) ${part}%, var(--card))`;
  stage.drawn(() => {
    if (!stage.held) held = null;
    shapes.clear();
    const list = nums(), gives = largest(list), right = should(list), error = gives === 'error', good = gives === right;
    VERSIONS[version].forEach((code, i) => {
      const y = 15 + i * STEP;
      if (error && i === 1) shapes.add('rect', { x: 20, y: y - 13, width: 190, height: 18, rx: 5, class: 'c area plain' });
      shapes.add('text', { x: 14, y, class: 'end', style: 'stroke:none' }, i + 1);
      shapes.add('text', { x: 26, y, style: MONO }, code);
    });
    shapes.add('rect', { x: 48, y: TRAY - 22, width: 300, height: 44, rx: 12, class: 'e', style: `${mix(14)};stroke-width:2.5` });
    shapes.add('text', { x: 42, y: TRAY + 5, class: 'e end strong' }, 'nums');
    shapes.add('text', { x: 42, y: SHELF + 5, class: 'end' }, 'not in');
    CARDS.forEach((n, i) => {
      const y = held?.i === i ? held.y : on[i] ? TRAY : SHELF;
      shapes.add('rect', { x: X(i) - 25, y: y - 17, width: 50, height: 34, rx: 8, class: 'a', style: `${mix(on[i] ? 45 : 18)};stroke-width:${held?.i === i ? 3 : 1.5}` });
      shapes.add('text', { x: X(i), y: y + 6, class: 'middle', style: 'stroke:none;fill:var(--text);font-size:17px;font-weight:600' }, say(n));
    });
    if (error) {
      shapes.add('rect', { x: 2, y: OUT, width: W - 4, height: 72, rx: 12, class: 'c', style: mix(14) });
      ['Traceback (most recent call last):', '  line 2, in largest', '    best = nums[0]', 'IndexError: list index out of range'].forEach((words, i) => shapes.add('text', { x: 11, y: OUT + 17 + i * 16.5, style: `${MONO};font-size:13px;${i % 2 ? 'font-weight:700' : ''}` }, words));
      return;
    }
    const pair = (x, name, value, c) => {
      shapes.add('text', { x, y: OUT + 41, class: 'end', style: 'fill:var(--text);font-size:14px' }, name);
      shapes.add('rect', { x: x + 8, y: OUT + 16, width: 62, height: 40, rx: 10, class: c, style: `${mix(28)};stroke-width:2.5` });
      shapes.add('text', { x: x + 39, y: OUT + 43, class: 'middle', style: 'stroke:none;fill:var(--text);font-size:19px;font-weight:600' }, value);
    };
    pair(76, 'It gives', written(gives).replace('-', '−'), good ? 'd' : 'c');
    pair(284, 'It should give', written(right).replace('-', '−'), 'd');
  });
  stage.numbers(() => {
    const gives = largest(nums());
    return `\`largest([${nums().join(', ')}])\` | ${gives === 'error' ? '[c:it stops]' : gives === should(nums()) ? '[d:right]' : '[c:wrong, without a message]'}`;
  });
  CARDS.forEach((n, i) => stage.handle({
    at: () => [X(i), held?.i === i ? held.y : on[i] ? TRAY : SHELF], way: 'upright',
    to: (x, y) => { held = { i, y: limit(y, TRAY, SHELF) }; put(i, held.y < (TRAY + SHELF) / 2); },
    axes: [{ label: `Card ${say(n)}: 1 puts it in the list`, min: 0, max: 1, step: 1, get: () => Number(on[i]), set: (v) => put(i, v > 0), say: (v) => (v ? 'in the list' : 'not in') }],
  }));
  stage.choice({ label: 'The version of the function', options: ['Version 1', 'Version 2', 'Version 3'], get: () => version, set: (i) => { version = i; tried = new Set(); note(); } });
  for (const b of stage.controls.lastElementChild.children) b.style.cssText = 'flex:1;padding:0 2px';
  const go = (v, ...cards) => () => { version = v; tried = new Set(); for (const list of cards) { on = CARDS.map((n) => list.includes(n)); note(); } stage.update(); };
  return {
    checks: { silent: () => version === 0 && largest(nums()) !== should(nums()), stops: () => version === 1 && !nums().length, both: () => version === 2 && tried.has('empty') && tried.has('below') },
    solve: { silent: go(0, [-2, -5]), stops: go(1, []), both: go(2, [], [-2, -5]) },
    film: {
      both: async (film) => { await film.press('Version 3', 0.6); await film.move([X(2), SHELF], [X(2), TRAY], 0.9); await film.wait(0.5); },
    },
  };
});
