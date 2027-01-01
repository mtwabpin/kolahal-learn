// Memory rebuilds: ten words that all point to one which isn't among them. The person reads them, covers them, and taps what was there. Then the words
// stand around the missing one, each with its pull, and can be taken away one by one until hardly anything points to it.
visual('people-attention-rebuilds', (stage) => {
  // The words are from the list for "sleep" that Roediger and McDermott (1995) used.
  const W = 360, H = 284, WORDS = ['bed', 'rest', 'awake', 'tired', 'dream', 'blanket', 'nap', 'snore', 'yawn', 'doze'], LURE = 'sleep';
  const CARDS = ['tired', 'lemon', LURE, 'bridge', 'dream', 'nap'];
  let phase = 'read', picks = [], out = []; // picks: the cards that the person thinks were there. out: the words taken away
  const X = (c) => 62 + 118 * (c % 3), Y = (c) => 36 + 70 * Math.floor(c / 3), PLACE = [0, 1, 2, 3, 5, 6, 8, 9, 10, 11], pull = () => (WORDS.length - out.length) / WORDS.length;
  const svg = stage.svg(W, H, 'Ten words in a ring, and later the word that they all point to in the middle');
  const shapes = svg.group(), MID = [180, 141], TEXT = 'stroke:none;fill:var(--text);font-weight:600;font-size:';
  const buttons = Array.from({ length: 12 }, (_, c) => {
    const b = Object.assign(make('button'), { type: 'button' });
    b.style.cssText = `position:absolute;padding:0;margin:0;min-height:0;border:0;background:none;border-radius:14px;left:${(X(c) - 57) / W * 100}%;top:${(Y(c) - 33) / H * 100}%;width:${114 / W * 100}%;height:${66 / H * 100}%`;
    press(b, () => { tap(c); stage.update(); });
    stage.box.append(b);
    return b;
  });
  const flip = (list, v) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  /** The cards lie in the two rows in the middle. */
  const tap = (c) => { if (phase === 'pick' && CARDS[c - 3]) picks = flip(picks, CARDS[c - 3]); else if (phase === 'net' && PLACE.includes(c)) out = flip(out, WORDS[PLACE.indexOf(c)]); };
  function card(c, word, kind, part, more = '') {
    shapes.add('rect', { x: X(c) - 53, y: Y(c) - 26, width: 106, height: 52, rx: 14, class: kind, style: `fill:color-mix(in srgb, var(--c, var(--muted)) ${part}%, var(--card));${more}` });
    shapes.add('text', { x: X(c), y: Y(c) + 6, class: 'middle', style: `${TEXT}17px${more.includes('dash') ? ';opacity:.65' : ''}` }, word);
  }
  function draw() {
    shapes.clear();
    buttons.forEach((b, c) => {
      const word = phase === 'pick' ? CARDS[c - 3] : phase === 'net' && PLACE.includes(c) ? WORDS[PLACE.indexOf(c)] : null;
      b.hidden = !word;
      if (!word) return;
      b.setAttribute('aria-label', word);
      b.setAttribute('aria-pressed', phase === 'pick' ? picks.includes(word) : !out.includes(word));
    });
    if (phase === 'pick') {
      shapes.add('text', { x: 180, y: 30, class: 'middle' }, 'the ten words are covered');
      CARDS.forEach((w, i) => card(i + 3, w, picks.includes(w) ? 'e bold' : 'f', picks.includes(w) ? 34 : 10));
      return;
    }
    if (phase === 'net') {
      WORDS.forEach((w, i) => { if (!out.includes(w)) shapes.add('line', { x1: X(PLACE[i]), y1: Y(PLACE[i]), x2: MID[0], y2: MID[1], class: 'b', style: 'stroke-width:5;stroke-opacity:.5' }); });
      shapes.add('circle', { cx: MID[0], cy: MID[1], r: 26 + 18 * pull(), class: 'b', style: `fill:color-mix(in srgb, var(--c) ${Math.round(8 + 62 * pull())}%, var(--card));stroke-width:${picks.includes(LURE) ? 4 : 2.5};${picks.includes(LURE) ? 'stroke:var(--accent)' : ''}${pull() < 0.5 ? ';stroke-dasharray:3 5' : ''}` });
      shapes.add('text', { x: MID[0], y: MID[1] + 6, class: 'middle', style: `${TEXT}18px` }, LURE);
    } else shapes.add('text', { x: 180, y: MID[1] + 4, class: 'middle' }, 'ten words');
    WORDS.forEach((w, i) => { const gone = out.includes(w); card(PLACE[i], w, picks.includes(w) && phase === 'net' ? 'e' : 'a', gone ? 0 : 20, gone ? 'stroke-dasharray:3 5;stroke-opacity:.6' : ''); });
  }
  stage.drawn(draw);
  stage.numbers(() => ({
    read: 'Read them once, slowly', pick: `You say: ${picks.length} of these ${picks.length === 1 ? 'was' : 'were'} in the list`,
    net: `Words in the list: [a:${WORDS.length - out.length}] | pull on “sleep”: [b:${Math.round(pull() * 100)}%]`,
  })[phase]);
  stage.buttons([[() => ({ read: 'Cover the words', pick: 'Show the list again', net: 'Start again' })[phase], () => { if (phase === 'net') { picks = []; out = []; } phase = { read: 'pick', pick: 'net', net: 'read' }[phase]; }]]);
  return {
    checks: { cover: () => phase === 'pick', back: () => phase === 'net', fewer: () => phase === 'net' && pull() <= 0.4 },
    solve: {
      cover: () => { phase = 'pick'; stage.update(); }, back: () => { phase = 'net'; picks = ['tired', 'dream', LURE]; stage.update(); },
      fewer: () => { phase = 'net'; out = WORDS.slice(2, 8); stage.update(); },
    },
    film: {
      cover: async (film) => { await film.wait(1.2); await film.press('Cover the words', 0.5); },
      back: async (film) => { for (const c of [3, 7, 5]) await film.tap(X(c), Y(c)); await film.press('Show the list again', 1); },
      fewer: async (film) => { for (const c of PLACE.slice(2, 8)) await film.tap(X(c), Y(c)); await film.wait(0.6); },
    },
  };
});
