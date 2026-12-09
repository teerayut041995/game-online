export function createAudio({enabled = true} = {}) {
  let active = null, destroyed = false;
  function stop() { active?.finish('cancelled'); }
  return {
    stop,
    setEnabled(value) { enabled = Boolean(value); if (!enabled) stop(); },
    play({url, text = ''}) {
      stop();
      if (destroyed || !enabled) return Promise.resolve('disabled');
      return new Promise(resolve => {
        let media, speech, timer, settled = false;
        const job = {finish(result) {
          if (settled) return;
          settled = true; clearTimeout(timer);
          if (media) { media.onended = media.onerror = null; media.pause(); media.removeAttribute('src'); media.load(); }
          if (speech) { speech.onend = speech.onerror = null; globalThis.speechSynthesis?.cancel(); }
          if (active === job) active = null;
          resolve(result);
        }};
        active = job;
        timer = setTimeout(() => job.finish('timeout'), 15000);
        function fallback() {
          if (settled) return;
          if (media) { media.onended = media.onerror = null; media.pause(); }
          if (speech) return;
          if (!text || !globalThis.speechSynthesis || !globalThis.SpeechSynthesisUtterance) { job.finish('unavailable'); return; }
          try {
            speech = new SpeechSynthesisUtterance(text); speech.lang = 'th-TH';
            speech.onend = () => job.finish('ended'); speech.onerror = () => job.finish('unavailable');
            speechSynthesis.speak(speech);
          } catch { job.finish('unavailable'); }
        }
        if (!url) { fallback(); return; }
        try {
          media = new Audio(url);
          media.onended = () => job.finish('ended'); media.onerror = fallback;
          Promise.resolve(media.play()).catch(fallback);
        } catch { fallback(); }
      });
    },
    destroy() { destroyed = true; stop(); },
  };
}
