// Two devices, each with a ticket that is only a number, and the site's list, which says whose number it is. A finger brings a ticket to the site, and strikes lines from the list.
visual('computers-signin-list', (stage) => {
  const MORE = [26417, 91533, 48206, 15794, 60382]; // the numbers that come next, picked at random beforehand
  const NAMES = ['phone', 'laptop'], HOME = [[96, 42], [96, 112]], DESK = [272, 80];
  const tickets = [58210, 73091]; // what each device holds
  const list = [{ number: 58210, who: 'Ada', on: 0 }, { number: 73091, who: 'Ada', on: 1 }, { number: 34618, who: 'Ben', on: 2 }];
  const struck = [false, false, false];
  let next = 0, desk = null, held = null, spot = [0, 0]; // desk: whose ticket lies at the site
  const known = (i) => list.some((l, k) => !struck[k] && l.number === tickets[i]);
  const words = (n) => String(n).replace(/(\d\d)(\d{3})/, '$1 $2');

  const svg = stage.svg(360, 318, 'On the left a phone and a laptop, each with a ticket. On the right the site. Below, the list that the site keeps');
  const devices = NAMES.map((name, i) => {
    const y = HOME[i][1];
    svg.add('path', { d: i ? `M14 ${y - 16}h32v22h-32zM8 ${y + 10}h44` : `M20 ${y - 20}h20v34h-20zM27 ${y + 9}h6`, class: 'f bold' });
    svg.add('text', { x: 30, y: y + 28, class: 'middle' }, name);
    return svg.add('rect', { x: HOME[i][0] - 32, y: y - 15, width: 84, height: 30, rx: 8, class: 'f dashed' });
  });
  const house = svg.add('rect', { x: 200, y: 10, width: 152, height: 134, rx: 16, class: 'f area' });
  svg.add('text', { x: 276, y: 32, class: 'middle strong', style: 'stroke:none' }, 'the site');
  const place = svg.add('rect', { x: DESK[0] - 32, y: DESK[1] - 15, width: 84, height: 30, rx: 8, class: 'f dashed' }), says = svg.add('text', { x: 276, y: 126, class: 'middle strong' });
  svg.add('text', { x: 8, y: 166 }, 'the list that the site keeps');
  const rows = list.map((_, i) => {
    const y = 174 + i * 48, g = svg.group(), box = g.add('rect', { x: 8, y, width: 344, height: 42, rx: 10 }), number = g.add('text', { x: 22, y: y + 27, style: 'font-family:var(--mono);stroke:none' }), who = g.add('text', { x: 108, y: y + 27, class: 'strong', style: 'stroke:none' }), what = g.add('text', { x: 340, y: y + 26, class: 'end', style: 'stroke:none' });
    const line = g.add('path', { d: `M20 ${y + 21}H180`, class: 'c bold' });
    if (i < 2) {
      Object.entries({ tabindex: 0, role: 'button' }).forEach(([k, v]) => g.root.setAttribute(k, v));
      g.root.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); strike(i); } });
    }
    return { g, box, number, who, what, line };
  });
  const cards = NAMES.map(() => ({ box: svg.add('rect', { width: 84, height: 30, rx: 8 }), face: svg.add('rect', { width: 84, height: 30, rx: 8, class: 'a area bold' }), number: svg.add('text', { class: 'a strong', style: 'stroke:none' }), halo: svg.add('circle', { r: 14, class: 'a halo' }), grip: svg.add('circle', { r: 8, class: 'a grip' }) }));
  /** Takes a line off the list. On a line that is off already, the person signs in again there, and the site gives a new number. */
  function strike(i) {
    if (struck[i]) { tickets[i] = list[i].number = MORE[next++ % MORE.length]; struck[i] = false; if (desk === i) desk = null; } else struck[i] = true;
    stage.update();
  }
  stage.tap((_, y) => { const i = Math.floor((y - 171) / 48); if (i === 0 || i === 1) strike(i); });
  const at = (i) => (held === i ? spot : desk === i ? DESK : HOME[i]);
  stage.drawn(() => {
    if (!stage.held && held !== null) { if (spot[0] > 190) desk = held; else if (desk === held) desk = null; held = null; }
    const good = desk !== null && known(desk), c = desk === null ? 'f' : good ? 'd' : 'c';
    svg.set(house, { class: `${c} area${desk === null ? '' : ' bold'}` });
    svg.set(says, { class: `middle strong ${desk === null ? 'f' : c}`, style: 'stroke:none' }, desk === null ? 'bring a ticket' : good ? 'Hello, Ada' : 'Please sign in');
    svg.show(place, desk === null);
    NAMES.forEach((_, i) => {
      const [x, y] = at(i), k = cards[i];
      svg.set(k.box, { x: x - 32, y: y - 15, style: 'fill:var(--card);stroke:none' }); svg.set(k.face, { x: x - 32, y: y - 15 });
      svg.set(k.number, { x: x - 14 + 2, y: y + 5, style: 'stroke:none;font-size:14px' }, words(tickets[i]));
      for (const e of [k.halo, k.grip]) svg.set(e, { cx: x - 32, cy: y });
    });
    rows.forEach((r, i) => {
      const hit = desk !== null && !struck[i] && tickets[desk] === list[i].number;
      svg.set(r.box, { class: struck[i] ? 'f dashed' : hit ? 'd area bold' : 'f area plain' });
      svg.set(r.number, { class: struck[i] ? 'f' : 'a' }, words(list[i].number));
      svg.set(r.who, { class: `strong ${struck[i] ? 'f' : ''}` }, `${list[i].who}, ${['phone', 'laptop', 'tablet'][i]}`);
      svg.set(r.what, { class: `end ${i === 2 ? 'f' : 'e'}` }, i === 2 ? '' : struck[i] ? 'sign in again' : 'sign out');
      svg.show(r.line, struck[i]);
      if (i < 2) r.g.root.setAttribute('aria-label', `${NAMES[i]}: ${struck[i] ? 'sign in again' : 'sign out'}`);
    });
  });
  NAMES.forEach((name, i) => stage.handle({
    at: () => { const [x, y] = at(i); return [x - 32, y]; }, to: (x, y) => { if (held !== i) for (const e of Object.values(cards[i])) e.parentNode.append(e); held = i; spot = [limit(x + 32, 40, 300), limit(y, 20, 150)]; },
    axes: [{ label: `Ticket of the ${name}: 0 at home, 1 at the site`, min: 0, max: 1, step: 1, get: () => Number(desk === i), set: (v) => { desk = v ? i : desk === i ? null : desk; } }],
  }));
  const put = (d, lost) => () => { desk = d; if (struck[1] !== lost) { if (lost) struck[1] = true; else strike(1); } struck[0] = false; stage.update(); }, free = () => !stage.held;
  return {
    checks: {
      phone: () => free() && desk === 0 && known(0), laptop: () => free() && desk === 1 && struck[1],
      still: () => free() && desk === 0 && known(0) && struck[1],
    },
    solve: { phone: put(0, false), laptop: put(1, true), still: put(0, true) },
    film: {
      laptop: async (f) => { if (!struck[1]) { await f.tap(290, 243); await f.wait(0.7); } await f.set(1, 1); await f.wait(0.8); },
      still: async (f) => { await f.tap(290, 243); await f.wait(1); },
    },
  };
});
