// Light through polarizing filters: each lets through the part of the swing that lies along its own direction. The filters are turned at their rims.
visual('engineering-physics-filters', (stage) => {
  const W = 360, H = 268, Y = 92, R = 38, RIM = 50, XS = [76, 172, 268], BAR = [166, 226], DEG = Math.PI / 180;
  // The directions, in degrees from upright. The first filter stays as it is, and the middle one can be taken out.
  let middle = 30, last = 20, three = false;
  const angles = () => [0, three ? middle : null, last];
  /** The light after the lamp and after each filter, as a part of the lamp's: a half by the first, then cos² of the angle between two. */
  function light() {
    const out = [1, 0.5];
    let before = 0;
    for (const a of angles().slice(1)) { out.push(a === null ? out.at(-1) : out.at(-1) * Math.cos((a - before) * DEG) ** 2); before = a ?? before; }
    return out;
  }
  const svg = stage.svg(W, H, 'Light goes from left to right through polarizing filters, seen from the front. Below is how much is left after each');
  const places = [0, ...XS, W - 8], beams = [0, 1, 2, 3].map((i) => svg.add('rect', { x: places[i], y: Y - 11, width: places[i + 1] - places[i], height: 22, class: 'b solid plain' }));
  // The lamp's light swings in all directions.
  for (let a = 0; a < 180; a += 45) svg.add('line', { x1: 20 - 14 * Math.sin(a * DEG), y1: Y - 14 * Math.cos(a * DEG), x2: 20 + 14 * Math.sin(a * DEG), y2: Y + 14 * Math.cos(a * DEG), class: 'a bold' });
  const filters = XS.map((x, i) => {
    const all = svg.group(), disk = all.group();
    disk.add('circle', { cx: 0, cy: 0, r: R, class: 'f', style: 'fill:var(--card)' });
    let d = '';
    for (let k = -30; k <= 30; k += 10) { const h = Math.sqrt(R * R - k * k); d += `M${k} ${round(-h, 1)}V${round(h, 1)}`; }
    disk.add('circle', { cx: 0, cy: 0, r: R, class: 'f area' });
    disk.add('path', { d, class: 'f', style: 'stroke-width:1' });
    const into = all.add('path', { class: 'a dashed bold' }), out = all.add('path', { class: 'a heavy' });
    const grip = i ? [all.add('circle', { r: 8, class: 'e grip' }), all.add('circle', { r: 14, class: 'e halo' })] : [];
    return { x, all, disk, into, out, grip };
  });
  const empty = svg.add('circle', { cx: XS[1], cy: Y, r: R, class: 'f dashed' });
  const bars = [20, ...XS].map((x) => {
    const box = svg.add('rect', { x: x - 13, y: BAR[0], width: 26, height: BAR[1] - BAR[0], rx: 4, class: 'f', style: 'stroke-width:1' });
    return { box, bar: svg.add('rect', { x: x - 13, width: 26, rx: 4, class: 'b solid plain' }), text: svg.add('text', { x, y: BAR[1] + 18, class: 'b strong middle' }) };
  });
  svg.add('text', { x: XS[2] + 24, y: BAR[1] + 18 }, 'is left');

  /** A swing of some length in a direction, both ways from the middle of a filter. */
  const swing = (x, a, l) => { const [p, q] = [l * Math.sin(a * DEG), l * Math.cos(a * DEG)]; return l < 1 ? '' : `M${round(x - p, 1)} ${round(Y + q, 1)}L${round(x + p, 1)} ${round(Y - q, 1)}`; };
  stage.drawn(() => {
    const left = light(), list = angles();
    beams.forEach((b, i) => svg.set(b, { style: `fill-opacity:${round(0.75 * left[i], 3)}` }));
    let before = 0, length = R - 6;
    filters.forEach((f, i) => {
      const a = list[i];
      svg.show(f.all, a !== null);
      if (a === null) return;
      f.disk.root.setAttribute('transform', `translate(${f.x} ${Y}) rotate(${a})`);
      svg.set(f.into, { d: i ? swing(f.x, before, length) : '' });
      if (i) length *= Math.abs(Math.cos((a - before) * DEG));
      svg.set(f.out, { d: swing(f.x, a, length) });
      before = a;
      for (const e of f.grip) svg.set(e, { cx: f.x + RIM * Math.sin(a * DEG), cy: Y - RIM * Math.cos(a * DEG) });
    });
    svg.show(empty, !three);
    bars.forEach(({ box, bar, text }, i) => {
      const h = (BAR[1] - BAR[0]) * left[i];
      svg.set(bar, { y: BAR[1] - h, height: h });
      svg.show(text, i !== 2 || three);
      svg.show(bar, i !== 2 || three);
      svg.show(box, i !== 2 || three);
      svg.set(text, {}, `${say(100 * left[i], 1)}%`);
    });
  });
  stage.numbers(() => (three ? `Turned by: **0°** | **${say(middle, 0)}°** | **${say(last, 0)}°**` : `Turned by: **0°** | **${say(last, 0)}°**`));
  const turned = (i, x, y) => limit(Math.round(Math.atan2(Math.max(0, x - XS[i]), Y - y) / DEG), 0, 180);
  const handle = (i, label, get, set) => stage.handle({
    at: () => [XS[i] + RIM * Math.sin(get() * DEG), Y - RIM * Math.cos(get() * DEG)], to: (x, y) => set(turned(i, x, y)),
    axes: [{ label, min: 0, max: 180, step: 1, get, set }],
  });
  const own = handle(1, 'The direction of the middle filter in degrees', () => middle, (a) => { middle = a; });
  handle(2, 'The direction of the last filter in degrees', () => last, (a) => { last = a; });
  const put = (on) => { three = on; own.show(on); };
  stage.choice({ label: 'How many filters', options: ['Two filters', 'A third between'], get: () => Number(three), set: (i) => put(i === 1) });
  put(false);
  const at = (a, b) => Math.abs(a - b) <= 2, slant = (a) => at(a, 45) || at(a, 135);
  return {
    checks: {
      half: () => !stage.held && !three && slant(last),
      dark: () => !stage.held && !three && at(last, 90),
      third: () => !stage.held && three && at(last, 90) && slant(middle),
    },
    solve: {
      half: () => { put(false); last = 45; stage.update(); },
      dark: () => { put(false); last = 90; stage.update(); },
      third: () => { put(true); [middle, last] = [45, 90]; stage.update(); },
    },
  };
});
