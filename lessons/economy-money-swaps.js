// Trade without money: you hold a fish and want a lamp. Drag what you hold to somebody: they swap if it is what they want. With coins, everybody takes coins.
visual('economy-money-swaps', (stage) => {
  const PEOPLE = [['Noor', 'bread', 'fish'], ['Ilo', 'lamp', 'pot'], ['Tomas', 'shoes', 'bread'], ['Sana', 'wool', 'fish'], ['Mara', 'pot', 'shoes']];
  const CARDS = [[4, 4], [126, 4], [248, 4], [4, 122], [248, 122]], W = 108, H = 104, ME = [180, 208];
  // Drawn about (0, 0), about 32 units wide: [path, color, more paths].
  const THINGS = {
    fish: [['M-15 0Q-4 -11 9 0Q-4 11 -15 0Z', 'a area'], ['M8 0l8 -7v14Z', 'a area'], ['M-9 -2v0.1', 'a bold']],
    bread: [['M-15 7V-1Q-15 -9 -7 -9H7Q15 -9 15 -1V7Z', 'b area'], ['M-7 -7l3 6M0 -7l3 6M7 -7l3 6', 'b']],
    shoes: [['M-14 8V-8H-5V-2L9 1Q14 3 14 8Z', 'f area'], ['M-14 8H14M-3 -1l-2 3M1 0l-2 3', 'f']],
    pot: [['M-10 -6H10Q14 10 5 10H-5Q-14 10 -10 -6Z', 'c area'], ['M-12 -6H12M-4 -10H4', 'c bold']],
    wool: [['M-11 0A11 11 0 1 1 11 0A11 11 0 1 1 -11 0Z', 'd area'], ['M-9 -5Q0 2 9 -5M-11 1Q0 8 11 1M-4 -10Q-9 0 -3 10', 'd']],
    lamp: [['M-10 2L-5 -11H5L10 2Z', 'e area'], ['M0 2V11M-7 11H7', 'e bold']],
    coins: [['M-13 5A7 7 0 1 1 1 5A7 7 0 1 1 -13 5Z', 'b area'], ['M-2 -3A7 7 0 1 1 12 -3A7 7 0 1 1 -2 -3Z', 'b area']],
  };
  let coins = 0, held, people, swaps, tried, drag = null;
  const begin = () => { held = 'fish'; people = PEOPLE.map(([name, has, wants]) => ({ name, has, wants })); swaps = 0; tried = null; drag = null; };
  begin();
  /** Somebody takes what they want, and coins if there are any. With coins, who wants your thing pays for it: all have some. */
  const offer = (i) => {
    const p = people[i], yes = held !== 'lamp' && (held === 'coins' ? p.has !== 'coins' : held === p.wants);
    tried = { i, yes: !!yes };
    if (!yes) return;
    swaps++;
    if (held === 'coins') { held = p.has; p.has = 'coins'; return; }
    if (coins) { held = 'coins'; p.also = p.wants; } else { held = p.has; p.has = p.wants; }
    p.wants = null;
  };
  const over = ([x, y]) => CARDS.findIndex(([l, t]) => x > l - 8 && x < l + W + 8 && y > t - 8 && y < t + H + 8);

  const svg = stage.svg(360, 262, 'Five people, each with a thing and a wish, and you below with a fish');
  const cards = svg.group(), mine = svg.group(), hand = svg.group();
  const thing = (to, name, x, y, k = 1) => { const g = to.group({ transform: `translate(${round(x, 1)} ${round(y, 1)}) scale(${k})` }); for (const [d, c] of THINGS[name]) g.add('path', { d, class: c, style: 'fill-opacity:.5' }); };

  function draw() {
    // The finger let go: whoever is there is asked.
    if (drag && !stage.held) { const i = over(drag); drag = null; if (i >= 0) offer(i); }
    for (const g of [cards, mine, hand]) g.clear();
    people.forEach((p, i) => {
      const [x, y] = CARDS[i], last = tried?.i === i ? tried : null, near = drag && over(drag) === i;
      cards.add('rect', { x, y, width: W, height: H, rx: 14, class: `${last ? (last.yes ? 'd' : 'c') : near ? 'e' : 'f'} ${last || near ? 'bold' : ''}`, style: `fill:var(--tile)${last || near ? '' : ';stroke:none'}` });
      cards.add('text', { x: x + 10, y: y + 20, class: 'strong', style: 'stroke:none' }, p.name);
      cards.add('text', { x: x + 28, y: y + 94, class: 'middle', style: 'stroke:none' }, 'has');
      if (p.also) { thing(cards, p.has, x + 17, y + 58, 0.7); thing(cards, p.also, x + 44, y + 58, 0.7); } else thing(cards, p.has, x + 28, y + 58, 1.15);
      if (last && !last.yes) cards.add('text', { x: x + W - 9, y: y + 20, class: 'c strong end', style: 'stroke:none' }, 'no');
      if (p.wants) {
        cards.add('circle', { cx: x + 78, cy: y + 54, r: 22, class: 'f', style: 'fill:var(--card)' });
        for (const [dx, dy, r] of [[56, 74, 3.5], [50, 81, 2]]) cards.add('circle', { cx: x + dx, cy: y + dy, r, class: 'f', style: 'fill:var(--card)' });
        thing(cards, p.wants, x + 78, y + 54, 0.95);
        cards.add('text', { x: x + 80, y: y + 94, class: 'middle', style: 'stroke:none' }, 'wants');
      } else cards.add('text', { x: x + W - 8, y: y + 63, class: 'd end', style: 'stroke:none' }, 'happy');
    });
    const done = held === 'lamp';
    mine.add('text', { x: 180, y: 140, class: 'strong middle' }, done ? 'You have it' : 'You want');
    if (!done) thing(mine, 'lamp', 180, 162, 0.9);
    mine.add('text', { x: 180, y: 252, class: 'middle' }, done ? 'your lamp' : 'what you hold');
    const [x, y] = drag ?? ME;
    hand.add('circle', { cx: x, cy: y, r: 26, class: `${done ? 'd' : 'e'} bold`, style: 'fill:var(--card)' });
    thing(hand, held, x, y, 1.25);
    keys.forEach((k, i) => k.setAttribute('aria-label', `Offer ${held} to ${people[i].name}, who has ${people[i].has}${people[i].wants ? ` and wants ${people[i].wants}` : ''}`));
  }
  // A tap on somebody offers too, and so does the keyboard.
  const keys = CARDS.map(([x, y], i) => {
    const key = svg.add('rect', { x, y, width: W, height: H, rx: 14, class: 'plain', role: 'button', tabindex: 0, style: 'pointer-events:all;cursor:pointer' });
    key.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); offer(i); stage.update(); } });
    return key;
  });
  stage.tap((x, y) => { const i = over([x, y]); if (i >= 0) { offer(i); stage.update(); } });
  stage.drawn(draw);
  stage.numbers(() => `You hold **${held}** | ${swaps} ${coins ? 'trade' : 'swap'}${swaps === 1 ? '' : 's'}${!coins && held !== 'lamp' && people.every((p) => p.wants !== held) ? ' | Nobody here wants that: start again' : ''}`);
  stage.handle({ at: () => drag ?? ME, to: (x, y) => { drag = [limit(x, 20, 340), limit(y, 20, 240)]; } });
  stage.choice({ label: 'How people trade', options: ['Only swaps', 'With coins'], get: () => coins, set: (i) => { if (coins !== i) { coins = i; begin(); } } });
  stage.buttons([['Start again', begin]]);
  const go = (c, list) => () => { coins = c; begin(); list.forEach(offer); stage.update(); };
  const mid = (i) => [CARDS[i][0] + W / 2, CARDS[i][1] + H / 2], pull = (c, list) => async (film) => {
    if (coins !== c) await film.set(1, c);
    for (const i of list) { await film.move(ME, mid(i), 0.9); await film.wait(0.5); }
  };
  return {
    checks: { swap: () => !stage.held && !coins && held === 'lamp', coins: () => !stage.held && coins === 1 && held === 'lamp' },
    solve: { swap: go(0, [0, 2, 4, 1]), coins: go(1, [0, 1]) },
    film: { swap: pull(0, [0, 2, 4, 1]), coins: pull(1, [0, 1]) },
  };
});
