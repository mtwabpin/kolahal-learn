// Counting in old times: five drawings. Old signs are drawn as shapes, since a phone may not have the characters. options.show says which drawing it is.
visual('people-old-numbers', (stage, options) => {
  const p2 = (v) => round(v, 1);
  // ---- Signs: each puts itself into a group at x, y (the left top corner), w wide and h tall ----
  const LINE = (w) => `stroke-width:${w};fill:none`;
  const EGYPT = {
    1: (g, x, y, w, h, c) => g.add('path', { d: `M${p2(x + w / 2)} ${p2(y + h * 0.06)}V${p2(y + h * 0.94)}`, class: c, style: LINE(Math.max(2, w * 0.13)) }),
    10: (g, x, y, w, h, c) => g.add('path', { d: `M${p2(x + w * 0.14)} ${p2(y + h * 0.94)}V${p2(y + h * 0.45)}A${p2(w * 0.36)} ${p2(h * 0.38)} 0 0 1 ${p2(x + w * 0.86)} ${p2(y + h * 0.45)}V${p2(y + h * 0.94)}`, class: c, style: LINE(Math.max(2, w * 0.12)) }),
    // A rope: coiled at the top, its end hanging down to the right
    100: (g, x, y, w, h, c) => g.add('path', { d: `M${p2(x + w * 0.44)} ${p2(y + h * 0.27)}C${p2(x + w * 0.5)} ${p2(y + h * 0.42)} ${p2(x + w * 0.86)} ${p2(y + h * 0.36)} ${p2(x + w * 0.82)} ${p2(y + h * 0.18)}C${p2(x + w * 0.76)} ${p2(y - h * 0.02)} ${p2(x + w * 0.24)} ${p2(y + h * 0.02)} ${p2(x + w * 0.2)} ${p2(y + h * 0.26)}C${p2(x + w * 0.17)} ${p2(y + h * 0.56)} ${p2(x + w * 0.82)} ${p2(y + h * 0.66)} ${p2(x + w * 0.76)} ${p2(y + h * 0.95)}`, class: c, style: LINE(Math.max(2, w * 0.11)) }),
    // A water lily: its round leaf with a notch at the top, the stem, and the root with two shoots at the foot
    1000: (g, x, y, w, h, c) => g.add('path', { d: `M${p2(x + w * 0.5)} ${p2(y + h * 0.3)}V${p2(y + h * 0.78)}M${p2(x + w * 0.84)} ${p2(y + h * 0.07)}C${p2(x + w * 0.6)} ${p2(y - h * 0.02)} ${p2(x + w * 0.16)} ${p2(y + h * 0.02)} ${p2(x + w * 0.16)} ${p2(y + h * 0.16)}C${p2(x + w * 0.16)} ${p2(y + h * 0.28)} ${p2(x + w * 0.34)} ${p2(y + h * 0.26)} ${p2(x + w * 0.5)} ${p2(y + h * 0.31)}L${p2(x + w * 0.84)} ${p2(y + h * 0.24)}L${p2(x + w * 0.56)} ${p2(y + h * 0.155)}ZM${p2(x + w * 0.16)} ${p2(y + h * 0.95)}Q${p2(x + w * 0.2)} ${p2(y + h * 0.82)} ${p2(x + w * 0.38)} ${p2(y + h * 0.78)}L${p2(x + w * 0.12)} ${p2(y + h * 0.7)}M${p2(x + w * 0.88)} ${p2(y + h * 0.7)}L${p2(x + w * 0.62)} ${p2(y + h * 0.78)}Q${p2(x + w * 0.8)} ${p2(y + h * 0.82)} ${p2(x + w * 0.84)} ${p2(y + h * 0.95)}H${p2(x + w * 0.16)}`, class: `${c} area`, style: `stroke-width:${Math.max(1.8, w * 0.08)}` }),
  };
  /** A dot and bar number, 0 to 19, its middle at x and its foot at y. u is the thickness of a bar. */
  const maya = (g, n, x, y, u, c, zero = c) => {
    const w = u * 7;
    if (!n) {
      g.add('ellipse', { cx: x, cy: y - u * 1.9, rx: w / 2, ry: u * 1.8, class: `${zero} area`, style: 'stroke-width:2' });
      g.add('path', { d: [-0.24, 0, 0.24].map((k) => `M${p2(x + w * k)} ${p2(y - u * 3.5)}Q${p2(x + w * (k - 0.1))} ${p2(y - u * 2.3)} ${p2(x + w * k)} ${p2(y - u * 1.1)}`).join('') + `M${p2(x - w * 0.47)} ${p2(y - u * 1.6)}Q${x} ${p2(y - u * 0.3)} ${p2(x + w * 0.47)} ${p2(y - u * 1.6)}`, class: zero, style: LINE(1.6) });
      return;
    }
    const bars = Math.floor(n / 5), dots = n % 5;
    for (let i = 0; i < bars; i++) g.add('rect', { x: x - w / 2, y: y - u - i * u * 1.5, width: w, height: u, rx: 1.5, class: `${c} solid plain` });
    for (let i = 0; i < dots; i++) g.add('circle', { cx: x + (i - (dots - 1) / 2) * u * 1.75, cy: y - bars * u * 1.5 - u * 0.75, r: u * 0.72, class: `${c} solid plain` });
  };
  const roman = (n) => [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']].reduce((s, [v, t]) => { while (n >= v) { s += t; n -= v; } return s; }, '');

  // ---- Egypt: signs are pulled onto a sheet, and ten of a kind are changed for one of the next ----
  function egypt() {
    const KIND = [1000, 100, 10, 1], COLOR = { 1000: 'c', 100: 'd', 10: 'a', 1: 'b' }, MOST = 12, n = { 1000: 0, 100: 0, 10: 0, 1: 3 }, TY = 252, tx = (i) => 48 + i * 88;
    let held = null, x = 0, y = 0, changed = 0; // held: the sign in the air. changed: the kind that was changed last, ten for one
    const value = () => KIND.reduce((s, k) => s + k * n[k], 0), ripe = () => KIND.findLast((k) => k < 1000 && n[k] >= 10), tidy = () => KIND.every((k) => n[k] < 10);
    const add = (k) => { if (n[k] < MOST) { n[k]++; changed = 0; } };
    const svg = stage.svg(360, 300, 'A sheet of papyrus with old Egyptian number signs, and below it one of each sign to pull onto the sheet');
    svg.add('rect', { x: 6, y: 6, width: 348, height: 184, rx: 8, class: 'b area plain', style: 'fill-opacity:.13' });
    svg.add('path', { d: 'M6 52H354M6 98H354M6 144H354', class: 'grid' });
    const sheet = svg.group(), tray = svg.group();
    KIND.forEach((k, i) => {
      tray.add('rect', { x: tx(i) - 34, y: TY - 34, width: 68, height: 62, rx: 14, class: 'f area plain', style: 'fill-opacity:.16' });
      EGYPT[k](tray, tx(i) - 15, TY - 24, 30, 42, COLOR[k]);
      tray.add('text', { x: tx(i), y: TY + 44, class: 'middle' }, k);
    });
    const air = svg.group();
    stage.drawn(() => {
      // Let go: over the sheet it stays there, and where it was taken from a tap is enough.
      if (held !== null && !stage.held) { const i = KIND.indexOf(held); if (y < 200 || Math.hypot(x - tx(i), y - TY) < 8) add(held); held = null; }
      sheet.clear();
      air.clear();
      // A group for each sign, three in a row, so that it is seen at a glance
      const groups = KIND.filter((k) => n[k]), cols = groups.map((k) => Math.min(3, n[k])), gap = 16, all = cols.reduce((s, c) => s + c, 0), w = Math.min(34, (324 - gap * (groups.length - 1)) / Math.max(1, all));
      let left = 180 - (all * w + gap * (groups.length - 1)) / 2;
      groups.forEach((k, g) => {
        for (let i = 0; i < n[k]; i++) EGYPT[k](sheet, left + (i % 3) * w + w * 0.06, 10 + Math.floor(i / 3) * 45, w * 0.88, 40, COLOR[k]);
        left += cols[g] * w + gap;
      });
      if (held !== null) EGYPT[held](air, x - 18, y - 25, 36, 50, `${COLOR[held]}`);
    });
    stage.numbers(() => `${KIND.filter((k) => n[k]).map((k) => `[${COLOR[k]}:${n[k]} · ${k}]`).join(' + ') || 'an empty sheet'} | **${String(value()).replace(/\B(?=(\d{3})$)/, value() > 9999 ? '\u00a0' : '')}**`);
    KIND.forEach((k, i) => stage.handle({
      at: () => (held === k ? [x, y] : [tx(i), TY - 3]),
      to: (fx, fy) => { held = k; x = limit(fx, 18, 342); y = limit(fy, 25, 275); },
      axes: [{ label: `Signs for ${k}`, min: 0, max: MOST, step: 1, get: () => n[k], set: (v) => { n[k] = Math.round(v); changed = 0; } }],
    }));
    KIND.forEach((k, i) => {
      // A tap without any movement adds one too.
      const box = stage.parts[i].box;
      box.addEventListener('pointerup', () => { if (box.still) { add(k); stage.update(); } box.still = false; });
      box.addEventListener('pointerdown', () => { box.still = true; });
      box.addEventListener('pointermove', () => { box.still = false; });
    });
    const change = () => { const k = ripe(); if (k && n[k * 10] < MOST) { n[k] -= 10; n[k * 10]++; changed = k; } }, clear = () => { for (const k of KIND) n[k] = 0; changed = 0; };
    stage.buttons([['Change ten for one', change], ['Clear', clear]]);
    const put = (list, c = 0) => () => { KIND.forEach((k, i) => { n[k] = list[i]; }); changed = c; stage.update(); };
    const done = (v) => () => !stage.held && tidy() && value() === v, drop = async (film, k, times) => { for (let i = 0; i < times; i++) await film.move([tx(KIND.indexOf(k)), TY - 3], [150 + i * 20, 110], 0.7); };
    return {
      checks: { first: done(23), ten: () => !stage.held && changed === 1 && tidy(), gap: done(1203) },
      solve: { first: put([0, 0, 2, 3]), ten: put([0, 0, 3, 0], 1), gap: put([1, 2, 0, 3]) },
      film: {
        first: (film) => drop(film, 10, 2),
        ten: async (film) => { await drop(film, 1, 7); await film.wait(0.4); await film.press('Change ten for one', 0.6); },
        gap: async (film) => { await film.press('Clear', 0.3); await drop(film, 1000, 1); await drop(film, 100, 2); await drop(film, 1, 3); },
      },
    };
  }

  // ---- Rome: one letter is pulled to another place in the row, and the way along the number line follows ----
  function rome() {
    const WORTH = { I: 1, V: 5, X: 10, C: 100 }, ROWS = [['V', 'I', 10, 1], ['XX', 'I', 30, 5], ['C', 'X', 120, 20]], BOX = 62, TY = 54;
    let row = 0, spot = 1, px = null; // spot: how many letters stand before the one that moves. px: where the finger has it
    const word = () => { const [rest, one] = ROWS[row]; return [...rest.slice(0, spot), one, ...rest.slice(spot)]; };
    const left = () => 180 - word().length * BOX / 2, X = (i) => left() + (i + 0.5) * BOX;
    const signs = () => word().map((c, i, w) => (WORTH[c] < (WORTH[w[i + 1]] ?? 0) ? -1 : 1) * WORTH[c]), value = () => signs().reduce((s, v) => s + v, 0);
    const usual = () => word().join('') === roman(value());
    const svg = stage.svg(360, 270, 'Roman letters side by side, one of them to pull. Below, a number line on which each letter is a jump to the right or to the left');
    const tiles = svg.group(), base = svg.group(), jumps = svg.group(), sum = svg.add('text', { x: 180, y: 132, class: 'middle', style: 'font-size:26px;font-weight:600;fill:var(--text)' });
    const LX = (v) => 26 + v / ROWS[row][2] * 308, LY = 226;
    stage.drawn(() => {
      if (!stage.held) px = null;
      tiles.clear(); base.clear(); jumps.clear();
      const w = word(), s = signs();
      w.forEach((c, i) => {
        const mine = i === spot, x = mine && px !== null ? px : X(i), color = s[i] < 0 ? 'c' : mine ? 'e' : 'a';
        tiles.add('rect', { x: x - 26, y: TY - 34, width: 52, height: 68, rx: 10, class: `${color} ${mine ? 'area heavy' : 'area'}` });
        tiles.add('text', { x, y: TY + 13, class: 'middle', style: 'font-size:38px;font-weight:600;font-family:serif;fill:var(--text);stroke:none' }, c);
      });
      const [, , end, by] = ROWS[row];
      base.add('path', { d: `M${LX(0)} ${LY}H${LX(end)}` + Array.from({ length: end / by + 1 }, (_, i) => `M${p2(LX(i * by))} ${LY - 5}v10`).join(''), class: 'axis' });
      for (let v = 0; v <= end; v += by) if (row !== 0 || v % 2 === 0) base.add('text', { x: LX(v), y: LY + 24, class: 'middle' }, v);
      let at = 0;
      const ok = usual();
      // The Romans' own way to read: a letter before a larger one is taken from it. So the larger one jumps first.
      const order = [];
      for (let i = 0; i < w.length; i++) if (s[i] < 0) { order.push(i + 1, i); i++; } else order.push(i);
      if (ok) for (const i of order) {
        const to = at + s[i], a = LX(at), b = LX(to), high = Math.max(20, Math.abs(b - a) * 0.3), y = LY - 8, c = s[i] < 0 ? 'c' : i === spot ? 'e' : 'a', up = Math.min(high, 62);
        jumps.add('path', { d: `M${p2(a)} ${y}Q${p2((a + b) / 2)} ${p2(y - 2 * up)} ${p2(b)} ${y}`, class: `${c} bold` });
        const len = Math.hypot((b - a) / 2, 2 * up), ux = (b - a) / 2 / len, uy = 2 * up / len;
        jumps.add('path', { d: `M${p2(b)} ${y}L${p2(b - ux * 9 - uy * 4.5)} ${p2(y - uy * 9 + ux * 4.5)}L${p2(b - ux * 9 + uy * 4.5)} ${p2(y - uy * 9 - ux * 4.5)}Z`, class: `${c} solid plain` });
        at = to;
      }
      if (ok) jumps.add('circle', { cx: LX(at), cy: LY, r: 6, class: 'dot' });
      svg.set(sum, {}, ok ? `${w.join('')} = ${value()}` : `${w.join('')}: not written so`);
    });
    stage.numbers(() => (usual() ? signs().map((v, i) => (v < 0 ? `[c:− ${-v}]` : `${i ? '+ ' : ''}[${i === spot ? 'e' : 'a'}:${v}]`)).join(' ') : 'the small letter stands too far in front'));
    stage.choice({ label: 'The letters', options: ['V and I', 'XX and I', 'C and X'], get: () => row, set: (v) => { row = v; spot = ROWS[v][0].length; px = null; } });
    stage.handle({
      at: () => [px ?? X(spot), TY], way: 'sideways',
      to: (x) => { const n = word().length; px = limit(x, X(0), X(n - 1)); spot = limit(Math.round((px - left()) / BOX - 0.5), 0, n - 1); },
      axes: [{ label: 'Place of the letter that moves', min: 0, max: 2, step: 1, get: () => spot, set: (v) => { spot = Math.min(Math.round(v), ROWS[row][0].length); } }],
    });
    Object.assign(stage.parts.at(-1).box.style, { width: '60px', height: '72px', margin: '-36px 0 0 -30px', borderRadius: '12px' });
    const is_ = (r, v) => () => !stage.held && row === r && usual() && value() === v, go = (r, s) => () => { row = r; spot = s; px = null; stage.update(); };
    return {
      checks: { four: is_(0, 4), nineteen: is_(1, 19), ninety: is_(2, 90) }, solve: { four: go(0, 0), nineteen: go(1, 1), ninety: go(2, 0) },
      film: { nineteen: async (film) => { await film.press('XX and I'); await film.set(1, 1); }, ninety: async (film) => { await film.press('C and X'); await film.set(1, 0); } },
    };
  }

  // ---- Babylon: a ring of sixty. Each full round becomes one wedge in the place to the left ----
  function babylon() {
    const CX = 97, CY = 112, R = 62;
    let n = 8;
    const svg = stage.svg(360, 250, 'A ring with sixty marks and a hand, and a clay tablet with the number in Babylonian signs, in two places');
    let marks = '';
    for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, k = i % 10 ? 5 : 11; marks += `M${p2(CX + (R - 12) * Math.sin(a))} ${p2(CY - (R - 12) * Math.cos(a))}L${p2(CX + (R - 12 - k) * Math.sin(a))} ${p2(CY - (R - 12 - k) * Math.cos(a))}`; }
    svg.add('circle', { cx: CX, cy: CY, r: R, class: 'f' });
    svg.add('path', { d: marks, class: 'f' });
    for (let i = 0; i < 60; i += 10) { const a = i / 60 * TAU; svg.add('text', { x: CX + (R + 26) * Math.sin(a), y: CY - (R + 26) * Math.cos(a) + 5, class: 'middle' }, i || 60); }
    const arc = svg.add('path', { class: 'b heavy' }), hand = svg.add('path', { class: 'b bold' }), rounds = svg.add('text', { x: CX, y: 234, class: 'a strong middle' });
    const halo = svg.add('circle', { r: 16, class: 'b halo' }), grip = svg.add('circle', { r: 10, class: 'b grip' });
    svg.add('path', { d: 'M206 42Q276 34 346 42Q354 100 347 158Q276 166 206 158Q199 100 206 42Z', class: 'f area' });
    svg.add('path', { d: 'M260 52V150', class: 'f dashed' });
    svg.add('text', { x: 232, y: 26, class: 'a middle' }, 'sixties');
    svg.add('text', { x: 304, y: 26, class: 'b middle' }, 'ones');
    const tablet = svg.group(), under = [svg.add('text', { x: 232, y: 184, class: 'a strong middle' }), svg.add('text', { x: 304, y: 184, class: 'b strong middle' })];
    const total = svg.add('text', { x: 276, y: 232, class: 'middle', style: 'font-size:30px;font-weight:600;fill:var(--text)' });
    // A wedge: the three-cornered end of a reed, and its edge as a tail. A hook: the corner alone.
    const wedge = (x, y, c, s = 1) => { tablet.add('path', { d: `M${p2(x - 5.5 * s)} ${p2(y)}H${p2(x + 5.5 * s)}L${p2(x)} ${p2(y + 8 * s)}Z`, class: `${c} solid` }); tablet.add('path', { d: `M${p2(x)} ${p2(y + 6 * s)}V${p2(y + 21 * s)}`, class: `${c} bold` }); };
    const hook = (x, y, c) => tablet.add('path', { d: `M${p2(x + 11)} ${p2(y)}L${p2(x)} ${p2(y + 11)}L${p2(x + 11)} ${p2(y + 22)}L${p2(x + 6)} ${p2(y + 11)}Z`, class: `${c} solid` });
    const digit = (d, mid, c) => {
      const tens = Math.floor(d / 10), ones = d % 10, tw = tens ? Math.min(tens, 3) * 11 + 3 : 0, ow = ones ? Math.min(ones, 3) * 13 : 0, left = mid - (tw + ow + (tens && ones ? 3 : 0)) / 2;
      const tr = Math.ceil(tens / 3), or = Math.ceil(ones / 3);
      for (let i = 0; i < tens; i++) hook(left + (i % 3) * 11, 100 - tr * 13 + Math.floor(i / 3) * 27, c);
      for (let i = 0; i < ones; i++) wedge(left + tw + (tens ? 3 : 0) + 6.5 + (i % 3) * 13, 100 - or * 13 + Math.floor(i / 3) * 26, c);
    };
    const HIGH = 179;
    stage.drawn(() => {
      const a = n % 60 / 60 * TAU, hi = Math.floor(n / 60), lo = n % 60, x = CX + R * Math.sin(a), y = CY - R * Math.cos(a);
      svg.set(arc, { d: lo ? `M${CX} ${CY - R}A${R} ${R} 0 ${lo > 30 ? 1 : 0} 1 ${p2(x)} ${p2(y)}` : '' });
      svg.set(hand, { d: `M${CX} ${CY}L${p2(x)} ${p2(y)}` });
      for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
      svg.set(rounds, {}, hi === 1 ? '1 full round' : `${hi} full rounds`);
      tablet.clear();
      if (hi) digit(hi, 232, 'a');
      if (lo) digit(lo, 304, 'b');
      svg.set(under[0], {}, hi ? `${hi} · 60` : '');
      svg.set(under[1], {}, lo ? lo : hi ? 'nothing' : '');
      svg.set(total, {}, n);
    });
    stage.numbers(() => `${n} minutes = [a:${Math.floor(n / 60)} h] [b:${n % 60} min]`);
    stage.handle({
      at: () => [CX + R * Math.sin(n / 60 * TAU), CY - R * Math.cos(n / 60 * TAU)],
      // The hand goes the short way to the finger, so rounds add up.
      to: (x, y) => { const m = ((Math.round(Math.atan2(x - CX, CY - y) / TAU * 60) % 60) + 60) % 60, by = ((m - n % 60) % 60 + 90) % 60 - 30; n = limit(n + by, 1, HIGH); },
      axes: [{ label: 'The number', min: 1, max: HIGH, step: 1, get: () => n, set: (v) => { n = Math.round(v); } }],
    });
    const is_ = (v) => () => !stage.held && n === v, go = (v) => () => { n = v; stage.update(); };
    return { checks: { small: is_(24), sixty: is_(60), more: is_(75) }, solve: { small: go(24), sixty: go(60), more: go(75) } };
  }

  // ---- Maya: three places one over the other, each pulled from 0 to 19 ----
  function mayas() {
    const PLACE = [400, 20, 1], COLOR = ['d', 'a', 'b'], Y = [52, 140, 228], X0 = 152, STEP = 8.4, n = [0, 0, 7];
    const svg = stage.svg(360, 292, 'Three places one over the other. Each shows a number from 0 to 19 in dots and bars, or a shell for zero, and a point to pull');
    Y.forEach((y, i) => {
      svg.add('rect', { x: 8, y: y - 38, width: 112, height: 78, rx: 12, class: `${COLOR[i]} area plain`, style: 'fill-opacity:.12' });
      svg.add('path', { d: `M${X0} ${y}H${X0 + 19 * STEP}` + [0, 5, 10, 15].map((v) => `M${p2(X0 + v * STEP)} ${y - 6}v12`).join(''), class: 'f' });
      svg.add('text', { x: X0, y: y - 22, class: COLOR[i] }, PLACE[i] === 1 ? 'ones' : PLACE[i] === 20 ? 'twenties' : 'four hundreds');
    });
    const signs = svg.group(), ends = Y.map((y, i) => [svg.add('path', { class: `${COLOR[i]} heavy` }), svg.add('circle', { r: 16, class: `${COLOR[i]} halo` }), svg.add('circle', { r: 10, class: `${COLOR[i]} grip` }), svg.add('text', { x: 350, y: y - 22, class: `${COLOR[i]} strong end` })]);
    const value = () => n.reduce((s, v, i) => s + v * PLACE[i], 0);
    stage.drawn(() => {
      signs.clear();
      const first = n.findIndex((v) => v);
      Y.forEach((y, i) => {
        const inFront = first < 0 ? i < 2 : i < first; // an empty place above the number isn't written
        if (!inFront) maya(signs, n[i], 64, y + (n[i] ? 2 + Math.floor(n[i] / 5) * 7.5 + (n[i] % 5 ? 6 : 0) : 19), 10, COLOR[i], 'c');
        const x = X0 + n[i] * STEP, [bar, halo, grip, text] = ends[i];
        svg.set(bar, { d: n[i] ? `M${X0} ${y}H${p2(x)}` : '' });
        for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
        svg.set(text, {}, PLACE[i] === 1 ? n[i] : `${n[i]} · ${PLACE[i]}`);
      });
    });
    stage.numbers(() => {
      const from = value() >= 400 ? 0 : value() >= 20 ? 1 : 2;
      return from === 2 ? `**${value()}**` : `${n.map((v, i) => `[${COLOR[i]}:${v * PLACE[i]}]`).slice(from).join(' + ')} = **${value()}**`;
    });
    Y.forEach((y, i) => stage.handle({
      at: () => [X0 + n[i] * STEP, y], way: 'sideways', to: (x) => { n[i] = limit(Math.round((x - X0) / STEP), 0, 19); },
      axes: [{ label: `How many ${['four hundreds', 'twenties', 'ones'][i]}`, min: 0, max: 19, step: 1, get: () => n[i], set: (v) => { n[i] = Math.round(v); } }],
    }));
    const is_ = (...w) => () => !stage.held && w.every((v, i) => n[i] === v), go = (...w) => () => { w.forEach((v, i) => { n[i] = v; }); stage.update(); };
    return { checks: { thirteen: is_(0, 0, 13), twenty: is_(0, 1, 0), hundreds: is_(1, 0, 5) }, solve: { thirteen: go(0, 0, 13), twenty: go(0, 1, 0), hundreds: go(1, 0, 5) } };
  }

  // ---- An abacus with three rods, and its number in four old scripts ----
  function abacus() {
    const RX = [46, 120, 194], BEAM = 50, BH = 19, H = 318, TOP = 6, FOOT = BEAM + 5 * BH + 12, n = [0, 0, 2];
    const svg = stage.svg(360, H, 'An abacus with three rods: one bead over the beam and four under it on each. Beside it the number in today\'s digits, below it the same number in four old scripts');
    svg.add('rect', { x: 6, y: TOP - 4, width: 228, height: FOOT - TOP + 8, rx: 8, class: 'f bold' });
    for (const x of RX) svg.add('path', { d: `M${x} ${TOP}V${FOOT}`, class: 'f' });
    const beads = RX.map((x) => Array.from({ length: 5 }, () => svg.add('path', { style: 'stroke-width:1.5' })));
    svg.add('path', { d: `M6 ${BEAM}H234`, style: 'stroke:var(--text);stroke-width:5;stroke-linecap:butt' });
    ['hundreds', 'tens', 'ones'].forEach((t, i) => svg.add('text', { x: RX[i], y: FOOT + 19, class: 'middle' }, t));
    const big = svg.add('text', { x: 296, y: 84, class: 'middle', style: 'font-size:44px;font-weight:600;fill:var(--text)' });
    svg.add('text', { x: 296, y: 110, class: 'middle' }, 'today');
    const PANEL = [[6, 184, 244, 54, 'Egypt'], [6, 258, 122, 40, 'Rome'], [134, 258, 116, 40, 'China, rods'], [256, 122, 98, 176, 'Maya']];
    for (const [x, y, w, h, name] of PANEL) {
      svg.add('rect', { x, y, width: w, height: h, rx: 8, class: 'f area plain', style: 'fill-opacity:.13' });
      svg.add('text', { x: x + w / 2, y: y + h + 14, class: 'middle' }, name);
    }
    const old = svg.group(), value = () => n[0] * 100 + n[1] * 10 + n[2];
    /** A digit in counting rods: upright ones for ones and hundreds, lying ones for tens. From 6 on, one rod across stands for five. */
    const rods = (d, x, y, lying) => {
      if (!d) return;
      const five = d > 5, k = five ? d - 5 : d, s = five ? 21 : 27; // long side of the rods that count one each
      let path = '';
      if (!lying) {
        for (let i = 0; i < k; i++) path += `M${p2(x + (i - (k - 1) / 2) * 5.5)} ${y + 14 - s}v${s}`;
        if (five) path += `M${x - 13} ${y - 13}h26`;
      } else {
        const g = five ? 5 : 6, foot = five ? y + 13 : y + (k - 1) / 2 * g;
        for (let i = 0; i < k; i++) path += `M${x - 13} ${p2(foot - i * g)}h26`;
        if (five) path += `M${x} ${y - 13}V${p2(foot - (k - 1) * g)}`;
      }
      old.add('path', { d: path, class: 'a', style: 'stroke-width:2.6' });
    };
    stage.drawn(() => {
      beads.forEach((list, r) => {
        const five = n[r] > 4, one = n[r] % 5;
        list.forEach((e, i) => {
          const on = i ? i <= one : five, y = i ? BEAM + 3 + (on ? i - 0.5 : i + 0.5) * BH : five ? BEAM - 3 - BH / 2 : TOP + BH / 2, x = RX[r], h = BH / 2 - 1;
          svg.set(e, { d: `M${x - 12} ${p2(y - h)}H${x + 12}L${x + 29} ${p2(y)}L${x + 12} ${p2(y + h)}H${x - 12}L${x - 29} ${p2(y)}Z`, class: on ? 'e solid' : 'f area' });
        });
      });
      old.clear();
      const v = value();
      svg.set(big, {}, v);
      // Egypt: up to nine of each, in three rows, and nothing for an empty place
      const kinds = [[100, n[0], 'd'], [10, n[1], 'a'], [1, n[2], 'b']].filter(([, c]) => c), cols = kinds.map(([, c]) => (c > 3 ? Math.ceil(c / (c > 6 ? 3 : 2)) : c));
      const w = (c) => (c === 1 ? 14 : 20), wide = kinds.reduce((s, [k], i) => s + cols[i] * w(k), 0) + 12 * (kinds.length - 1);
      let left = 128 - wide / 2;
      kinds.forEach(([k, c, color], i) => {
        const rows = Math.ceil(c / cols[i]), h = rows > 2 ? 17 : rows > 1 ? 24 : 34;
        for (let j = 0; j < c; j++) EGYPT[k](old, left + (j % cols[i]) * w(k), 211 - rows * h / 2 + Math.floor(j / cols[i]) * h, w(k) * 0.9, h * (rows > 1 ? 0.84 : 0.94), color);
        left += cols[i] * w(k) + 12;
      });
      if (v) old.add('text', { x: 67, y: 284, class: 'middle', style: `font-size:${v && roman(v).length > 9 ? 13 : 18}px;font-weight:600;font-family:serif;fill:var(--text);stroke:none` }, roman(v));
      n.forEach((d, i) => rods(d, 156 + i * 36, 278, i === 1));
      const digits = [Math.floor(v / 400), Math.floor(v / 20) % 20, v % 20], first = digits.findIndex((d) => d);
      digits.forEach((d, i) => { if (i === 2 || (first >= 0 && i >= first)) maya(old, d, 305, 168 + i * 56, 7, 'd', 'c'); });
    });
    stage.numbers(() => `[d:${n[0]}] hundreds + [a:${n[1]}] tens + [b:${n[2]}] ones`);
    // Each rod is one thing to pull, over its whole length: up and down moves the beads next to the beam, and a tap moves the bead under it.
    RX.forEach((x, r) => {
      let from = null, mid = BEAM + 3 + 2.5 * BH;
      const four = (y, moved) => { from ??= n[r] % 5; n[r] = n[r] - n[r] % 5 + limit(from + Math.round(-moved / BH), 0, 4); };
      stage.handle({
        at: () => [x, mid], way: 'upright', to: (fx, fy) => four(fy, fy - mid),
        axes: [{ label: `The rod of ${['hundreds', 'tens', 'ones'][r]}`, min: 0, max: 9, step: 1, get: () => n[r], set: (v) => { n[r] = Math.round(v); } }],
      });
      const box = stage.parts.at(-1).box, tall = 5 * BH + 6;
      Object.assign(box.style, { width: `${68 / 360 * 100}%`, height: `${tall / H * 100}%`, margin: '0', transform: 'translate(-50%, -50%)', borderRadius: '12px' });
      let still = null;
      box.addEventListener('pointerdown', (e) => { from = null; still = [e.clientX, e.clientY]; });
      box.addEventListener('pointerup', (e) => {
        if (!still || Math.hypot(e.clientX - still[0], e.clientY - still[1]) > 8) return;
        const at = (stage.place(e)[1] - BEAM - 3) / BH, one = n[r] % 5, i = Math.floor(at); // the place of the bead: one + 1 are over the gap's end
        const next = i < one ? i : Math.min(4, Math.max(one + 1, i));
        n[r] = n[r] - one + limit(next, 0, 4);
        stage.update();
      });
    });
    // The bead over the beam is worth five: a tap, or a pull, moves it.
    const upper = document.createElement('div');
    Object.assign(upper.style, { position: 'absolute', left: '0', top: '0', width: `${234 / 360 * 100}%`, height: `max(48px, ${(BEAM + 2) / H * 100}%)`, touchAction: 'none' });
    let down = null;
    upper.addEventListener('pointerdown', (e) => { down = [stage.place(e), e.pointerId]; try { upper.setPointerCapture(e.pointerId); } catch { /* gone already */ } });
    upper.addEventListener('pointerup', (e) => {
      if (!down) return;
      const [[x, y]] = down, by = stage.place(e)[1] - y, r = RX.findIndex((v) => Math.abs(v - x) < 37);
      down = null;
      if (r < 0) return;
      const on = Math.abs(by) < 6 ? n[r] < 5 : by > 0;
      n[r] = n[r] % 5 + (on ? 5 : 0);
      stage.update();
    });
    upper.addEventListener('pointercancel', () => { down = null; });
    stage.box.append(upper);
    const go = (...w) => () => { w.forEach((v, i) => { n[i] = v; }); stage.update(); }, is_ = (v) => () => !stage.held && value() === v;
    const up = (r, k) => (film) => film.move([RX[r], BEAM + 3 + 3.5 * BH], [RX[r], BEAM + 3 + (3.5 - k) * BH], 0.9), five = (r) => (film) => film.tap(RX[r], TOP + BH / 2);
    return {
      checks: { seven: is_(7), gap: is_(308), short: () => !stage.held && [5, 50, 500].includes(value()) }, solve: { seven: go(0, 0, 7), gap: go(3, 0, 8), short: go(0, 5, 0) },
      film: {
        seven: async (film) => { await five(2)(film); await film.wait(0.3); },
        gap: async (film) => { await up(2, 1)(film); await up(0, 3)(film); await film.wait(0.3); },
        short: async (film) => { await up(0, -3)(film); await up(2, -3)(film); await five(2)(film); await five(1)(film); await film.wait(0.3); },
      },
    };
  }
  return { egypt, rome, babylon, maya: mayas, abacus }[options.show]();
});
