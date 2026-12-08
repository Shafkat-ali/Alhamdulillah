import { letters } from './letters.js';

const card = (arabic, heading, body, speech) => ({ arabic, heading, body, speech });
const question = (prompt, arabic, correct, distractors, explanation, arabicOptions = false) => ({
  prompt, arabic, correct, distractors, explanation, arabicOptions,
});

export const units = [
  { title: 'Foundations', description: 'Recognize letters, read marks, and connect your first words.' },
  { title: 'Reading marks', description: 'Build fluency with length, endings, and doubled letters.' },
  { title: 'Quran reading', description: 'Practice articulation, introductory Tajweed, and a short surah.' },
];

export const lessons = [
  {
    id: 'letters', title: 'The Arabic alphabet', icon: 'أ', unit: 0,
    description: 'Meet all 28 letters and notice how their shapes and dots differ.',
    cards: Array.from({ length: 7 }, (_, index) => ({
      heading: index === 0 ? 'Start with the letter shapes' : 'Look closely at the shapes',
      body: 'Read the group from right to left. Pay attention to how many dots each letter has and where they sit.',
      letters: letters.slice(index * 4, index * 4 + 4),
    })),
    questions: [1, 5, 10, 12, 17, 21, 27].map(index => {
      const letter = letters[index];
      return question('Which letter is this?', letter.glyph, letter.name,
        [1, 2, 3].map(offset => letters[(index + offset) % letters.length].name),
        letter.glyph + ' is called ' + letter.name + '.');
    }),
  },
  {
    id: 'vowels', title: 'Short vowel marks', icon: 'بَ', unit: 0,
    description: 'Read Fathah, Kasrah, and Dammah on a familiar letter.',
    cards: [
      card('بَ', 'Fathah', 'The short stroke above Bāʾ adds a short a sound (ba).', 'بَ'),
      card('بِ', 'Kasrah', 'The short stroke below Bāʾ adds a short i sound (bi).', 'بِ'),
      card('بُ', 'Dammah', 'The small curl above Bāʾ adds a short u sound (bu).', 'بُ'),
    ],
    questions: [
      question('Which mark is on this letter?', 'بَ', 'Fathah', ['Kasrah', 'Dammah'], 'Fathah is a short stroke above the letter.'),
      question('Which example has a short i sound?', '', 'بِ', ['بَ', 'بُ'], 'Kasrah sits below the letter and adds a short i.', true),
      question('What sound does this mark add?', 'بُ', 'Short u', ['Short a', 'Short i'], 'Dammah adds a short u.'),
    ],
  },
  {
    id: 'joining', title: 'Joining letters', icon: 'ـبـ', unit: 0,
    description: 'See how beginning, middle, and final shapes fit together.',
    cards: [
      card('بـ  ـبـ  ـب', 'Bāʾ in a word', 'From the right, these are the beginning, middle, and final forms of Bāʾ. The dot stays underneath.'),
      card('بَاب', 'Find the break', 'Read from right to left. Alif can join to the letter before it, but it leaves a break before the letter that follows. The same joining rule applies to Dāl, Dhāl, Rāʾ, Zāy, and Wāw.'),
    ],
    questions: [
      question('Which is the middle form of Bāʾ?', '', 'ـبـ', ['بـ', 'ـب'], 'The middle form connects on both sides.', true),
      question('Which letter breaks the connection to the next letter?', '', 'ا', ['ب', 'ت'], 'Alif can only connect to a preceding letter.', true),
    ],
  },
  {
    id: 'words', title: 'Read simple words', icon: 'قَلَم', unit: 0,
    description: 'Blend the letters and marks of short practice words.',
    cards: [
      card('كَتَبَ', 'Read three short syllables', 'Start on the right. Find Kāf, Tāʾ, and Bāʾ. Each carries Fathah. Read ka, ta, ba, then blend them.', 'كَتَبَ'),
      card('قَلَم', 'Find the letters in order', 'Start with Qāf, then Lām, then Mīm. The first two letters carry Fathah. Here we practice the word stem without a final short vowel.', 'قَلَمْ'),
    ],
    questions: [
      question('Which letter do you read first?', 'كَتَبَ', 'Kāf', ['Tāʾ', 'Bāʾ'], 'Kāf is at the far right.'),
      question('How many written letters do you see?', 'قَلَم', 'Three', ['Two', 'Four'], 'Qāf, Lām, and Mīm make three letters.'),
    ],
  },
  {
    id: 'madd', title: 'Long vowels and Madd', icon: 'بَا', unit: 1,
    description: 'Recognize the three basic long-vowel patterns.',
    cards: [
      card('بَا', 'Long ā', 'A Fathah followed by plain alif gives a long ā in this drill. Practice natural Madd for two counts with a teacher.'),
      card('بِي', 'Long ī', 'A Kasrah followed by a Yāʾ with no vowel gives a long ī in this drill.'),
      card('بُو', 'Long ū', 'A Dammah followed by a Wāw with no vowel gives a long ū in this drill.'),
    ],
    questions: [
      question('Which pattern has a long ī?', '', 'بِي', ['بَا', 'بُو'], 'Kasrah followed by a non-vowelled Yāʾ gives long ī here.', true),
      question('How many counts is natural Madd?', 'بَا', 'Two', ['One', 'Three'], 'Natural Madd is held for two counts. Other Madd rules can differ.'),
    ],
  },
  {
    id: 'tanween', title: 'Tanween', icon: 'بٌ', unit: 1,
    description: 'Recognize the three doubled marks in connected reading.',
    cards: [
      card('بًا  بٍ  بٌ', 'Read the endings in order', 'From the right, these endings are an, in, and un when read in continuation in these drills. Stopping and neighboring sounds can change the reading.'),
      card('كِتَابٌ', 'Find the doubled Dammah', 'Look for the doubled Dammah on the last letter. In this continuation drill the written ending is un.'),
    ],
    questions: [
      question('Which ending is marked on Bāʾ?', 'بٍ', 'in', ['an', 'un'], 'The doubled Kasrah indicates in in this drill.'),
      question('Which form shows the un ending?', '', 'بٌ', ['بًا', 'بٍ'], 'The doubled Dammah indicates un in this drill.', true),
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
      card('ب  ف', 'Lips', 'Bāʾ uses both lips. Fāʾ uses the inside of the lower lip against the upper front teeth.'),
      card('ق  ع', 'Tongue and throat', 'Qāf uses the back of the tongue. ʿAyn comes from the middle of the throat. Open the articulation map to compare the regions.'),
      card('م  ن', 'Open cavity and nasal passage', 'Madd vowels use the open mouth and throat. Mīm and Nūn can carry nasal resonance through the nasal passage.'),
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
      card('إِنَّ', 'Ghunnah', 'In Hafs, doubled Nūn and Mīm carry nasal resonance, commonly taught for two counts. Practice its timing with a teacher.'),
      card('قَالَ', 'Natural Madd', 'The Fathah followed by alif gives natural Madd in this word when read in its basic form. Review a complete verse with a teacher before applying rules across words.'),
    ],
    questions: [
      question('Which mark shows a doubled Nūn in this example?', 'إِنَّ', 'Shaddah', ['Sukoon', 'Kasrah'], 'The Shaddah on Nūn marks doubling and calls for ghunnah here.'),
      question('Which feature lengthens the first vowel?', 'قَالَ', 'Natural Madd', ['Tanween', 'Ghunnah'], 'The Fathah followed by alif gives natural Madd in this example.'),
    ],
  },
  {
    id: 'reading', title: 'Read Surat Al-Ikhlas', icon: 'قُلْ', unit: 2,
    description: 'Work through all four verses with visual reading prompts.',
    cards: [
      card('قُلْ هُوَ ٱللَّهُ أَحَدٌ', 'Al-Ikhlas · Verse 1', 'Start on the right. Find the Sukoon on Lām in the first word. A teacher can help you practice stopping at the end of the verse.'),
      card('ٱللَّهُ ٱلصَّمَدُ', 'Al-Ikhlas · Verse 2', 'Look for the Shaddah on Ṣād in the second word. Practice how the two words link with your teacher.'),
      card('لَمْ يَلِدْ وَلَمْ يُولَدْ', 'Al-Ikhlas · Verse 3', 'Look for the long ū in the last word. Read through each word from right to left.'),
      card('وَلَمْ يَكُن لَّهُۥ كُفُوًا أَحَدٌۢ', 'Al-Ikhlas · Verse 4', 'Find the Tanween on كُفُوًا. Ask your teacher to demonstrate how the words link and how to stop at the end.'),
    ],
    questions: [
      question('Which word starts verse 1?', '', 'قُلْ', ['أَحَدٌ', 'هُوَ'], 'قُلْ is the rightmost word in verse 1.', true),
      question('Which word of verse 3 shows a long ū?', '', 'يُولَدْ', ['يَلِدْ', 'لَمْ'], 'The first vowel in يُولَدْ is lengthened by Wāw.', true),
      question('Which word shows Tanween with Fathah in verse 4?', '', 'كُفُوًا', ['لَّهُۥ', 'يَكُن'], 'The doubled Fathah appears in كُفُوًا.', true),
    ],
  },
];
