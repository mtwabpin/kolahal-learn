// A firewall's list of rules and five packets. Each packet goes down the list and stops at the first rule that fits it. A finger pulls the rules into another order.
visual('computers-firewall-order', (stage) => {
  const PACKETS = [
    { name: 'you, remote login', from: 'you', to: 'login', want: true },
    { name: 'a reader, web page', from: 'reader', to: 'web', want: true },
    { name: 'a stranger, remote login', from: 'stranger', to: 'login', want: false },
    { name: '198.51.100.7, web page', from: 'blocked', to: 'web', want: false },
    { name: 'a stranger, database', from: 'stranger', to: 'database', want: false },
  ];
  const RULES = [
    { lines: ['Block', 'everything'], lets: false, fits: () => true },
    { lines: ['Block remote login', 'from everywhere'], lets: false, fits: (p) => p.to === 'login' },
    { lines: ['Allow remote login', 'from your address'], lets: true, fits: (p) => p.to === 'login' && p.from === 'you' },
    { lines: ['Allow web pages', 'to everyone'], lets: true, fits: (p) => p.to === 'web' },
    { lines: ['Block all from', '198.51.100.*'], lets: false, fits: (p) => p.from === 'blocked' },
  ];
  let order = [0, 1, 2, 3, 4], held = -1, pull = 0;
  /** The place in the list where a packet stops. One rule fits everything, so there always is one. */
  const stop = (p) => order.findIndex((r) => RULES[r].fits(p)), passes = (p) => RULES[order[stop(p)]].lets;

  const W = 360, H = 318, TOP = 28, EACH = 58, HIGH = 50, GRIP = 26, LANE = (k) => 240 + k * 26, CALM = 'stroke:none;fill:var(--text)';
  const Y = (place) => TOP + place * EACH + HIGH / 2, rowOf = (r) => order.indexOf(r), at = (r) => (held === r ? pull : Y(rowOf(r)));
  const svg = stage.svg(W, H, 'Five rules, one below the other, and five packets that run down beside them, each as far as the first rule that fits');
  const g = svg.group();
  function draw() {
    if (!stage.held) held = -1;
    g.clear();
    PACKETS.forEach((p, k) => {
      const s = stop(p), y = Y(s), c = passes(p) ? 'd' : 'c', x = LANE(k);
      g.add('text', { x, y: 16, class: 'middle strong' }, k + 1);
      g.add('line', { x1: x, x2: x, y1: 22, y2: y, class: `${c} bold` });
      for (let i = 0; i < s; i++) g.add('circle', { cx: x, cy: Y(i), r: 3, class: `${c} solid plain` });
      g.add('circle', { cx: x, cy: y, r: 10.5, class: `${c} solid plain` });
      g.add('path', { d: passes(p) ? `M${x - 4.5} ${y}l3.2 3.5l6 -7` : `M${x - 3.5} ${y - 3.5}l7 7m0 -7l-7 7`, style: 'stroke:var(--card);stroke-width:2.2' });
    });
    for (const r of [...order.filter((i) => i !== held), ...(held >= 0 ? [held] : [])]) {
      const rule = RULES[r], y = at(r), c = rule.lets ? 'd' : 'c';
      g.add('rect', { x: 4, y: y - HIGH / 2, width: 212, height: HIGH, rx: 14, style: 'fill:var(--card);stroke:none' });
      g.add('rect', { x: 4, y: y - HIGH / 2, width: 212, height: HIGH, rx: 14, class: `${c} area${held === r ? ' bold' : ''}`, style: 'fill-opacity:.16' });
      for (const d of [-5, 0, 5]) g.add('line', { x1: GRIP - 8, x2: GRIP + 8, y1: y + d, y2: y + d, class: 'e bold' });
      rule.lines.forEach((t, i) => g.add('text', { x: 50, y: y - 4 + i * 18, style: `${CALM};font-weight:${i ? 400 : 600}` }, t));
    }
  }
  stage.drawn(draw);
  const move = (r, place) => { order = order.filter((i) => i !== r); order.splice(limit(Math.round(place), 0, 4), 0, r); };
  RULES.forEach((rule, r) => stage.handle({
    at: () => [GRIP, at(r)], way: 'upright',
    to: (x, y) => { held = r; pull = limit(y, Y(0), Y(4)); move(r, (pull - Y(0)) / EACH); },
    axes: [{ label: `Place of the rule: ${rule.lines.join(' ')}`, min: 1, max: 5, step: 1, get: () => rowOf(r) + 1, set: (v) => { held = -1; move(r, v - 1); } }],
  }));
  stage.numbers(() => PACKETS.map((p, k) => `**${k + 1}** ${p.name}: ${passes(p) ? '[d:gets in]' : '[c:blocked]'}`).join(' | '));
  const rest = () => !stage.held, put = (list) => () => { order = [...list]; stage.update(); };
  const pullTo = (r, place) => async (film) => { await film.move([GRIP, Y(rowOf(r))], [GRIP, Y(place)], 1.3); };
  return {
    checks: { web: () => rest() && passes(PACKETS[1]), you: () => rest() && passes(PACKETS[0]) && !passes(PACKETS[2]), all: () => rest() && PACKETS.every((p) => passes(p) === p.want) },
    solve: { web: put([1, 2, 3, 4, 0]), you: put([2, 1, 3, 4, 0]), all: put([2, 1, 4, 3, 0]) },
    film: { web: pullTo(0, 4), you: pullTo(2, 0), all: pullTo(4, 2) },
  };
});
