# Alhamdulillah (الحمد لله)

Alhamdulillah is a self-paced introduction to Quranic Arabic reading for children and adults with no prior Arabic. Version 1.0 uses a static frontend with no account or server-side storage.

## What learners can do

- Explore all 28 letters, see contextual joining forms, read articulation cues, and mark individual letters practiced.
- Use a five-region articulation map with keyboard-accessible hotspots and links to relevant letters.
- Work through 12 lessons in three units. Foundations cover letters, short vowels, joining, and simple words. Reading Marks covers Madd, Tanween, Sukoon, and Shaddah. Quran Reading covers selected Quranic words, Makharij, introductory Tajweed, and the four verses of Al-Ikhlas.
- Get feedback after each quiz answer and retry as often as needed. A score of 75% completes a lesson. The Progress page shows best scores and three achievements.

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

Playwright covers the full lesson path, wrong answers and retries, progress persistence, storage failures, letter forms, diagram navigation, and recorded and synthetic playback flows. It runs on desktop Chromium and an emulated Pixel 7. To use an installed Chrome or Edge for local verification, set `ALHAMDULILLAH_BROWSER` to `chrome` or `msedge`.

## Deploy to GitHub Pages

In the GitHub repository, choose **Settings → Pages → Build and deployment → Source → GitHub Actions**. The `Test and publish` workflow runs tests on pull requests and `main`, then deploys the tested `dist/` artifact only from `main`. After the initial PR merges and deployment succeeds, the expected address is [shafkat-ali.github.io/Alhamdulillah](https://shafkat-ali.github.io/Alhamdulillah/). [GitHub Pages workflow documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

## Code layout

| Path | Purpose |
| --- | --- |
| `index.html`, `styles.css` | Page shell, layout, colors, and responsive styles |
| `app/letters.js` | Letter inventory, articulation cues, and regions |
| `app/curriculum.js` | Units, lesson cards, and quizzes |
| `app/main.js` | Navigation and learning interactions |
| `app/progress.js` | Versioned local storage and completion rules |
| `app/audio.js`, `audio/` | Recording manifest, files, and optional preview playback |
| `app/diagram.js` | Articulation profile drawing |
| `scripts/`, `tests/`, `.github/workflows/` | Build, preview, Playwright, and CI/deployment |

## Add recordings

Place licensed, teacher-reviewed MP3, Ogg, or WAV files under `audio/`. Add an entry in the `recordings` object in `app/audio.js`. Alphabet entries use `letter-<letter ID>`, and lesson cards use `<lesson ID>-<one-based card number>`. Keep existing filenames and card mappings stable when editing published lessons.

```js
'letter-ba': { file: 'letters/ba.mp3', reader: 'Reader name' },
'reading-1': { file: 'al-ikhlas/112-1.mp3', reader: 'Reader name' },
```

With a matching entry the app plays the recording and reports playback errors. Record the reader, permission or license, reviewer, Quran reference or drill, and recitation tradition with each contribution. The initial release ships without professionally recorded clips. Optional browser-generated letter-name and drill previews are explicitly labeled **synthetic audio (unverified)**. Availability depends on an Arabic system voice and browser support. Use a qualified teacher for Quranic pronunciation. The app offers no synthesized playback for Quran verse cards.

## Content and limitations

- Lesson content follows Hafs ‘an Asim provisionally. A qualified Quran teacher still needs to review the Arabic text, contextual and stopping cues, articulation, audio, and Tajweed before the materials are treated as authoritative.
- A textbook-aligned curriculum and a wider Quran reading sequence are pending the supplied textbook. The Al-Ikhlas exercise displays verses 112:1–4. Al-Fatihah examples use words from verses 1:2 and 1:3. The app uses beginner drill notation alongside Quranic marks, whose appearance can vary with fonts. [Al-Fatihah](https://quran.com/al-fatihah) · [Al-Ikhlas](https://quran.com/al-ikhlas)
- The articulation map shows broad areas. Its stylized profile and written cues serve as orientation for guided practice. [Haydari Madrasah Tajweed reference](https://madrasahonline.org/wp-content/uploads/2021/06/Tajweed-Final-Nov-2020.pdf#page=75)
- Quizzes measure recognition. Progress is shared by people using the same browser profile on the same site. It can be lost if site data is cleared, in private browsing, or when switching devices. The site keeps progress in memory if local storage is blocked.
- The initial interface is English with right-to-left Arabic learning content. Accounts, cloud sync, Arabic/Uyghur/Chinese/Turkish localization, pronunciation assessment, parent and teacher dashboards, and native iOS and Android apps are future work.
