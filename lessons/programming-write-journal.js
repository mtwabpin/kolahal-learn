// A diary before the work: two writes go into the journal first, then an "ok", and only then to their places. The power can go out between any two steps.
visual('programming-write-journal', (stage) => {
  const W = 360, H = 262, LEFT = 12, P = 28, DISK = 158, EDGE = 112, INK = 'stroke:none;fill:var(--text)';
  const PLACES = [4, 5], OLD = ['1', '9'], NEW = ['2', '0'], DIARY = [8, 9, 10], CARDS = ['block 4: 2', 'block 5: 0', 'ok'], NOTES = ['4:2', '5:0', 'ok'];
  let step, on, cutAt, ended, wrote, holds, noted, pull = null; // step: 0 to 2 fill the journal, 3 and 4 write to the places, 5 is the end
  function start() { [step, on, cutAt, ended, wrote, holds, noted] = [0, true, null, '', 0, [...OLD], 0]; }
  start();
  function next() {
    if (!on || step >= 5 || ended) return;
    if (step < 3) noted++; else holds[step - 3] = NEW[step - 3];
    step++;
    wrote++;
    if (step === 5) [noted, ended] = [0, 'done'];
  }
  function power() {
    if (on) { [on, pull] = [false, null]; if (!ended) cutAt = step; return; }
    on = true;
    if (ended || cutAt === null) return;
    // The start of the computer: what has its ok is done again, anything else is thrown away.
    if (noted === 3) { holds = [...NEW]; wrote += 2; ended = 'again'; } else ended = noted ? 'dropped' : 'nothing';
    noted = 0;
  }
  const X = (i) => LEFT + P * (i + 0.5), card = () => step % 3, home = () => [64 + card() * 112, 46], works = () => on && !ended;
  const target = () => X(step < 3 ? DIARY[step] : PLACES[step - 3]);
  const svg = stage.svg(W, H, 'The memory with two writes and an ok, and the disk with a file and a journal');
  const g = svg.group(), arrow = svg.arrow('e dashed'), over = svg.group();
  const text = (x, y, words, c = '', style = null) => g.add('text', { x, y, class: c, style }, words);
  function draw() {
    if (pull && !stage.held) { const { y } = pull; pull = null; if (y > EDGE) next(); }
    g.clear();
    over.clear();
    g.add('rect', { x: 6, y: 20, width: 348, height: 52, rx: 10, class: on ? 'f' : 'f dashed' });
    text(LEFT, 14, on ? 'Memory: what is to be written' : 'Memory: empty without power');
    if (works()) {
      CARDS.forEach((c, k) => {
        const mine = k === card(), x = 64 + k * 112;
        if (mine) return;
        g.add('rect', { x: x - 48, y: 30, width: 96, height: 32, rx: 6, class: 'f' });
        text(x, 51, c, 'middle', 'stroke:none');
      });
      const [x, y] = pull ? [pull.x, pull.y] : home();
      over.add('rect', { x: x - 48, y: y - 16, width: 96, height: 32, rx: 6, class: 'd bold', style: 'fill:var(--card)' });
      over.add('rect', { x: x - 48, y: y - 16, width: 96, height: 32, rx: 6, class: 'd area bold' });
      over.add('text', { x: x + 10, y: y + 5, class: 'middle', style: INK }, CARDS[card()]);
      over.add('circle', { cx: x - 36, cy: y, r: 7, class: 'e grip' });
      arrow.to(x, y + 18, target(), DISK - 4);
    } else {
      arrow.show(false);
      text(180, 51, !on ? 'The power is off' : { done: 'Done: all is in its place', again: 'Done again from the journal', dropped: 'No ok: the journal is thrown away', nothing: 'Nothing had been written' }[ended], 'middle strong', INK);
    }
    for (let i = 0; i < 12; i++) {
      const k = PLACES.indexOf(i), j = DIARY.indexOf(i), other = [0, 1, 2, 7].includes(i), fresh = k >= 0 && holds[k] === NEW[k];
      g.add('rect', { x: X(i) - 12, y: DISK, width: 24, height: 34, rx: 4, class: k >= 0 ? `${fresh ? 'd' : 'a'} area` : j >= 0 ? (j < noted ? 'b area' : 'b dashed') : other ? 'f area plain' : 'f dashed' });
      if (k >= 0) text(X(i), DISK + 22, holds[k], 'middle', INK);
      if (j >= 0 && j < noted) text(X(i), DISK + 22, NOTES[j], 'middle', INK);
      text(X(i), DISK + 49, i, 'middle');
    }
    text((X(4) + X(5)) / 2, DISK + 74, 'file', 'middle a');
    text(X(9), DISK + 74, 'journal', 'middle b');
    g.add('path', { d: `M${X(4) - 12} ${DISK + 58}H${X(5) + 12}`, class: 'a bold' });
    g.add('path', { d: `M${X(8) - 12} ${DISK + 58}H${X(10) + 12}`, class: 'b bold' });
    const half = holds.join('') === '29';
    text(LEFT, DISK + 98, `The file on the disk: ${holds.join('')}${half ? ', neither old nor new' : ''}`, half ? 'c' : '', half ? null : INK);
  }
  stage.drawn(draw);
  const grip = stage.handle({
    at: () => (pull ? [pull.x, pull.y] : home()), to: (x, y) => { if (works()) pull = { x: limit(x, 50, 310), y: limit(y, 20, 190) }; },
    axes: [{ label: 'The next write: 1 does it', min: 0, max: 1, step: 1, get: () => 0, set: (v) => { if (v) next(); } }],
  });
  const show = () => grip.show(works());
  stage.again.push(show);
  show();
  stage.numbers(() => `Blocks written so far: **${wrote}**`);
  stage.buttons([[() => (works() ? 'Next write' : 'Start again'), () => { if (works()) next(); else start(); }], [() => (on ? 'Power off' : 'Power on'), power]]);
  const run = (n) => () => { start(); pull = null; for (let i = 0; i < n; i++) next(); power(); power(); stage.update(); };
  const film = (n) => async (f) => {
    if (!works()) await f.press('Start again', 0);
    for (let i = 0; i < n; i++) if (i || n > 2) await f.press('Next write', 0); else await f.move(home(), [target(), DISK + 17], 0.8);
    await f.press('Power off', 0.3);
    await f.press('Power on', 0.3);
  };
  return {
    checks: { dropped: () => on && ended === 'dropped', again: () => on && ended === 'again' && cutAt === 3, half: () => on && ended === 'again' && cutAt === 4 },
    solve: { dropped: run(2), again: run(3), half: run(4) },
    film: { dropped: film(2), again: film(3), half: film(4) },
  };
});
