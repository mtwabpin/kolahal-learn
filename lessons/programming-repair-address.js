// A Hamming code of 16 places with an overall check. Each of four checks watches the places whose number has a certain bit, so the checks that are odd add up to the place of the error.
visual('programming-repair-address', (stage) => {
  const W = 360, H = 268, P = 54, LEFT = 4, TOP = 4, INK = 'stroke:none;fill:var(--text);font-weight:600', CHECKS = [8, 4, 2, 1];
  let word = 0b0011010010101001, sent = null, trial = null, count = 0; // bit p of word is place p. sent: the last word without a fault. trial: the word of a button's error
  const bit = (p, w = word) => w >> p & 1, ones = (list) => list.filter((p) => bit(p)).length, ALL = Array.from({ length: 16 }, (_, p) => p);
  const watched = (c) => ALL.filter((p) => p & c), odd = (c) => ones(watched(c)) % 2 === 1, total = () => ones(ALL) % 2;
  const sum = () => CHECKS.reduce((s, c) => s + (odd(c) ? c : 0), 0), fine = () => sum() === 0 && total() === 0;
  const wrong = () => (sent === null ? [] : ALL.filter((p) => bit(p) !== bit(p, sent)));
  /** Sets the five check bits so that every check is even. */
  function encode() { for (const c of CHECKS) if (odd(c)) word ^= 1 << c; if (total()) word ^= 1; }
  function flip(p) { word ^= 1 << p; if (fine()) sent = word; }
  function begin() { [word, sent, trial] = [0b0011010010101001, null, null]; }
  const ERRORS = [[11], [6, 13], [9], [3, 10], [14], [7, 12], [5], [1, 15]];
  /** A word without a fault, and then [many] bits of it flipped. */
  function hurt(many) {
    if (sent !== null) word = sent;
    encode();
    sent = trial = word;
    count += ERRORS[count % 8].length === many ? 0 : 1;
    for (const p of ERRORS[count % 8]) word ^= 1 << p;
    count++;
  }

  const svg = stage.svg(W, H, '16 places with a bit in each, and beside them four checks with the places that each one watches'), g = svg.group(), keys = svg.group();
  const spot = (p) => [LEFT + (p % 4) * P + P / 2, TOP + Math.floor(p / 4) * P + P / 2];
  stage.drawn(() => {
    g.clear();
    const at = sum(), one = total() === 1;
    for (const p of ALL) {
      const [x, y] = spot(p), kind = p === 0 ? 'e' : CHECKS.includes(p) ? 'b' : 'a';
      g.add('rect', { x: x - 25, y: y - 25, width: 50, height: 50, rx: 10, class: `${kind} ${bit(p) ? 'area bold' : ''}` });
      g.add('text', { x: x - 20, y: y - 10, style: 'font-size:13px' }, p);
      g.add('text', { x: x + 4, y: y + 15, class: 'middle', style: `${INK};font-size:23px` }, bit(p));
      if (one && p === at && sent !== null) g.add('rect', { x: x - 25, y: y - 25, width: 50, height: 50, rx: 10, class: 'c', style: 'stroke-width:4.5' });
    }
    CHECKS.forEach((c, k) => {
      const y = TOP + 4 + k * P, bad = odd(c);
      for (const p of ALL) g.add('rect', { x: 236 + (p % 4) * 11, y: y + Math.floor(p / 4) * 11, width: 9, height: 9, rx: 2, class: p & c ? `${bad ? 'c' : 'd'} solid` : 'f', style: p & c ? null : 'stroke-opacity:.5' });
      g.add('text', { x: 292, y: y + 18, class: 'strong', style: INK }, `check ${c}`);
      g.add('text', { x: 292, y: y + 36, class: bad ? 'c strong' : 'd' }, bad ? 'odd' : 'even');
    });
    const on = CHECKS.filter(odd);
    g.add('text', { x: LEFT + 2, y: 247, class: one ? 'c strong' : 'd' }, `all 16: ${one ? 'odd' : 'even'}`);
    g.add('text', { x: W - 4, y: 247, class: `end ${on.length ? 'c strong' : 'd'}` }, on.length ? `${on.join(' + ')}${on.length > 1 ? ` = ${at}` : ''}` : 'no check is odd');
  });
  const place = (x, y) => (x > LEFT && x < LEFT + 4 * P && y > TOP && y < TOP + 4 * P ? Math.floor((x - LEFT) / P) + 4 * Math.floor((y - TOP) / P) : -1);
  stage.tap((x, y) => { const p = place(x, y); if (p >= 0) { flip(p); stage.update(); } });
  for (const p of ALL) {
    const [x, y] = spot(p);
    keys.add('rect', { x: x - 27, y: y - 27, width: P, height: P, class: 'plain', style: 'fill:transparent', role: 'button', tabindex: 0, 'aria-label': `The bit at place ${p}` })
      .addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(p); stage.update(); } });
  }
  stage.numbers(() => (sent === null ? 'The checks are not set yet' : fine() ? '[d:Nothing is wrong]' : total() ? `[c:Looks like one error, at place **${sum()}**]` : '[c:Two errors: noticed, but not where]'));
  stage.buttons([['One error', () => hurt(1)], ['Two errors', () => hurt(2)]]);
  stage.buttons([['Start again', begin]]);
  const taps = async (film, list) => { for (const p of list) await film.tap(...spot(p)); };
  const checksWrong = () => { const keep = word; encode(); const list = ALL.filter((p) => bit(p) !== bit(p, keep)); word = keep; return list; };
  return {
    checks: {
      even: () => fine(),
      mend: () => trial !== null && word === trial && fine(),
      twelve: () => wrong().length === 2 && sum() === 12 && !total(),
    },
    solve: {
      even: () => { encode(); sent = word; stage.update(); },
      mend: () => { hurt(1); for (const p of wrong()) flip(p); stage.update(); },
      twelve: () => { if (sent === null) { encode(); sent = word; } word = sent; word ^= 1 << 5 | 1 << 9; stage.update(); },
    },
    film: {
      even: (film) => taps(film, checksWrong()),
      mend: async (film) => { await film.press('One error', 0.8); await taps(film, wrong()); },
      twelve: (film) => taps(film, [...wrong(), 5, 9]),
    },
  };
});
