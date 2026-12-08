# Working on Alhamdulillah

## Product scope

- Teach Quranic Arabic reading from a beginner level. Keep clear labels, large Arabic, and optional practice for every lesson.
- Use the provisional Hafs ‘an Asim baseline. Mark new Quranic text, Tajweed content, and pronunciation guidance as provisional until a qualified teacher reviews them.
- Document source and reuse permission for human letter previews and keep their review status visible. Require reviewer sign-off before presenting any recording as Quran pronunciation or recitation. Use browser speech only for labeled, opt-in generic practice previews.

## Architecture

- Keep the frontend static. Put teaching data in `app/curriculum.js` and `app/letters.js`. Put recording metadata in `app/audio.js`.
- Preserve lesson IDs and letter IDs because they are local progress keys. Migrate the saved schema if its shape changes. Preserve recording keys when editing published cards.
- Use relative asset paths. Treat the app as hosted under `/Alhamdulillah/`; keep router navigation hash based.
- Do not add analytics, identity, cloud storage, or runtime CDN dependencies as incidental changes. The build copies static assets into `dist/`.

## Editing and verification

- Use UTF-8 and semantic HTML. Keep Arabic snippets isolated with `lang="ar"` and `dir="rtl"`. Check joining and diacritic rendering when changing fonts.
- Keep controls operable by keyboard. Preserve visible focus, textual quiz feedback, accessible button names, and touch-friendly sizing.
- Run `npm ci`, `npm run build`, `npx playwright install chromium`, and `npm test` before committing. CI covers desktop and emulated mobile Chromium.
- When changing curriculum, check the marked Arabic, distractors, correct answers, lesson order, and verse references. For reviewed content, document the source, reviewer, and scope.
- Open a pull request for implementation. Keep GitHub Pages deployment scoped to successful builds of `main`.
