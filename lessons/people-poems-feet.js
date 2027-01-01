// Feet in a line: a finger sets how long the first foot is, and its pattern is laid along the whole line again and again. Where does it fit?
visual('people-poems-feet', (stage) => {
  const LINES = [
    { name: '1', parts: ['I', 'wan', 'dered', 'lone', 'ly', 'as', 'a', 'cloud'], beat: '01010101', by: 'William Wordsworth, 1807' },
    { name: '2', parts: ['Ty', 'ger', 'Ty', 'ger', 'burn', 'ing', 'bright'], beat: '1010101', by: 'William Blake, 1794' },
    { name: '3', parts: ['I', 'must', 'fin', 'ish', 'my', 'jour', 'ney', 'a', 'lone'], beat: '001001001', by: 'William Cowper, 1782' },
    { name: '4', parts: ['This', 'is', 'the', 'for', 'est', 'pri', 'me', 'val'], beat: '10010010', by: 'Henry Wadsworth Longfellow, 1847' },
  ];
  const NAMES = { '01': 'iamb', 10: 'trochee', '001': 'anapest', 100: 'dactyl' }, W = 38.5, LEFT = 7, HIGH = { text: [66, 96], copy: [196, 222] };
  let which = 0, n = 1, drag = null;
  const L = () => LINES[which], foot = (l = n) => L().beat.slice(0, l), wrong = (l = n) => [...L().beat].filter((b, i) => b !== foot(l)[i % l]).length;
  const shortest = () => [1, 2, 3, 4].find((l) => !wrong(l)), right = () => n === shortest(), feet = () => Math.ceil(L().beat.length / n);
  const svg = stage.svg(360, 300, 'The syllables of a line, high for strong and low for weak, and below them the pattern of the first foot, repeated');
  const all = svg.group();
  stage.drawn(() => {
    if (!stage.held) drag = null;
    all.clear();
    const { parts, beat, by } = L(), count = parts.length, x = (i) => LEFT + i * W, fine = !wrong();
    all.add('text', { x: LEFT + 2, y: 22 }, by);
    all.add('rect', { x: x(0), y: 34, width: n * W, height: 212, rx: 10, class: 'e area plain' });
    for (let k = n; k < count; k += n) all.add('path', { d: `M${x(k)} 40V246`, class: k === n ? 'e bold' : 'f dashed' });
    parts.forEach((p, i) => {
      const on = beat[i] === '1', y = HIGH.text[on ? 0 : 1], h = on ? 34 : 26;
      all.add('rect', { x: x(i) + 2, y: y - h / 2, width: W - 4, height: h, rx: 8, class: on ? 'a solid plain' : 'a area plain' });
      all.add('text', { x: x(i) + W / 2, y: y + 5, class: 'middle', style: `stroke:none;font-size:${p.length > 4 ? 12 : 14}px;font-weight:${on ? 700 : 500};fill:var(--${on ? 'card' : 'text'})` }, p);
    });
    for (let i = 0; i < feet() * n; i++) {
      const on = foot()[i % n] === '1', y = HIGH.copy[on ? 0 : 1], h = on ? 30 : 18, gone = i >= count, c = i < n ? 'e' : foot()[i % n] === beat[i] ? 'd' : 'c';
      if (x(i + 1) > 360) break;
      all.add('rect', { x: x(i) + 4, y: y - h / 2, width: W - 8, height: h, rx: 7, class: gone ? 'f dashed' : `${c} ${on ? 'solid plain' : 'area'}` });
      if (!gone && c === 'c') all.add('path', { d: `M${x(i) + W / 2 - 6} ${HIGH.copy[0] - 32}l12 12m0 -12l-12 12`, class: 'c bold' });
    }
    const hx = drag ?? x(n);
    all.add('circle', { cx: hx, cy: 142, r: 14, class: 'e halo' });
    all.add('circle', { cx: hx, cy: 142, r: 8, class: 'e grip' });
    if (n < 4) all.add('text', { x: Math.max(hx, x(n)) + 24, y: 147, class: 'e strong' }, 'end of the first foot');
    const words = [...foot()].map((b) => (b === '1' ? 'strong' : 'weak')).join(', ');
    all.add('text', { x: LEFT + 2, y: 270, class: 'e strong' }, `${NAMES[foot()] ? `${NAMES[foot()]}: ` : ''}${words}`);
    all.add('text', { x: LEFT + 2, y: 291, class: `${fine ? 'd' : 'c'} strong` }, fine ? (right() ? `It fits: ${feet()} feet${count % n ? ', the last one cut short' : ''}` : 'It fits, but a shorter foot does too') : `It doesn't fit in ${wrong()} ${wrong() === 1 ? 'place' : 'places'}`);
  });
  stage.choice({ label: 'The line', options: LINES.map((l) => l.name), get: () => which, set: (v) => { if (v !== which) { which = v; n = 1; } } });
  stage.handle({ at: () => [drag ?? LEFT + n * W, 142], way: 'sideways', to: (x) => { drag = limit(x, LEFT + W * 0.7, LEFT + W * 4.3); n = limit(Math.round((drag - LEFT) / W), 1, 4); }, axes: [{ label: 'Syllables in the first foot', min: 1, max: 4, step: 1, get: () => n, set: (v) => { n = v; } }] });
  const is = (k) => () => !stage.held && which === k && right(), set = (k) => () => { which = k; n = shortest(); stage.update(); };
  return { checks: { iamb: is(0), trochee: is(1), anapest: is(2), dactyl: is(3) }, solve: { iamb: set(0), trochee: set(1), anapest: set(2), dactyl: set(3) } };
});
