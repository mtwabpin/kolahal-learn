// Fourteen days of recorded connections, four a day, and a thief who gets the site's key on one of them. A finger pulls the day of the theft and the day of the next key.
visual('computers-encrypted-today', (stage) => {
  const DAYS = 14, EACH = 4, S = 24, X0 = 12, TOP = 74, W = 360, H = 292, CALM = 'stroke:none;fill:var(--text)';
  // next: the first day on which only the second key counts.
  let fresh = false, theft = 13, next = 11;
  const X = (d) => X0 + (d - 1) * S, first = (d) => d < next;
  /** In the old way all connections under the stolen key open, whenever it was stolen. With fresh keys none does. */
  const opens = (d) => !fresh && first(d) === first(theft);
  const days = Array.from({ length: DAYS }, (_, i) => i + 1);
  const poses = (d) => d >= theft && first(d) === first(theft), count = () => days.filter(opens).length * EACH, span = () => days.filter(poses).length;

  const svg = stage.svg(W, H, 'A wall of recorded connections, one column for each day, the day a key is stolen, and the days on which each key of the site counts');
  const g = svg.group();
  const grip = (x, y) => { g.add('circle', { cx: x, cy: y, r: 14, class: 'e halo' }); g.add('circle', { cx: x, cy: y, r: 8, class: 'e grip' }); };
  function draw() {
    g.clear();
    const tx = X(theft) + S / 2, left = theft > 7;
    g.add('text', { x: tx + (left ? -22 : 22), y: 30, class: `strong c ${left ? 'end' : ''}` }, `key stolen on day ${theft}`);
    for (const d of days) {
      for (let k = 0; k < EACH; k++) {
        const x = X(d), y = TOP + k * S;
        g.add('rect', { x: x + 1.5, y: y + 1.5, width: S - 3, height: S - 3, rx: 4, class: opens(d) ? 'b area' : 'f area plain', style: opens(d) ? 'fill-opacity:.25' : 'fill-opacity:.22' });
        if (opens(d)) g.add('path', { d: `M${x + 6} ${y + 8}h12M${x + 6} ${y + 12}h12M${x + 6} ${y + 16}h7`, class: 'b' });
        else {
          g.add('rect', { x: x + 8, y: y + 11, width: 8, height: 6, rx: 1.5, class: 'f solid plain' });
          g.add('path', { d: `M${x + 9.5} ${y + 11}v-1.5a2.5 2.5 0 0 1 5 0v1.5`, class: 'f' });
        }
      }
      g.add('text', { x: X(d) + S / 2, y: TOP + EACH * S + 15, class: 'middle' }, d);
      if (poses(d)) g.add('rect', { x: X(d), y: TOP + EACH * S + 24, width: S, height: 10, class: 'c solid plain' });
    }
    g.add('line', { x1: tx, x2: tx, y1: 26, y2: TOP - 2, class: 'c bold' });
    grip(tx, 26);
    const y = 246, cut = X(next);
    g.add('rect', { x: X0, y: y - 15, width: cut - X0 - 2, height: 30, rx: 8, class: 'a area' });
    g.add('rect', { x: cut + 2, y: y - 15, width: X0 + DAYS * S - cut - 2, height: 30, rx: 8, class: 'd area' });
    g.add('text', { x: (X0 + cut - 12) / 2, y: y + 5, class: 'middle', style: CALM }, next > 5 ? 'the site\'s first key' : 'key 1');
    g.add('text', { x: (cut + 12 + X0 + DAYS * S) / 2, y: y + 5, class: 'middle', style: CALM }, next < 10 ? 'its second key' : 'key 2');
    grip(cut, y);
    g.add('text', { x: limit(cut, 76, W - 76), y: 284, class: 'middle' }, `new key from day ${next}`);
  }
  stage.drawn(draw);
  const steal = (v) => { theft = limit(Math.round(v), 1, DAYS); }, renew = (v) => { next = limit(Math.round(v), 3, 12); };
  stage.handle({ at: () => [X(theft) + S / 2, 26], to: (x) => steal((x - X0 - S / 2) / S + 1), way: 'sideways', axes: [{ label: 'Day of the theft', min: 1, max: DAYS, step: 1, get: () => theft, set: steal }] });
  stage.handle({ at: () => [X(next), 246], to: (x) => renew((x - X0) / S + 1), way: 'sideways', axes: [{ label: 'First day of the new key', min: 3, max: 12, step: 1, get: () => next, set: renew }] });
  stage.choice({ label: 'How keys are agreed', options: ['Old way', 'Fresh keys'], get: () => Number(fresh), set: (i) => { fresh = i === 1; } });
  stage.numbers(() => `[b:readable]: ${count()} of ${DAYS * EACH} | [c:can pose as the site]: ${span()} ${span() === 1 && first(theft) ? 'day' : 'days'}${first(theft) ? '' : ' or more'}`);
  const rest = () => !stage.held, put = (f, t, n) => () => { [fresh, theft] = [f, t]; if (n) next = n; stage.update(); };
  return {
    checks: { stolen: () => rest() && !fresh && theft === 6, fresh: () => rest() && fresh, soon: () => rest() && fresh && first(theft) && span() === 1 },
    solve: { stolen: put(false, 6), fresh: () => { fresh = true; stage.update(); }, soon: put(true, 6, 7) },
  };
});
