// Is a destination in my own network? The bits before the cut are compared, in both addresses. A finger pulls the goal along a street of addresses, 192.168.16.0 to 192.168.23.255.
visual('computers-addresses-next-door', (stage) => {
  const YOU = 20 * 256 + 34, FROM = 16 * 256, COUNT = 2048, CUTS = [24, 22]; // an address is its last 16 bits here. The 16 before are 192.168 for all
  let goal = 17 * 256 + 80, cut = 0;
  const name = (a) => `192.168.${Math.floor(a / 256)}.${a % 256}`;
  /** The network an address is in: all bits after the cut are 0. This is the AND with the mask, as RFC 1122 has it. */
  const mask = () => 0xffff & ~(2 ** (32 - CUTS[cut]) - 1), net = (a) => a & mask(), near = () => net(goal) === net(YOU);
  const bit = (a, i) => (a >> (15 - i)) & 1, kept = () => CUTS[cut] - 16;
  /** The first and the last address of each network of 256 aren't for devices, so they are left out, and yours is taken. */
  const free = (a, way) => { let b = a; while (b % 256 === 0 || b % 256 === 255 || b === YOU) b += way; return b; };

  const W = 360, H = 318, L = 16, R = 344, X = (a) => L + (a - FROM) / COUNT * (R - L), BITS = 92, WIDE = 16.4, STREET = 256;
  const svg = stage.svg(W, H, 'Your laptop, a switch and a router, both addresses in bits, and a street of addresses with the destination on it');
  const shapes = svg.group();
  const screen = (x, y, c) => { shapes.add('rect', { x: x - 15, y: y - 11, width: 30, height: 20, rx: 3, class: `${c} bold`, style: 'fill:var(--card)' }); shapes.add('path', { d: `M${x - 19} ${y + 13}h38`, class: `${c} heavy` }); };
  const station = (x, y, text, on) => { shapes.add('rect', { x: x - 27, y: y - 13, width: 54, height: 26, rx: 8, class: on ? 'e bold' : 'f', style: 'fill:var(--card)' }); shapes.add('text', { x, y: y + 5, class: 'middle', style: 'stroke:none' }, text); };
  function draw() {
    shapes.clear();
    const here = near(), c = here ? 'd' : 'c';
    // The way of the packet.
    shapes.add('rect', { x: 4, y: 2, width: 232, height: 112, rx: 14, class: 'a area plain', style: 'fill-opacity:.13' });
    shapes.add('text', { x: 12, y: 18, class: 'a' }, 'your network');
    const other = here ? [204, 94] : [322, 46];
    shapes.add('path', { d: 'M34 46H204M116 46V94H204M204 46H322', class: 'f', style: 'stroke-opacity:.5' });
    shapes.add('path', { d: here ? 'M34 46H116V94H204' : 'M34 46H322', class: 'e heavy' });
    screen(30, 46, 'a');
    station(116, 46, 'switch', true);
    station(204, 46, 'router', !here);
    screen(...other, 'b');
    if (here) shapes.add('text', { x: 322, y: 51, class: 'middle' }, 'others'); else screen(204, 94, 'f');
    shapes.add('text', { x: 30, y: 78, class: 'a middle' }, 'you');
    shapes.add('text', { x: here ? 200 : 322, y: 78, class: 'b middle' }, 'destination');
    shapes.add('text', { x: 244, y: 106, class: `${c} strong` }, here ? 'straight there' : 'to the router');
    // Both addresses in bits. Those before the cut are compared.
    const line = L + kept() * WIDE + 24;
    [[YOU, 142, 'a', 'you'], [goal, 192, 'b', 'destination']].forEach(([a, y, color, who]) => {
      shapes.add('text', { x: L, y, class: color }, `${who}, ${name(a)}`);
      for (let i = 0; i < 16; i++) {
        const x = L + 24 + i * WIDE + (i > 7 ? 4 : 0) + WIDE / 2, wrong = i < kept() && bit(goal, i) !== bit(YOU, i);
        if (wrong) shapes.add('rect', { x: x - 7.5, y: y + 6, width: 15, height: 21, rx: 3, class: 'c area bold' });
        shapes.add('text', { x, y: y + 22, class: 'middle', style: `stroke:none;font-family:var(--mono);font-size:16px;fill:var(--${i < kept() ? 'text' : 'muted'});${i < kept() ? 'font-weight:700' : 'fill-opacity:.75'}` }, bit(a, i));
      }
      shapes.add('text', { x: L, y: y + 22, style: 'stroke:none' }, '…');
    });
    const at = line + (kept() >= 8 ? 2 : 0);
    shapes.add('path', { d: `M${at} 148V177M${at} 198V218`, class: 'e bold' });
    shapes.add('text', { x: 350, y: 142, class: 'end e' }, `cut after ${CUTS[cut]} bits`);
    // The street of addresses, and the networks on it.
    const size = mask() === 0xff00 ? 256 : 1024;
    for (let n = 0; n < 8; n++) {
      const a = FROM + n * 256;
      shapes.add('text', { x: X(a + 128), y: STREET + 54, class: 'middle' }, `.${16 + n}.`);
      shapes.add('line', { x1: X(a), x2: X(a), y1: STREET + 14, y2: STREET + 38, class: 'grid' });
    }
    for (let a = FROM; a < FROM + COUNT; a += size) shapes.add('rect', { x: X(a) + 1.5, y: STREET + 14, width: X(a + size) - X(a) - 3, height: 24, rx: 6, class: net(YOU) === a ? 'a area bold' : 'f' });
    shapes.add('circle', { cx: X(YOU), cy: STREET + 26, r: 5, class: 'a dot' });
    shapes.add('path', { d: `M${X(goal)} ${STREET - 6}V${STREET + 30}`, class: 'b bold' });
    shapes.add('circle', { cx: X(goal), cy: STREET - 12, r: 14, class: 'b halo' });
    shapes.add('circle', { cx: X(goal), cy: STREET - 12, r: 8, class: 'b grip' });
  }
  stage.drawn(draw);
  const setGoal = (v) => { const a = limit(Math.round(v), FROM + 1, FROM + COUNT - 2); goal = free(a, a >= goal ? 1 : -1); };
  /** One unit of the drawing is six addresses, so a finger comes to the edge of a network from beside it. */
  const atEdge = (v) => { const edge = Math.round(v / 256) * 256; return Math.abs(v - edge) < 22 ? edge + (v < edge ? -2 : 1) : v; };
  stage.handle({ at: () => [X(goal), STREET - 12], way: 'sideways', to: (x) => { goal = free(limit(Math.round(atEdge(FROM + (x - L) / (R - L) * COUNT)), FROM + 1, FROM + COUNT - 2), 1); },
    axes: [{ label: 'The address of the destination', min: FROM + 1, max: FROM + COUNT - 2, step: 1, get: () => goal, set: setGoal, say: name }] });
  stage.numbers(() => `Your network: [a:${name(net(YOU))}/${CUTS[cut]}] | the destination's, by your cut: [${near() ? 'a' : 'c'}:${name(net(goal))}/${CUTS[cut]}]`);
  stage.choice({ label: 'Where the cut is', options: CUTS.map((n) => `Cut /${n}`), get: () => cut, set: (v) => { cut = v; } });
  const put = (g, k) => () => { [goal, cut] = [g, k]; stage.update(); };
  const PAST = 21 * 256 + 1;
  return {
    checks: { inside: () => !stage.held && near(), past: () => !stage.held && goal >> 8 === 21 && cut === 0, wider: () => !stage.held && goal >> 8 === 21 && cut === 1 },
    solve: { inside: put(20 * 256 + 150, 0), past: put(PAST, 0), wider: put(PAST, 1) },
  };
});
