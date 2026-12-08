import { letters } from './letters.js';
import { alIkhlas, quranOpenings } from './quran-text.js';
import { quranSamples } from './quran-samples.js';

const card = (arabic, heading, body, samples) => ({ arabic, heading, body, samples });
const guidedCard = (arabic, heading, steps, audioKey, samples) => ({ arabic, heading, steps, audioKey, samples });
const question = (prompt, arabic, correct, distractors, explanation, arabicOptions = false) => ({
  prompt, arabic, correct, distractors, explanation, arabicOptions,
});

export const units = [
  { title: 'From letters to words', description: 'Name the letters, spot them in pairs, and learn to read your first words.' },
  {
    title: 'Reading marks',
    description: 'Practice doubled vowel endings, long vowels, Sukoon, and Shaddah.',
    transition: 'You have read short vowels in words. Start here by comparing one vowel mark with its doubled form, then listen for what changes at the end of a word.',
  },
  {
    title: 'Quran reading',
    description: 'Practice articulation, introductory Tajweed, and short surahs.',
    transition: 'Look for the same signs you just practiced in two words from Al-Fatihah. Read each word on its own before moving on to a complete surah.',
  },
];

export const lessons = [
  {
    id: 'letters', title: 'Single letters', icon: 'أ', unit: 0,
    description: 'Meet all 28 letters and notice how their shapes and dots differ.',
    cards: [{ letters }],
    questions: [1, 5, 10, 12, 17, 21, 27].map(index => {
      const letter = letters[index];
      return question('Which letter is this?', letter.glyph, letter.name,
        [1, 2, 3].map(offset => letters[(index + offset) % letters.length].name),
        letter.glyph + ' is called ' + letter.name + '.');
    }),
  },
  {
    id: 'joining', title: 'Join two letters', icon: 'بت', unit: 0,
    description: 'Recognize beginning, middle, and final shapes. Start with pairs before adding vowel marks.',
    cards: [
      guidedCard('بـ  ـبـ  ـب', 'Follow the shape of Bāʾ', [
        'Start at the right with the beginning form.',
        'Move left to the middle and final forms.',
        'Find the single dot below Bāʾ in all three shapes.',
      ], 'name-ba'),
      guidedCard('بت', 'Find two letters in one shape', [
        'Point to Bāʾ on the right. It has one dot underneath.',
        'Move left to Tāʾ. Look for its two dots above.',
        'Say the two letter names in order.',
      ]),
      guidedCard('دب', 'Spot the break inside a pair', [
        'Find Dāl on the right and Bāʾ on the left.',
        'Notice the space after Dāl. It leaves a break before Bāʾ.',
        'Name both letters from right to left.',
      ]),
    ],
    questions: [
      question('Which is the middle form of Bāʾ?', '', 'ـبـ', ['بـ', 'ـب'], 'The middle form connects on both sides.', true),
      question('Which letter do you name first in this pair?', 'بت', 'Bāʾ', ['Tāʾ', 'Dāl'], 'Bāʾ is on the right and has one dot underneath.'),
      question('Which letter leaves a break before the next one?', 'دب', 'Dāl', ['Bāʾ', 'Tāʾ'], 'Dāl does not connect to the letter that follows.'),
    ],
  },
  {
    id: 'quran-openings', title: 'Letter names at the start of surahs', icon: quranOpenings.alBaqarah, unit: 0,
    description: 'Meet the Muqattaʿat, the named letters at the beginning of some surahs.',
    cards: [
      guidedCard(quranOpenings.alBaqarah, 'Al-Baqarah · 2:1', [
        'Look from right to left and find Alif, Lām, and Mīm.',
        'Name each letter separately.',
        'Ask your teacher to model how the letter names are lengthened in recitation.',
      ]),
      guidedCard(quranOpenings.yaSin, 'Ya-Sin · 36:1', [
        'Look for Yāʾ on the right and Sīn on the left.',
        'Point to each letter and say its name.',
      ]),
    ],
    questions: [
      question('Which name comes first here?', quranOpenings.alBaqarah, 'Alif', ['Lām', 'Mīm'], 'Name Alif first, then Lām and Mīm.'),
      question('Which two letter names appear here?', quranOpenings.yaSin, 'Yāʾ and Sīn', ['Sīn and Yāʾ', 'Yāʾ and Mīm'], 'Start with Yāʾ on the right, then name Sīn.'),
    ],
  },
  {
    id: 'vowels', title: 'Fathah, Kasrah, and Dammah', icon: 'بَ', unit: 0,
    description: 'Read one short vowel at a time, then compare all three.',
    cards: [
      guidedCard('بَ', 'Fathah', ['Find the short stroke above Bāʾ.', 'Add a short a to the Bāʾ sound.', 'Listen for ba at the start of the recorded word below.'], undefined, ['vowel-fathah']),
      guidedCard('بِ', 'Kasrah', ['Find the short stroke below Bāʾ.', 'Add a short i to the Bāʾ sound.', 'Listen for bi at the start of the recorded word below.'], undefined, ['vowel-kasrah']),
      guidedCard('بُ', 'Dammah', ['Find the small curl above Bāʾ.', 'Add a short u to the Bāʾ sound.', 'Listen for bu at the start of the recorded word below.'], undefined, ['vowel-dammah']),
      guidedCard('بَ  بِ  بُ', 'Compare the three marks', [
        'Start on the right. Point to the mark above the first letter and read ba.',
        'Move left. Point to the mark below the middle letter and read bi.',
        'Find the curl on the last letter and read bu.',
      ]),
    ],
    questions: [
      question('Which mark is on this letter?', 'بَ', 'Fathah', ['Kasrah', 'Dammah'], 'Fathah is a short stroke above the letter.'),
      question('Which example has a short i sound?', '', 'بِ', ['بَ', 'بُ'], 'Kasrah sits below the letter and adds a short i.', true),
      question('What sound does this mark add?', 'بُ', 'Short u', ['Short a', 'Short i'], 'Dammah adds a short u.'),
    ],
  },
  {
    id: 'words', title: 'Read two-letter words', icon: quranSamples['words-laka'].arabic, unit: 0,
    description: 'Blend two vowelled letters first, then try a three-letter word.',
    cards: [
      guidedCard(quranSamples['words-laka'].arabic, 'Blend la and ka', [
        'Find Lām on the right. Its Fathah gives la.',
        'Find Kāf on the left. Its Fathah gives ka.',
        'Put the two syllables together and read laka.',
      ], 'words-laka'),
      guidedCard(quranSamples['words-lima'].arabic, 'Blend li and ma', [
        'Read Lām with Kasrah on the right: li.',
        'Read Mīm with Fathah on the left: ma.',
        'Blend the two syllables and read lima.',
      ], 'words-lima'),
      guidedCard(quranSamples['words-1'].arabic, 'Read three short syllables', [
        'Find Kāf, Tāʾ, and Bāʾ from right to left.',
        'Read each letter with Fathah: ka, ta, ba.',
        'Blend the three syllables and read kataba.',
      ], 'words-1'),
      guidedCard(quranSamples['words-khalaqa'].arabic, 'Try another three-letter word', [
        'Point to Khāʾ, Lām, and Qāf from right to left.',
        'Read each with Fathah: kha, la, qa.',
        'Tap the word and listen, then say it all together.',
      ], 'words-khalaqa'),
    ],
    questions: [
      question('Which syllable do you read first?', 'لِمَ', 'li', ['ma', 'la'], 'Start on the right with Lām and Kasrah.'),
      question('Which letter do you read first?', 'كَتَبَ', 'Kāf', ['Tāʾ', 'Bāʾ'], 'Kāf is at the far right.'),
      question('How many written letters do you see?', quranSamples['words-khalaqa'].arabic, 'Three', ['Two', 'Four'], 'Khāʾ, Lām, and Qāf make three letters.'),
    ],
  },
  {
    id: 'tanween', title: 'Tanween', icon: 'بٌ', unit: 1,
    description: 'Recognize the three doubled marks in connected reading.',
    cards: [
      card('بًا  بٍ  بٌ', 'Read the endings in order', 'From the right, these endings are an, in, and un in the drill. Stopping or linking into the next word can change what you hear in Quran reading.', ['tanween-an', 'tanween-in', 'tanween-2']),
      card(quranSamples['tanween-2'].arabic, 'Find the doubled Dammah', 'Look for the doubled Dammah on the last letter. In the continuation drill the written ending is un.'),
    ],
    questions: [
      question('Which ending is marked on Bāʾ?', 'بٍ', 'in', ['an', 'un'], 'The doubled Kasrah indicates in in this drill.'),
      question('Which form shows the un ending?', '', 'بٌ', ['بًا', 'بٍ'], 'The doubled Dammah indicates un in this drill.', true),
    ],
  },
  {
    id: 'vowel-review', title: 'Short vowels and tanween practice', icon: 'بً', unit: 1, cards: [],
    description: 'Read mixed examples with single vowels and doubled endings.',
  },
  {
    id: 'small-signs', title: 'Small alif, yāʾ, and wāw', icon: 'ذَٰ', unit: 1, cards: [],
    description: 'Recognize the small signs used in Uthmani Quran writing.',
  },
  {
    id: 'madd', title: 'Long vowels and Madd', icon: 'بَا', unit: 1,
    description: 'Recognize the three basic long-vowel patterns.',
    cards: [
      card('بَا', 'Long ā', 'A Fathah followed by plain alif gives a long ā in this drill. Listen for long ā in the example.', ['tajweed-2']),
      card('بِي', 'Long ī', 'A Kasrah followed by a Yāʾ with no vowel gives a long ī in this drill. The example uses the Quranic spelling of fī.', ['madd-long-i']),
      card('بُو', 'Long ū', 'A Dammah followed by a Wāw with no vowel gives a long ū in this drill. Listen for long ū at the start of the example.', ['madd-long-u']),
    ],
    questions: [
      question('Which pattern has a long ī?', '', 'بِي', ['بَا', 'بُو'], 'Kasrah followed by a non-vowelled Yāʾ gives long ī here.', true),
      question('How many counts is natural Madd?', 'بَا', 'Two', ['One', 'Three'], 'Natural Madd is held for two counts. Other Madd rules can differ.'),
    ],
  },
  {
    id: 'sukoon', title: 'Sukoon', icon: 'بْ', unit: 1,
    description: 'Recognize a consonant without a following vowel.',
    cards: [
      card('مِنْ', 'Find the Sukoon', 'The small circle over Nūn marks Sukoon in this writing style. Read the preceding vowel, then close the syllable with Nūn.'),
      card('لَمْ', 'Close the syllable', 'Read Lām with Fathah, then finish with Mīm carrying Sukoon.'),
    ],
    questions: [
      question('Which letter carries Sukoon?', 'مِنْ', 'Nūn', ['Mīm', 'Yāʾ'], 'The small circle is on Nūn.'),
      question('What does Sukoon tell you here?', 'لَمْ', 'No vowel follows Mīm', ['Add a short a', 'Double Mīm'], 'Sukoon here marks a consonant without a following vowel.'),
    ],
  },
  {
    id: 'shaddah', title: 'Shaddah', icon: 'بّ', unit: 1,
    description: 'Spot a doubled consonant and read its vowel mark.',
    cards: [
      card('رَبِّ', 'Find the doubled Bāʾ', 'The Shaddah on Bāʾ marks a doubled consonant. The first closes the preceding syllable. The second carries Kasrah.'),
      card('إِنَّ', 'Find the doubled Nūn', 'Here the Shaddah and Fathah sit on Nūn. Listen to a qualified teacher for the nasal resonance on this doubled letter.'),
    ],
    questions: [
      question('Which consonant is doubled?', 'رَبِّ', 'Bāʾ', ['Rāʾ', 'Yāʾ'], 'Shaddah is on Bāʾ.'),
      question('Which vowel is paired with the doubled Nūn?', 'إِنَّ', 'Fathah', ['Kasrah', 'Dammah'], 'The stroke above the Shaddah is Fathah.'),
    ],
  },
  {
    id: 'combined-marks', title: 'Combine shaddah, sukoon, and madd', icon: 'لَّ', unit: 1, cards: [],
    description: 'Practice words with two shaddahs and words that mix doubling, closure, and length.',
  },
  {
    id: 'quran-words', title: 'Words from the Quran', icon: 'ٱلْحَمْدُ', unit: 2,
    description: 'Recognize familiar patterns in words from Al-Fatihah.',
    cards: [
      card('ٱلْحَمْدُ', 'Pick out the Sukoon marks', 'Look for Sukoon on Lām and Mīm in this excerpt from Al-Fatihah (1:2). Quranic typography can display Sukoon differently.'),
      card('ٱلرَّحِيمِ', 'Pick out the length and doubling', 'Look for Shaddah on Rāʾ and the long ī in Raḥīm, from Al-Fatihah (1:3). Ask a teacher to demonstrate how the word connects in the verse.'),
    ],
    questions: [
      question('Which letter carries Shaddah?', 'ٱلرَّحِيمِ', 'Rāʾ', ['Ḥāʾ', 'Mīm'], 'The Shaddah is written on Rāʾ.'),
      question('Which pair carries Sukoon in this version?', 'ٱلْحَمْدُ', 'Lām and Mīm', ['Ḥāʾ and Dāl', 'Mīm and Dāl'], 'The two small circles are above Lām and Mīm.'),
    ],
  },
  {
    id: 'makharij', title: 'Where sounds begin', icon: 'م', unit: 2,
    description: 'Explore the five broad articulation regions.',
    cards: [
      { ...card('', 'Lips', 'Bāʾ uses both lips. Fāʾ uses the inside of the lower lip against the upper front teeth.'),
        letters: ['ba', 'fa'].map(id => letters.find(letter => letter.id === id)) },
      { ...card('', 'Tongue and throat', 'Qāf uses the back of the tongue. ʿAyn comes from the middle of the throat. Open the articulation map to compare the regions.'),
        letters: ['qaf', 'ayn'].map(id => letters.find(letter => letter.id === id)) },
      { ...card('', 'Open cavity and nasal passage', 'Madd vowels use the open mouth and throat. Mīm and Nūn can carry nasal resonance through the nasal passage.'),
        letters: ['mim', 'nun'].map(id => letters.find(letter => letter.id === id)) },
    ],
    questions: [
      question('Which region is used for Fāʾ?', 'ف', 'Lips', ['Throat', 'Open cavity'], 'Fāʾ uses the lower lip and upper front teeth.'),
      question('Which region is used for ʿAyn?', 'ع', 'Throat', ['Lips', 'Nasal passage'], 'ʿAyn comes from the middle of the throat.'),
    ],
  },
  {
    id: 'tajweed', title: 'First Tajweed patterns', icon: 'نَّ', unit: 2,
    description: 'Identify natural Madd and ghunnah on doubled Nūn and Mīm.',
    cards: [
      card('إِنَّ', 'Ghunnah', 'In Hafs, doubled Nūn and Mīm carry nasal resonance, commonly taught for two counts. Practice its timing with a teacher.', ['shaddah-2']),
      card(quranSamples['tajweed-2'].arabic, 'Natural Madd', 'The Fathah followed by alif gives natural Madd in this word when read in its basic form. Review a complete verse with a teacher before applying rules across words.'),
    ],
    questions: [
      question('Which mark shows a doubled Nūn in this example?', 'إِنَّ', 'Shaddah', ['Sukoon', 'Kasrah'], 'The Shaddah on Nūn marks doubling and calls for ghunnah here.'),
      question('Which feature lengthens the first vowel?', 'قَالَ', 'Natural Madd', ['Tanween', 'Ghunnah'], 'The Fathah followed by alif gives natural Madd in this example.'),
    ],
  },
  {
    id: 'connected-review', title: 'Review with Quran phrases', icon: 'إِنَّ', unit: 2, cards: [],
    description: 'Review the marks in short phrases, then hear them within complete verses.',
  },
  {
    id: 'uthmani-spelling', title: 'Written forms and reading cues', icon: 'عَلَىٰ', unit: 2, cards: [],
    description: 'Compare Quran spellings with what you hear in selected words.',
  },
  {
    id: 'reading', title: 'Quran reading', icon: 'قُلْ', unit: 2,
    description: 'Read and listen to Al-Fatihah and the surahs of Juz Amma.',
    cards: [
      card(alIkhlas[0], 'Al-Ikhlas · Verse 1', 'Start on the right. Find the Sukoon on Lām in the first word. A teacher can help you practice stopping at the end of the verse.'),
      card(alIkhlas[1], 'Al-Ikhlas · Verse 2', 'Look for the Shaddah on Ṣād in the second word. Practice how the two words link with your teacher.'),
      card(alIkhlas[2], 'Al-Ikhlas · Verse 3', 'Look for the long ū in the last word. Read through each word from right to left.'),
      card(alIkhlas[3], 'Al-Ikhlas · Verse 4', 'Find the Tanween on كُفُوًا. Ask your teacher to demonstrate how the words link and how to stop at the end.'),
    ],
    questions: [
      question('Which word starts verse 1?', '', 'قُلْ', ['أَحَدٌ', 'هُوَ'], 'قُلْ is the rightmost word in verse 1.', true),
      question('Which word of verse 3 shows a long ū?', '', 'يُولَدْ', ['يَلِدْ', 'لَمْ'], 'The first vowel in يُولَدْ is lengthened by Wāw.', true),
      question('Which word shows Tanween with Fathah in verse 4?', '', 'كُفُوًا', ['لَّهُۥ', 'يَكُن'], 'The doubled Fathah appears in كُفُوًا.', true),
    ],
  },
];
