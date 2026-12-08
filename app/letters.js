// IDs are stable progress and recording keys. The articulation cues are provisional.
const entries = [
  ['alif', 'ا', 'Alif', 'أَلِف', 'cavity', 'A plain alif can lengthen a preceding fathah. Hamzah (ء) is a separate sound and may sit on an alif.', false],
  ['ba', 'ب', 'Bāʾ', 'بَاء', 'lips', 'Close both lips briefly, then release.'],
  ['ta', 'ت', 'Tāʾ', 'تَاء', 'tongue', 'Bring the tip of the tongue to the roots of the upper front teeth.'],
  ['tha', 'ث', 'Thāʾ', 'ثَاء', 'tongue', 'Put the tongue tip lightly at the edges of the upper front teeth and let air pass.'],
  ['jim', 'ج', 'Jīm', 'جِيم', 'tongue', 'Bring the middle of the tongue toward the hard palate.'],
  ['ha-deep', 'ح', 'Ḥāʾ', 'حَاء', 'throat', 'Let breath pass through a narrowing in the middle of the throat.'],
  ['kha', 'خ', 'Khāʾ', 'خَاء', 'throat', 'Let air pass through the upper throat, nearest the mouth.'],
  ['dal', 'د', 'Dāl', 'دَال', 'tongue', 'Touch the tongue tip to the roots of the upper front teeth.', false],
  ['dhal', 'ذ', 'Dhāl', 'ذَال', 'tongue', 'Bring the tongue tip to the edges of the upper front teeth with voice.', false],
  ['ra', 'ر', 'Rāʾ', 'رَاء', 'tongue', 'Bring the tongue tip near the upper gum ridge for a brief contact.', false],
  ['zay', 'ز', 'Zāy', 'زَاي', 'tongue', 'Keep the tongue tip near the lower front teeth and let the voiced air pass.', false],
  ['sin', 'س', 'Sīn', 'سِين', 'tongue', 'Keep the tongue tip near the lower front teeth and let air pass.'],
  ['shin', 'ش', 'Shīn', 'شِين', 'tongue', 'Raise the middle of the tongue toward the hard palate and let the air spread.'],
  ['sad', 'ص', 'Ṣād', 'صَاد', 'tongue', 'Keep the tongue tip near the lower front teeth while raising the back of the tongue.'],
  ['dad', 'ض', 'Ḍād', 'ضَاد', 'tongue', 'Bring a side of the tongue against the upper molars.'],
  ['ta-heavy', 'ط', 'Ṭāʾ', 'طَاء', 'tongue', 'Touch the tongue tip to the roots of the upper front teeth while raising the back of the tongue.'],
  ['dha-heavy', 'ظ', 'Ẓāʾ', 'ظَاء', 'tongue', 'Bring the tongue tip to the edges of the upper front teeth while raising the back of the tongue.'],
  ['ayn', 'ع', 'ʿAyn', 'عَيْن', 'throat', 'Use the middle of the throat with voice. Ask a teacher to demonstrate this sound.'],
  ['ghayn', 'غ', 'Ghayn', 'غَيْن', 'throat', 'Use the upper throat, nearest the mouth, with voice.'],
  ['fa', 'ف', 'Fāʾ', 'فَاء', 'lips', 'Let air pass where the inside of the lower lip meets the upper front teeth.'],
  ['qaf', 'ق', 'Qāf', 'قَاف', 'tongue', 'Raise the very back of the tongue toward the soft palate.'],
  ['kaf', 'ك', 'Kāf', 'كَاف', 'tongue', 'Raise the back of the tongue, slightly farther forward than for Qāf.'],
  ['lam', 'ل', 'Lām', 'لَام', 'tongue', 'Bring the front edge of the tongue to the upper gum ridge.'],
  ['mim', 'م', 'Mīm', 'مِيم', 'lips', 'Close both lips and allow nasal resonance.'],
  ['nun', 'ن', 'Nūn', 'نُون', 'tongue', 'Touch the tongue tip near the upper gum ridge and allow nasal resonance.'],
  ['ha', 'ه', 'Hāʾ', 'هَاء', 'throat', 'Let breath pass through the deepest part of the throat.'],
  ['waw', 'و', 'Wāw', 'وَاو', 'lips', 'Round the lips for consonant Wāw. Madd Wāw is produced in the open cavity.', false],
  ['ya', 'ي', 'Yāʾ', 'يَاء', 'tongue', 'Raise the middle of the tongue for consonant Yāʾ. Madd Yāʾ is produced in the open cavity.'],
];

export const letters = entries.map(([id, glyph, name, speech, region, cue, joinsNext = true]) => ({
  id, glyph, name, speech, region, cue, joinsNext,
}));
export const regions = [
  { id: 'lips', title: 'Lips', description: 'Some sounds use both lips. Fāʾ uses the lower lip and upper front teeth.', x: 23, y: 64 },
  { id: 'tongue', title: 'Tongue', description: 'Different sounds use the tip, edge, middle or back of the tongue. Choose a letter below to read its cue.', x: 40, y: 69 },
  { id: 'throat', title: 'Throat', description: 'Throat sounds come from three levels. Hamzah and Hāʾ come from the deepest level.', x: 62, y: 84 },
  { id: 'cavity', title: 'Open cavity', description: 'The three Madd vowels use the open space of the mouth and throat.', ids: ['alif', 'waw', 'ya'], x: 53, y: 52 },
  { id: 'nose', title: 'Nasal passage', description: 'The nasal passage carries the resonance called ghunnah, heard with Nūn and Mīm.', ids: ['nun', 'mim'], x: 43, y: 35 },
];
