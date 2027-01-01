// A phone and a site with a clock each. Both work out the code from the same secret and their own clock, by the real rule (RFC 4226 and 6238), and no line joins them. A finger pulls each clock.
visual('computers-password-clock', (stage) => {
  const bytes = (text) => [...text].map((c) => c.charCodeAt(0)), turn = (x, n) => (x << n) | (x >>> (32 - n));
  /** SHA-1 of a list of bytes (FIPS 180-4). */
  function sha1(list) {
    const all = [...list, 128], bits = list.length * 8, h = [0x67452301, 0xefcdab89 | 0, 0x98badcfe | 0, 0x10325476, 0xc3d2e1f0 | 0];
    while (all.length % 64 !== 56) all.push(0);
    all.push(0, 0, 0, 0, bits >>> 24 & 255, bits >>> 16 & 255, bits >>> 8 & 255, bits & 255);
    for (let at = 0; at < all.length; at += 64) {
      const w = [];
      for (let i = 0; i < 80; i++) w[i] = i < 16 ? (all[at + i * 4] << 24) | (all[at + i * 4 + 1] << 16) | (all[at + i * 4 + 2] << 8) | all[at + i * 4 + 3] : turn(w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16], 1);
      let [a, b, c, d, e] = h;
      for (let i = 0; i < 80; i++) {
        const [f, k] = i < 20 ? [(b & c) | (~b & d), 0x5a827999] : i < 40 ? [b ^ c ^ d, 0x6ed9eba1] : i < 60 ? [(b & c) | (b & d) | (c & d), 0x8f1bbcdc] : [b ^ c ^ d, 0xca62c1d6];
        [e, d, c, b, a] = [d, c, turn(b, 30), a, (turn(a, 5) + f + e + k + w[i]) | 0];
      }
      [a, b, c, d, e].forEach((v, i) => { h[i] = (h[i] + v) | 0; });
    }
    return h.flatMap((v) => [v >>> 24, v >>> 16 & 255, v >>> 8 & 255, v & 255]);
  }
  /** The 20 bytes for step [t] (HMAC-SHA-1), where to read in them, and the number there. The secret is the one of the standard's own examples. */
  const SECRET = [...bytes('12345678901234567890'), ...Array(44).fill(0)];
  function work(t) {
    const inner = sha1([...SECRET.map((v) => v ^ 0x36), 0, 0, 0, 0, 0, 0, 0, t]), all = sha1([...SECRET.map((v) => v ^ 0x5c), ...inner]), at = all[19] & 15;
    return { all, at, number: ((all[at] & 127) * 2 ** 24) + all[at + 1] * 65536 + all[at + 2] * 256 + all[at + 3] };
  }
  const STEP = 30, MOST = 299, STEPS = Array.from({ length: 10 }, (_, t) => work(t));
  let phone = 48, site = 138; // what each clock shows, in seconds
  const step = (s) => Math.floor(s / STEP), late = () => step(site) - step(phone), code = (t) => String(STEPS[t].number % 1e6).padStart(6, '0');
  const LEFT = 22, W = 316, X = (s) => LEFT + s / 300 * W, MID = 160, CELL = 31.6;
  const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const svg = stage.svg(360, 322, 'A phone and a site with a clock each. Both work out twenty bytes and a code of six digits from their own clock');
  const shapes = svg.group(), hands = svg.group();
  /** The twenty bytes of one side from [y] down as boxes, with the four that are read in yellow, and the code they give. */
  function side(y, who, s, c, codeY) {
    const t = step(s), { all, at, number } = STEPS[t];
    all.forEach((b, i) => {
      const x = LEFT + (i % 10) * CELL, top = y + Math.floor(i / 10) * 22, read = i >= at && i < at + 4;
      shapes.add('rect', { x: x + 1, y: top, width: CELL - 2, height: 20, rx: 4, class: read ? 'b area plain' : 'f area plain', style: read ? 'fill-opacity:.45' : 'fill-opacity:.12' });
      // Only the four that are read and the last one show what is in them: twenty pairs of signs on each side were too much to look at.
      if (read || i === 19) shapes.add('text', { x: x + CELL / 2, y: top + 15, class: 'middle', style: `font-family:var(--mono);stroke:none;fill:var(--text);${read ? 'font-weight:600' : ''}` }, b.toString(16).padStart(2, '0'));
      if (i === 19) shapes.add('path', { d: `M${x + CELL / 2 + 1} ${top + 18.5}h8`, class: 'e heavy' });
    });
    const digits = String(number).padStart(7, '0');
    shapes.add('text', { x: LEFT, y: codeY, class: `${c} strong`, style: 'stroke:none' }, `${who} ${clock(s)}`);
    shapes.add('text', { x: 252, y: codeY, class: 'end', style: 'stroke:none;font-size:15px' }, digits.slice(0, -6));
    shapes.add('text', { x: 254, y: codeY, class: `${c} strong`, style: 'stroke:none;font-size:20px' }, `${code(t).slice(0, 3)} ${code(t).slice(3)}`);
  }
  stage.drawn(() => {
    shapes.clear();
    hands.clear();
    side(4, 'Phone', phone, 'a', 70);
    side(274, 'Site', site, 'd', 264);
    for (let t = 0; t < 10; t++) {
      const mine = t === step(phone), its = t === step(site);
      shapes.add('rect', { x: X(t * STEP) + 1, y: MID - 14, width: W / 10 - 2, height: 28, rx: 6, class: `${mine ? 'a' : its ? 'd' : 'f'} area plain`, style: mine || its ? 'fill-opacity:.5' : 'fill-opacity:.14' });
      if (mine && its) shapes.add('rect', { x: X(t * STEP) + 1, y: MID, width: W / 10 - 2, height: 14, rx: 6, class: 'd solid plain' });
    }
    for (const [s, c, y, to] of [[phone, 'a', MID - 44, MID - 14], [site, 'd', MID + 44, MID + 14]]) {
      hands.add('line', { x1: X(s), x2: X(s), y1: y, y2: to, class: `${c} heavy` });
      hands.add('circle', { cx: X(s), cy: y, r: 14, class: `${c} halo` });
      hands.add('circle', { cx: X(s), cy: y, r: 8, class: `${c} grip` });
    }
  });
  const hand = (label, y, get, put) => stage.handle({ at: () => [X(get()), y], way: 'sideways', to: (x) => put(limit(Math.round((x - LEFT) / W * 300), 0, MOST)),
    axes: [{ label, min: 0, max: MOST, step: 1, get, set: (v) => put(Math.round(v)), say: clock }] });
  hand('The phone\'s clock', MID - 44, () => phone, (v) => { phone = v; });
  hand('The site\'s clock', MID + 44, () => site, (v) => { site = v; });
  stage.numbers(() => { const n = late(); return n === 0 ? '[d:the same code]' : n === 1 ? '[b:one step old: still taken]' : n > 1 ? `[c:${n} steps old: refused]` : '[c:the phone is ahead: another code]'; });
  const free = () => !stage.held, go = (p, s) => () => { if (p !== null) phone = p; if (s !== null) site = s; stage.update(); };
  return {
    checks: { same: () => free() && late() === 0, late: () => free() && late() === 1, old: () => free() && late() > 1 },
    solve: { same: go(132, null), late: () => go(Math.min(phone, 200), Math.min(phone, 200) + 30)(), old: () => go(Math.min(phone, 200), Math.min(phone, 200) + 75)() },
  };
});
