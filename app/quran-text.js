// Source: https://tanzil.net/download/
/*
# PLEASE DO NOT REMOVE OR CHANGE THIS COPYRIGHT BLOCK
#====================================================================
#
#  Tanzil Quran Text (Uthmani, Version 1.1)
#  Copyright (C) 2007-2026 Tanzil Project
#  License: Creative Commons Attribution 3.0
#
#  This copy of the Quran text is carefully produced, highly 
#  verified and continuously monitored by a group of specialists 
#  at Tanzil Project.
#
#  TERMS OF USE:
#
#  - Permission is granted to copy and distribute verbatim copies 
#    of this text, but CHANGING IT IS NOT ALLOWED.
#
#  - This Quran text can be used in any website or application, 
#    provided that its source (Tanzil Project) is clearly indicated, 
#    and a link is made to tanzil.net to enable users to keep
#    track of changes.
#
#  - This copyright notice shall be included in all verbatim copies 
#    of the text, and shall be reproduced appropriately in all files 
#    derived from or containing substantial portion of this text.
#
#  Please check updates at: http://tanzil.net/updates/
#
#====================================================================
*/

const [firstLine, ...remainingVerses] = [
  'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ قُلْ هُوَ ٱللَّهُ أَحَدٌ',
  'ٱللَّهُ ٱلصَّمَدُ',
  'لَمْ يَلِدْ وَلَمْ يُولَدْ',
  'وَلَمْ يَكُن لَّهُۥ كُفُوًا أَحَدٌۢ',
];

// The distribution prefixes the first verse with the Basmala.
// Display the two portions separately without changing any Arabic characters.
const verseStart = firstLine.indexOf('قُلْ');
export const basmala = firstLine.slice(0, verseStart - 1);
export const alIkhlas = [firstLine.slice(verseStart), ...remainingVerses];

// Verse text from Tanzil after the separately printed Basmala.
export const quranOpenings = { alBaqarah: 'الٓمٓ', yaSin: 'يسٓ' };
