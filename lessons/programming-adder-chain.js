// Adding with gates: a half adder of two gates, a full adder of two half adders, and four full adders in a row. The bits are tapped.
visual('programming-adder-chain', (stage) => {
  const NAMES = ['Half', 'Full', '4 in a row'];
  let level = 0, one = [0, 0, 0], a = 5, b = 2; // one: A, B and the carry that comes in
  const bit = (n, k) => Math.floor(n / 2 ** k) % 2;
  /** One place of a sum: the digit that stays and the carry. */
  const half = (x, y) => ({ sum: x !== y ? 1 : 0, carry: x && y ? 1 : 0 });
  const full = (x, y, c) => { const h = half(x, y), i = half(h.sum, c); return { sum: i.sum, carry: h.carry || i.carry ? 1 : 0, h, i }; };
  /** All places of a + b, from the right. */
  const chain = () => { let c = 0; return [0, 1, 2, 3].map((k) => { const f = full(bit(a, k), bit(b, k), c), come = c; c = f.carry; return { ...f, come }; }); };

  const W = 360, H = 282, X = (k) => 318 - k * 80;
  const svg = stage.svg(W, H, 'A circuit of gates that adds, with bits to turn on and off');
  stage.view.root.setAttribute('role', 'group'); // the bits are buttons
  const shapes = svg.group(), keys = svg.group();
  /** What can be tapped now: place, name, value, and what a tap does. */
  const bits = () => {
    const single = (x, y, i) => ({ x, y, name: ['A', 'B', 'Carry in'][i], value: one[i], flip: () => { one[i] = 1 - one[i]; } });
    if (level === 0) return [single(36, 74, 0), single(36, 190, 1)];
    if (level === 1) return [single(26, 52, 0), single(26, 112, 1), single(26, 224, 2)];
    return [0, 1, 2, 3].flatMap((k) => [
      { x: X(k), y: 46, name: `A, worth ${2 ** k}`, value: bit(a, k), flip: () => { a += bit(a, k) ? -(2 ** k) : 2 ** k; } },
      { x: X(k), y: 98, name: `B, worth ${2 ** k}`, value: bit(b, k), flip: () => { b += bit(b, k) ? -(2 ** k) : 2 ** k; } },
    ]);
  };
  let made = -1;
  function buttons() {
    if (made === level) return;
    made = level;
    keys.clear();
    bits().forEach((_, i) => {
      const e = keys.add('circle', { r: 24, class: 'plain', role: 'switch', tabindex: 0, style: 'pointer-events:all;cursor:pointer' });
      e.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); bits()[i].flip(); stage.update(); } });
    });
  }
  stage.tap((x, y) => {
    const near = bits().map((it) => [Math.hypot(it.x - x, it.y - y), it]).sort((p, q) => p[0] - q[0])[0];
    if (near[0] < 28) { near[1].flip(); stage.update(); }
  });

  const wire = (d, on) => shapes.add('path', { d, class: on ? 'b heavy' : 'f' });
  const dot = (x, y, on) => shapes.add('circle', { cx: x, cy: y, r: 4, class: `${on ? 'b' : 'f'} solid plain` });
  const box = (x, y, w, h, lines) => {
    shapes.add('rect', { x, y, width: w, height: h, rx: 10, class: 'e bold', style: 'fill:var(--card)' });
    lines.forEach((t, i) => shapes.add('text', { x: x + w / 2, y: y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, class: 'middle strong' }, t));
  };
  const lamp = (x, y, on, color, r = 17) => {
    shapes.add('circle', { cx: x, cy: y, r, class: on ? `${color} solid` : `${color} bold`, style: on ? '' : 'fill:var(--card)' });
    shapes.add('text', { x, y: y + 5, class: `middle strong ${on ? 'on' : ''}`, style: on ? 'fill:var(--card);stroke:none' : '' }, on ? 1 : 0);
  };
  function draw() {
    shapes.clear();
    buttons();
    const [x, y, c] = one;
    if (level === 0) {
      const h = half(x, y);
      wire('M36 74H150', x); wire('M90 74V170H150', x); dot(90, 74, x);
      wire('M36 190H150', y); wire('M120 190V94H150', y); dot(120, 190, y);
      wire('M220 84H314', h.sum); wire('M220 180H314', h.carry);
      box(150, 58, 76, 52, ['XOR']); box(150, 154, 76, 52, ['AND']);
      lamp(316, 84, h.sum, 'd'); lamp(316, 180, h.carry, 'c');
      shapes.add('text', { x: 316, y: 58, class: 'middle d strong' }, 'Sum');
      shapes.add('text', { x: 316, y: 216, class: 'middle c strong' }, 'Carry');
      shapes.add('text', { x: 188, y: 46, class: 'middle' }, 'one, not both');
      shapes.add('text', { x: 188, y: 224, class: 'middle' }, 'both');
      shapes.add('text', { x: 180, y: 266, class: 'middle strong' }, `${x} + ${y} = ${h.carry}${h.sum}`);
    } else if (level === 1) {
      const f = full(x, y, c);
      wire('M26 52H80', x); wire('M26 112H80', y); wire('M26 224H176', c);
      wire('M144 52H262', f.h.carry); wire('M144 112H176', f.h.sum);
      wire('M240 134H262', f.i.carry); wire('M240 224H334', f.i.sum); wire('M310 93H334', f.carry);
      box(74, 32, 70, 100, ['half', 'adder']); box(172, 92, 70, 152, ['half', 'adder']); box(262, 34, 48, 118, ['OR']);
      lamp(336, 93, f.carry, 'c'); lamp(336, 224, f.sum, 'd');
      shapes.add('text', { x: 336, y: 67, class: 'middle c strong' }, 'Carry');
      shapes.add('text', { x: 336, y: 198, class: 'middle d strong' }, 'Sum');
      shapes.add('text', { x: 50, y: 196, class: 'middle a' }, 'carry in');
      shapes.add('text', { x: 180, y: 272, class: 'middle strong' }, `${x} + ${y} + ${c} = ${f.carry}${f.sum}`);
    } else {
      const all = chain();
      all.forEach((f, k) => {
        const at = X(k), last = k === 3;
        shapes.add('text', { x: at, y: 16, class: 'middle' }, 2 ** k);
        wire(`M${at} 98V150`, bit(b, k));
        wire(`M${at - 8} 46C${at - 30} 66 ${at - 24} 120 ${at - 14} 144`, bit(a, k));
        wire(`M${at} 184V232`, f.sum);
        wire(last ? `M${at - 24} 164H26V232` : `M${at - 24} 164H${at - 54}`, f.carry);
        if (f.carry) shapes.add('text', { x: at - (last ? 38 : 40), y: 156, class: 'middle c strong' }, 1);
        box(at - 26, 142, 52, 44, ['full']);
        lamp(at, 242, f.sum, 'd');
      });
      lamp(26, 242, all[3].carry, 'c');
      shapes.add('text', { x: 26, y: 276, class: 'middle' }, 16);
      shapes.add('text', { x: 24, y: 51, class: 'middle a strong' }, 'A');
      shapes.add('text', { x: 24, y: 103, class: 'middle a strong' }, 'B');
    }
    bits().forEach(({ x: px, y: py, name, value }, i) => {
      lamp(px, py, value, 'a');
      if (level === 0) shapes.add('text', { x: px, y: py - 26, class: 'middle a strong' }, name);
      if (level === 1 && i < 2) shapes.add('text', { x: px + 26, y: py - 10, class: 'middle a strong' }, name);
      svg.set(keys.root.children[i], { cx: px, cy: py, 'aria-label': name, 'aria-checked': value === 1 });
    });
  }
  stage.drawn(draw);
  stage.numbers(() => {
    if (level === 2) return `[a:${a}] + [a:${b}] = **${a + b}**`;
    const n = level ? one[0] + one[1] + one[2] : one[0] + one[1];
    return `[c:Carry] ${n > 1 ? 1 : 0}, worth 2 | [d:Sum] ${n % 2}, worth 1 | together **${n}**`;
  });
  stage.choice({ label: 'Circuit', options: NAMES, get: () => level, set: (i) => { level = i; } });
  const set = (l, bitsNow, x = a, y = b) => () => { [level, one, a, b] = [l, bitsNow, x, y]; stage.update(); };
  /** The finger of the film taps the bits, by their places in bits(), until they are [want]. */
  const tapTo = async (film, want) => { for (const [i, v] of want.entries()) { const it = bits()[i]; if (it.value !== v) await film.tap(it.x, it.y); } };
  /** The bits of x and y, from the right, as the four in a row have them. */
  const both = (x, y) => [0, 1, 2, 3].flatMap((k) => [bit(x, k), bit(y, k)]);
  return {
    checks: {
      two: () => level === 0 && one[0] + one[1] === 2,
      three: () => level === 1 && one[0] + one[1] + one[2] === 3,
      ripple: () => level === 2 && a + b === 8 && ((a === 7 && b === 1) || (a === 1 && b === 7)),
      thirteen: () => level === 2 && ((a === 6 && b === 7) || (a === 7 && b === 6)),
    },
    solve: { two: set(0, [1, 1, 0]), three: set(1, [1, 1, 1]), ripple: set(2, [1, 1, 1], 7, 1), thirteen: set(2, [1, 1, 1], 6, 7) },
    film: {
      two: async (film) => { await tapTo(film, [1, 1]); },
      three: async (film) => { await film.press('Full'); await tapTo(film, [1, 1, 1]); },
      ripple: async (film) => { await film.press('4 in a row'); await tapTo(film, both(7, 1)); },
      thirteen: async (film) => { if (level !== 2) await film.press('4 in a row'); await tapTo(film, both(6, 7)); },
    },
  };
});
