const marks = [
  ['Fathah', 'fathah', 'َ', 'أ'],
  ['Kasrah', 'kasrah', 'ِ', 'إ'],
  ['Dammah', 'dammah', 'ُ', 'أ'],
  ['Sukoon', 'sukoon', 'ْ', 'أ'],
];

export function readingMarks(letter) {
  return marks.map(([label, slug, diacritic, hamzah]) => {
    const glyph = (letter.id === 'alif' ? hamzah : letter.glyph) + diacritic;
    const isSukoon = slug === 'sukoon';
    return {
      label,
      glyph,
      spoken: isSukoon ? 'أَ' + glyph : glyph,
      recording: 'reading-mark-' + letter.id + '-' + slug,
      file: (isSukoon ? 'marks/' : 'marks/short-vowels/') + letter.id + '-' + slug + '.mp3',
      reader: letter.id === 'jim' && !isSukoon ? 'Hana Kassas' : 'Arabic Speech Corpus',
    };
  });
}
