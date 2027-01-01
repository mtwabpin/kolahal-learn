// A receiver has no clock wire, only a clock of its own that starts anew at each edge. A finger stretches that clock: in a long row of equal bits it counts wrong, and an extra edge after five bits helps.
visual('computers-bus-when-to-look', (stage) => {
  const SENT = [0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 0], ROW = 5, MOST = 14; // most: percent
  let off = 1, extra = 0; // off: how much slower (+) or faster (−) the receiver's clock runs, in percent
  /** After five equal bits, one of the other kind is put in. places: where the extra bits are. */
  function stuffed(bits) {
    const out = [], places = [];
    let run = 0;
    for (const b of bits) {
      run = out.length && out.at(-1) === b ? run + 1 : 1;
      out.push(b);
      if (run === ROW) { places.push(out.length); out.push(1 - b); run = 1; }
    }
    return { bits: out, places };
  }
  /** The same rule backward: what follows five equal bits is thrown away. */
  function cleaned(bits) {
    const out = [];
    let run = 0, last = null, skip = false;
    for (const b of bits) {
      run = b === last ? run + 1 : 1;
      last = b;
      if (skip) { skip = false; continue; }
      out.push(b);
      if (run === ROW) skip = true;
    }
    return out;
  }
  const wire = () => (extra ? stuffed(SENT) : { bits: SENT, places: [] });
  /** When the receiver looks: half a beat after each edge, then once in each beat of its own, until the next edge. */
  function looks(bits) {
    const out = [], beat = 1 + off / 100;
    for (let i = 0; i < bits.length;) {
      let n = 1;
      while (bits[i + n] === bits[i]) n++;
      for (let k = 0; (k + 0.5) * beat < n; k++) out.push({ t: i + (k + 0.5) * beat, bit: bits[i] });
      i += n;
    }
    return out;
  }
  const got = () => { const all = looks(wire().bits).map((l) => l.bit); return extra ? cleaned(all) : all; }, right = () => got().join('') === SENT.join('');

  const W = 360, H = 306, X0 = 22, CELL = 19, X = (t) => X0 + t * CELL, HIGH = 44, LOW = 84, RULER = 236, BEATS = 15;
  const svg = stage.svg(W, H, 'A signal with the moments at which the receiver looks, the bits sent and read, and the receiver\'s clock beside the sender\'s'), g = svg.group();
  stage.drawn(() => {
    g.clear();
    const { bits, places } = wire(), seen = looks(bits), ok = right();
    g.add('text', { x: 8, y: 18, class: 'strong' }, 'On the wire');
    for (const p of places) g.add('rect', { x: X(p), y: HIGH - 8, width: CELL, height: LOW - HIGH + 16, rx: 3, class: 'b area plain' });
    const y = (b) => (b ? HIGH : LOW);
    let d = `M6 ${HIGH}H${X0}V${y(bits[0])}`;
    bits.forEach((b, i) => { d += `H${X(i + 1)}V${y(bits[i + 1] ?? 1)}`; });
    g.add('path', { d: `${d}H354`, class: 'a bold', style: 'fill:none' });
    for (const s of seen) {
      g.add('path', { d: `M${X(s.t)} ${y(s.bit)}V104`, class: 'e', style: 'stroke-opacity:.6' });
      g.add('circle', { cx: X(s.t), cy: y(s.bit), r: 3.6, class: 'e solid plain' });
      g.add('text', { x: X(s.t), y: 119, class: 'e middle' }, s.bit);
    }
    g.add('text', { x: 8, y: 150, class: 'a strong' }, 'sent');
    g.add('text', { x: 8, y: 174, class: `${ok ? 'e' : 'c'} strong` }, 'read');
    SENT.forEach((b, i) => g.add('text', { x: 58 + i * 17, y: 150, class: 'middle' }, b));
    got().forEach((b, i) => g.add('text', { x: 58 + i * 17, y: 174, class: `middle ${b === SENT[i] ? '' : 'c strong'}` }, b));
    g.add('text', { x: 8, y: 207, class: ok ? 'd strong' : 'c strong' }, ok ? 'The same bits' : got().length === SENT.length ? 'Not the same bits' : `${got().length} bits read, ${SENT.length} sent`);
    const end = (1 + off / 100) * BEATS, ticks = (top, size, k, c) => { let p = `M${X0} ${top}H${X(BEATS * k)}`; for (let i = 0; i <= BEATS; i++) p += `M${X(i * k)} ${top}v${size}`; g.add('path', { d: p, class: `${c}`, style: 'fill:none' }); };
    ticks(RULER, -9, 1, 'a');
    ticks(RULER + 6, 9, 1 + off / 100, 'e');
    g.add('path', { d: `M${X(end)} ${RULER + 6}V${RULER + 34}`, class: 'e bold' });
    g.add('circle', { cx: X(end), cy: RULER + 40, r: 14, class: 'e halo' });
    g.add('circle', { cx: X(end), cy: RULER + 40, r: 8, class: 'e grip' });
    g.add('text', { x: X0, y: RULER + 36, class: 'e' }, 'the receiver\'s own clock');
  });
  stage.numbers(() => `The receiver's clock is ${off ? `[e:${Math.abs(off)}% ${off > 0 ? 'slow' : 'fast'}]` : '[e:exact]'}`);
  const set = (v) => { off = limit(Math.round(v), -MOST, MOST); };
  stage.handle({ at: () => [X(BEATS * (1 + off / 100)), RULER + 40], to: (x) => set(((x - X0) / (BEATS * CELL) - 1) * 100), way: 'sideways', axes: [{ label: 'The receiver\'s clock', min: -MOST, max: MOST, step: 1, get: () => off, set, say: (v) => `${say(Math.abs(v))}% ${v < 0 ? 'fast' : 'slow'}` }] });
  stage.choice({ label: 'Bits on the wire', options: ['As they are', 'With extra bits'], get: () => extra, set: (v) => { extra = v; } });
  const go = (o, e) => () => { [off, extra] = [o, e]; stage.update(); };
  return {
    checks: { lost: () => !stage.held && !extra && !right(), mended: () => !stage.held && extra === 1 && right() && (off < -4.7 || off > 5.2), limit: () => !stage.held && extra === 1 && !right() },
    solve: { lost: go(7, 0), mended: go(7, 1), limit: go(13, 1) },
  };
});
