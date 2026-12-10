# Pronunciation recordings

## Letter names and sounds

The MP3s in `letters/` and `names/` are letter-sound and letter-name demonstrations by Ruaa GHAREEB. The originals were published on [Wikimedia Commons](https://commons.wikimedia.org/wiki/Special:ListFiles/Ruaa_GHAREEB). [AmalKit](https://amalkit.com/arabic-alphabet) trimmed and converted the recordings, and provides the copies under [Creative Commons Attribution-ShareAlike 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Alhamdulillah renames the copies to match local letter IDs and distributes them under the same license with their sound unchanged.

The source URL for each file is `https://amalkit.com/audio/letters/<slug>-sound.mp3` or `https://amalkit.com/audio/letters/<slug>-name.mp3`. The only local IDs that differ from the upstream slug are `ha-deep` (`ha`), `ha` (`haa`), `ta-heavy` (`tta`), and `dha-heavy` (`zza`).

AmalKit credits Hafez Mawlana Abu Darda and Mawlana Akramul Haque Fenwi for reviewing its page. Alhamdulillah's own qualified teacher review of these clips for Quran instruction is pending.

The `pairs/` files join two of the same CC BY-SA 4.0 name clips in reading order, with a short pause between names. These adaptations are distributed under CC BY-SA 4.0. They model identifying letters in an unvowelled pair.

The `joined/` drills play one local recording per tile. Each track uses the labeled name clips in right-to-left reading order, with 260 ms of added silence between clips. These adaptations are distributed under CC BY-SA 4.0. Regenerate them with `node scripts/build-joined-audio.mjs` when FFmpeg is installed. The manifest retains the component names for checking their order against the displayed Arabic. The separate comparison tiles use Quran Foundation’s recordings of سَبَقَ (8:68) and مُوسَىٰٓ (79:15).

## Audio and text libraries

| Source | What we can use |
| --- | --- |
| [Quran Foundation audio](https://api-docs.quran.com/docs/tutorials/faq/#audio-and-recitations) | 21 selected examples stream from the provider’s public word-audio host, with verse references in `app/quran-samples.js`. The URL suffix counts spoken words and excludes pause marks. The Verses API can return an `audio_url` that counts these marks and plays a later word. [Developer terms](https://api-docs.quran.com/legal/developer-terms/) |
| [Tanzil Uthmani text](https://tanzil.net/download/) | Full Quran text for selecting and cross-checking verses and words. The app displays selected excerpts verbatim under [Tanzil’s text license](https://tanzil.net/docs/Text_License). |
| [Qamar Apps Qaida](https://apps.apple.com/us/app/al-qaida-al-nooraniya/id1063167536) | A teacher-recorded Qaida library from Mufti Mohammed Ghiyas Mohiuddin. [Qamar publishes under CC BY-SA 4.0](https://www.qamarapps.com/license), and [HifzPal credits 75 bundled drill clips](https://clearstackapps.com/apps/hifzpal/noorani-qaida/). A public package of individually indexed clips was not verified. |
| [Classical Arabic short-vowel research dataset](https://www.mdpi.com/2076-3417/12/1/238) | The study covers 84 vowelled forms, but the [dataset](https://www.kaggle.com/datasets/amnaasif/arabic-short-vowels-audio-dataset) lists its audio copyright as held by the original authors. The recordings include participants with mixed backgrounds. |
| [Quranic Universal Audio](https://github.com/QUD-Technologies/quranic-universal-audio) | Useful timing and reciter metadata for evaluating future reading features. Dataset terms and rights to the underlying recitations need separate checks before using recordings. |

Quran word clips demonstrate a mark in a real word. The corpus cards retain their isolated practice forms, and the playable tiles show the exact associated Quran words. Tanween and other endings can sound different in a continuing recitation. The standalone short-vowel teaching bank still needs separately sourced recordings and teacher review.

The alphabet’s 112 reading-mark tiles stream the whole Quran word shown on each tile. Alif tiles use Hamzah. Short-vowel examples place the target before the end of the word, and Sukoon examples place it after a vowel so learners can hear how it closes a syllable. The text is from Tanzil and the recording is streamed from Quran Foundation. The tiles use human recordings in context while isolated teaching clips and teacher review are pending.

The audio audit compared all 21 word indexes with the verse text and screened the actual recordings using Arabic speech recognition. Six URLs were corrected after counting only spoken words. All 56 letter-name and sound files matched their labeled AmalKit source files byte for byte. The joined pairs matched their component names in order, and the four Al-Ikhlas files matched their corresponding sections in the full recording. These checks establish the source mapping. Qualified teacher review of pronunciation and recitation remains pending.

The expanded audit matched 285 unique word and opening audio URLs to their spoken positions and 604 verse and surah URLs to the provider’s recitation listings. An initial audio segment decoded from each of the 889 streamed URLs. The 56 alphabet clips matched their source bytes. All 82 joined tracks were checked against the waveforms of their component name clips in order, and the four Al-Ikhlas verse cuts were matched to the bundled full recording. Representative recordings were also screened acoustically. These checks verify the recordings and mappings. A qualified Quran teacher still needs to review pronunciation.

The extra word grids retain every distinct two- or three-letter form found in the bundled verses that carries an explicit short vowel, tanween, or sukoon on every letter. Forms already used elsewhere in the drills are excluded. References are derived from the spoken-word position in the Tanzil verse rather than the provider’s stop-mark-inclusive audio index.

## Lesson and recitation recordings

The Al-Ikhlas listening sample is Aaqib Azeez’s Hafs ‘an Asim murattal recording, dated September 6, 2026 in the file history. The reciter published it as own work under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). The source is [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Chapter_112,_Al-Ikhlas_(Murattal)_-_Recitation_of_the_Holy_Qur%27an.mp3). The bundled `al-ikhlas/full.mp3` is unchanged (SHA-1 `6f23f815e9e0e87d0e0e95cefab9980ea86cdc51`). The numbered clips were cut only at pauses between verses using the [published captions](https://commons.wikimedia.org/wiki/TimedText:Chapter_112,_Al-Ikhlas_(Murattal)_-_Recitation_of_the_Holy_Qur%27an.mp3.en.srt) and confirmed against the MP3’s pauses. Their start times in the original file are 7.40 s, 11.68 s, 15.26 s, and 19.77 s. Teacher review for this lesson is pending.

See the repository README for the clip manifest format and review requirements.

The other surahs in Quran Reading use Mishari Rashid Alafasy’s Hafs murattal. Whole-surah audio streams from [QuranicAudio](https://quranicaudio.com/) and individual verses stream from [Quran Foundation’s verse host](https://api-docs.quran.com/docs/sdk/javascript/audio/). The app plays recordings directly from the provider as described in its [audio FAQ](https://api-docs.quran.com/docs/tutorials/faq/#audio-and-recitations). No recordings from these hosts are bundled. The displayed verses come from the [Tanzil Uthmani 1.1 distribution](https://tanzil.net/download/), with the source notice retained in `app/quran-text.js`. Qualified teacher review of the app’s presentation remains pending.
