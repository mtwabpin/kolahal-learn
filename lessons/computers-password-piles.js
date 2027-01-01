// A stolen list of 24 people, each as a point at a place that follows from the stored value. Equal passwords have equal values, so they lie in one pile. A finger pulls the salt longer, and the piles fall apart.
visual('computers-password-piles', (stage) => {
  /** SHA-256 of a text of plain letters, as 32 bytes (FIPS 180-4). The constants are worked out from the first primes, as the standard says. */
  const PRIMES = [], root = (v, n) => ((v ** (1 / n) % 1) * 2 ** 32) | 0;
  for (let k = 2; PRIMES.length < 64; k++) if (PRIMES.every((p) => k % p)) PRIMES.push(k);
  const K = PRIMES.map((p) => root(p, 3)), START = PRIMES.slice(0, 8).map((p) => root(p, 2)), turn = (x, n) => (x >>> n) | (x << (32 - n));
  function sha256(text) {
    const all = [...text].map((c) => c.charCodeAt(0)), bits = all.length * 8, h = [...START];
    all.push(128);
    while (all.length % 64 !== 56) all.push(0);
    all.push(0, 0, 0, 0, bits >>> 24 & 255, bits >>> 16 & 255, bits >>> 8 & 255, bits & 255);
    for (let at = 0; at < all.length; at += 64) {
      const w = [];
      for (let i = 0; i < 64; i++) {
        w[i] = i < 16 ? (all[at + i * 4] << 24) | (all[at + i * 4 + 1] << 16) | (all[at + i * 4 + 2] << 8) | all[at + i * 4 + 3]
          : (w[i - 16] + (turn(w[i - 15], 7) ^ turn(w[i - 15], 18) ^ (w[i - 15] >>> 3)) + w[i - 7] + (turn(w[i - 2], 17) ^ turn(w[i - 2], 19) ^ (w[i - 2] >>> 10))) | 0;
      }
      let [a, b, c, d, e, f, g, o] = h;
      for (let i = 0; i < 64; i++) {
        const one = (o + (turn(e, 6) ^ turn(e, 11) ^ turn(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0, two = ((turn(a, 2) ^ turn(a, 13) ^ turn(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
        [o, g, f, e, d, c, b, a] = [g, f, e, (d + one) | 0, c, b, a, (one + two) | 0];
      }
      [a, b, c, d, e, f, g, o].forEach((v, i) => { h[i] = (h[i] + v) | 0; });
    }
    return h.flatMap((v) => [v >>> 24, v >>> 16 & 255, v >>> 8 & 255, v & 255]);
  }

  // Which password each of the 24 has: seven have the first one, four the second, and so on. What they are doesn't matter.
  const HAS = [0, 5, 1, 0, 2, 6, 0, 3, 1, 7, 0, 2, 8, 0, 1, 9, 3, 0, 10, 2, 1, 11, 0, 12], MOST = 32;
  const SALTS = HAS.map((_, i) => sha256(`person ${i}`).slice(0, 4).map((b) => b.toString(2).padStart(8, '0')).join(''));
  const COLS = 17, ROWS = 8, CELL = 20, LEFT = 10, TOP = 28, BOX = 9.8, STRIP = 18;
  let bits = 0, marked = 1, finger = null, list = [], known = -1;
  /** The stored values for the salt's length now, and a place for each: from its first two bytes, or the next free place if another value has that one. */
  function work() {
    if (known === bits) return;
    known = bits;
    const taken = new Map();
    list = HAS.map((p, i) => {
      const bytes = sha256(`${SALTS[i].slice(0, bits)}/password ${p}`), value = bytes.map((b) => b.toString(16).padStart(2, '0')).join('');
      let slot = (bytes[0] * 256 + bytes[1]) % (COLS * ROWS);
      while (taken.has(slot) && taken.get(slot) !== value) slot = (slot + 1) % (COLS * ROWS);
      taken.set(slot, value);
      return { value, slot, x: LEFT + (slot % COLS + 0.5) * CELL, y: TOP + 6 + (Math.floor(slot / COLS) + 0.5) * CELL };
    });
    for (const one of list) one.pile = list.filter((o) => o.value === one.value).length;
  }
  const largest = () => Math.max(...list.map((o) => o.pile));

  const svg = stage.svg(360, 314, 'Twenty-four people of a stolen list, placed by what the site has stored for each, and a strip with the salt');
  const title = svg.add('text', { x: LEFT, y: 17 }); svg.add('text', { x: 350, y: 17, class: 'end' }, '24 people');
  svg.add('rect', { x: LEFT, y: TOP, width: 340, height: ROWS * CELL + 12, rx: 12, class: 'f area plain', style: 'fill-opacity:.12' });
  const field = svg.group(), ring = svg.add('circle', { class: 'e heavy' });
  svg.add('text', { x: LEFT, y: 220 }, 'The ringed one in the list:');
  const stored = svg.add('text', { x: LEFT, y: 240, class: 'e strong', style: 'font-family:var(--mono);font-size:14px;stroke:none' });
  const name = svg.add('text', { x: LEFT, y: 268, class: 'b strong', style: 'stroke:none' });
  const strip = svg.group(), halo = svg.add('circle', { cy: 293, r: 14, class: 'b halo' }), grip = svg.add('circle', { cy: 293, r: 8, class: 'b grip' });

  stage.drawn(() => {
    if (!stage.held) finger = null; // let go, the ring lies on its person
    work();
    const me = list[marked], seen = new Set();
    svg.set(title, {}, 'Placed by their stored value');
    field.clear();
    for (const o of list) {
      if (seen.has(o.slot)) continue;
      seen.add(o.slot);
      field.add('circle', { cx: o.x, cy: o.y, r: o.pile > 1 ? 9.5 : 6, class: o.pile > 1 ? 'c solid plain' : 'a solid plain' });
      if (o.pile > 1) field.add('text', { x: o.x, y: o.y + 4.5, class: 'middle on' }, o.pile);
    }
    const [x, y] = finger ?? [me.x, me.y];
    svg.set(ring, { cx: x, cy: y, r: 14.5 });
    svg.set(stored, {}, `${me.value.slice(0, 32).replace(/(.{4})/g, '$1 ').trim()}…`);
    svg.set(name, {}, bits ? `Its salt: ${bits} random bit${bits === 1 ? '' : 's'}` : 'No salt');
    strip.clear();
    for (let i = 0; i < MOST; i++) {
      const on = i < bits;
      strip.add('rect', { x: STRIP + i * BOX + 0.7, y: 284, width: BOX - 1.4, height: 18, rx: 2, class: on ? `b plain ${SALTS[marked][i] === '1' ? 'solid' : 'area'}` : 'f area plain', style: on ? null : 'fill-opacity:.15' });
    }
    for (const c of [halo, grip]) svg.set(c, { cx: STRIP + bits * BOX });
  });
  const pick = (x, y) => { let far = Infinity; list.forEach((o, i) => { const d = Math.hypot(o.x - x, o.y - y); if (d < far - 0.01) { far = d; marked = i; } }); };
  stage.handle({
    at: () => finger ?? [list[marked].x, list[marked].y], to: (x, y) => { finger = [limit(x, 16, 344), limit(y, 36, 194)]; pick(...finger); },
    axes: [{ label: 'The ringed person', min: 1, max: 24, step: 1, get: () => marked + 1, set: (v) => { finger = null; marked = Math.round(v) - 1; }, say: (v) => `person ${v}, in a pile of ${list[marked].pile}` }],
  });
  stage.handle({ at: () => [STRIP + bits * BOX, 293], way: 'sideways', to: (x) => { bits = limit(Math.round((x - STRIP) / BOX), 0, MOST); },
    axes: [{ label: 'Length of the salt in bits', min: 0, max: MOST, step: 1, get: () => bits, set: (v) => { bits = Math.round(v); } }] });
  stage.numbers(() => {
    const n = largest();
    return `${n > 1 ? `[c:largest pile]: **${n}**` : 'nobody shares a value'} | tables for all salts: **${String(2 ** bits).replace(/\B(?=(\d{3})+$)/g, ' ')}**`;
  });
  const free = () => !stage.held, salt = (n) => () => { bits = n; finger = null; stage.update(); };
  return {
    checks: { pile: () => free() && bits === 0 && list[marked].pile === 7, alone: () => free() && largest() === 1, long: () => free() && bits === MOST },
    solve: { pile: () => { bits = 0; marked = 0; finger = null; stage.update(); }, alone: salt(12), long: salt(MOST) },
    film: { pile: async (film) => { await film.move([list[marked].x, list[marked].y], [list[0].x, list[0].y], 1.2); } },
  };
});
