import { letters } from './letters.js';

export const reciter = 'Aaqib Azeez';
// Verse starts fall in the pauses before each ayah of the original CC0 file.
export const verseStarts = [7.40, 11.68, 15.26, 19.77];

// These licensed human previews demonstrate individual letter sounds.
// See audio/README.md for the source, review scope, and license.
export const recordings = {
  ...Object.fromEntries(letters.flatMap(({ id }) => [
    ['letter-' + id, { file: 'letters/' + id + '.mp3', reader: 'Ruaa GHAREEB', letterPreview: 'sound' }],
    ['name-' + id, { file: 'names/' + id + '.mp3', reader: 'Ruaa GHAREEB', letterPreview: 'name' }],
  ])),
  'reading-full': { file: 'al-ikhlas/full.mp3', reader: reciter },
  ...Object.fromEntries(verseStarts.map((_, index) => [
    'reading-' + (index + 1), { file: 'al-ikhlas/' + (index + 1) + '.mp3', reader: reciter },
  ])),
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
    player.ontimeupdate = null;
    player.pause();
    player = undefined;
  }
  speech?.cancel();
}

export function audioLabel(id, preview) {
  if (recordings[id]?.letterPreview) return 'Play letter ' + recordings[id].letterPreview;
  if (recordings[id]) return 'Play recording';
  return preview ? 'Play synthetic preview' : '';
}

export async function playAudio(id, preview, report, onTime) {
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
    if (onTime) player.ontimeupdate = event => {
      if (currentRun === run) onTime(event.currentTarget.currentTime);
    };
    try {
      await player.play();
      notify((recording.letterPreview ? 'Playing letter ' + recording.letterPreview + ' · ' : 'Recorded voice · ') + recording.reader);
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
