// Breaking a shifted alphabet by counting: how often each letter comes up in a coded text stands over how often it does in English. A finger moves the upper bars along.
visual('programming-letter-comb', (stage) => {
  const W = 360, H = 296, LEFT = 11, COL = 13, UP = 136, DOWN = 174, SCALE = 4.3;
  const ENGLISH = [8.2, 1.5, 2.8, 4.3, 12.7, 2.2, 2, 6.1, 7, 0.15, 0.8, 4, 2.4, 6.7, 7.5, 1.9, 0.1, 6, 6.3, 9.1, 2.8, 1, 2.4, 0.15, 2, 0.07];
  const ONE = 'the letter was hidden under the third stone behind the old mill. take the narrow path along the river and count the trees on the left side. after the seventh tree there is a gate that is never closed. wait there until the lamp in the upper window is lit, then go to the back door and knock three times';
  const TWO = 'nobody noticed the small boat that left the harbor before sunrise. it carried two sailors, a chest of tea and a map of the northern islands. when the wind turned in the evening they had already passed the lighthouse, and the people on the shore were still searching for them in the streets of the town. they never came back there, but years later a letter reached the teacher';
  const only = (t) => [...t].filter((c) => c >= 'a' && c <= 'z').map((c) => c.charCodeAt(0) - 97);
  const mod = (n) => ((n % 26) + 26) % 26;
  // The coded texts as numbers. The second has two keys that take turns. shift: how far the bars are moved, for the 1st, 3rd, 5th … letter and for the others.
  const NEED = [[-7, -7], [9, -5]], TEXTS = [ONE, TWO].map((t, k) => only(t).map((n, i) => mod(n - NEED[k][i % 2])));
  let text = 0, part = 0, shift = [3, 3]; // part: 0 all letters, 1 the 1st, 3rd …, 2 the 2nd, 4th …
  const counted = () => TEXTS[text].filter((_, i) => part === 0 || i % 2 === part - 1);
  const move = () => (part === 2 ? shift[1] : shift[0]);
  const put = (v) => { const to = limit(Math.round(v), -12, 13); if (part !== 2) shift[0] = to; if (part !== 1) shift[1] = to; };
  const right = (i) => shift[i] === NEED[text][i];
  const svg = stage.svg(W, H, 'Bars for how often each letter comes up in the coded text, over bars for English');
  const under = svg.group(), shapes = svg.group(), X = (i) => LEFT + (i + 0.5) * COL, name = (n) => String.fromCharCode(65 + n);
  ENGLISH.forEach((p, i) => {
    under.add('rect', { x: X(i) - 5, y: DOWN + 6, width: 10, height: Math.max(p * SCALE, 1), rx: 2, class: 'a area' });
    under.add('text', { x: X(i), y: DOWN, class: 'a middle' }, name(i));
  });
  under.add('text', { x: W - 8, y: DOWN + 62, class: 'a end' }, 'English');
  const gripX = () => LEFT + 13 * COL + move() * COL;
  function draw() {
    shapes.clear();
    const list = counted(), count = Array(26).fill(0);
    for (const n of list) count[n]++;
    count.forEach((c, n) => {
      const x = X(mod(n + move())), tall = Math.max(c / list.length * 100 * SCALE, 1);
      shapes.add('rect', { x: x - 5, y: UP - tall, width: 10, height: tall, rx: 2, class: 'b area' });
      shapes.add('text', { x, y: UP + 16, class: 'b middle' }, name(n));
    });
    shapes.add('line', { x1: LEFT, x2: W - LEFT, y1: 18, y2: 18, class: 'grid' });
    shapes.add('circle', { cx: gripX(), cy: 18, r: 14, class: 'e halo' });
    shapes.add('circle', { cx: gripX(), cy: 18, r: 8, class: 'e grip' });
    shapes.add('path', { d: `M${gripX() - 20} 13l-5 5l5 5M${gripX() + 20} 13l5 5l-5 5`, class: 'e' });
    // The beginning of the text, as it reads with these keys.
    const words = [...[ONE, TWO][text]].slice(0, 84);
    let k = 0;
    const lines = [[], []];
    words.forEach((c, at) => { const is_ = c >= 'a' && c <= 'z'; lines[at < 42 ? 0 : 1].push(is_ ? [name(mod(TEXTS[text][k] + shift[k % 2])), right(k++ % 2)] : [c, true]); });
    lines.forEach((line, r) => line.forEach(([c, good], n) => { if (c !== ' ') shapes.add('text', { x: 14 + n * 8.1, y: 264 + r * 21, class: `middle ${good ? 'd' : ''}`, style: 'font-family:var(--mono);stroke:none' }, c); }));
  }
  stage.drawn(draw);
  stage.numbers(() => { const m = move(); return `${counted().length} letters counted | ${m ? `${Math.abs(m)} to the ${m < 0 ? 'left' : 'right'}` : 'not moved'}: [b:A] → [a:${name(mod(m))}]`; });
  stage.handle({ at: () => [gripX(), 18], way: 'sideways', to: (x) => put((x - LEFT) / COL - 13), axes: [{ label: 'How far the upper bars are moved', min: -12, max: 13, step: 1, get: move, set: put }] });
  stage.choice({ label: 'Text', options: ['One key', 'Two keys in turn'], get: () => text, set: (i) => { if (i !== text) { text = i; part = 0; shift = [3, 3]; } } });
  const parts = stage.choice({ label: 'Letters that are counted', options: ['All', '1st, 3rd…', '2nd, 4th…'], get: () => part, set: (i) => { part = i; } });
  stage.again.push(() => parts.show(text === 1));
  parts.show(false);
  const set = (t, p, s) => () => { [text, part, shift] = [t, p, s]; stage.update(); };
  return {
    checks: { one: () => text === 0 && right(0) && !stage.held, half: () => text === 1 && part === 1 && right(0) && !stage.held, both: () => text === 1 && right(0) && right(1) && !stage.held },
    solve: { one: set(0, 0, [-7, -7]), half: set(1, 1, [9, 3]), both: set(1, 2, [9, -5]) },
    film: { both: async (film) => { await film.press('2nd, 4th…', 0.6); await film.set(0, -5); } },
  };
});
