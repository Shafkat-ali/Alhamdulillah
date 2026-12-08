import { letters } from './letters.js';
import { quranSamples } from './quran-samples.js';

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
  'joining-2': { file: 'pairs/ba-ta.mp3', reader: 'Ruaa GHAREEB' },
  'joining-3': { file: 'pairs/dal-ba.mp3', reader: 'Ruaa GHAREEB' },
  ...Object.fromEntries(verseStarts.map((_, index) => [
    'reading-' + (index + 1), { file: 'al-ikhlas/' + (index + 1) + '.mp3', reader: reciter },
  ])),
  ...Object.fromEntries(Object.entries(quranSamples).map(([id, sample]) => [
    id, { url: sample.url, reader: 'Quran Foundation', reference: sample.reference },
  ])),
  // 'letter-ba': { file: 'letters/ba.mp3', reader: 'Reader name' },
};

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
}

export function audioLabel(id) {
  if (recordings[id]?.letterPreview) return 'Play letter ' + recordings[id].letterPreview;
  if (recordings[id]?.reference) return 'Listen to example';
  if (recordings[id]) return 'Play recording';
  return '';
}

export async function playAudio(id, report, onTime) {
  stopAudio();
  const currentRun = run;
  const notify = message => {
    if (currentRun === run) report(message);
  };
  const recording = recordings[id];
  if (!recording) {
    notify('A recording is not available for this example.');
    return;
  }
  player = new Audio(recording.url ?? new URL('../audio/' + recording.file, import.meta.url));
  player.onended = () => notify('Recording finished.');
  player.onerror = () => notify('This recording could not be played.');
  if (onTime) player.ontimeupdate = event => {
    if (currentRun === run) onTime(event.currentTarget.currentTime);
  };
  try {
    await player.play();
    notify((recording.letterPreview ? 'Playing letter ' + recording.letterPreview + ' · ' : 'Playing recording · ') + recording.reader);
  } catch {
    notify('This recording could not be played.');
  }
}
