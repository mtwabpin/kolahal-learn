// Interleaving: four letters as eight words of a Hamming code, seven bits each. A scratch makes neighbors wrong. Sent mixed, its bits fall into different words.
visual('programming-repair-clumps', (stage) => {
  const W = 360, H = 286, WORDS = 8, BITS = 7, N = WORDS * BITS, B = 6.2, LEFT = (W - N * B) / 2, TOP = 46, HIGH = 46, TEXT = 'SNOW', LONGEST = 20, INK = 'stroke:none;fill:var(--text);font-weight:600';
  let mixed = 0, from = 24, long = 1, grip = null;
  /** Four bits with three check bits, at the places 1, 2 and 4 of 1 to 7. */
  function encode(four) {
    const w = [0, 0, 0, four >> 3 & 1, 0, four >> 2 & 1, four >> 1 & 1, four & 1];
    w[1] = w[3] ^ w[5] ^ w[7]; w[2] = w[3] ^ w[6] ^ w[7]; w[4] = w[5] ^ w[6] ^ w[7];
    return w.slice(1);
  }
  /** What the receiver makes of seven bits: the places of the ones, added without carrying, name the wrong one. */
  function decode(seven) {
    const w = [0, ...seven], at = w.reduce((s, b, p) => s ^ (b ? p : 0), 0);
    if (at) w[at] ^= 1;
    return { at, four: w[3] << 3 | w[5] << 2 | w[6] << 1 | w[7] };
  }
  const four = [...TEXT].flatMap((c) => [c.charCodeAt(0) >> 4, c.charCodeAt(0) & 15]), words = four.map(encode);
  const where = (w, b) => (mixed ? b * WORDS + w : w * BITS + b), hit = (w, b) => where(w, b) >= from && where(w, b) < from + long;
  function read() {
    const got = words.map((bits, w) => bits.map((b, k) => b ^ Number(hit(w, k)))), out = got.map(decode), good = out.map((o, w) => o.four === four[w]);
    const letters = [0, 1, 2, 3].map((k) => { const c = out[2 * k].four << 4 | out[2 * k + 1].four; return c > 32 && c < 127 ? String.fromCharCode(c) : '□'; });
    return { got, good, letters, right: good.every(Boolean) };
  }
  const svg = stage.svg(W, H, 'A strip of 56 bits with a scratch over it. Below, the same bits sorted into eight words, and the four letters that they give'), g = svg.group();
  const X = (k) => LEFT + k * B, center = () => X(from + long / 2);
  stage.drawn(() => {
    g.clear();
    const { got, good, letters } = read();
    for (let w = 0; w < WORDS; w++) for (let b = 0; b < BITS; b++) g.add('rect', { x: X(where(w, b)) + 0.5, y: TOP, width: B - 1, height: HIGH, class: words[w][b] ? 'f solid plain' : 'grid' });
    g.add('rect', { x: X(from), y: TOP - 8, width: long * B, height: HIGH + 16, rx: 3, class: 'c area bold' });
    g.add('path', { d: `M${center()} 30V${TOP - 8}`, class: 'e bold' });
    g.add('path', { d: `M${X(from + long)} ${TOP + HIGH + 8}V${TOP + HIGH + 18}`, class: 'e bold' });
    for (const [x, y, sign] of [[center(), 20, 'M-3 -3l-3 3 3 3M3 -3l3 3 -3 3'], [X(from + long), 118, 'M-3 -3l-3 3 3 3M3 -3l3 3 -3 3']]) {
      g.add('circle', { cx: x, cy: y, r: 15, class: 'e halo' });
      g.add('circle', { cx: x, cy: y, r: 10, class: 'e grip' });
      g.add('path', { d: sign, transform: `translate(${x} ${y})`, style: 'fill:none;stroke:var(--on-accent);stroke-width:1.5' });
    }
    letters.forEach((c, k) => {
      const x = 6 + k * 90, ok = good[2 * k] && good[2 * k + 1];
      for (const r of [0, 1]) {
        const w = 2 * k + r, y = 148 + r * 32;
        g.add('rect', { x: x - 3, y: y - 4, width: 82, height: 27, rx: 7, class: good[w] ? 'd' : 'c bold' });
        got[w].forEach((b, i) => {
          g.add('rect', { x: x + i * 11, y, width: 9.5, height: 19, rx: 2, class: b ? 'f solid' : 'f' });
          if (hit(w, i)) g.add('rect', { x: x - 0.7 + i * 11, y: y - 0.7, width: 10.9, height: 20.4, rx: 2.5, class: 'c heavy', style: 'fill:none' });
        });
      }
      g.add('text', { x: x + 38, y: 254, class: `middle ${ok ? '' : 'c'}`, style: `${ok ? INK : 'stroke:none;fill:var(--c);font-weight:600'};font-size:36px` }, c);
      g.add('text', { x: x + 38, y: 276, class: `middle ${ok ? 'd' : 'c'}` }, ok ? 'right' : 'wrong');
    });
  });
  const setFrom = (v) => { from = limit(Math.round(v), 0, N - long); }, setLong = (v) => { long = limit(Math.round(v), 1, Math.min(LONGEST, N - from)); };
  stage.handle({ at: () => [center(), 20], way: 'sideways', to: (x) => setFrom((x - LEFT) / B - long / 2),
    axes: [{ label: 'Where the scratch begins', min: 0, max: N - 1, step: 1, get: () => from, set: setFrom }] });
  stage.handle({ at: () => [X(from + long), 118], way: 'sideways', to: (x) => setLong((x - LEFT) / B - from),
    axes: [{ label: 'How many bits the scratch is long', min: 1, max: LONGEST, step: 1, get: () => long, set: setLong }] });
  stage.numbers(() => { const { good } = read(); return `wrong bits side by side: [c:**${long}**] | words lost: **${good.filter((v) => !v).length}** of 8`; });
  stage.choice({ label: 'The order of the bits', options: ['Word after word', 'Mixed'], get: () => mixed, set: (v) => { mixed = v; } });
  const go = (m, f, l) => () => { [mixed, from, long] = [m, f, l]; stage.update(); };
  return {
    checks: {
      lost: () => !stage.held && !mixed && !read().right,
      mixed: () => !stage.held && mixed === 1 && long >= 4 && read().right,
      most: () => !stage.held && mixed === 1 && long === WORDS,
    },
    solve: { lost: go(0, 24, 6), mixed: go(1, 24, 6), most: go(1, 24, 8) },
  };
});
