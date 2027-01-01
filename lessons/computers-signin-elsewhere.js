// A browser goes between a site and the place where Ada has her account, and carries a question there and a code back. A finger is the browser.
visual('computers-signin-elsewhere', (stage) => {
  const CODES = [4815, 7302, 2968, 9147, 5036]; // made up
  let pos = 0, mode = 0, carries = 'question', turn = 0, known = false, told = false, refused = false, pulled = false; // pos: 0 at the site, 1 at the account; told: the site has the password
  const code = () => CODES[turn % CODES.length];
  /** What happens where the browser arrives. */
  function arrive() {
    if (pos === 1 && carries !== 'code') { if (carries === 'used') turn++; carries = 'code'; known = false; refused = false; }
    else if (pos === 0 && carries === 'code') { carries = 'used'; known = true; refused = false; }
  }
  const svg = stage.svg(360, 300, 'On the left a site that prints photos, on the right the place where Ada has her account. The browser goes between them');
  const text = (x, y, c, words = '') => svg.add('text', { x, y, class: c }, words);
  const house = (x, name, words, c) => {
    const box = svg.add('rect', { x, y: 8, width: 138, height: 132, rx: 16, class: `${c} area bold` });
    svg.add('text', { x: x + 69, y: 32, class: `middle strong ${c}`, style: 'stroke:none' }, name);
    svg.add('text', { x: x + 69, y: 50, class: 'middle', style: 'stroke:none' }, words);
    return box;
  };
  house(6, 'prints.example', 'wants to know who', 'b'); house(216, 'id.example', 'Ada\'s account', 'a');
  const name = text(75, 84, 'middle strong'), secret = text(75, 112, 'middle strong'), asks = text(285, 84, 'middle strong'), direct = svg.arrow('d bold'), back = svg.arrow('d bold');
  text(285, 112, 'middle strong d', 'password: known').style.stroke = 'none';
  const X = (p) => 76 + p * 208, Y = 196;
  svg.add('path', { d: `M${X(0)} 144V${Y}H${X(1)}V144`, class: 'f dashed' });
  const bag = svg.add('rect', { y: 232, width: 176, height: 34, rx: 10 }), what = svg.add('text', { y: 254, class: 'middle strong', style: 'stroke:none' });
  text(180, 290, 'middle', 'what the browser carries');
  const halo = svg.add('circle', { r: 14, cy: Y, class: 'e halo' }), grip = svg.add('circle', { r: 8, cy: Y, class: 'e grip' }), label = text(0, Y - 14, 'e strong', 'browser');
  stage.drawn(() => {
    if (pulled && !stage.held) { pulled = false; pos = Math.round(pos); arrive(); }
    svg.set(name, { class: `middle strong ${known ? 'd' : 'f'}`, style: 'stroke:none' }, known ? 'this is Ada' : 'who is this?');
    svg.set(secret, { class: `middle strong ${told ? 'c' : 'd'}`, style: 'stroke:none' }, `password: ${told ? 'known' : 'no'}`);
    svg.set(asks, { class: `middle strong ${carries === 'question' || mode ? 'f' : 'd'}`, style: 'stroke:none' }, mode ? 'not asked' : carries === 'question' ? 'nobody asked' : 'Ada said yes');
    const trade = !mode && known && !refused;
    direct.to(146, 76, trade ? 214 : 146, 76); back.to(214, 92, trade ? 146 : 214, 92);
    const x = X(pos), c = mode ? 'c' : carries === 'question' ? 'b' : carries === 'code' ? 'd' : 'f';
    for (const e of [halo, grip]) svg.set(e, { cx: x });
    svg.set(label, { x: x + (pos < 0.5 ? 20 : -20), class: `e strong ${pos < 0.5 ? '' : 'end'}` });
    svg.set(bag, { x: limit(x, 96, 264) - 88, class: `${refused ? 'c' : c} area bold` });
    svg.set(what, { x: limit(x, 96, 264), class: `middle strong ${refused ? 'c' : c === 'f' ? '' : c}` }, mode ? 'Ada\'s password' : refused ? `code ${code()}: refused` : { question: 'the question: who?', code: `code ${code()}`, used: `code ${code()}, used up` }[carries]);
  });
  const walk = stage.handle({ at: () => [X(pos), Y], way: 'sideways', to: (x) => { pulled = true; pos = limit((x - 76) / 208, 0, 1); }, axes: [{ label: 'The browser: 0 at the site, 1 at the account', min: 0, max: 1, step: 0.05, get: () => pos, set: (v) => { pos = v; arrive(); } }] });
  stage.again.push(() => walk.show(!mode));
  const choose = (i) => {
    if (i === mode) return;
    mode = i; pos = 0; refused = false;
    if (i) { told = known = true; } else { told = known = false; carries = 'question'; }
  };
  stage.choice({ label: 'How Ada signs in', options: ['By way of her account', 'Password to the site'], get: () => mode, set: choose });
  const again = stage.buttons([['Show the same code again', () => { refused = true; }]]);
  const offer = () => again.show(!mode && pos === 0 && carries === 'used');
  stage.again.push(offer);
  offer();
  const free = () => !stage.held && !pulled, go = (p) => { pos = p; arrive(); };
  return {
    checks: { there: () => free() && !mode && pos === 1, back: () => free() && !mode && pos === 0 && known, twice: () => free() && !mode && refused, old: () => mode === 1 },
    solve: {
      there: () => { choose(0); go(1); stage.update(); }, back: () => { choose(0); if (!known) { go(1); go(0); } stage.update(); },
      twice: () => { choose(0); if (!known) { go(1); go(0); } refused = true; stage.update(); }, old: () => { choose(1); stage.update(); },
    },
    film: { twice: async (f) => { await f.press('Show the same code again', 1); } },
  };
});
