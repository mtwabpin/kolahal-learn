// Three things that send a message to the club's site: a form on its own page, a form on another site's page, and a link there. A finger sends each of them off, and the browser adds Ada's ticket to it or not.
visual('computers-signin-letters', (stage) => {
  const SEND = [{ y: 58, form: true, own: true }, { y: 156, form: true, own: false }, { y: 220, form: false, own: false }], HOME = 128, EDGE = 204, DESK = 262;
  let rule = 0, held = null, spot = [0, 0], came = null; // came: what reached the site last, and what it did
  /** Whether the browser puts the ticket on it: with SameSite=Lax not for a form from another site, but for a link that opens a page. */
  const ticket = (i, r = rule) => r !== 1 || SEND[i].own || !SEND[i].form;
  const number = (i) => SEND[i].own; // only the club's own page knows the number that the club put into its form
  const taken = (i, r = rule) => ticket(i, r) && (r !== 2 || !SEND[i].form || number(i));
  const svg = stage.svg(360, 268, 'On the left two pages in Ada\'s browser, on the right the site of her club. Messages go from left to right');
  const text = (x, y, c, words = '', style = null) => svg.add('text', { x, y, class: c, style }, words);
  const page = (y, tall, name, c) => { svg.add('rect', { x: 6, y, width: 150, height: tall, rx: 12, class: `${c} area` }); text(18, y + 22, `strong ${c}`, name, 'stroke:none'); };
  page(4, 84, 'club.example', 'a'); page(102, 154, 'other.example', 'b');
  text(18, 62, '', 'form: new', 'stroke:none'); text(18, 78, '', 'address', 'stroke:none');
  text(18, 156, '', 'form: new', 'stroke:none'); text(18, 172, '', 'address', 'stroke:none');
  text(18, 225, '', 'link: read', 'stroke:none'); text(18, 241, '', 'the news', 'stroke:none');
  svg.add('path', { d: `M${EDGE} 24V256`, class: 'f dashed bold' });
  text(164, 14, '', 'out of the browser');
  const desk = svg.add('rect', { x: 236, y: 92, width: 118, height: 150, rx: 16 });
  text(295, 86, 'middle strong', 'the club\'s site');
  const lines = [114, 142, 170, 204, 224].map((y, i) => text(295, y, `middle${i > 2 ? ' strong' : ''}`));
  const letters = SEND.map((s, i) => { const c = s.own ? 'a' : 'b', g = svg.group(); return { g, halo: g.add('circle', { r: 16, class: `${c} halo` }), box: g.add('rect', { x: -13, y: -9, width: 26, height: 18, rx: 3, class: `${c} solid`, style: 'stroke:var(--card);stroke-width:2' }), flap: g.add('path', { d: 'M-11 -7L0 2L11 -7', style: 'stroke:var(--card);stroke-width:2' }), badge: g.add('circle', { cx: 13, cy: -11, r: 7, class: 'd solid', style: 'stroke:var(--card);stroke-width:2' }) }; });
  const where = (i) => (held === i ? spot : [HOME, SEND[i].y]);
  stage.drawn(() => {
    if (!stage.held && held !== null) { if (spot[0] > EDGE + 14) came = held; held = null; }
    letters.forEach((l, i) => { const [x, y] = where(i); l.g.root.setAttribute('transform', `translate(${round(x, 1)} ${round(y, 1)})`); svg.show(l.badge, x > EDGE && ticket(i)); });
    const ok = came !== null && taken(came), bad = ok && SEND[came].form && !SEND[came].own, c = came === null ? 'f' : ok && !bad ? 'd' : bad ? 'c' : 'e';
    svg.set(desk, { class: `${c} area bold` });
    const write = came === null ? ['waits for', 'a message', '', '', ''] : [
      SEND[came].form ? 'a form came' : 'a link came', ticket(came) ? 'ticket: Ada' : 'ticket: none', rule === 2 && SEND[came].form ? `number: ${number(came) ? 'right' : 'missing'}` : '',
      ...(!ok ? ['refused', ''] : SEND[came].form ? ['address', 'changed'] : ['shows Ada', 'the news']),
    ];
    lines.forEach((e, i) => svg.set(e, { class: `middle${i > 2 || i === 1 ? ' strong' : ''} ${i > 2 ? c : i === 1 && came !== null ? (ticket(came) ? 'd' : 'f') : ''}`, style: 'stroke:none' }, write[i]));
  });
  SEND.forEach((s, i) => stage.handle({ at: () => where(i), to: (x, y) => { held = i; spot = [limit(x, 20, 330), limit(y, 20, 250)]; }, axes: [{ label: `${s.form ? 'Form' : 'Link'} on ${s.own ? 'club' : 'other'}.example: 1 sends it`, min: 0, max: 1, step: 1, get: () => 0, set: (v) => { if (v) came = i; } }] }));
  stage.choice({ label: 'Protection', options: ['No protection', 'SameSite=Lax', 'Secret number'], get: () => rule, set: (i) => { rule = i; came = null; } });
  const put = (r, i) => () => { rule = r; came = i; stage.update(); }, free = () => !stage.held;
  // The film lets the letter be seen on its way.
  const fly = (r, name, i) => async (f) => {
    if (name) await f.press(name, 0.5);
    const from = [HOME, SEND[i].y];
    await f.move(from, [DESK + 30, 170], 1.5, (x, y) => { stage.held = true; held = i; spot = [x, y]; stage.update(); });
    stage.held = false; stage.update();
    await f.wait(1);
  };
  return {
    checks: { own: () => free() && rule === 0 && came === 0, other: () => free() && rule === 0 && came === 1, stop: () => free() && rule > 0 && came === 1, link: () => free() && rule === 1 && came === 2 },
    solve: { own: put(0, 0), other: put(0, 1), stop: put(2, 1), link: put(1, 2) },
    film: { own: fly(0, '', 0), other: fly(0, '', 1), stop: fly(2, 'Secret number', 1), link: fly(1, 'SameSite=Lax', 2) },
    test: { ticket, taken },
  };
});
