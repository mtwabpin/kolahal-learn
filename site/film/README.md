# The film of a lesson

A short upright video, made from a lesson's data and its drawing. Nothing is written for it.

- `index.html`, `film.js`, `film.css`: the page to choose, play and record. Its address is `film/#<subject>/<chapter>/<lesson>`.
- `frame.html`, `frame.js`, `frame.css`: the picture itself, 540 by 960 units, which are 1080 by 1920 pixels. `clock.js` is its clock.
- `plan.js`: what is shown when, how texts are split, and the subtitles.
- `tools/run.sh video.mjs <lesson> --out <folder>` makes an .mp4 and an .srt. `--check` tries the films of all lessons and names the tasks
  that no finger can show. `--page` shows this page without making the website first.

The finger moves the parts of `stage.parts` from where they are to where `solve` puts them, or taps a button and waits until the task is done.

A lesson for small children (`"young": true`) has other scenes: its tasks, the name, its first question with the pictures, and what to keep.

## A film of a drawing's own

A drawing that is tapped, or dragged by its own code, says itself what the finger does, for each task by the name of its check. It goes
beside `checks` and `solve`, and is used before anything else:

```js
film: {
  fence: async (film) => {
    await film.tap(120, 64);                      // a tap at a place, in units of the drawing
    await film.move([40, 90], [200, 90], 1.2);    // a drag in 1.2 seconds, as a finger would do it
    await film.move([40, 90], [200, 90], 1.2, (x, y) => { … }); // the same, but this changes the drawing
    await film.press('Run');                      // a button, by its words
    await film.press('Run', 2);                   // and 2 seconds to look at what it does
    await film.set(0, 3.5);                       // a control or a handle by its place in stage.parts, to its value (or its values)
    await film.wait(0.5);
  },
},
```

It starts from the drawing as the task before left it. It is run once quickly to see how long it takes, so it has to do the same each time. If the task isn't
done at its end, `solve` does the rest. Keep it under 6 seconds.
