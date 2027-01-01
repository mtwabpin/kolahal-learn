// Four things that a device sends, each through a tunnel or beside it, and the two who can read where they go. A finger pulls each from one way to the other.
visual('computers-tunnel-beside', (stage) => {
  const NAMES = ['news', 'names', 'office', 'printer'], [NEWS, LOOKUP, OFFICE, PRINTER] = [0, 1, 2, 3];
  const inside = [false, false, true, false];
  let held = -1, pull = 0;
  /** Who reads where a thing goes: whoever carries it out into the internet. The printer beside the tunnel stays in the own network. */
  const tunnelReads = () => NAMES.filter((_, i) => inside[i]), providerReads = () => NAMES.filter((_, i) => !inside[i] && i !== PRINTER);

  const W = 360, H = 236, WAY = [66, 176], X = (i) => 35 + i * 62, RIGHT = 262, CALM = 'stroke:none;fill:var(--text)';
  const at = (i) => (held === i ? pull : WAY[inside[i] ? 0 : 1]);
  const svg = stage.svg(W, H, 'A tunnel and the ordinary way below it, four things to send, and at the end of each way who reads along');
  svg.add('rect', { x: 2, y: WAY[0] - 32, width: 258, height: 64, rx: 20, class: 'b area bold', style: 'fill-opacity:.14' });
  svg.add('text', { x: 14, y: 22, class: 'strong b' }, 'through the tunnel');
  for (const y of [WAY[1] - 32, WAY[1] + 32]) svg.add('line', { x1: 4, x2: 258, y1: y, y2: y, class: 'f dashed bold' });
  svg.add('text', { x: 14, y: 132, class: 'strong' }, 'beside it');
  const g = svg.group();
  function reader(y, name, color, list) {
    g.add('rect', { x: RIGHT, y: y - 50, width: W - RIGHT - 2, height: 100, rx: 12, class: `${color} area`, style: 'fill-opacity:.14' });
    g.add('text', { x: RIGHT + 10, y: y - 32, style: `${CALM};font-weight:600` }, name);
    (list.length ? list : ['reads nothing']).forEach((t, i) => g.add('text', { x: RIGHT + 10, y: y - 13 + i * 17, style: list.length ? `${CALM};fill:var(--bad);font-weight:600` : 'stroke:none' }, t));
  }
  function draw() {
    if (!stage.held) held = -1;
    g.clear();
    reader(WAY[0], 'tunnel\'s end', 'b', tunnelReads());
    reader(WAY[1], 'provider', 'f', providerReads());
    for (const i of [0, 1, 2, 3].filter((k) => k !== held).concat(held >= 0 ? held : [])) {
      const x = X(i), y = at(i), lost = (i === OFFICE && !inside[i]) || (i === PRINTER && inside[i]);
      g.add('rect', { x: x - 28, y: y - 19, width: 56, height: 38, rx: 19, class: `${lost ? 'c' : 'e'} bold`, style: 'fill:var(--card)' });
      g.add('text', { x, y: y + 5, class: 'middle', style: `${CALM};font-weight:600` }, NAMES[i]);
    }
  }
  stage.drawn(draw);
  NAMES.forEach((name, i) => stage.handle({
    at: () => [X(i), at(i)], way: 'upright',
    to: (x, y) => { [held, pull] = [i, limit(y, 30, 212)]; inside[i] = pull < (WAY[0] + WAY[1]) / 2; },
    axes: [{ label: `${name} through the tunnel`, min: 0, max: 1, step: 1, get: () => Number(inside[i]), set: (v) => { held = -1; inside[i] = v > 0.5; }, say: (v) => (v ? 'yes' : 'no') }],
  }));
  const good = (on, yes, no) => (on ? `[d:${yes}]` : `[c:${no}]`);
  stage.numbers(() => `office: ${good(inside[OFFICE], 'answers', 'can\'t be reached')} | printer: ${good(!inside[PRINTER], 'prints', 'can\'t be found')} | the news sees **${inside[NEWS] ? 'the tunnel\'s end' : 'your address'}**`);
  const rest = () => !stage.held, put = (...list) => () => { list.forEach((v, i) => { inside[i] = v; }); stage.update(); };
  return {
    checks: { news: () => rest() && inside[NEWS], nothing: () => rest() && !providerReads().length && !inside[PRINTER], split: () => rest() && inside[OFFICE] && !inside[NEWS] && !inside[LOOKUP] && !inside[PRINTER] },
    solve: { news: put(true, false, true, false), nothing: put(true, true, true, false), split: put(false, false, true, false) },
  };
});
