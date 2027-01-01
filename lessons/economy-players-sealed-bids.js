// An auction with sealed bids: a thing is worth 12 coins to you. The highest bid of the others is unknown, 1 to 20 coins with the same chance, so there are 20
// envelopes, each as high as its bid. Pull your bid. Every envelope under it is a case you win, and a column says what that case brings: from what you pay to 12.
visual('economy-players-sealed-bids', (stage) => {
  const CASES = 20, VALUE = 12, LEFT = 44, WIDE = 15, BASE = 250, UNIT = 11.2;
  let bid = 7, first = 0; // first: the winner pays the own bid. Else the second highest, which is the best of the others
  const paid = (other) => (first ? bid : other);
  /** How often case [other] is won: always, never, or by lot when both bids are the same. */
  const won = (other) => (other < bid ? 1 : other === bid ? 0.5 : 0);
  const sum = (b, rule) => Array.from({ length: CASES }, (_, i) => i + 1).reduce((s, o) => s + (o < b ? 1 : o === b ? 0.5 : 0) * (VALUE - (rule ? b : o)), 0);
  const top = [0, 1].map((rule) => Math.max(...Array.from({ length: CASES + 1 }, (_, b) => sum(b, rule))));

  const svg = stage.svg(360, 276, 'Twenty envelopes, each as high as the bid in it, a line for what the thing is worth to you and one for your bid');
  const back = svg.group(), cols = svg.group(), lines = svg.group(), grip = svg.group();
  const Y = (v) => BASE - v * UNIT, X = (o) => LEFT + (o - 1) * WIDE;

  function draw() {
    for (const g of [back, cols, lines, grip]) g.clear();
    back.add('line', { x1: 8, x2: 352, y1: BASE, y2: BASE, class: 'axis' });
    back.add('text', { x: LEFT, y: BASE + 18 }, 'the best bid of the others, 1 to 20');
    for (let o = 1; o <= CASES; o++) {
      const w = won(o), pay = paid(o), x = X(o);
      if (w && pay !== VALUE) {
        const good = pay < VALUE;
        cols.add('rect', { x: x + 1, y: Y(Math.max(pay, VALUE)), width: (WIDE - 2) * w, height: Math.abs(VALUE - pay) * UNIT, class: `${good ? 'd' : 'c'} area plain`, style: 'fill-opacity:.5' });
      }
      cols.add('rect', { x: x + 1.5, y: Y(o) - 5, width: WIDE - 3, height: 10, rx: 1.5, class: w ? 'b area' : 'f', style: w ? 'fill-opacity:.8' : 'fill:var(--card)' });
      cols.add('path', { d: `M${x + 2} ${Y(o) - 4}l${WIDE / 2 - 2} 5 ${WIDE / 2 - 2} -5`, class: w ? 'b' : 'f' });
    }
    const end = LEFT + CASES * WIDE, near = bid === VALUE - 1; // its line would run through the words
    lines.add('line', { x1: LEFT - 6, x2: end, y1: Y(VALUE), y2: Y(VALUE), class: 'e bold dashed' });
    lines.add('text', { x: end, y: Y(VALUE) + (near ? -7 : 17), class: 'e strong end' }, near ? `worth ${VALUE}` : `worth ${VALUE} to you`);
    lines.add('line', { x1: 22, x2: end, y1: Y(bid), y2: Y(bid), class: 'a bold' });
    lines.add('text', bid < VALUE ? { x: end, y: Y(bid) + (bid > 2 ? 20 : -7), class: 'a strong end' } : { x: LEFT, y: Y(bid) - 7, class: 'a strong' }, `your bid ${bid}`);
    grip.add('circle', { cx: 22, cy: Y(bid), r: 14, class: 'a halo' });
    grip.add('circle', { cx: 22, cy: Y(bid), r: 8, class: 'a grip' });
  }
  stage.drawn(draw);
  stage.numbers(() => `You win in ${say(Math.max(0, bid - 0.5), 1)} of ${CASES} cases | gain on average **${say(sum(bid, first) / CASES)}** coins`);
  const set = (v) => { bid = limit(Math.round(v), 0, CASES); };
  stage.handle({
    at: () => [22, Y(bid)], way: 'upright', to: (_, y) => set((BASE - y) / UNIT),
    axes: [{ label: 'Your bid', min: 0, max: CASES, step: 1, get: () => bid, set }],
  });
  stage.choice({ label: 'What the winner pays', options: ['Pay the second highest bid', 'Pay your own bid'], get: () => first, set: (i) => { first = i; } });
  const go = (b, rule) => () => { [bid, first] = [b, rule]; stage.update(); };
  return {
    checks: { over: () => !first && bid >= 16, second: () => !first && sum(bid, 0) === top[0], first: () => first === 1 && sum(bid, 1) === top[1] },
    solve: { over: go(17, 0), second: go(12, 0), first: go(6, 1) },
    // A film leaves out the second task, so the best bid by the first rule is shown here first.
    film: { first: async (film) => { await film.set(0, 12); await film.wait(0.5); await film.set(1, 1); await film.set(0, 6); } },
  };
});
