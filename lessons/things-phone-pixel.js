// One pixel of a screen, taken apart into its layers: an LCD with a lamp behind it, or an OLED that is its own lamp. A finger opens its three colors.
visual('things-phone-pixel', (stage) => {
  const LEAK = 0.001; // how bright the black of an LCD is, as a part of its white: a contrast of 1000 to 1, as common panels have
  const NAMES = ['red', 'green', 'blue'], CLASS = ['c', 'd', 'a'];
  let oled = false;
  const pull = [1, 0.6, 0.3]; // how far each color is open, as light: 0 to 1
  /** How far the rods have to turn for this much light, in degrees: between crossed filters they let sin²(2θ) through. */
  const turned = (v) => Math.asin(Math.sqrt(v)) / 2 * 360 / TAU;
  const out = (k) => (oled ? pull[k] : LEAK + (1 - LEAK) * pull[k]), total = () => (out(0) + out(1) + out(2)) / 3;
  const light = (k, v) => `rgb(${[0, 1, 2].map((i) => (i === k ? 255 : 40)).join(' ')} / ${round(v, 3)})`;

  const W = 360, H = 326, CX = 128, HALF = 118, DEEP = 12, LEAN = 9, CELL = (k) => CX + (k - 1) * 76;
  const svg = stage.svg(W, H, 'One pixel of a screen in layers, one over the other, with three beams of light, and the color that an eye sees');
  const sheet = (y, more) => ({ d: `M${CX - HALF - LEAN} ${y + DEEP}H${CX + HALF - LEAN}L${CX + HALF + LEAN} ${y - DEEP}H${CX - HALF + LEAN}Z`, ...more });
  // A dark room behind it all, so that light can be seen in every theme.
  svg.add('rect', { x: 0, y: 0, width: W, height: H, rx: 14, style: 'fill:#08080c;stroke:none' });
  const pale = 'fill:#d8d8e4;stroke:none', LINE = 'fill:none;stroke:#b9b9c8;stroke-width:1.5';
  const beam = (g, k, from, to, wide = 17) => g.add('path', { d: `M${CELL(k) - wide - 6} ${from}V${to}H${CELL(k) + wide - 6}V${from}Z`, style: 'stroke:none' });
  const paint = (e, v) => { e.style.fill = v; };

  const lcd = svg.group(), Y = { lamp: 300, one: 246, rods: 184, two: 122, color: 76 };
  lcd.add('path', sheet(Y.lamp, { style: 'fill:#fff;stroke:#fff;stroke-width:3' }));
  const white = [0, 1, 2].map((k) => beam(lcd, k, Y.lamp, Y.one));
  lcd.add('path', sheet(Y.one, { style: 'fill:rgb(120 120 150 / .35);stroke:#b9b9c8' }));
  lcd.add('path', { style: LINE, d: [-6, 0, 6].map((d) => `M${CX - HALF - d * LEAN / DEEP + 6} ${Y.one + d}H${CX + HALF - d * LEAN / DEEP - 6}`).join('') });
  const half = [0, 1, 2].map((k) => beam(lcd, k, Y.one, Y.rods));
  lcd.add('path', sheet(Y.rods, { style: 'fill:rgb(120 120 150 / .18);stroke:#b9b9c8' }));
  const through = [0, 1, 2].map((k) => beam(lcd, k, Y.rods, Y.two));
  lcd.add('path', sheet(Y.two, { style: 'fill:rgb(120 120 150 / .35);stroke:#b9b9c8' }));
  lcd.add('path', { style: LINE, d: Array.from({ length: 16 }, (_, i) => `M${CX - HALF - LEAN + 12 + i * 15} ${Y.two + DEEP}l${2 * LEAN} ${-2 * DEEP}`).join('') });
  const sorted = [0, 1, 2].map((k) => beam(lcd, k, Y.two, Y.color));
  lcd.add('path', sheet(Y.color, { style: 'fill:rgb(120 120 150 / .12);stroke:#b9b9c8' }));
  [0, 1, 2].forEach((k) => lcd.add('path', { d: `M${CELL(k) - 34 - LEAN} ${Y.color + DEEP - 1}h68l${2 * LEAN - 2} ${-2 * DEEP + 2}h-68Z`, style: `fill:${light(k, 0.55)};stroke:none` }));
  const rods = [0, 1, 2].map((k) => lcd.add('path', { style: 'fill:none;stroke:#fff;stroke-width:4;stroke-linecap:round' }));

  const own = svg.group();
  own.add('path', sheet(Y.one, { style: 'fill:rgb(120 120 150 / .25);stroke:#b9b9c8' }));
  own.add('path', { style: LINE, d: [0, 1, 2].map((k) => `M${CELL(k) - 6} ${Y.one - 2}V${Y.rods + 6}`).join('') });
  own.add('path', sheet(Y.rods, { style: 'fill:rgb(120 120 150 / .18);stroke:#b9b9c8' }));
  const glow = [0, 1, 2].map((k) => own.add('path', { d: `M${CELL(k) - 32 - LEAN} ${Y.rods + DEEP - 1}h56l${2 * LEAN - 2} ${-2 * DEEP + 2}h-56Z`, style: 'stroke:#77778a' }));

  const last = [0, 1, 2].map((k) => beam(svg, k, 1, 2));
  // What an eye sees from far away: the three are one color then.
  const PX = 272, PY = 30;
  svg.add('text', { x: PX + 40, y: 20, class: 'middle', style: pale }, 'from afar');
  svg.add('rect', { x: PX, y: PY, width: 80, height: 80, style: 'fill:#000;stroke:#55556a' });
  const seen = svg.add('rect', { x: PX + 12, y: PY + 12, width: 56, height: 56, style: 'stroke:none' });
  const words = [['lamp', Y.lamp], ['filter', Y.one], ['crystals', Y.rods], ['filter', Y.two]].map(([t, y]) => lcd.add('text', { x: 262, y: y + 5, style: pale }, t));
  words.push(own.add('text', { x: 262, y: Y.one + 5, style: pale }, 'switches'), own.add('text', { x: 262, y: Y.rods + 5, style: pale }, 'light layer'));
  const tracks = [0, 1, 2].map((k) => svg.add('path', { d: `M${CELL(k) + 24} ${Y.rods + 20}v-40`, class: CLASS[k], style: 'stroke-width:5;stroke-opacity:.45' }));
  const grips = [0, 1, 2].map((k) => [svg.add('circle', { r: 14, class: `${CLASS[k]} halo` }), svg.add('circle', { r: 8, class: `${CLASS[k]} grip` })]);
  const at = (k) => [CELL(k) + 24, Y.rods + 20 - pull[k] * 40];

  function draw() {
    svg.show(lcd, !oled); svg.show(own, oled);
    for (let k = 0; k < 3; k++) {
      const v = out(k), faint = Math.max(v, 0.07); // a thousandth can't be seen in a drawing
      paint(white[k], 'rgb(255 255 255 / .75)'); paint(half[k], 'rgb(255 255 255 / .42)');
      paint(through[k], `rgb(255 255 255 / ${round(0.42, 3)})`); paint(sorted[k], `rgb(255 255 255 / ${round(0.42 * faint, 3)})`);
      const a = turned(pull[k]) / 360 * TAU, dx = 9 * (Math.cos(a) + Math.sin(a) * 0.5), dy = -9 * Math.sin(a) * 0.75, x = CELL(k) - 8;
      svg.set(rods[k], { d: [[-17, 4], [-1, 5], [-9, -5], [7, -4]].map(([p, q]) => `M${round(x + p - dx)} ${round(Y.rods + q - dy)}l${round(2 * dx)} ${round(2 * dy)}`).join('') });
      paint(glow[k], light(k, pull[k] * 0.95));
      svg.set(last[k], { d: `M${CELL(k) - 23} ${oled ? Y.rods - 6 : Y.color - 4}V14H${CELL(k) + 11}V${oled ? Y.rods - 6 : Y.color - 4}Z` });
      paint(last[k], light(k, (oled ? v : faint) * 0.6));
      for (const e of grips[k]) svg.set(e, { cx: at(k)[0], cy: at(k)[1] });
      svg.set(tracks[k], { class: CLASS[k] });
    }
    // Screens give light by a power of the number, so that equal steps look equal. What leaks through is drawn 20 times as strong.
    const c = [0, 1, 2].map((k) => Math.round(255 * Math.min(1, oled ? pull[k] : pull[k] + 20 * LEAK) ** (1 / 2.2)));
    paint(seen, `rgb(${c.join(' ')})`);
  }
  const set = (k) => (v) => { pull[k] = limit(snap(v, 0.1), 0, 1); };
  stage.drawn(draw);
  [0, 1, 2].forEach((k) => stage.handle({ at: () => at(k), way: 'upright', to: (_, y) => set(k)((Y.rods + 20 - y) / 40),
    axes: [{ label: `Light in ${NAMES[k]}`, min: 0, max: 1, step: 0.1, get: () => pull[k], set: set(k), say: (v) => `${Math.round(v * 100)}%` }] }));
  stage.numbers(() => `${oled ? 'No lamp behind' : 'Lamp behind: 100%'} | Comes out: ${total() === 0 ? '0%' : `${say(total() * 100, total() < 0.01 ? 1 : 0)}%`} of white`);
  stage.choice({ label: 'Kind of screen', options: ['LCD', 'OLED'], get: () => (oled ? 1 : 0), set: (v) => { oled = v === 1; } });
  const dark = () => pull.every((v) => v === 0), put = (o, ...v) => () => { oled = o; v.forEach((n, k) => { pull[k] = n; }); stage.update(); };
  return {
    checks: { yellow: () => pull[0] >= 0.9 && pull[1] >= 0.9 && pull[2] === 0, dark: () => !oled && dark(), off: () => oled && dark() },
    solve: { yellow: put(false, 1, 1, 0), dark: put(false, 0, 0, 0), off: put(true, 0, 0, 0) },
  };
});
