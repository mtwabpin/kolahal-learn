// Two children push one cart. Each push is an arrow made of equal pieces that a finger pulls to the left or right. Under them the two are laid end to end, and what is left over moves the cart.
visual('primary-push-two', (stage) => {
  const W = 360, H = 318, MID = W / 2, ONE = 14, MOST = 6, ROWS = [40, 92], SUM = 162, FLOOR = 292;
  const who = [{ name: 'Lina', color: 'a', push: 2 }, { name: 'Tomo', color: 'd', push: -4 }];
  const sum = () => who[0].push + who[1].push;
  let rolled = 0, speed = 0, since = 0;

  const svg = stage.svg(W, H, 'Two arrows show how strongly Lina and Tomo push a cart. Under them is what is left over, and the cart');
  svg.add('path', { d: `M${MID} 14V${SUM + 22}`, class: 'f dashed' });
  const names = who.map((w, i) => svg.add('text', { y: ROWS[i] - 14, class: `${w.color} strong` }));
  const bars = who.map((w) => ({ shaft: svg.add('path', { class: w.color, style: 'stroke-width:10;stroke-linecap:butt' }), cuts: svg.add('path', { style: 'stroke:var(--card);stroke-width:2' }) }));
  const grips = who.map((w, i) => [svg.add('circle', { cy: ROWS[i], r: 20, class: `${w.color} halo` }), svg.add('circle', { cy: ROWS[i], r: 12, class: `${w.color} grip` }), svg.add('path', { style: 'stroke:var(--card);stroke-width:2.5' })]);
  const rest = svg.arrow('e'), restCuts = svg.add('path', { style: 'stroke:var(--card);stroke-width:2' }), restWord = svg.add('text', { y: SUM + 5, class: 'e strong' });
  const thin = who.map((w) => svg.arrow(`${w.color} bold`));
  // The cart and the children.
  const ground = svg.add('path', { class: 'f bold' });
  const cart = svg.group();
  cart.add('rect', { x: MID - 38, y: FLOOR - 62, width: 76, height: 44, rx: 6, class: 'b area bold' });
  const wheels = [-22, 22].map((x) => ({ x: MID + x, ring: cart.add('circle', { cx: MID + x, cy: FLOOR - 11, r: 10, class: 'f bold', style: 'fill:var(--card)' }), spoke: cart.add('path', { class: 'f' }) }));
  const word = cart.add('text', { x: MID, y: FLOOR - 35, class: 'middle strong' });
  const kids = who.map((w) => {
    const g = svg.group();
    return { g, body: g.add('path', { class: w.color, style: 'stroke-width:7' }), head: g.add('circle', { r: 10, class: `${w.color} solid` }) };
  });

  function draw() {
    const s = sum();
    who.forEach(({ name, push }, i) => {
      const y = ROWS[i], end = MID + push * ONE, sign = Math.sign(push), size = Math.abs(push);
      svg.set(names[i], { x: push > 0 ? MID - 10 : MID + 10, class: `${who[i].color} strong${push > 0 ? ' end' : ''}`, y: y + 5 }, `${name}: ${size}`);
      svg.set(bars[i].shaft, { d: push ? `M${MID} ${y}H${end}` : '' });
      svg.set(bars[i].cuts, { d: Array.from({ length: Math.max(0, size - 1) }, (_, k) => `M${MID + sign * (k + 1) * ONE} ${y - 6}v12`).join('') });
      for (const g of grips[i].slice(0, 2)) svg.set(g, { cx: end });
      svg.set(grips[i][2], { d: sign ? `M${end - 3 * sign} ${y - 5}l${6 * sign} 5l${-6 * sign} 5` : `M${end - 3} ${y - 4}l-4 4l4 4M${end + 3} ${y - 4}l4 4l-4 4` });
    });
    // End to end: the second starts where the first ends.
    const a = MID + who[0].push * ONE, b = a + who[1].push * ONE;
    thin[0].to(MID, SUM - 18, a, SUM - 18, 9);
    thin[1].to(a, SUM - 10, b, SUM - 10, 9);
    svg.set(rest.line, { style: 'stroke-width:10;stroke-linecap:butt' });
    rest.to(MID, SUM + 4, MID + s * ONE, SUM + 4, 15);
    svg.set(restWord, { x: s > 0 ? MID - 10 : MID + 10, y: SUM + 9, class: `e strong${s > 0 ? ' end' : ''}` }, s ? `left over: ${Math.abs(s)}` : 'left over: 0');
    // A child stands behind the push: on the left to push to the right. Two on one side stand one behind the other.
    who.forEach(({ push }, i) => {
      const side = push ? -Math.sign(push) : i ? 1 : -1, same = i && Math.sign(who[0].push || -1) === Math.sign(push || 1);
      const x = MID + side * (38 + (same ? 46 : 0)), lean = push ? 12 + Math.abs(push) * 2 : 2, hip = x + side * (16 + lean);
      const arm = push ? `M${hip - side * lean} ${FLOOR - 46}L${x + side * 3} ${FLOOR - 42}` : `M${hip - side * lean} ${FLOOR - 46}V${FLOOR - 26}`;
      svg.set(kids[i].body, { d: `${arm}M${hip - side * lean} ${FLOOR - 47}L${hip} ${FLOOR - 24}L${hip + side * lean * 0.5} ${FLOOR - 4}M${hip} ${FLOOR - 24}l${-side * 7} 12v8` });
      svg.set(kids[i].head, { cx: hip - side * (lean + 2), cy: FLOOR - 63 });
    });
    svg.set(word, {}, s ? (s > 0 ? 'goes right' : 'goes left') : 'stays');
    const from = ((-rolled % 30) + 30) % 30;
    svg.set(ground, { d: `M4 ${FLOOR}H${W - 4}${Array.from({ length: 12 }, (_, i) => from + i * 30).filter((x) => x > 10 && x < W - 4).map((x) => `M${round(x, 1)} ${FLOOR + 1}l-6 9`).join('')}` });
    for (const { x, spoke } of wheels) {
      const t = rolled / 10, c = 10 * Math.cos(t), n = 10 * Math.sin(t);
      svg.set(spoke, { d: `M${x - c} ${FLOOR - 11 - n}L${x + c} ${FLOOR - 11 + n}M${x + n} ${FLOOR - 11 - c}L${x - n} ${FLOOR - 11 + c}` });
    }
  }
  // The cart gets faster as long as something is left over. After a while the picture rests.
  const motion = stage.motion((s) => {
    since += s;
    speed += sum() * 14 * s;
    rolled += speed * s;
    if (since > 3.5) { speed = 0; motion.rest(); }
    draw();
  }, { go: false });
  const pull = (i, v) => {
    const n = limit(Math.round(v), -MOST, MOST);
    if (n === who[i].push) return;
    who[i].push = n;
    since = speed = 0;
    if (sum() && !stage.calm) motion.go(); else motion.rest();
  };
  stage.drawn(draw);
  who.forEach((w, i) => stage.handle({
    at: () => [MID + w.push * ONE, ROWS[i]], way: 'sideways', to: (x) => pull(i, (x - MID) / ONE),
    axes: [{ label: `${w.name}'s push`, min: -MOST, max: MOST, step: 1, get: () => w.push, set: (v) => pull(i, v), say: (v) => (v ? `${Math.abs(v)} to the ${v > 0 ? 'right' : 'left'}` : 'none') }],
  }));
  const set = (a, b) => () => { pull(0, a); pull(1, b); stage.update(); };
  return {
    checks: { both: () => who.every((w) => w.push > 0), still: () => who[0].push !== 0 && sum() === 0, left: () => who[0].push * who[1].push < 0 && sum() === -2 },
    solve: { both: set(2, 3), still: set(4, -4), left: set(3, -5) },
  };
});
