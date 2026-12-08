// Tanzil Quran Text (Uthmani 1.1), Copyright (C) 2007-2026 Tanzil Project.
// CC BY 3.0, copied verbatim. Full notice in quran-text.js. Source: https://tanzil.net/
// The last three digits count spoken words from 1, skipping pause marks.
// The Verses API's audio_url can point to a later word after pause marks.
const entries = [
  ['quran-openings-1', 'الٓمٓ', '2:1', '002_001_001'],
  ['quran-openings-2', 'يسٓ', '36:1', '036_001_001'],
  ['vowel-fathah', 'بَلْ', '2:154', '002_154_009'],
  ['vowel-kasrah', 'بِسْمِ', '1:1', '001_001_001'],
  ['vowel-dammah', 'بُعْدًا', '11:44', '011_044_015'],
  ['words-laka', 'لَكَ', '2:30', '002_030_022'],
  ['words-lima', 'لِمَ', '3:65', '003_065_003'],
  ['words-1', 'كَتَبَ', '6:12', '006_012_009'],
  ['words-khalaqa', 'خَلَقَ', '96:2', '096_002_001'],
  ['tanween-an', 'عَادًا', '11:60', '011_060_010'],
  ['tanween-in', 'قَرْيَةٍ', '15:4', '015_004_004'],
  ['tanween-2', 'كِتَابٌ', '15:4', '015_004_007'],
  ['tajweed-2', 'قَالَ', '2:30', '002_030_002'],
  ['madd-long-i', 'فِى', '2:30', '002_030_007'],
  ['madd-long-u', 'نُورُهُمْ', '66:8', '066_008_029'],
  ['sukoon-1', 'مِنْ', '96:2', '096_002_003'],
  ['sukoon-2', 'لَمْ', '2:6', '002_006_008'],
  ['shaddah-1', 'رَبِّ', '1:2', '001_002_003'],
  ['shaddah-2', 'إِنَّ', '2:6', '002_006_001'],
  ['quran-words-1', 'ٱلْحَمْدُ', '1:2', '001_002_001'],
  ['quran-words-2', 'ٱلرَّحِيمِ', '1:3', '001_003_002'],
];

export const quranSamples = Object.fromEntries(entries.map(([id, arabic, reference, file]) => [
  id, { arabic, reference, url: 'https://audio.qurancdn.com/wbw/' + file + '.mp3' },
]));
