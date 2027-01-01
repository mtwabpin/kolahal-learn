// The size of IPv6: each step out of the square leaves one digit of the address open, which makes 16 times as many addresses. A finger zooms, from one device to all there are.
visual('computers-addresses-ipv6', (stage) => {
  // An address of the range for examples (RFC 3849): 32 digits with 4 bits each.
  const DIGITS = '20010db800421c070000000000000025', BITS = 128;
  let fixed = 120; // how many bits are fixed: the length of the prefix
  const MARKS = [[128, 'one device', 'e'], [96, 'as many as all of IPv4', 'b'], [64, 'one network', 'a'], [56, 'a home', 'd'], [32, 'a provider', 'c'], [0, 'all there are', 'f']];
  /** An address as it is written: no zeros in front, and the longest row of empty groups is :: (RFC 5952). */
  function write(digits) {
    const groups = digits.match(/.{4}/g).map((g) => parseInt(g, 16).toString(16));
    let best = [0, 0];
    for (let i = 0; i < 8; i++) { let k = i; while (k < 8 && groups[k] === '0') k++; if (k - i > best[1] && k - i > 1) best = [i, k - i]; }
    return best[1] ? `${groups.slice(0, best[0]).join(':')}::${groups.slice(best[0] + best[1]).join(':')}` : groups.join(':');
  }
  const block = () => `${write(DIGITS.slice(0, fixed / 4).padEnd(32, '0'))}/${fixed}`;

  const W = 360, H = 318, LEFT = 8, TOP = 26, SIDE = 212, SCALE = 246, HIGH = (b) => 14 + (BITS - b) / BITS * 226, BOTTOM = HIGH(0);
  const svg = stage.svg(W, H, 'A square of addresses in 16 parts, one of them again in 16 parts and so on, and a scale from one device to all of IPv6');
  const shapes = svg.group(), Y = (b) => BOTTOM + 14 - HIGH(b); // all there are on top, one device at the foot
  for (const [b, text, c] of MARKS) { svg.add('circle', { cx: SCALE, cy: Y(b), r: 3.5, class: `${c} solid plain` }); svg.add('text', { x: SCALE + 20, y: Y(b) + (b === 56 ? 1 : b === 64 ? 8 : 5), class: c }, b === 96 ? 'all of IPv4' : text); }
  svg.add('line', { x1: SCALE, x2: SCALE, y1: Y(0), y2: Y(128), class: 'f', style: 'stroke-opacity:.5' });
  function draw() {
    shapes.clear();
    let [x, y, s] = [LEFT, TOP, SIDE], b = fixed;
    const mark = MARKS.find(([m]) => m === fixed);
    shapes.add('text', { x: LEFT, y: 16, class: `strong ${mark?.[2] ?? ''}` }, mark ? mark[1] : `each part is 16 times smaller`);
    shapes.add('rect', { x, y, width: s, height: s, rx: 6, class: mark ? `${mark[2]} area bold` : 'f bold', style: mark ? 'fill-opacity:.14' : '' });
    // Into the part where our device is, as often as it can be seen.
    while (b < BITS && s > 6) {
      const cell = s / 4, digit = parseInt(DIGITS[b / 4], 16);
      for (let k = 1; k < 4; k++) shapes.add('path', { d: `M${x + k * cell} ${y}v${s}M${x} ${y + k * cell}h${s}`, class: 'f', style: `stroke-width:${s > 100 ? 1 : 0.6};stroke-opacity:${s > 20 ? 0.6 : 0.35}` });
      [x, y, s, b] = [x + digit % 4 * cell, y + Math.floor(digit / 4) * cell, cell, b + 4];
      const m = MARKS.find(([v]) => v === b);
      shapes.add('rect', { x, y, width: s, height: s, rx: Math.min(4, s / 5), class: `${m ? m[2] : 'e'} ${m ? 'area' : ''} ${s > 20 ? 'bold' : ''}`, style: m ? 'fill-opacity:.55' : '' });
      if (m && s > 40) shapes.add('text', { x: limit(x + s / 2, LEFT + 46, LEFT + SIDE - 46), y: y + s / 2 + 5, class: `middle ${m[2]}`, style: 'font-weight:600' }, b === 96 ? 'all of IPv4' : m[1]);
    }
    shapes.add('circle', { cx: SCALE, cy: Y(fixed), r: 14, class: 'e halo' });
    shapes.add('circle', { cx: SCALE, cy: Y(fixed), r: 8, class: 'e grip' });
    // The address: what is fixed in the whole square, and what can be anything.
    const MONO = 'stroke:none;font-family:var(--mono);font-size:13.5px;';
    for (let g = 0; g < 8; g++) for (let k = 0; k < 4; k++) {
      const n = g * 4 + k, on = n < fixed / 4;
      shapes.add('text', { x: 9 + (n + g * 0.75) * 9.05, y: 266, class: on ? 'e' : 'f', style: `${MONO}${on ? 'font-weight:700' : 'fill-opacity:.65'}` }, on ? DIGITS[n] : 'x');
    }
    for (let g = 1; g < 8; g++) shapes.add('text', { x: 9 + (g * 4.75 - 0.75) * 9.05, y: 266, style: MONO }, ':');
    shapes.add('text', { x: 9, y: 290 }, 'fixed digits, and x where any digit can stand');
    shapes.add('text', { x: 9, y: 312, style: `${MONO}fill:var(--text)` }, `in short: ${block()}`);
  }
  stage.drawn(draw);
  const count = () => { const n = 2 ** (BITS - fixed); if (n < 1e6) return n < 10000 ? String(n) : String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0'); const e = Math.floor(Math.log10(n)); return `$${round(n / 10 ** e, 1)} \\cdot 10^{${e}}$`; };
  const set = (v) => { fixed = limit(Math.round(v / 4) * 4, 0, BITS); };
  stage.handle({ at: () => [SCALE, Y(fixed)], way: 'upright', to: (x, y) => set((y - 14) / 226 * BITS), axes: [{ label: 'How many bits are fixed', min: 0, max: BITS, step: 4, get: () => fixed, set }] });
  stage.numbers(() => `In the square: $2^{${BITS - fixed}}$ ${fixed > 108 ? '=' : '≈'} ${count()} ${fixed === 128 ? 'address' : 'addresses'}`);
  const put = (b) => () => { fixed = b; stage.update(); };
  const at = (b) => () => !stage.held && fixed === b;
  return { checks: { four: at(96), net: at(64), home: at(56) }, solve: { four: put(96), net: put(64), home: put(56) } };
});
