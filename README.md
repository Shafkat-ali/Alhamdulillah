# Alhamdulillah (الحمد لله)

Alhamdulillah is a self-paced introduction to Quranic Arabic reading for children and adults with no prior Arabic. Version 1.0 uses a static frontend with no account or server-side storage.

## What learners can do

- Tap any of the 28 alphabet squares or the large letter to alternate between its full name and short sound, starting with the name. Switch the board between isolated, beginning, middle, and final shapes. The selected-letter panel shows reading marks, has separate name and sound buttons, and lets you mark the letter as practiced.
- Use a five-region articulation map with keyboard-accessible hotspots and links to relevant letters.
- Follow 13 lessons in three units. The first unit follows the early Qaida sequence: single letters, joined pairs, the letter names at the start of surahs, and the three short vowels. Then blend two-letter words before trying three letters.
- Practice Tanween, Madd, Sukoon, and Shaddah in Reading Marks. Quran Reading covers selected Quranic words, Makharij, introductory Tajweed, and Al-Ikhlas.
- Continue directly from one lesson or unit to the next. The learning path saves completion when you finish the last card.
- Open **Test** to check a topic whenever you want. Tests give immediate feedback and save the best score separately. A passing test score is 75%.
- Open Quran Reading to see all four verses of Al-Ikhlas. Tap a verse to hear it in place or play the whole surah. Switch between guided practice and reading only and adjust the Arabic text size.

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
| `app/quran-text.js` | Verbatim Tanzil Uthmani text for Al-Ikhlas and its copyright notice |
| `app/quran-samples.js` | Quran word text, verse references, and matched on-demand audio |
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

The 28 letter-name clips and 28 letter-sound clips are recorded by Ruaa GHAREEB, supplied through AmalKit’s CC BY-SA 4.0 conversion of the Wikimedia Commons originals. Joined pairs without vowel marks play the letter names in right-to-left order. Short-vowel and other mark drills show the isolated form and offer a recorded Quran word that demonstrates the mark. The word clips play from Quran Foundation and need an internet connection. Al-Ikhlas plays the bundled CC0 Hafs listening sample by Aaqib Azeez. See [audio/README.md](audio/README.md) for source research, attribution, and review status.

## Listening resources

- AmalKit shows all 28 letters and their joined forms, with separate controls for names and sounds. [Interactive Arabic alphabet](https://amalkit.com/arabic-alphabet)
- Voices of Quran demonstrates letter names read by Mahmoud Khalil Al-Husary in surah openings. [Arabic letters in recitation](https://voicesofquran.org/learn/arabic-letters)
- Qamar Apps publishes a Qaida reader and ebook under CC BY-SA 4.0. Alhamdulillah’s letter board implements the tap-to-hear format using its own grids and the AmalKit recordings. [Qamar Apps publications](https://www.qamarapps.com/) · [Qamar Apps license](https://www.qamarapps.com/license)
- Quran.com displays the Arabic verses of Al-Ikhlas alongside recitation. [Surat Al-Ikhlas](https://quran.com/al-ikhlas)

## Content and limitations

- Lesson content follows Hafs ‘an Asim provisionally. A qualified Quran teacher still needs to review the Arabic text, contextual and stopping cues, articulation, audio, and Tajweed before the materials are treated as authoritative.
- The beginner sequence draws on Al-Qaida Al-Nourania. The practice pairs, word drills, and English directions are original teaching material. Page-by-page alignment with the user’s exact printing is pending. [Qamar Apps ebook](https://ebooks.qamarapps.com/ebooks/al-qaida-al-nooraniya/HTML/files/assets/basic-html/page-1.html) · [Arabic edition lesson order](https://quranhabit.com/en/blog/noorani-qaida/)
- The Al-Ikhlas reader and the sample openings from Al-Baqarah and Ya-Sin use verbatim Tanzil Uthmani 1.1 text under CC BY 3.0. The Basmala is displayed separately in Al-Ikhlas. Al-Fatihah examples use words from 1:2 and 1:3. [Tanzil text license](https://tanzil.net/docs/Text_License) · [Al-Fatihah](https://quran.com/al-fatihah)
- The articulation map shows broad areas. Its stylized profile and written cues serve as orientation for guided practice. [Haydari Madrasah Tajweed reference](https://madrasahonline.org/wp-content/uploads/2021/06/Tajweed-Final-Nov-2020.pdf#page=75)
- Quizzes measure recognition. Progress is shared by people using the same browser profile on the same site. It can be lost if site data is cleared, in private browsing, or when switching devices. The site keeps progress in memory if local storage is blocked.
- The initial interface is English with right-to-left Arabic learning content. Accounts, cloud sync, Arabic/Uyghur/Chinese/Turkish localization, pronunciation assessment, parent and teacher dashboards, and native iOS and Android apps are future work.
