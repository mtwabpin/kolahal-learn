// Two switches with one cable between them, used by two networks. A finger pulls a frame along its way; in the shared cable it carries a tag with the number of its network.
visual('computers-wire-tag', (stage) => {
  const NETS = [10, 20], C = ['a', 'b'], HOSTS = [{ name: 'laptop', x: 44, side: 0 }, { name: 'TV', x: 112, side: 0 }, { name: 'camera', x: 248, side: 1 }, { name: 'printer', x: 316, side: 1 }];
  const TOP = 44, MID = 112, END = [14, 144, 216, 346], HALF = 26; // END: the ends of the two switches. HALF: how long it takes to open the frame for the tag
  const WAY = [[44, 70], [44, MID], [282, MID]], DOWN = MID - 70, LONG = DOWN + 282 - 44, CABLE = [DOWN + END[1] - 44, DOWN + END[2] - 44];
  let nets = [0, 1, 1, 0], carries = 0, p = 0; // nets: the network of each port. carries: 0 both networks, 1 only 20. p: how far along its way the frame is
  const net = () => nets[0], allowed = () => carries === 0 || net() === 1, most = () => (allowed() ? LONG : CABLE[0] - 12), arrived = () => p >= LONG - 0.5, stopped = () => !allowed() && p >= most() - 0.5;
  /** How much of the tag is in the frame, from 0 to 1. The first switch puts it in at its end, the second takes it out. */
  const tag = () => (allowed() ? Math.min(limit((p - CABLE[0] + HALF) / HALF, 0, 1), limit((CABLE[1] + HALF - p) / HALF, 0, 1)) : 0);
  /** Who has the question by now: all of the same network, those at the first switch as soon as it was there. */
  const has = (i) => i > 0 && nets[i] === net() && (HOSTS[i].side ? arrived() : p >= DOWN + 30);
  const place = () => (p < DOWN ? [44, 70 + p] : [44 + p - DOWN, MID]);

  const svg = stage.svg(360, 262, 'Two switches with two machines each, one cable between them, and the parts of a frame');
  stage.view.root.setAttribute('role', 'group');
  const shapes = svg.group(), keys = svg.group(), over = svg.group();
  HOSTS.forEach((h, i) => {
    const key = keys.add('rect', { x: h.x - 31, y: 4, width: 62, height: 60, rx: 8, role: 'button', tabindex: 0, 'aria-label': `The network of the ${h.name}`, style: 'fill:transparent;stroke:none;cursor:pointer' });
    key.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(i); stage.update(); } });
  });
  /** Another rule: a frame that couldn't be where it is now begins again at the laptop. */
  const again = () => { if (p > most()) p = 0; };
  function toggle(i) { nets[i] = 1 - nets[i]; again(); }
  function draw() {
    shapes.clear(); over.clear();
    const c = C[net()], [x, y] = place(), share = tag();
    // The cable that both use.
    for (const [k, dy] of [[0, -5], [1, 5]]) {
      const open = carries === 0 || k === 1;
      shapes.add('path', { d: open ? `M${END[1]} ${MID + dy}H${END[2]}` : `M${END[1]} ${MID + dy}h10M${END[2]} ${MID + dy}h-10`, class: `${C[k]} heavy` });
    }
    [[END[0], END[1], 'switch 1'], [END[2], END[3], 'switch 2']].forEach(([a, b, name]) => {
      shapes.add('rect', { x: a, y: 90, width: b - a, height: 44, rx: 10, class: 'f bold', style: 'fill:var(--card)' });
      shapes.add('text', { x: (a + b) / 2, y: 152, class: 'middle' }, name);
    });
    HOSTS.forEach((h, i) => {
      const k = C[nets[i]], got = has(i);
      shapes.add('path', { d: `M${h.x} ${64}V90`, class: `${k} heavy` });
      // Inside a switch the question goes to the ports of its network only.
      if (got) shapes.add('path', { d: `M${h.side ? 236 : 44} ${MID}H${h.x}V92`, class: `${k} bold dashed` });
      shapes.add('rect', { x: h.x - 29, y: 24, width: 58, height: 34, rx: 6, class: `${k} bold`, style: 'fill:var(--card)' });
      shapes.add('rect', { x: h.x - 29, y: 24, width: 58, height: 34, rx: 6, class: `${k} area plain`, style: `fill-opacity:${got ? 0.45 : 0.12}` });
      shapes.add('text', { x: h.x, y: 46, class: `middle strong ${k}`, style: 'stroke:none' }, NETS[nets[i]]);
      shapes.add('path', { d: `M${h.x - 10} 64h20`, class: `${k} bold` });
      shapes.add('text', { x: h.x, y: 16, class: `middle ${got ? 'd strong' : ''}` }, got ? 'hears it' : h.name);
    });
    // The frame.
    const wide = 26 + 14 * share;
    over.add('circle', { cx: x, cy: y, r: 22, class: 'e halo' });
    over.add('rect', { x: x - wide / 2, y: y - 10, width: wide, height: 20, rx: 5, class: 'e solid', style: 'stroke:var(--card);stroke-width:2' });
    if (share > 0.6) { over.add('rect', { x: x - 11, y: y - 7, width: 22, height: 14, rx: 3, class: `${c} solid plain` }); over.add('text', { x, y: y + 5, class: 'middle on' }, NETS[net()]); }
    else over.add('path', { d: `M${x - 9} ${y - 5}l9 7l9 -7`, style: 'stroke:var(--card);stroke-width:2' });
    // What it is made of. The tag opens a gap between the sender and the kind.
    const parts = [['to', 'all', 52, '6'], ['from', 'laptop', 56, '6'], ['tag', `${NETS[net()]}`, 52 * share, '4'], ['type', '', 38, '2'], ['content', 'the question', 96, '46 to 1500'], ['check', '', 50, '4']];
    let at = 180 - parts.reduce((s, q) => s + q[2], 0) / 2;
    for (const [name, what, w, bytes] of parts) {
      const tags = name === 'tag';
      if (w > 1) {
        over.add('rect', { x: at, y: 184, width: w, height: 44, class: `${tags ? c : 'e'} ${tags ? 'area bold' : 'bold'}`, style: tags ? '' : 'fill:none' });
        if (!tags || share > 0.85) {
          over.add('text', { x: at + w / 2, y: 177, class: `middle ${tags ? c : ''}` }, bytes);
          over.add('text', { x: at + w / 2, y: what ? 202 : 211, class: `middle ${tags ? c : 'e'}`, style: 'stroke:none' }, name);
          if (what) over.add('text', { x: at + w / 2, y: 220, class: `middle ${tags ? `strong ${c}` : ''}`, style: 'stroke:none' }, what);
        }
      }
      at += w;
    }
    over.add('text', { x: 180, y: 250, class: 'middle' }, 'the frame, with the bytes of each part');
  }
  stage.drawn(draw);
  const go = (v) => { p = limit(v, 0, most()); if (p > most() - 8) p = most(); };
  stage.handle({
    at: place,
    to: (x, y) => go(x > 62 || p > DOWN + 18 ? Math.max(DOWN, DOWN + x - 44) : y >= MID - 4 ? DOWN + Math.max(0, x - 44) : y - 70),
    axes: [{ label: 'How far the frame is on its way, in percent', min: 0, max: 100, step: 2, get: () => Math.round(p / LONG * 100), set: (v) => go(v / 100 * LONG), say: (v) => `${v}%${tag() > 0.5 ? ', with a tag' : ''}` }],
  });
  stage.tap((x, y) => { const i = HOSTS.findIndex((h) => Math.abs(h.x - x) < 32 && y < 66); if (i >= 0) { toggle(i); stage.update(); } });
  stage.numbers(() => {
    const list = HOSTS.filter((_, i) => has(i)).map((h) => h.name), k = C[net()];
    return `${stopped() ? `[c:The cable doesn't carry ${NETS[net()]}]` : tag() > 0.5 ? `In the cable: [${k}:tag ${NETS[net()]}], 4 bytes longer` : 'No tag in the frame'} | heard by: ${list.join(', ') || 'nobody yet'}`;
  });
  stage.choice({ label: 'What the shared cable carries', options: ['Cable: 10 and 20', 'Cable: only 20'], get: () => carries, set: (v) => { carries = v; again(); } });
  const put = (n, k) => () => { nets = n; carries = k; p = most(); stage.update(); };
  const drag = async (film, to = most()) => { if (p < DOWN) await film.move(place(), WAY[1], 0.5, (x, y) => go(y - 70)); await film.move(place(), [44 + to - DOWN, MID], 1.8, (x) => go(DOWN + x - 44)); await film.wait(0.9); };
  return {
    checks: { cable: () => !stage.held && tag() === 1, over: () => arrived() && nets[3] === net(), tv: () => arrived() && nets[1] === net() && nets[0] === 0, only: () => stopped() },
    solve: { cable: () => { nets = [0, 1, 1, 0]; carries = 0; p = (CABLE[0] + CABLE[1]) / 2; stage.update(); }, over: put([0, 1, 1, 0], 0), tv: put([0, 0, 1, 0], 0), only: put([0, 0, 1, 0], 1) },
    film: {
      cable: (film) => drag(film, (CABLE[0] + CABLE[1]) / 2),
      over: (film) => drag(film),
      tv: async (film) => { await film.tap(HOSTS[1].x, 42); await film.wait(1); },
      only: async (film) => { await film.press('Cable: only 20', 0.5); p = 0; stage.update(); await drag(film); },
    },
  };
});
