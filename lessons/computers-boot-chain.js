// Each link checks the next: a part is started only if its fingerprint is the one that the part before it has written down. A finger changes a part, or writes a new fingerprint one link up.
visual('computers-boot-chain', (stage) => {
  const W = 360, ROW = 76, TALL = 62, H = 4 * ROW - 2, TAG = 304, INK = 'stroke:none;fill:var(--text)', FROM = 92, STEP = 12;
  const NAMES = ['Chip', 'Starter', 'Kernel', 'System'];
  /** A toy for a fingerprint: 256 different ones, where real ones have 2 to the power of 256. It changes with the code and with what is written down; 138 is chosen so that no other state here gives the chip's number. */
  const print = (code, next) => ((code * 37 + next * 11 + 138) ^ ((code * 5 + next) >> 2)) & 255;
  const hex = (n) => n.toString(16).toUpperCase().padStart(2, '0');
  let code = [0, 3, 5, 2], written = [0, 0, 0, 0], pulled = 0, y = 0; // written: the fingerprint that each part has for the next one
  const prints = () => code.map((c, i) => print(c, i < 3 ? written[i] : 0));
  for (const i of [2, 1, 0]) written[i] = prints()[i + 1];
  const FIRST = { code: [...code], written: [...written] };
  /** How many parts run: the chip always does, and each next one only if it fits. */
  const runs = () => { const p = prints(); let n = 1; while (n < 4 && written[n - 1] === p[n]) n++; return n; };

  const Y = (i) => i * ROW + 2, slotY = (i) => Y(i) + 46, tagY = (i) => Y(i) + 17;
  const svg = stage.svg(W, H, 'Four parts from top to bottom: chip, starter, kernel and system. Each has the fingerprint of the next one written down');
  const g = svg.group(), arrows = [0, 1, 2].map(() => svg.arrow('d heavy')), top = svg.group();
  const tag = (to, x, at, text, c, solid) => {
    to.add('rect', { x: x - 20, y: at - 12, width: 40, height: 24, rx: 6, style: 'fill:var(--card);stroke:none' });
    to.add('rect', { x: x - 20, y: at - 12, width: 40, height: 24, rx: 6, class: `${c} ${solid ? 'area bold' : 'dashed'}` });
    to.add('text', { x, y: at + 5, class: 'middle', style: `${INK};font-family:var(--mono);font-weight:600` }, text);
  };
  stage.drawn(() => {
    g.clear();
    top.clear();
    const n = runs(), p = prints(), signs = [];
    NAMES.forEach((name, i) => {
      const on = i < n, c = on ? 'd' : i === n ? 'c' : 'f', o = Y(i);
      g.add('rect', { x: 28, y: o, width: W - 32, height: TALL, rx: 12, class: `${c} area ${i <= n ? 'bold' : ''}`, style: `fill-opacity:${on ? 0.18 : 0.08}` });
      g.add('text', { x: 40, y: o + 22, class: 'strong', style: INK }, name);
      if (!i) g.add('text', { x: 40, y: o + 48, style: 'stroke:none' }, 'can\'t be changed');
      else {
        g.add('text', { x: 40, y: o + 48 }, 'code');
        g.add('path', { d: `M${FROM} ${o + 43}H${FROM + 9 * STEP}`, class: 'grid', style: 'stroke-width:5' });
      }
      g.add('text', { x: 104, y: o + 22, class: on ? 'd' : i === n ? 'c' : '', style: 'stroke:none' }, on ? 'runs' : i === n ? 'refused' : 'not reached');
      if (i) g.add('text', { x: TAG - 28, y: tagY(i) + 5, class: 'end', style: 'stroke:none' }, 'fingerprint');
      if (i < 3) {
        g.add('text', { x: TAG - 28, y: slotY(i) + 5, class: 'end', style: 'stroke:none' }, 'next');
        tag(g, TAG, slotY(i), hex(written[i]), i ? 'b' : 'f', true);
        signs.push([i, written[i] === p[i + 1]]);
      }
      if (i < n - 1) arrows[i].to(14, o + 30, 14, Y(i + 1) + 34, 11); else if (i < 3) arrows[i].show(false);
      if (i) {
        const x = FROM + code[i] * STEP;
        top.add('circle', { cx: x, cy: o + 43, r: 14, class: 'a halo' });
        top.add('circle', { cx: x, cy: o + 43, r: 8, class: 'a grip' });
      }
    });
    for (const [i, same] of signs) {
      top.add('circle', { cx: TAG + 34, cy: Y(i) + ROW - 7, r: 10, class: same ? 'd' : 'c', style: 'fill:var(--card)' });
      top.add('text', { x: TAG + 34, y: Y(i) + ROW - 2, class: `${same ? 'd' : 'c'} middle strong` }, same ? '=' : '≠');
    }
    for (const i of [1, 2, 3]) {
      tag(top, TAG, tagY(i), hex(p[i]), 'e', pulled !== i);
      if (pulled === i) tag(top, TAG, y, hex(p[i]), 'e', true);
    }
  });
  const settle = stage.draw;
  const write = (i) => { if (i > 1) written[i - 1] = prints()[i]; }; // the chip keeps what it has
  stage.draw = () => {
    if (!stage.held && pulled) { if (y < tagY(pulled) - 22) write(pulled); pulled = 0; }
    settle();
  };
  for (const i of [1, 2, 3]) {
    stage.handle({
      at: () => [FROM + code[i] * STEP, Y(i) + 43], way: 'sideways', to: (x) => { code[i] = limit(Math.round((x - FROM) / STEP), 0, 9); },
      axes: [{ label: `Code of the ${NAMES[i]}`, min: 0, max: 9, step: 1, get: () => code[i], set: (v) => { code[i] = v; } }],
    });
    stage.handle({
      at: () => [TAG, tagY(i)], way: 'upright', to: (x, to) => { pulled = i; y = limit(to, slotY(i - 1), tagY(i)); },
      axes: [{ label: `Write the fingerprint of the ${NAMES[i]} into the ${NAMES[i - 1]}`, min: 0, max: 1, step: 1, get: () => Number(written[i - 1] === prints()[i]), set: (v) => { if (v) write(i); } }],
    });
  }
  stage.numbers(() => { const n = runs(); return n === 4 ? 'All four run' : `The ${NAMES[n - 1].toLowerCase()} doesn't start the ${NAMES[n].toLowerCase()}: ${hex(prints()[n])} isn't ${hex(written[n - 1])}`; });
  const is1 = () => !stage.held && runs() === 1, go = (f) => () => { code = [...FIRST.code]; written = [...FIRST.written]; f(); stage.update(); };
  let broken = false; // something was changed before all ran again
  return {
    checks: {
      kernel: () => !stage.held && runs() === 2 && code[2] !== FIRST.code[2],
      up: () => { broken ||= is1(); return is1() && written[1] === prints()[2] && written[1] !== FIRST.written[1]; },
      back: () => { broken ||= runs() < 4; return !stage.held && broken && runs() === 4; },
    },
    solve: {
      kernel: go(() => { code[2] = 8; }),
      up: go(() => { code[2] = 8; write(2); }),
      back: go(() => { broken = true; }),
    },
    film: {
      up: async (film) => { await film.move([TAG, tagY(2)], [TAG, slotY(1)], 1); await film.wait(0.6); },
      back: async (film) => { await film.set(2, 5); if (runs() < 4) await film.move([TAG, tagY(2)], [TAG, slotY(1)], 1); await film.wait(0.6); },
    },
  };
});
