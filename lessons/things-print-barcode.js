// A barcode with eight digits, and the line that a reader draws across it. What the line meets is turned back into digits from the widths alone, as a real reader does.
visual('things-print-barcode', (stage) => {
  // A digit is seven strips wide: two bars and two gaps. These are the strips of the left half, and the right half has them with black and white swapped.
  const LEFT = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'];
  const NUMBER = '20037154', swap = (t) => t.replace(/./g, (c) => (c === '1' ? '0' : '1')), digits = (t, right) => [...t].map((c) => (right ? swap(LEFT[c]) : LEFT[c])).join('');
  const STRIPS = `101${digits(NUMBER.slice(0, 4))}01010${digits(NUMBER.slice(4), true)}101`, N = STRIPS.length;
  const W = 360, H = 304, S = 4, X0 = (W - N * S) / 2, TOP = 22, END = 142, PAPER = '#ffffff', INK = '#1d1b26';
  let a = [30, 128], b = [170, 62], kind = 0; // as new, upside down, torn

  const TEAR = [[120, 156], [126, 120], [150, 98], [172, 104], [196, 66], [226, 70], [244, 92], [262, 88], [284, 156]];
  const inTear = ([x, y]) => { let odd = false; TEAR.forEach(([x1, y1], i) => { const [x2, y2] = TEAR[(i + 1) % TEAR.length]; if ((y1 > y) !== (y2 > y) && x < (x2 - x1) * (y - y1) / (y2 - y1) + x1) odd = !odd; }); return odd; };
  const dark = ([x, y]) => {
    const i = Math.floor((x - X0) / S);
    return y >= TOP && y <= END && i >= 0 && i < N && STRIPS[kind === 1 ? N - 1 - i : i] === '1' && !(kind === 2 && inTear([x, y]));
  };
  const at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], COUNT = 1400;
  /** What the line meets: [dark, from, to] for each run, from 0 to 1 along it. */
  function runs() {
    const out = [];
    for (let k = 0; k <= COUNT; k++) { const d = dark(at(k / COUNT)), last = out.at(-1); if (last && last[0] === d) last[2] = k / COUNT; else out.push([d, k / COUNT, k / COUNT]); }
    return out.map(([d, from], i) => [d, from, out[i + 1]?.[1] ?? 1]);
  }
  /** The digits in a list of runs, or null. Only how wide they are to each other counts. */
  function read(all) {
    let list = all.slice(all.findIndex((r) => r[0]), all.findLastIndex((r) => r[0]) + 1);
    if (list.length !== 43 || all[0][0] || all.at(-1)[0]) return null; // it has to begin and end on white
    const digit = (from) => {
      const four = list.slice(from, from + 4), wide = four.map((r) => Math.abs(r[2] - r[1])), sum = wide.reduce((x, y) => x + y);
      const bits = four.map((r, i) => (r[0] ? '1' : '0').repeat(Math.round(wide[i] / sum * 7))).join(''), left = LEFT.indexOf(bits), right = LEFT.indexOf(swap(bits));
      return { left, right, mid: (four[0][1] + four[3][2]) / 2, ends: [four[0][1], four[3][2]] };
    };
    const places = [3, 7, 11, 15, 24, 28, 32, 36];
    let found = places.map(digit), back = false;
    if (found[0].left < 0) { list = [...list].reverse(); found = places.map(digit); back = true; } // met from its end: no digit of the left half fits
    const value = found.map((f, i) => (i < 4 ? f.left : f.right));
    return value.includes(-1) ? null : { text: value.join(''), back, found: found.map((f, i) => ({ ...f, digit: value[i] })) };
  }

  const svg = stage.svg(W, H, 'A barcode with a red line across it. Below, how much light comes back along the line, and the digits that are read');
  svg.add('rect', { x: 14, y: 8, width: W - 28, height: 148, rx: 8, style: `fill:${PAPER};stroke:var(--line)` });
  const bars = svg.add('path', { style: `fill:${INK};stroke:none` }), tear = svg.add('path', { d: `M${TEAR.join('L')}Z`, style: 'fill:var(--card);stroke:var(--muted);stroke-width:1' });
  const beam = svg.add('path', { class: 'c bold' }), grips = [0, 1].map(() => [svg.add('circle', { r: 14, class: 'c halo' }), svg.add('circle', { r: 8, class: 'c grip' })]);
  const HI = 198, LO = 238, L = 14, R = W - 14, X = (t) => L + (R - L) * t;
  svg.add('text', { x: L, y: 184 }, 'light that comes back along the line');
  const fields = svg.add('path', { class: 'e area plain' }), wave = svg.add('path', { class: 'c bold' });
  const names = [...NUMBER].map(() => svg.add('text', { y: 262, class: 'e strong middle' })), says = svg.add('text', { x: L, y: 291, class: 'strong' });
  let now = null;
  function draw() {
    let d = '';
    for (let i = 0; i < N; i++) if (STRIPS[kind === 1 ? N - 1 - i : i] === '1') d += `M${X0 + i * S} ${TOP}h${S}V${END}h${-S}Z`;
    svg.set(bars, { d });
    svg.show(tear, kind === 2);
    svg.set(beam, { d: `M${a.join(' ')}L${b.join(' ')}` });
    [a, b].forEach(([x, y], i) => { for (const g of grips[i]) svg.set(g, { cx: x, cy: y }); });
    const all = runs();
    now = read(all);
    svg.set(wave, { d: all.map(([k, from, to], i) => `${i ? 'V' : `M${round(X(from), 1)} `}${k ? LO : HI}H${round(X(to), 1)}`).join('') });
    svg.show(fields, now !== null);
    svg.set(fields, { d: now ? now.found.map(({ ends }, i) => (i % 2 ? '' : `M${round(X(Math.min(...ends)), 1)} ${HI - 5}H${round(X(Math.max(...ends)), 1)}V${LO + 6}H${round(X(Math.min(...ends)), 1)}Z`)).join('') : '' });
    names.forEach((n, i) => { svg.show(n, now !== null); if (now) svg.set(n, { x: X(now.found[i].mid) }, now.found[i].digit); });
    const some = all.filter((r) => r[0]).length;
    svg.set(says, { class: `${now ? 'd' : 'c'} strong` }, now ? `Read: ${now.text.slice(0, 4)} ${now.text.slice(4)}${now.back ? ', from its end' : ''}` : `Not read: ${some} of 22 bars met`);
  }
  stage.drawn(draw);
  const put = (p) => (x, y) => { p[0] = limit(snap(x, 2), 20, 340); p[1] = limit(snap(y, 2), 14, 150); };
  for (const [p, name] of [[a, 'One end of the line'], [b, 'The other end of the line']]) {
    const to = put(p);
    stage.handle({ at: () => [...p], to, axes: [{ label: `${name}, sideways`, min: 20, max: 340, step: 2, get: () => p[0], set: (v) => to(v, p[1]) }, { label: `${name}, up and down`, min: 14, max: 150, step: 2, get: () => p[1], set: (v) => to(p[0], v) }] });
  }
  stage.choice({ label: 'The code', options: ['As new', 'Upside down', 'Torn'], get: () => kind, set: (i) => { kind = i; } });
  const tilt = () => Math.atan2(Math.abs(b[1] - a[1]), Math.abs(b[0] - a[0])) * 360 / TAU, go = (k, p, q) => () => { kind = k; put(a)(...p); put(b)(...q); stage.update(); };
  return {
    checks: { read: () => now !== null && kind === 0, tilt: () => now !== null && kind === 0 && tilt() >= 17, round: () => now !== null && kind === 1, torn: () => now !== null && kind === 2 },
    solve: { read: go(0, [30, 110], [330, 62]), tilt: go(0, [26, 134], [334, 30]), round: go(1, [26, 134], [334, 30]), torn: go(2, [26, 44], [334, 40]) },
  };
});
