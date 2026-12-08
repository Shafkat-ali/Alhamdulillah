import { letters, regions } from './letters.js';
import { quranSamples } from './quran-samples.js';
import { extraPracticeVerses, surahs } from './quran-text.js';

const byLetter = Object.fromEntries(letters.map(letter => [letter.id, letter.glyph]));
const wordRecordings = {};

function verseText(chapter, verse) {
  const text = extraPracticeVerses[chapter + ':' + verse] ??
    surahs.find(item => item.number === chapter)?.verses[verse - 1];
  if (!text) throw new Error('Missing practice verse ' + chapter + ':' + verse);
  return text;
}

function wordRange(chapter, verse, first, last = first) {
  const words = verseText(chapter, verse).split(/\s+/u).filter(word => /\p{Letter}/u.test(word));
  if (first < 1 || last < first || last > words.length) {
    throw new Error('Invalid practice word range ' + chapter + ':' + verse + ':' + first + '–' + last);
  }
  return words.slice(first - 1, last).map((arabic, index) => {
    const parts = [chapter, verse, first + index];
    const clip = parts.map(value => String(value).padStart(3, '0')).join('_');
    const id = 'qaida-word-' + clip;
    wordRecordings[id] = { url: 'https://audio.qurancdn.com/wbw/' + clip + '.mp3', reader: 'Quran Foundation' };
    return { arabic, id };
  });
}

function examples(refs) {
  return refs.trim().split(/\s+/u).map(ref => {
    const [chapter, verse, first, last] = ref.split(/[:-]/u).map(Number);
    const words = wordRange(chapter, verse, first, last);
    const reference = chapter + ':' + verse;
    if (words.length === 1) return { parts: [words[0].arabic], audio: words[0].id, reference };
    const audio = 'qaida-phrase-' + ref;
    wordRecordings[audio] = {
      sequence: words.map(word => word.id), reader: 'Quran Foundation', sequenceLabel: 'word by word',
    };
    return { parts: words.map(word => word.arabic), audio, reference, label: 'Word by word' };
  });
}

function group(title, arabic, instruction, tiles) {
  return { title, arabic, instruction, tiles };
}

function lettersTogether(combinations) {
  return combinations.map(ids => {
    const audio = 'qaida-join-' + ids.join('-');
    wordRecordings[audio] = {
      file: 'joined/' + ids.join('-') + '.mp3',
      sequence: ids.map(id => 'name-' + id),
      reader: 'Ruaa GHAREEB',
      sequenceLabel: 'letter names',
    };
    return { parts: [ids.map(id => byLetter[id]).join('')], audio, label: 'Letter names', letterIds: ids };
  });
}

function fullVerses(refs) {
  return refs.split(' ').map(ref => {
    const [chapter, verse] = ref.split(':').map(Number);
    return { parts: verseText(chapter, verse).split(/\s+/u), verse: [chapter, verse], reference: ref, label: 'Full verse' };
  });
}

const pairEndings = { ba: 'sin', dal: 'ta' };
const joinPairs = letters.map(({ id }) => [id, pairEndings[id] ?? 'ba']);
const brokenPairs = ['alif', 'dal', 'dhal', 'ra', 'zay', 'waw'].flatMap(id => [['lam', id], [id, 'mim']]);
const triples = [
  ['ba', 'ta', 'mim'], ['nun', 'ya', 'lam'], ['sin', 'ba', 'qaf'], ['fa', 'ha', 'ya'],
  ['jim', 'lam', 'sin'], ['sad', 'ba', 'ra'], ['ayn', 'lam', 'mim'], ['ha-deep', 'kaf', 'mim'],
  ['ba', 'alif', 'nun'], ['jim', 'ra', 'ba'], ['mim', 'waw', 'sin'], ['ta', 'dal', 'fa'],
];
const middlePositions = letters.map(({ id }) => [id === 'ba' ? 'ta' : 'ba', id, id === 'lam' ? 'nun' : 'lam']);
const openingTiles = examples('2:1:1 7:1:1 10:1:1 13:1:1 19:1:1 20:1:1 26:1:1 27:1:1 36:1:1 38:1:1 40:1:1 50:1:1 68:1:1');
const hmAsq = [...wordRange(42, 1, 1), ...wordRange(42, 2, 1)];
wordRecordings['qaida-opening-42'] = {
  sequence: hmAsq.map(word => word.id), reader: 'Quran Foundation', sequenceLabel: 'two opening verses',
};
openingTiles.splice(11, 0, { parts: hmAsq.map(word => word.arabic), audio: 'qaida-opening-42', reference: '42:1–2' });

export const qaidaPractice = {
  joining: [
    group('Recognize letters in pairs', 'حروف الهجاء المركبة',
      'Read from the right. Tap any pair to hear both letter names in order. These examples have no vowel marks.',
      lettersTogether(joinPairs)),
    group('Where a join breaks', 'الحروف التي لا تتصل بما بعدها',
      'Alif, Dāl, Dhāl, Rāʾ, Zāy, and Wāw can join to a letter before them. They leave a break before the next letter.',
      lettersTogether(brokenPairs)),
    group('Find the middle letter', 'الحروف في أول الكلمة ووسطها وآخرها',
      'Name all three letters. Find what changes in the middle position, and check whether the middle letter joins on both sides.',
      lettersTogether(triples)),
    group('Every letter in the middle', 'جميع الحروف في الوسط',
      'Name the three letters from right to left. Compare the middle shape when it connects on both sides or leaves a break.',
      lettersTogether(middlePositions)),
    group('Hear the complete words', 'استمع إلى الكلمات كاملة',
      'Compare the letter-name drills سبق and موس with these exact Quran recordings of سَبَقَ and مُوسَىٰٓ.',
      examples('8:68:5 79:15:4')),
  ],
  'quran-openings': [
    group('The separate letters', 'الحروف المقطعة',
      'Name the letters separately, from the right. Notice the different lengths in the recordings and practice them with a teacher.',
      openingTiles),
  ],
  vowels: [
    group('Letters with short vowels', 'الحروف المتحركة',
      'Listen to the first vowel in each recorded word. The practice tile plays the whole word shown.',
      examples('80:1:1 87:2:2 111:2:6 105:1:4 112:2:2 111:1:4 109:6:2 96:1:2 103:3:7 86:6:1 112:1:1 98:3:2 106:4:4 81:1:3 88:2:1')),
  ],
  words: [
    group('Blend two and three letters', 'قراءة الكلمات القصيرة',
      'Say the vowel with each consonant, then blend the word and compare with the recording.',
      examples('112:1:2 94:6:2 96:2:3 112:3:1 109:2:3 105:1:4 87:3:2 90:3:3 111:2:6 80:1:1 113:3:5 113:5:5')),
  ],
  tanween: [
    group('Letters with tanween', 'الحروف المنونة',
      'Compare the three doubled vowel marks. Listen for the continuation ending and check with a teacher how it changes at a stop.',
      examples('78:13:2 78:31:3 79:5:2 80:28:2 94:6:4 110:2:7 80:15:2 86:6:4 89:2:2 90:4:5 113:3:3 104:1:3 88:2:1 98:3:2 111:5:3 112:1:4 83:26:2 97:5:1')),
  ],
  'vowel-review': [
    group('Practice with short vowels and tanween', 'تدريبات على الحركات والتنوين',
      'Read the short vowel first. Compare a word with a single vowel ending to a word marked with a doubled ending.',
      examples('80:1:1 78:13:2 105:1:4 111:1:4 90:3:3 104:1:3 105:3:1 88:2:1 86:6:1 98:3:2 113:5:5 112:1:4')),
  ],
  'small-signs': [
    group('Small alif, yāʾ, and wāw', 'الألف الصغيرة والياء الصغيرة والواو الصغيرة',
      'Look for a raised alif in the first four words, a small yāʾ after hāʾ in the next two, and a small wāw after hāʾ in the last four. A qualified teacher can show when the small signs are sounded in connected reading.',
      examples('1:3:1 1:2:4 82:6:2 83:26:4 84:7:5 100:4:2 80:19:3 83:26:1 99:7:6 111:2:4')),
  ],
  madd: [
    group('Letters of madd and līn', 'حروف المد واللين',
      'Compare the long ā, ī, and ū words with the ay and aw sounds in the last six examples.',
      examples('86:2:4 98:1:7 110:2:4 105:1:7 111:5:1 112:3:4 101:5:2 86:3:2 105:1:3 106:1:2 88:12:2 79:46:8 108:1:3 106:4:7')),
    group('Practice with tanween, madd, and līn', 'تدريبات على التنوين وحروف المد وحرفي اللين',
      'Find the long vowel or glide before you listen. Compare the vowel endings with the tanween lesson.',
      examples('83:1:1 88:12:2 78:36:4 78:14:4 86:6:3 106:4:4 106:4:7 105:3:3 89:2:1 78:13:2 90:14:2 88:6:3')),
  ],
  sukoon: [
    group('Practice with sukoon', 'تدريبات على السكون',
      'Find the consonant with no following vowel. Read the preceding vowel and close the syllable on that consonant.',
      examples('90:4:1 90:4:2 105:2:2 94:6:3 89:1:1 89:2:2 81:15:2 96:1:1 109:1:1 112:3:2 112:3:4 112:3:1 100:3:2 80:28:2 85:12:2 81:3:3')),
  ],
  shaddah: [
    group('Practice with shaddah', 'تدريبات على الشدة',
      'Find the doubled consonant. Point to the vowel on it before comparing with the recording.',
      examples('96:5:1 107:1:3 87:3:2 87:2:3 104:4:4 85:12:3 87:2:1 89:20:3 98:3:3 111:4:2 81:6:3 86:3:2')),
  ],
  'combined-marks': [
    group('Practice with shaddah and sukoon', 'تدريبات على الشدة والسكون',
      'Spot the doubled consonant and the unvowelled consonant before you listen.',
      examples('111:1:1 81:1:3 81:6:3 81:3:3 89:3:1 90:17:7 81:2:2-3 84:1:2-3')),
    group('Two shaddahs in one word', 'تدريبات على الشدتين في كلمة',
      'Find the two written shaddahs. An initial shaddah can reflect how the word links to the preceding word. Check the connected reading with a teacher.',
      examples('80:7:4 113:4:3 1:7:9 89:19:4 104:9:3')),
    group('Shaddah and sukoon with madd', 'تدريبات على الشدة والسكون مع المد',
      'Find a long vowel in each example and compare where the shaddah or sukoon falls. Practice recitation lengths with a teacher.',
      examples('1:7:9 79:34:2-4 97:1:1-3 93:7:2 86:3:1-2 81:16:1-2 108:1:2-3')),
  ],
  'quran-words': [
    group('Words from across the Quran', 'كلمات قرآنية',
      'Read the whole word from the right and check the verse reference to find it in context.',
      examples('101:4:4 101:4:5 101:5:3 101:5:4 97:2:4-5 98:1:6-7 107:7:1-2 102:3:2-3 109:6:1-2 110:2:2-3 105:4:1-2 82:4:2-3')),
  ],
  makharij: regions.map((region, index) => group(region.title,
    ['الشفتان', 'اللسان', 'الحلق', 'الجوف', 'الخيشوم'][index], region.description,
    letters.filter(letter => region.ids ? region.ids.includes(letter.id) : letter.region === region.id)
      .map(letter => ({ parts: [letter.glyph], audio: 'letter-' + letter.id, label: letter.name })))),
  tajweed: [
    group('Sun letters and moon letters', 'الحروف الشمسية والقمرية',
      'Compare how the definite article sounds before a sun letter and before a moon letter. Read each word, then listen to its verse for context.',
      examples('81:1:2 81:2:2 89:3:1 112:2:2 81:3:2 89:1:1 101:2:2 108:1:3')),
    group('Ghunnah and qalqalah', 'الغنة والقلقلة',
      'Compare the resonance of doubled Nūn or Mīm with the release in the last five examples. Practice both with a teacher.',
      examples('78:31:1 81:2:2 94:6:1 90:17:1 114:6:2 90:4:1 90:4:2 85:12:2 112:3:2 97:2:5')),
    group('Nūn sākinah and tanween in context', 'أحكام النون الساكنة والتنوين',
      'In these full verses, find a clear Nūn before ḥāʾ, an assimilated sound, a hidden sound, and a conversion before bāʾ. Compare timing with a teacher.',
      fullVerses('101:11 104:1 114:4 92:8')),
  ],
  'connected-review': [
    group('Review earlier lessons', 'تدريبات على ما سبق',
      'Tap a colored phrase to hear just those words, one by one. Colors help track the word boundaries.',
      examples('1:7:8-9 89:19:3-4 100:11:1-3 90:17:6-7 103:3:8-9 98:2:5-6 101:4:4-5 101:5:3-4 97:2:4-5 109:6:3-4 104:9:1-3 105:4:1-2 89:20:3-4 85:15:1-3')),
    group('Hear the whole verse in connected reading', 'قراءة الآيات متصلة',
      'Tap a verse to hear the passage shown as connected recitation. Contrast it with the separate words above.',
      fullVerses('1:7 89:19 100:11 97:5 101:5 105:4 109:6 94:6 95:4 108:1')),
  ],
  'uthmani-spelling': [
    group('Words whose written form needs a reading cue', 'كلمات تختلف فيها الكتابة عن القراءة',
      'Look for the small alif in the first two words and the dotless alif shape in the third. The marked alif after the plural wāw in the fourth word is silent. Ask a teacher how the last word is read in continuation and at a stop.',
      examples('1:6:2 83:9:1 87:3:3 98:1:4 18:38:1')),
  ],
};

// Retain all distinct short forms with explicit vowel or sukoon marks found
// in the bundled chapters, excluding words already present in the drills.
const existing = new Set([
  ...Object.values(quranSamples).map(sample => sample.arabic),
  ...Object.values(qaidaPractice).flatMap(groups =>
    groups.flatMap(({ tiles }) => tiles.filter(tile => tile.reference && tile.parts.length === 1).map(tile => tile.parts[0]))),
]);
const extraWords = [[], []];
const shortWord = /^(?:[أإؤئءب-غف-ي][ًٌٍَُِْ]){2,3}$/u;
for (const { number, verses } of surahs) {
  for (const [verseIndex, verse] of verses.entries()) {
    const words = verse.split(/\s+/u).filter(word => /\p{Letter}/u.test(word));
    for (const [index, word] of words.entries()) {
      if (!shortWord.test(word) || existing.has(word)) continue;
      existing.add(word);
      extraWords[word.length / 2 - 2].push(number + ':' + (verseIndex + 1) + ':' + (index + 1));
    }
  }
}
qaidaPractice.words.push(
  group('More two-letter Quran words', 'كلمات قرآنية من حرفين',
    'Tap any tile to hear the word. Find its verse reference in Quran Reading to hear it in context.', examples(extraWords[0].join(' '))),
  group('More three-letter Quran words', 'كلمات قرآنية من ثلاثة أحرف',
    'Read the marked letters from right to left, then tap the tile and compare with the recording.', examples(extraWords[1].join(' '))),
);

export { wordRecordings as qaidaRecordings };
