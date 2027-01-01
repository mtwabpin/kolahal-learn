// A loan makes new money: two banks, each with what it has (left) and what it owes (right), always as tall as each other. Pull up a new loan, and the borrower's account
// grows with it. Paid to somebody at the other bank, the account goes over, and reserves with it.
visual('economy-money-lending', (stage) => {
  const LOANS = 70, KEPT = 30, OWN = 10, ACCOUNTS = LOANS + KEPT - OWN, MOST = 60, BASE = 272, U = 1.5, W = 66, AT = [22, 200];
  let lent = 0, paid = 0, was = 0; // was: the largest loan there has been, for the task in which it is paid back
  const H = (v) => v * U;

  const svg = stage.svg(360, 314, 'Two banks. Each has loans and reserves, and owes its customers what is in their accounts');
  svg.add('line', { x1: 8, x2: 352, y1: BASE, y2: BASE, class: 'axis' });
  const blocks = svg.group(), grip = svg.group();
  AT.forEach((x, i) => {
    svg.add('text', { x: x + W / 2, y: BASE + 17, class: 'middle' }, 'has');
    svg.add('text', { x: x + W * 1.5 + 3, y: BASE + 17, class: 'middle' }, 'owes');
    svg.add('text', { x: x + W + 1.5, y: BASE + 36, class: 'strong middle' }, i ? 'The other bank' : 'The lending bank');
  });
  const top = () => BASE - H(LOANS + KEPT + lent - paid);

  function draw() {
    blocks.clear();
    grip.clear();
    // The handle lies on the top of a new loan: a small one has no words, a larger one has them at its foot.
    const stack = (x, list) => {
      let y = BASE;
      for (const [v, c, words, more] of list) {
        if (v <= 0) continue;
        const h = H(v);
        y -= h;
        blocks.add('rect', { x, y, width: W, height: h, class: `${c} area ${more ? 'bold' : ''}`, style: `fill-opacity:${more ? 0.5 : 0.25}` });
        const low = more && c === 'a' && h < 50, tall = h > 34 && !low, lines = h < (low ? 29 : 13) ? [] : tall ? [words, say(v)] : [`${words} ${say(v)}`];
        lines.forEach((t, i) => blocks.add('text', { x: x + W / 2, y: (low ? y + h - 5 : y + h / 2 + 5) + (tall ? (i ? 9 : -8) : 0), class: 'middle', style: 'stroke:none;fill:var(--text);font-size:13px' }, t));
      }
    };
    stack(AT[0], [[KEPT - paid, 'b', 'reserves'], [LOANS, 'a', 'loans'], [lent, 'a', 'new', true]]);
    stack(AT[0] + W + 3, [[OWN, 'f', 'own'], [ACCOUNTS, 'd', 'accounts'], [lent - paid, 'd', 'new', true]]);
    stack(AT[1], [[KEPT + paid, 'b', 'reserves'], [LOANS, 'a', 'loans']]);
    stack(AT[1] + W + 3, [[OWN, 'f', 'own'], [ACCOUNTS, 'd', 'accounts'], [paid, 'd', 'new', true]]);
    const x = AT[0] + W / 2, y = top();
    grip.add('line', { x1: AT[0], x2: AT[0] + W, y1: y, y2: y, class: 'a bold' });
    grip.add('circle', { cx: x, cy: y - 2, r: 14, class: 'a halo' });
    grip.add('circle', { cx: x, cy: y - 2, r: 8, class: 'a grip' });
  }
  stage.drawn(draw);
  stage.numbers(() => `[d:In all accounts ${2 * ACCOUNTS + lent}] | [a:All loans ${2 * LOANS + lent}] | [b:All reserves ${2 * KEPT}]`);
  // Of the loan, as much can be paid over as there is, and as the bank has reserves. Paying it back takes the money back first.
  const setLent = (v) => { lent = limit(snap(v, 5), 0, MOST); paid = Math.min(paid, lent); was = Math.max(was, lent); };
  const setPaid = (v) => { paid = limit(v, 0, Math.min(lent, KEPT)); };
  stage.handle({ at: () => [AT[0] + W / 2, top() - 2], way: 'upright', to: (x, y) => setLent((BASE - y - 2) / U - LOANS - KEPT + paid), axes: [{ label: 'New loan', min: 0, max: MOST, step: 5, get: () => lent, set: setLent, say: (v) => `${v} coins` }] });
  stage.slider({ label: 'Paid to a customer of the other bank', color: 'd', min: 0, max: KEPT, step: 5, get: () => paid, set: setPaid });
  const put = (l, p) => () => { setLent(l); setPaid(p); stage.update(); };
  return {
    checks: { lend: () => !stage.held && lent === 40 && !paid, spend: () => !stage.held && paid === KEPT, back: () => !stage.held && was >= 30 && !lent },
    solve: { lend: put(40, 0), spend: put(40, KEPT), back: () => { was = Math.max(was, 40); put(0, 0)(); } },
  };
});
