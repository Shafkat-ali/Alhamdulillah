import { letters } from './letters.js';
import { quranSamples } from './quran-samples.js';
import { surahs } from './quran-text.js';

export const reciter = 'Aaqib Azeez';
export const streamingReciter = 'Mishari Rashid Alafasy';
// Verse starts fall in the pauses before each ayah of the original CC0 file.
export const verseStarts = [7.40, 11.68, 15.26, 19.77];

export function readingRecordingId(number, verse = 'full') {
  return (number === 112 ? 'reading-' : 'surah-' + number + '-') + verse;
}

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
  ...Object.fromEntries(surahs.filter(surah => surah.number !== 112).flatMap(({ number, verses }) => [
    [readingRecordingId(number), {
      url: 'https://download.quranicaudio.com/qdc/mishari_al_afasy/murattal/' + number + '.mp3',
      reader: streamingReciter,
    }],
    ...verses.map((_, index) => [readingRecordingId(number, index + 1), {
      url: 'https://verses.quran.com/Alafasy/mp3/' + String(number).padStart(3, '0') +
        String(index + 1).padStart(3, '0') + '.mp3',
      reader: streamingReciter,
    }]),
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
