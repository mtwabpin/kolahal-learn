// A page whose picture comes late. A finger pulls the time on, puts the picture at another place in the page, or lets the page name its size beforehand.
visual('computers-browser-jump', (stage) => {
  const COMES = 1.2, END = 2, PIC = 42, GAP = 6, LEFT = 96, WIDE = 196, TOP = 14;
  const BLOCKS = [{ name: 'title', tall: 20 }, { name: 'text', tall: 42 }, { name: 'Delete', tall: 42 }, { name: 'Keep', tall: 42 }], SLOTS = [0, 2, 4]; // before which block the picture stands
  let t = 0, slot = 0, given = false, seen = false; // seen: the page was looked at before the picture came, with its size given
  /** The top of each block and of the picture: one under the other, as a browser does it. Without a size, a picture that isn't there yet has no height. */
  function layout(time = t) {
    const room = given || time >= COMES, out = {};
    let y = TOP + 8;
    BLOCKS.forEach((b, i) => { if (SLOTS[slot] === i) { out.picture = y; if (room) y += PIC + GAP; } out[b.name] = y; y += b.tall + GAP; });
    if (SLOTS[slot] === BLOCKS.length) { out.picture = y; if (room) y += PIC + GAP; }
    return { ...out, room, end: y };
  }
  const moved = () => layout().Keep - layout(0).Keep;
  const H = 316, svg = stage.svg(360, H, 'A page with a title, a text and two buttons. Below it the time, from opening the page to two seconds later');
  svg.add('rect', { x: LEFT - 8, y: TOP - 8, width: WIDE + 16, height: 244, rx: 14, class: 'f bold' });
  const title = svg.add('path', { class: 'f heavy', style: 'stroke-width:12' }), text = svg.add('path', { class: 'f', style: 'stroke-width:5;stroke-opacity:.6' });
  const button = (name, c) => [svg.add('rect', { x: LEFT, width: WIDE, height: 42, rx: 21, class: `${c} area bold` }), svg.add('text', { x: LEFT + 62, class: `middle strong ${c}`, style: 'stroke:none' }, name)];
  const buttons = { Delete: button('Delete', 'c'), Keep: button('Keep', 'd') };
  const picture = svg.add('rect', { x: LEFT, width: WIDE, height: PIC, rx: 8 }), hill = svg.add('path', { class: 'b bold' }), here = svg.add('path', { class: 'b bold' });
  const finger = svg.group();
  finger.add('circle', { cx: 0, cy: 0, r: 13, class: 'a area bold' });
  finger.add('path', { d: 'M14 4L46 16', class: 'a', style: 'stroke-width:16;stroke-opacity:.35' });
  const X = (s) => 30 + s / END * 300, LINE = 282;
  svg.add('path', { d: `M${X(0)} ${LINE}H${X(END)}`, class: 'axis' });
  svg.add('path', { d: `M${X(COMES)} ${LINE - 16}V${LINE + 8}`, class: 'b bold' });
  svg.add('text', { x: X(COMES), y: LINE + 28, class: 'b middle' }, 'picture comes');
  svg.add('text', { x: X(0) - 8, y: LINE + 28 }, 'opened');
  svg.add('text', { x: X(END) + 10, y: LINE + 28, class: 'end' }, '2 s');
  const rings = ['b', 'e'].map((c) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]);
  const side = svg.add('text', { x: 44, class: 'b middle' }, 'picture'), at = () => [44, limit(layout(0).picture + (slot === 2 ? 14 : 8), 30, 230)];
  stage.drawn(() => {
    const l = layout(), there = t >= COMES;
    svg.set(title, { d: `M${LEFT + 8} ${l.title + 10}h110` });
    svg.set(text, { d: [0, 1, 2].map((i) => `M${LEFT + 4} ${l.text + 7 + i * 14}h${[184, 176, 120][i]}`).join('') });
    for (const [name, [box, word]] of Object.entries(buttons)) { svg.set(box, { y: l[name] }); svg.set(word, { y: l[name] + 26 }); }
    svg.show(picture, l.room); svg.show(hill, there); svg.show(here, !l.room);
    svg.set(picture, { y: l.picture, class: there ? 'b area bold' : 'b dashed' });
    svg.set(hill, { d: `M${LEFT + 12} ${l.picture + PIC - 7}l40 -24l26 16l30 -20l60 28` });
    svg.set(here, { d: `M${LEFT - 2} ${l.picture - 3}H${LEFT + WIDE + 2}`, style: 'stroke-dasharray:2 6' });
    finger.root.setAttribute('transform', `translate(${LEFT + 150} ${layout(0).Keep + 21})`);
    const [x, y] = at();
    for (const c of rings[0]) svg.set(c, { cx: x, cy: y });
    svg.set(side, { y: y + 32 });
    for (const c of rings[1]) svg.set(c, { cx: X(t), cy: LINE });
  });
  const look = () => { if (given && slot < 2 && t < COMES) seen = true; if (!given || slot === 2) seen = false; };
  const time = (v) => { t = limit(round(Math.round(v / 0.05) * 0.05, 2), 0, END); look(); };
  const setSlot = (i) => { slot = limit(Math.round(i), 0, 2); look(); };
  // The three places, in the height of the drawing where a finger finds them.
  stage.handle({ at, way: 'upright', to: (_, y) => setSlot(y < 62 ? 0 : y < 155 ? 1 : 2), axes: [{ label: 'Place of the picture', min: 0, max: 2, step: 1, get: () => slot, set: setSlot, say: (v) => ['at the top', 'above the buttons', 'at the bottom'][v] }] });
  stage.handle({ at: () => [X(t), LINE], way: 'sideways', to: (x) => time((x - 30) / 300 * END), axes: [{ label: 'Time in seconds', min: 0, max: END, step: 0.05, get: () => t, set: time }] });
  stage.numbers(() => `${t.toFixed(2)} s | the buttons moved by [c:${moved()} px]`);
  stage.choice({ label: 'Size of the picture', options: ['Size not given', 'Size given'], get: () => Number(given), set: (i) => { given = i === 1; look(); } });
  const put = (s, g) => () => { slot = s; given = g; t = 1.5; seen = g; stage.update(); };
  return {
    checks: {
      jump: () => !stage.held && !given && t >= COMES && moved() > 0, low: () => !stage.held && !given && t >= COMES && slot === 2,
      room: () => !stage.held && given && slot < 2 && seen && t >= COMES,
    },
    solve: { jump: put(0, false), low: put(2, false), room: put(0, true) },
    film: { room: async (f) => { await f.set(0, 0); await f.press('Size given', 0.4); await f.set(1, 0.3); await f.wait(0.5); await f.set(1, 1.5); await f.wait(0.6); } },
    test: { layout, moved },
  };
});
