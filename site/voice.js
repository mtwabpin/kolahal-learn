// Reads aloud with a voice of the browser. tools/site.mjs puts this before site/site.js in one file. Nothing may be sent anywhere for it, as the site
// promises, so only a voice counts that the browser says is on the device (localService).

/** The voices of some systems are jokes, and come first by the alphabet: these are known to speak plainly. */
const PLAIN = /^(Samantha|Daniel|Karen|Moira|Rishi|Microsoft|Google)\b/;
/** The voice to take from those of speechSynthesis: English, and on the device. Of more than one, that of the person's own English, then the browser's first choice. Or null. */
function voiceOf(list, language = '') {
  const tag = (t) => String(t).replace('_', '-').toLowerCase();
  const worth = (v) => (tag(v.lang) === tag(language) ? 8 : 0) + (v.default ? 4 : 0) + (PLAIN.test(v.name) ? 2 : 0) + (/^en-(us|gb)$/.test(tag(v.lang)) ? 1 : 0);
  return list.filter((v) => v.localService === true && /^en(-|$)/.test(tag(v.lang))).sort((a, b) => worth(b) - worth(a))[0] ?? null;
}

/** { can, speak(text), hush() } for window.speechSynthesis and its SpeechSynthesisUtterance, or for none. changed() is called when `can` is another than before: some browsers find their voices late. */
function reader(synth, Utterance, language, changed = () => {}) {
  let voice = null, timer = 0, last = null;
  const look = () => { const had = !!voice; try { voice = voiceOf([...synth.getVoices()], language); } catch { voice = null; } return had !== !!voice; };
  if (synth && Utterance) { look(); synth.addEventListener?.('voiceschanged', () => { if (look()) changed(); }); }
  const hush = () => { clearTimeout(timer); last = null; if (voice) synth.cancel(); };
  return {
    get can() { return !!voice; },
    speak(text) {
      if (!voice) return;
      const busy = synth.speaking || synth.pending;
      hush();
      // It is kept until it is over: a browser may forget one that nothing holds.
      const one = last = Object.assign(new Utterance(text), { voice, lang: voice.lang, rate: 0.85 });
      // Right after a stop some browsers lose the next one.
      if (busy) timer = setTimeout(() => { if (one === last) synth.speak(one); }, 60); else synth.speak(one);
    },
    hush,
  };
}
