// The messages that open an encrypted connection, with time going down. A finger moves the browser's key share into its first hello or its second message,
// and all that follows from it changes: when both sides have the key, which messages are locked, and when the first request can leave.
visual('computers-encrypted-hello', (stage) => {
  // The shares are 3^4 and 3^7 by the remainders of 17, as in the lesson "The same secret with numbers".
  const power = (b, e, n) => { let out = 1; for (let k = 0; k < e; k++) out = out * b % n; return out; };
  const MINE = power(3, 4, 17), THEIRS = power(3, 7, 17), KEY = power(THEIRS, 4, 17);
  const W = 360, H = 318, L = 30, R = 330, TOP = 34, STEP = 46, CALM = 'stroke:none;fill:var(--text)';
  let early = false, changed = false, pull = null;
  const Y = (i) => TOP + i * STEP;
  /** What is sent, one message after the other. An item is open or locked, and can have a share in it: 'a' is the browser's, 'b' the site's. */
  function messages() {
    const hello = { words: changed ? 'hello, changed' : 'hello', wide: changed ? 92 : 36, bad: changed };
    const all = early
      ? [[{ ...hello, half: 'a' }], [{ words: 'hello', wide: 36, half: 'b' }, { words: 'certificate, check', wide: 106, lock: true }], [{ words: 'check, request', wide: 90, lock: true }], [{ words: 'page', wide: 32, lock: true }]]
      : [[hello], [{ words: 'hello, certificate', wide: 104, half: 'b' }], [{ words: 'check', wide: 38, lock: true }, { words: '', wide: 0, half: 'a' }], [{ words: 'check', wide: 38, lock: true }], [{ words: 'request', wide: 48, lock: true }], [{ words: 'page', wide: 32, lock: true }]];
    // The side that gets the other's check notices that the two have not heard the same words, and ends it.
    return changed ? all.slice(0, early ? 2 : 3) : all;
  }
  const siteHas = () => (early ? 1 : 3), browserHas = () => 2;
  const wide = (p) => p.wide + 20 + (p.half ? 28 : 0) + (p.lock ? 16 : 0);
  /** Where the browser's share is when nobody holds it. */
  const place = () => (early ? [180 + (20 + 28 + (changed ? 92 : 36)) / 2 - 16, Y(0.5)] : [180 + (74 + 6 + 48) / 2 - 24, Y(2.5)]);

  const svg = stage.svg(W, H, 'Messages between a browser and a site, one below the other, and the key that both make');
  const g = svg.group();
  function half(x, y, side, r = 13) {
    g.add('circle', { cx: x, cy: y, r, class: `${side} solid plain` });
    g.add('text', { x, y: y + 5, class: 'middle on', style: 'font-size:14px' }, side === 'a' ? MINE : THEIRS);
  }
  function lock(x, y) {
    g.add('rect', { x: x - 5, y: y - 2, width: 10, height: 8, rx: 2, class: 'd solid plain' });
    g.add('path', { d: `M${x - 3} ${y - 2}v-2a3 3 0 0 1 6 0v2`, class: 'd' });
  }
  function draw() {
    if (!stage.held) pull = null;
    g.clear();
    const list = messages(), end = list.length, last = changed ? end : 6;
    for (const [x, name, has] of [[L, 'Browser', browserHas()], [R, 'Site', siteHas()]]) {
      g.add('text', { x: x === L ? 4 : W - 4, y: 16, class: x === L ? 'strong' : 'strong end' }, name);
      g.add('line', { x1: x, x2: x, y1: Y(0) - 8, y2: Y(last), class: 'f', style: 'stroke-opacity:.6' });
      if (!changed) g.add('line', { x1: x, x2: x, y1: Y(has), y2: Y(6), class: 'd', style: 'stroke-width:7;stroke-opacity:.45' });
    }
    list.forEach((parts, i) => {
      const right = i % 2 === 0, [x1, x2] = right ? [L, R] : [R, L];
      g.arrow('f').to(x1 + (right ? 5 : -5), Y(i) + 2, x2 - (right ? 5 : -5), Y(i + 1) - 2);
      let x = 180 - (parts.reduce((s, p) => s + wide(p), 0) + 6 * (parts.length - 1)) / 2;
      for (const p of parts) {
        const w = wide(p), y = Y(i + 0.5), c = p.bad ? 'c' : p.lock ? 'd' : 'f';
        g.add('rect', { x, y: y - 15, width: w, height: 30, rx: 15, style: 'fill:var(--card);stroke:none' });
        g.add('rect', { x, y: y - 15, width: w, height: 30, rx: 15, class: p.lock || p.bad ? `${c} area` : 'f' });
        if (p.lock) lock(x + 15, y);
        g.add('text', { x: x + 10 + (p.lock ? 16 : 0), y: y + 5, style: CALM }, p.words);
        if (p.half === 'b') half(x + w - 16, y, 'b');
        x += w + 6;
      }
    });
    if (!changed) {
      for (const [x, has] of [[L, browserHas()], [R, siteHas()]]) {
        g.add('path', { d: `M${x} ${Y(has)}v28m0 -7h7m-7 7h5`, class: 'd heavy' });
        g.add('circle', { cx: x, cy: Y(has), r: 13, class: 'd solid plain' });
        g.add('text', { x, y: Y(has) + 5, class: 'middle on', style: 'font-size:15px' }, KEY);
      }
      if (early) {
        g.add('text', { x: 180, y: Y(4.9), class: 'middle strong d' }, 'One trip there and back');
        g.add('text', { x: 180, y: Y(4.9) + 19, class: 'middle strong d' }, 'is saved');
      }
    } else {
      const x = early ? L : R, y = Y(end);
      g.add('circle', { cx: x, cy: y, r: 12, class: 'c solid plain' });
      g.add('path', { d: `M${x - 4} ${y - 4}l8 8m0 -8l-8 8`, style: 'stroke:var(--card);stroke-width:2.5' });
      g.add('text', { x: 180, y: y + 36, class: 'middle strong c' }, 'The check doesn\'t fit.');
      g.add('text', { x: 180, y: y + 55, class: 'middle strong c' }, 'No request is sent.');
    }
    const [x, y] = pull ?? place();
    g.add('circle', { cx: x, cy: y, r: 19, class: 'e halo', style: 'fill:var(--card)' });
    half(x, y, 'a');
  }
  stage.drawn(draw);
  const put = (v) => { early = v; };
  stage.handle({
    at: () => { const [x, y] = pull ?? place(); return [x, y]; }, way: 'upright',
    to: (x, y) => { put(y < Y(1.5)); pull = [limit(x, 60, 300), limit(y, Y(0.5), Y(2.5))]; },
    axes: [{ label: 'The browser\'s number is in its message number', min: 1, max: 2, step: 1, get: () => (early ? 1 : 2), set: (v) => { pull = null; put(v < 1.5); } }],
  });
  stage.choice({ label: 'The way', options: ['As it was sent', 'Hello changed'], get: () => Number(changed), set: (i) => { changed = i === 1; } });
  stage.numbers(() => `Can be read on the way: **${early ? 'both hellos' : 'both hellos, certificate'}** | ${changed ? 'the request never leaves' : `the request leaves after [d:${early ? '1 trip' : '2 trips'}] there and back`}`);
  return {
    checks: { early: () => early && !changed && !stage.held, changed: () => changed && !stage.held },
    solve: { early: () => { changed = false; early = true; stage.update(); }, changed: () => { changed = true; stage.update(); } },
  };
});
