# Alhamdulillah (الحمد لله)

Alhamdulillah is a self-paced introduction to Quranic Arabic reading for children and adults with no prior Arabic. Version 1.0 uses a static frontend with no account or server-side storage.

## What learners can do

- Choose English or ئۇيغۇرچە (Uyghur) from the header. The browser remembers the choice across pages and reloads. Menus, lesson instructions, quizzes, and listening controls change language. Quranic Arabic and its recorded pronunciation remain in Arabic.
- Tap any of the 28 alphabet squares or the large letter to alternate between its full name and short sound, starting with the name. Switch the board between isolated, beginning, middle, and final shapes. The selected-letter panel shows reading marks, has separate name and sound buttons, and lets you mark the letter as practiced.
- Tap Fathah, Kasrah, or Dammah on any alphabet letter to hear its short syllable. Sukoon plays the letter at the end of a short syllable, such as أَبْ for Bāʾ. Alif uses Hamzah examples. The human practice recordings are pending Quran teacher review.
- Use a five-region articulation map with keyboard-accessible hotspots and links to relevant letters.
- Follow 18 lessons in three units. The first unit has single letters, 80 joined-letter drills, the 14 opening-letter patterns, and the three short vowels. The short-word lesson includes an additional 89 distinct two- and three-letter Quran words for listening practice.
- Practice Tanween, Madd, Sukoon, and Shaddah in Reading Marks. Quran Reading covers selected Quranic words, Makharij, introductory Tajweed, and short surahs.
- See each lesson’s examples together in right-to-left grids with Arabic and English headings. Tap to hear the highlighted tile. Phrase tiles play only their displayed words, and full-verse tiles demonstrate connected reading. The learning path saves completion when you continue to the next lesson or finish the course.
- Open **Test** to check a topic whenever you want. Tests give immediate feedback and save the best score separately. A passing test score is 75%.
- Open Quran Reading to choose from Al-Fatihah and all 37 surahs of Juz Amma (78–114). Tap any of the 571 verses to hear it in place or play the whole surah. Adjust the Arabic text size and choose whether to see reading guidance.

## Run and test locally

Use Node.js 22 or newer. CI uses Node.js 24.

```bash
npm ci
npm run build
npm run dev
```

Open [the development site](http://127.0.0.1:4173/Alhamdulillah/). Rebuild after editing. The development server uses the repository subpath so it catches asset URL issues before deployment.

```bash
npx playwright install chromium
npm test
```

Playwright covers the path across all three units, optional tests and retries, progress persistence, storage failures, letter forms, diagram navigation, local audio, and streamed word playback with a test fixture. It runs on desktop Chromium and an emulated Pixel 7. To use an installed Chrome or Edge for local verification, set `ALHAMDULILLAH_BROWSER` to `chrome` or `msedge`.

## Deploy to GitHub Pages

In the GitHub repository, choose **Settings → Pages → Build and deployment → Source → GitHub Actions**. The `Test and publish` workflow runs tests on pull requests and `main`, then deploys the tested `dist/` artifact only from `main`. After the initial PR merges and deployment succeeds, the expected address is [shafkat-ali.github.io/Alhamdulillah](https://shafkat-ali.github.io/Alhamdulillah/). [GitHub Pages workflow documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

## Code layout

| Path | Purpose |
| --- | --- |
| `index.html`, `styles.css` | Page shell, layout, colors, and responsive styles |
| `app/letters.js` | Letter inventory, articulation cues, and regions |
| `app/curriculum.js` | Units, lesson cards, and quizzes |
| `app/quran-text.js` | Verbatim Tanzil Uthmani verse text for Al-Fatihah and Juz Amma with its copyright notice |
| `app/quran-samples.js` | Quran word text, verse references, and matched on-demand audio |
| `app/reading-marks.js` | Syllable and local audio mappings for all 112 alphabet reading-mark tiles |
| `app/qaida-practice.js` | Bilingual drill groups, joined-letter combinations, and audio for Quran excerpts |
| `app/i18n.js`, `app/uyghur-lessons.js` | Browser language preference and Uyghur translations for the interface and course content |
| `app/main.js` | Navigation and learning interactions |
| `app/progress.js` | Versioned local storage and completion rules |
| `app/audio.js`, `audio/` | Recording manifest, files, and optional preview playback |
| `fonts/` | Self-hosted Amiri Naskh typeface and its SIL Open Font License |
| `app/diagram.js` | Articulation profile drawing |
| `scripts/`, `tests/`, `.github/workflows/` | Build, preview, Playwright, and CI/deployment |

## Add recordings

Place licensed, teacher-reviewed MP3, Ogg, or WAV files under `audio/`. Add an entry in the `recordings` object in `app/audio.js`. Alphabet entries use `letter-<letter ID>`. Lesson cards use their explicit `audioKey` when set and otherwise use `<lesson ID>-<one-based card number>`. Keep existing filenames and card mappings stable when editing published lessons.

```js
'letter-ba': { file: 'letters/ba.mp3', reader: 'Reader name' },
'reading-1': { file: 'al-ikhlas/112-1.mp3', reader: 'Reader name' },
```

With a matching entry the app plays the recording and reports playback errors. Record the reader, permission or license, reviewer, Quran reference or drill, and recitation tradition with each contribution.

The 28 letter-name clips and 28 letter-sound clips are recorded by Ruaa GHAREEB, supplied through AmalKit’s CC BY-SA 4.0 conversion of the Wikimedia Commons originals. Joined drills play the separate letter names in right-to-left order with a pause between names. The comparison tiles in that lesson play the whole Quran words. Short-vowel and other mark drills show the isolated form and offer a recorded Quran word. Al-Ikhlas uses the bundled CC0 Hafs listening sample by Aaqib Azeez. The other 37 surahs stream Mishari Rashid Alafasy’s Hafs recordings through Quran Foundation. Streamed verse, chapter, and word tracks need an internet connection. See [audio/README.md](audio/README.md) for source research, attribution, and review status.

## Listening resources

- AmalKit shows all 28 letters and their joined forms, with separate controls for names and sounds. [Interactive Arabic alphabet](https://amalkit.com/arabic-alphabet)
- Voices of Quran demonstrates letter names read by Mahmoud Khalil Al-Husary in surah openings. [Arabic letters in recitation](https://voicesofquran.org/learn/arabic-letters)
- Qamar Apps publishes a Qaida reader and ebook under CC BY-SA 4.0. Alhamdulillah’s letter board implements the tap-to-hear format using its own grids and the AmalKit recordings. [Qamar Apps publications](https://www.qamarapps.com/) · [Qamar Apps license](https://www.qamarapps.com/license)
- Quran.com displays the Arabic verses of Al-Ikhlas alongside recitation. [Surat Al-Ikhlas](https://quran.com/al-ikhlas)

## Content and limitations

- Lesson content follows Hafs ‘an Asim provisionally. A qualified Quran teacher still needs to review the Arabic text, contextual and stopping cues, articulation, audio, and Tajweed before the materials are treated as authoritative.
- The beginner sequence draws on Al-Qaida Al-Nourania. The guide maps the headings visible in the supplied pages to the lessons and links the audio and text sources. [Qaida reference guide](docs/qaida-reference.md)
- The Quran reader and the sample openings from Al-Baqarah and Ya-Sin use verbatim Tanzil Uthmani 1.1 verses under CC BY 3.0. The Basmala is verse 1 in Al-Fatihah and appears separately before the numbered verses of the other surahs. [Tanzil text license](https://tanzil.net/docs/Text_License)
- The articulation map shows broad areas. Its stylized profile and written cues serve as orientation for guided practice. [Haydari Madrasah Tajweed reference](https://madrasahonline.org/wp-content/uploads/2021/06/Tajweed-Final-Nov-2020.pdf#page=75)
- Quizzes measure recognition. Progress is shared by people using the same browser profile on the same site. It can be lost if site data is cleared, in private browsing, or when switching devices. The site keeps progress in memory if local storage is blocked.
- The English and Uyghur interfaces share the same right-to-left Arabic learning content. The Uyghur copy still needs a native-speaker editorial pass, especially on teaching terminology. Accounts, cloud sync, more interface languages, pronunciation assessment, parent and teacher dashboards, and native iOS and Android apps are future work.
