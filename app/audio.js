// Maps content keys to licensed and teacher-reviewed files.
export const recordings = {
  // 'letter-ba': { file: 'letters/ba.mp3', reader: 'Reader name' },
};

const speech = globalThis.speechSynthesis;
let player;
let run = 0;

export function stopAudio() {
  run++;
  if (player) {
    player.onended = null;
    player.onerror = null;
    player.pause();
    player = undefined;
  }
  speech?.cancel();
}

export function audioLabel(id, preview) {
  if (recordings[id]) return 'Play recording';
  return preview ? 'Play synthetic preview' : '';
}

export async function playAudio(id, preview, report) {
  stopAudio();
  const currentRun = run;
  const notify = message => {
    if (currentRun === run) report(message);
  };
  const recording = recordings[id];
  if (recording) {
    player = new Audio(new URL('../audio/' + recording.file, import.meta.url));
    player.onended = () => notify('Recording finished.');
    player.onerror = () => notify('This recording could not be played.');
    try {
      await player.play();
      notify('Recorded voice · ' + recording.reader);
    } catch {
      notify('This recording could not be played.');
    }
    return;
  }
  const voice = speech?.getVoices().find(candidate => /^ar(?:-|_|$)/i.test(candidate.lang));
  if (!preview || !voice || typeof SpeechSynthesisUtterance === 'undefined') {
    notify('No Arabic preview voice is available in this browser.');
    return;
  }
  const utterance = new SpeechSynthesisUtterance(preview);
  utterance.lang = voice.lang;
  utterance.voice = voice;
  utterance.rate = 0.8;
  utterance.onend = () => notify('Synthetic preview finished.');
  utterance.onerror = () => notify('The browser could not play the synthetic preview.');
  notify('Playing synthetic audio (unverified).');
  speech.speak(utterance);
}
