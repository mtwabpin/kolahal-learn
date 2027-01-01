// A signed message: its clock can be turned, and three public keys can be laid on its signature. The signatures are worked out as real ones are (RSA), with tiny numbers.
visual('programming-safe-seal', (stage) => {
  const W = 360, H = 326, DIAL = [92, 96], R = 38, SLOT = [268, 116], HOME = (i) => [66 + i * 114, 290];
  // n and open are the public key, own the private one: a signature is print^own mod n, and its check signature^open mod n.
  const KEYS = [{ name: 'Ada', n: 187, open: 3, own: 107 }, { name: 'Ben', n: 221, open: 5, own: 77 }, { name: 'Cleo', n: 209, open: 7, own: 103 }];
  const power = (b, e, n) => { let out = 1; for (let k = 0; k < e; k++) out = out * b % n; return out; };
  /** A fingerprint of two digits for a message with hour [h]: another one for each hour. A toy, not a safe hash. */
  const print = (h) => (h * 53 + 19) % 89 + 10;
  const MAILS = [{ text: 'Match at', signer: 0, hour: 3 }, { text: 'Lend me your bike at', signer: 1, hour: 5 }];
  let mail = 0, hour = 3, key = 0, held = -1, pull = null, turned = false;
  const seal = () => { const k = KEYS[MAILS[mail].signer]; return power(print(MAILS[mail].hour), k.own, k.n); };
  const from = () => (key < 0 ? null : power(seal(), KEYS[key].open, KEYS[key].n)), fits = () => from() === print(hour);
  const tip = (h = hour) => [DIAL[0] + R * Math.sin(h / 12 * TAU), DIAL[1] - R * Math.cos(h / 12 * TAU)];
  const where = (i) => (held === i && pull ? pull : key === i ? SLOT : HOME(i));
  const svg = stage.svg(W, H, 'A message with a clock, its signature with a place for a key, and three public keys');
  const shapes = svg.group();
  function draw() {
    if (!stage.held) { held = -1; pull = null; }
    shapes.clear();
    const good = key >= 0 && fits(), c = key < 0 ? 'f' : good ? 'd' : 'c';
    // The message.
    shapes.add('rect', { x: 4, y: 4, width: 176, height: 164, rx: 16, class: 'a area', style: 'fill-opacity:.12' });
    shapes.add('text', { x: 92, y: 25, class: 'middle', style: 'fill:var(--text);font-weight:600;stroke:none' }, MAILS[mail].text);
    shapes.add('circle', { cx: DIAL[0], cy: DIAL[1], r: R, class: 'f', style: 'fill:var(--card)' });
    for (let h = 1; h <= 12; h++) { const [x, y] = tip(h); shapes.add('circle', { cx: x, cy: y, r: 1.8, class: 'f solid plain' }); }
    const [hx, hy] = tip();
    shapes.add('line', { x1: DIAL[0], y1: DIAL[1], x2: hx, y2: hy, class: 'e heavy' });
    shapes.add('circle', { cx: hx, cy: hy, r: 14, class: 'e halo' });
    shapes.add('circle', { cx: hx, cy: hy, r: 8, class: 'e grip' });
    shapes.add('text', { x: 16, y: 160, class: 'strong', style: 'stroke:none' }, `${hour}:00`);
    shapes.add('text', { x: 168, y: 160, class: 'end', style: 'stroke:none' }, 'From: Ada');
    // The signature, and the place for a key.
    shapes.add('rect', { x: 188, y: 4, width: 168, height: 164, rx: 16, class: 'b area', style: 'fill-opacity:.12' });
    shapes.add('text', { x: 272, y: 25, class: 'middle', style: 'fill:var(--text);font-weight:600;stroke:none' }, 'Signature');
    shapes.add('text', { x: 272, y: 54, class: 'middle strong b', style: 'stroke:none;font-size:22px' }, seal());
    shapes.add('rect', { x: SLOT[0] - 50, y: SLOT[1] - 22, width: 100, height: 44, rx: 22, class: 'f dashed' });
    shapes.add('text', { x: 272, y: 160, class: 'middle', style: 'stroke:none' }, 'opened with this key');
    // The two fingerprints side by side.
    shapes.add('text', { x: 92, y: 190, class: 'middle' }, 'fingerprint now');
    shapes.add('text', { x: 268, y: 190, class: 'middle' }, 'fingerprint signed');
    for (const [x, v, k] of [[92, print(hour), 'a'], [268, from() ?? '?', 'b']]) {
      shapes.add('rect', { x: x - 34, y: 197, width: 68, height: 34, rx: 10, class: `${k} area` });
      shapes.add('text', { x, y: 221, class: 'middle strong', style: 'font-size:20px;stroke:none;fill:var(--text)' }, v);
    }
    shapes.add('text', { x: 180, y: 223, class: `middle strong ${c}`, style: 'font-size:24px;stroke:none' }, key < 0 ? '?' : good ? '=' : '≠');
    shapes.add('text', { x: 180, y: 253, class: `middle strong ${c}`, style: 'stroke:none' }, key < 0 ? 'Lay a key on the signature' : good ? `${KEYS[key].name} signed exactly this` : `Not signed like this by ${KEYS[key].name}`);
    // The public keys.
    KEYS.forEach((k, i) => {
      const [x, y] = where(i), [x0, y0] = HOME(i);
      if (x !== x0 || y !== y0) shapes.add('rect', { x: x0 - 48, y: y0 - 20, width: 96, height: 40, rx: 20, class: 'f dashed', style: 'stroke-opacity:.5' });
      shapes.add('rect', { x: x - 48, y: y - 20, width: 96, height: 40, rx: 20, class: 'e bold', style: 'fill:var(--card)' });
      shapes.add('circle', { cx: x - 27, cy: y, r: 7, class: 'e bold' });
      shapes.add('text', { x: x + 8, y: y + 5, class: 'middle strong' }, k.name);
    });
  }
  stage.drawn(draw);
  const turn = (v) => { hour = (Math.round(v) + 11) % 12 + 1; if (mail === 0 && hour !== 3) turned = true; };
  stage.handle({ at: () => tip(), to: (x, y) => turn(Math.atan2(x - DIAL[0], DIAL[1] - y) / TAU * 12),
    axes: [{ label: 'Hour in the message', min: 1, max: 12, step: 1, get: () => hour, set: turn }] });
  KEYS.forEach((k, i) => stage.handle({ at: () => where(i),
    to: (x, y) => {
      [held, pull] = [i, [limit(x, 50, W - 50), limit(y, 24, 300)]];
      const near = Math.hypot(pull[0] - SLOT[0], pull[1] - SLOT[1]) < 60;
      if (near) key = i; else if (key === i) key = -1;
    },
    axes: [{ label: `${k.name}'s public key is on the signature`, min: 0, max: 1, step: 1, get: () => Number(key === i), set: (v) => { if (v > 0.5) key = i; else if (key === i) key = -1; }, say: (v) => (v ? 'yes' : 'no') }] }));
  const open = (i) => { mail = i; hour = MAILS[i].hour; key = 0; held = -1; pull = null; };
  stage.choice({ label: 'Message', options: ['Message 1', 'Message 2'], get: () => mail, set: open });
  const rest = () => !stage.held;
  return {
    checks: { changed: () => mail === 0 && rest() && key === 0 && !fits(), back: () => mail === 0 && rest() && turned && key === 0 && fits(), who: () => mail === 1 && rest() && key === 1 && fits() },
    solve: {
      changed: () => { if (mail) open(0); key = 0; turn(7); stage.update(); }, back: () => { if (mail) open(0); key = 0; turned = true; hour = 3; stage.update(); },
      who: () => { if (mail !== 1) open(1); hour = 5; key = 1; stage.update(); },
    },
    film: { who: async (film) => { await film.press('Message 2', 1); await film.move(HOME(1), SLOT); } },
  };
});
