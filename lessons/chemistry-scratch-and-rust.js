// Rust: a plate of iron under a coat, with a drop of water on it, cut open. A finger scratches through the coat, and
// then weeks go by. Who gives the electrons to the oxygen: the iron or the coat?
visual('chemistry-scratch-and-rust', (stage) => {
  // gives: whether the coat gives electrons more readily than iron. metal: whether electrons can go through it.
  const COATS = [
    { name: 'Paint', color: 'b', metal: false, gives: false, speed: 5 }, { name: 'Zinc', color: 'd', metal: true, gives: true, speed: 0 }, { name: 'Tin', color: 'e', metal: true, gives: false, speed: 7.5 },
  ];
  const X = 180, SURFACE = 128, THICK = 22, IRON = SURFACE + THICK, DEEP = 44;
  let coat = 0, depth = 0, weeks = 0;
  const open = () => depth > THICK, now = () => COATS[coat];
  /** How deep the hole in the iron is, and how far the zinc has gone back from the scratch. */
  const pit = () => (open() ? weeks * now().speed : 0), lost = () => (open() && now().gives ? weeks * 6 : 0);

  const svg = stage.svg(360, 278, 'A plate of iron with a coat and a drop of water on it, seen from the side');
  svg.add('rect', { x: 6, y: IRON, width: 348, height: 270 - IRON, class: 'plain', style: 'fill:var(--muted);fill-opacity:.4' });
  svg.add('text', { x: 18, y: 256, class: 'strong' }, 'iron');
  const DROP = `M22 ${SURFACE}C34 50 110 18 180 18S326 50 338 ${SURFACE}`;
  svg.add('path', { d: `${DROP}Z`, class: 'plain', style: 'fill:var(--info);fill-opacity:.17' });
  svg.add('path', { d: DROP, class: 'a' });
  svg.add('text', { x: X, y: 42, class: 'a middle' }, 'water');
  const scene = svg.group(), ways = svg.group(), heads = [svg.arrow('a bold'), svg.arrow('a bold')], over = svg.group();
  stage.drawn(() => {
    for (const g of [scene, ways, over]) g.clear();
    // floor: half of how much iron is bare. notch: half the width of the hole in its middle.
    const { name, color, gives, metal } = now(), through = open(), floor = through ? 74 + (depth - THICK) * 0.6 : 0, wide = through ? floor + 12 : depth * 2;
    const tip = SURFACE + depth, p = pit(), notch = 8 + p * 0.5;
    if (through) for (const s of [-1, 1]) scene.add('path', { d: `M${X + s * 174} ${SURFACE}H${X + s * (wide + lost())}L${X + s * (floor + lost())} ${IRON}H${X + s * 174}Z`, class: `${color} solid plain` });
    else scene.add('path', { d: `M6 ${SURFACE}H${X - wide}L${X} ${tip}L${X + wide} ${SURFACE}H354V${IRON}H6Z`, class: `${color} solid plain` });
    scene.add('text', { x: 14, y: IRON - 6, class: 'on' }, name.toLowerCase());
    // The scratch is full of water, and so is the hole that grows from it.
    const hole = `M${X - notch} ${IRON}C${X - notch} ${tip + p * 1.2} ${X + notch} ${tip + p * 1.2} ${X + notch} ${IRON}`;
    const wet = through ? `M${X - wide - lost()} ${SURFACE}L${X - floor - lost()} ${IRON}H${X - notch}${hole.slice(hole.indexOf('C'))}H${X + floor + lost()}L${X + wide + lost()} ${SURFACE}Z` : `M${X - wide} ${SURFACE}L${X} ${tip}L${X + wide} ${SURFACE}Z`;
    for (const style of ['fill:var(--card)', 'fill:var(--info);fill-opacity:.17']) scene.add('path', { d: wet, class: 'plain', style });
    // Where oxygen takes the electrons: at the edge of the bare iron, or on the tin, which leads them there.
    const spot = through ? (metal && !gives ? wide + 30 : floor - 9) : 74, ground = through ? (metal && !gives ? SURFACE : IRON) : 104;
    for (const s of [-1, 1]) {
      const x = X + s * spot, y = ground - 11;
      for (const k of [-7, 7]) over.add('circle', { cx: x + k, cy: y, r: 8.5, class: 'f dot', style: 'stroke-width:1' });
      over.add('text', { x, y: y - 14, class: 'middle' }, 'O₂');
      if (!through) continue;
      // The way of the electrons through the metal, in a bow under the surface.
      const from = gives ? [X + s * (floor + lost() + 26), SURFACE + 12] : [X + s * (notch * 0.8 + 5), IRON + 8 + p * 0.4], low = gives ? IRON + 26 : IRON + 34;
      ways.add('path', { class: 'a bold', d: `M${from}Q${gives ? from[0] - s * 4 : (from[0] + x) / 2} ${low} ${x} ${ground + 15}` });
      heads[s < 0 ? 0 : 1].to(x, ground + 16, x, ground + 2, 10);
      // Rust settles between the hole and the oxygen.
      if (p) for (let k = 0; k < Math.ceil(weeks * 1.5); k++) scene.add('circle', { cx: X + s * (notch + 6 + k % 3 * 8 + Math.floor(k / 3) * 3), cy: IRON - 4 - Math.floor(k / 3) * 7, r: 5.5, class: 'c solid plain' });
    }
    if (through) {
      over.add('text', { x: X + (gives ? floor + lost() + 30 : (notch + spot) / 2 + 4), y: IRON + (gives ? 34 : 42), class: 'a strong middle' }, 'e⁻');
      over.add('text', { x: X + (gives ? Math.min(wide + lost() + 18, 132) : 0), y: gives ? SURFACE - 9 : IRON - 28, class: `${gives ? color : 'c'} strong middle` }, gives ? 'Zn²⁺' : 'Fe²⁺');
    } else for (const h of heads) h.show(false);
    over.add('circle', { cx: X, cy: tip, r: 14, class: 'halo' });
    over.add('circle', { cx: X, cy: tip, r: 8, class: 'grip' });
  });
  const cut = (d) => { depth = limit(Math.round(d), 0, DEEP); };
  stage.handle({ at: () => [X, SURFACE + depth], way: 'upright', to: (x, y) => cut(y - SURFACE), axes: [{ label: 'How deep the scratch is', min: 0, max: DEEP, step: 4, get: () => depth, set: cut, say: (v) => (v > THICK ? 'down to the iron' : v ? 'in the coat' : 'none') }] });
  stage.numbers(() => (!open() ? '**The iron is covered**: no water gets to it' : now().gives ? '**Zinc gives**: Zn → Zn²⁺ + 2 e⁻ | the iron stays whole' : `**Iron gives**: Fe → Fe²⁺ + 2 e⁻${weeks ? ' | [c:rust] forms' : ''}`));
  stage.choice({ label: 'The coat', options: COATS.map((c) => c.name), get: () => coat, set: (v) => { [coat, depth, weeks] = [v, 0, 0]; } });
  stage.stepper({ label: 'Weeks', min: 0, max: 6, get: () => weeks, set: (v) => { weeks = v; } });
  const after = (k) => () => coat === k && open() && weeks >= 4 && !stage.held;
  const put = (k) => () => { [coat, depth, weeks] = [k, 32, 5]; stage.update(); };
  return { checks: { paint: after(0), zinc: after(1), tin: after(2) }, solve: { paint: put(0), zinc: put(1), tin: put(2) } };
});
