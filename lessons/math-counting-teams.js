// Some of them, in any order: a card for each ordered pick. Pulling one card onto the first one of its team takes all the others
// along, and those that are the same team fall together: r! of them.
visual('math-counting-teams', (stage) => {
  const NAMES = 'ABCDE', TOP = 24, ROOM = 186, WIDE = 35;
  let n = 5, r = 3, t = 0; // t: 0 for the list, 0.5 sorted into columns, 1 in piles
  const picks = (from, k) => (k === 0 ? [''] : from.flatMap((c) => picks(from.filter((x) => x !== c), k - 1).map((p) => c + p)));
  const teamOf = (p) => [...p].sort().join('');
  let cards, teams, each; // each: how many cards a team has
  function deal() {
    const all = picks([...NAMES.slice(0, n)], r);
    teams = [...new Set(all.map(teamOf))];
    each = all.length / teams.length;
    const count = {};
    cards = all.map((name, i) => { const team = teamOf(name); count[team] = (count[team] ?? -1) + 1; return { name, team, i, column: teams.indexOf(team), row: count[team] }; });
  }
  deal();
  const shown = () => teams[Math.floor(teams.length / 2)], pulled = () => cards.filter((c) => c.team === shown()).at(-1);
  const high = () => Math.min(ROOM / each, 42), tall = () => high() - 5;
  const X = (column) => 180 + (column - (teams.length - 1) / 2) * WIDE, Y = (row) => TOP + (ROOM - high() * each) / 2 + (row + 0.5) * high();
  function at(card, v = t) {
    const sort = limit(v * 2, 0, 1), fall = limit(v * 2 - 1, 0, 1), c = teams.length;
    const x = X(card.i % c) + (X(card.column) - X(card.i % c)) * sort, listed = Math.floor(card.i / c), y = Y(listed) + (Y(card.row) - Y(listed)) * sort;
    return [x, y + (Y(0) + card.row * 6 - y) * fall];
  }
  const grip = (v = t) => { const [x, y] = at(pulled(), v); return [x + 15, y + tall() / 2 - 1]; };

  const svg = stage.svg(360, 244, 'A card for each way to pick people one after the other. The cards of one team are marked');
  const all = svg.group(), over = svg.group();
  function draw() {
    all.clear();
    over.clear();
    // The first card of a team lies on top, and the marked team over the others.
    const order = [...cards].sort((a, b) => (a.team === shown()) - (b.team === shown()) || b.row - a.row);
    for (const card of order) {
      const [x, y] = at(card), mine = card.team === shown(), h = tall();
      all.add('rect', { x: x - 16, y: y - h / 2, width: 32, height: h, rx: 5, class: mine ? 'e bold' : 'f', style: 'fill:var(--card)' });
      all.add('rect', { x: x - 16, y: y - h / 2, width: 32, height: h, rx: 5, class: `${mine ? 'e' : 'f'} area plain`, style: mine ? '' : 'fill-opacity:.12' });
      if (t < 0.75 || card.row === 0) all.add('text', { x, y: y + 4.5, class: 'middle', style: `stroke:none;${mine ? 'fill:var(--text);font-weight:600' : ''}` }, card.name);
    }
    if (t === 1) over.add('text', { x: 180, y: 190, class: 'strong middle' }, `${each} cards in each pile: one team`);
    const [cx, cy] = grip();
    over.add('circle', { cx, cy, r: 13, class: 'e halo' });
    over.add('circle', { cx, cy, r: 7, class: 'e grip' });
  }
  stage.drawn(draw);
  stage.numbers(() => (t === 1 ? `${cards.length} ÷ ${each} = **${teams.length}** ${teams.length === 1 ? 'team' : 'teams'}` : `**${cards.length}** cards | marked: the ${each} orders of ${[...shown()].join(', ')}`));
  const set = (v) => { t = limit(v, 0, 1); if (t > 0.94) t = 1; if (t < 0.04) t = 0; };
  stage.handle({
    at: grip,
    to: (x, y) => {
      // The place on the card's way that is closest to the finger.
      let best = [Infinity, 0];
      for (let k = 0; k <= 60; k++) { const [u, v] = grip(k / 60), d = Math.hypot(u - x, v - y); if (d < best[0]) best = [d, k / 60]; }
      set(best[1]);
    },
    axes: [{ label: 'Put the cards of a team together', min: 0, max: 1, step: 0.05, get: () => t, set, say: (v) => `${Math.round(v * 100)}%` }],
  });
  const change = (people, team) => { [n, r, t] = [people, team, 0]; deal(); };
  stage.stepper({ label: 'People', min: 3, max: 5, get: () => n, set: (v) => { if (v !== n) change(v, r); } });
  stage.stepper({ label: 'In a team', color: 'e', min: 2, max: 3, get: () => r, set: (v) => { if (v !== r) change(n, v); } });
  const go = (people, team) => () => { if (people !== n || team !== r) change(people, team); t = 1; stage.update(); };
  return {
    checks: { pile: () => t === 1, pairs: () => n === 5 && r === 2 && t === 1, six: () => teams.length === 6 && t === 1 },
    solve: { pile: go(5, 3), pairs: go(5, 2), six: go(4, 2) },
  };
});
