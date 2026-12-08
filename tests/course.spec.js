import { test, expect } from '@playwright/test';
import { statSync } from 'node:fs';
import { lessons } from '../app/curriculum.js';
import { alIkhlas, basmala, surahs } from '../app/quran-text.js';
import { storageKey } from '../app/progress.js';
import { recordings, readingRecordingId } from '../app/audio.js';
import { qaidaPractice } from '../app/qaida-practice.js';
import { letters } from '../app/letters.js';

test('every lesson and reader tile resolves to a recording with valid source parts', () => {
  for (const [id, entry] of Object.entries(recordings)) {
    if (entry.file) expect(statSync(new URL('../audio/' + entry.file, import.meta.url)).size, id).toBeGreaterThan(0);
    else if (entry.url) expect(new URL(entry.url).protocol, id).toBe('https:');
    else expect(entry.sequence?.length, id).toBeGreaterThan(0);
    for (const key of entry.sequence ?? []) {
      expect(recordings[key]?.file ?? recordings[key]?.url, id + ' → ' + key).toBeTruthy();
    }
  }
  const letterByGlyph = new Map(letters.map(letter => [letter.glyph, letter.id]));
  const tiles = Object.values(qaidaPractice).flatMap(groups => groups.flatMap(group => group.tiles));
  for (const tile of tiles) {
    const recording = recordings[tile.verse ? readingRecordingId(...tile.verse) : tile.audio];
    expect(recording, tile.parts.join(' ')).toBeDefined();
    if (tile.letterIds) {
      const names = Array.from(tile.parts[0], glyph => 'name-' + letterByGlyph.get(glyph));
      expect(recording.sequence).toEqual(names);
    }
  }
  for (const surah of surahs) {
    expect(recordings[readingRecordingId(surah.number)]).toBeDefined();
    for (let number = 1; number <= surah.verses.length; number++) {
      expect(recordings[readingRecordingId(surah.number, number)]).toBeDefined();
    }
  }
});

test('continues through all three units without opening a test', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('./');
  await page.getByRole('link', { name: 'Start learning' }).click();
  for (const [index, lesson] of lessons.entries()) {
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(lesson.title);
    await expect(page.getByRole('button', { name: 'Next card' })).toHaveCount(0);
    if (lesson.id !== 'reading') {
      await expect(page.getByRole('region', { name: 'Lesson grid' })).toBeVisible();
      if (lesson.id !== 'letters') await expect(page.locator('.practice-tile')).toHaveCount(lesson.cards.length);
    }
    await expect(page.getByRole('button', { name: 'Take the quiz' })).toHaveCount(0);
    const next = lessons[index + 1];
    const action = !next ? 'Finish course' : next.unit === lesson.unit ? 'Next lesson' :
      new RegExp('Start Unit ' + (next.unit + 1));
    await page.getByRole('button', { name: action }).click();
    if (next && next.unit !== lesson.unit) await expect(page.locator('.unit-transition')).toBeVisible();
  }
  await page.reload();
  await expect(page.getByRole('progressbar', { name: 'Course progress' })).toHaveAttribute('value', String(lessons.length));
  await expect(page.getByText('Completed', { exact: true })).toHaveCount(lessons.length);
  expect(errors).toEqual([]);
  expect(await page.locator('body').evaluate(body => body.scrollWidth)).toBeLessThanOrEqual(await page.locator('body').evaluate(body => innerWidth));
});

test('shows the expanded joined-letter grid and plays only the chosen tile', async ({ page }) => {
  const requested = [];
  await page.route('**/audio/{joined,names}/*.mp3', route => {
    requested.push(route.request().url().split('/').at(-1));
    return route.continue();
  });
  await page.goto('./#lesson/joining');
  await expect(page.locator('.qaida-key')).toHaveCount(82);
  const triples = page.getByRole('region', { name: 'Find the middle letter' });
  const examples = [
    ['سبق', ['Sīn', 'Bāʾ', 'Qāf']],
    ['موس', ['Mīm', 'Wāw', 'Sīn']],
  ];
  for (const [word, names] of examples) {
    const selected = triples.getByRole('button', { name: word + ' Letter names' });
    await expect(selected.locator('.qaida-letter-names bdi')).toHaveText(names);
    await selected.focus();
    await page.keyboard.press('Enter');
    await expect(selected).toHaveAttribute('data-listening', '');
    await expect(page.locator('.qaida-key[data-listening]')).toHaveCount(1);
    await expect(page.locator('.audio-status')).toHaveText('Recording finished.');
  }
  expect(requested).toEqual(['sin-ba-qaf.mp3', 'mim-waw-sin.mp3']);
});

test('plays the complete Quran examples separately and shows all additional short words', async ({ page }) => {
  const requested = [];
  await page.route('https://audio.qurancdn.com/wbw/*.mp3', route => {
    requested.push(route.request().url().split('/').at(-1));
    return route.fulfill({ path: 'audio/letters/ba.mp3', contentType: 'audio/mpeg' });
  });
  await page.goto('./#lesson/joining');
  const words = page.getByRole('region', { name: 'Hear the complete words' });
  for (const word of ['سَبَقَ', 'مُوسَىٰٓ']) {
    const tile = words.getByRole('button').filter({ hasText: word });
    await tile.click();
    await expect(page.locator('.audio-status')).toHaveText('Recording finished.');
  }
  expect(requested).toEqual(['008_068_005.mp3', '079_015_004.mp3']);
  await page.goto('./#lesson/words');
  await expect(page.getByRole('region', { name: 'More two-letter Quran words' }).getByRole('button')).toHaveCount(17);
  await expect(page.getByRole('region', { name: 'More three-letter Quran words' }).getByRole('button')).toHaveCount(72);
});

test('plays the selected phrase word by word and cancels the queue when another tile is tapped', async ({ page }) => {
  const requested = [];
  await page.route('https://audio.qurancdn.com/wbw/*.mp3', route => {
    requested.push(route.request().url().split('/').at(-1));
    return route.fulfill({ path: 'audio/letters/ba.mp3', contentType: 'audio/mpeg' });
  });
  await page.goto('./#lesson/connected-review');
  const phrase = page.getByRole('button', { name: /Word by word · 100:11/ });
  await expect(phrase.locator('.arabic')).toHaveText(['إِنَّ', 'رَبَّهُم', 'بِهِمْ']);
  await phrase.click();
  await expect(phrase).toHaveAttribute('data-listening', '');
  await expect(page.locator('.audio-status')).toHaveText('Recording finished.');
  expect(requested).toEqual(['100_011_001.mp3', '100_011_002.mp3', '100_011_003.mp3']);

  requested.length = 0;
  await phrase.click();
  await expect(page.locator('.audio-status')).toContainText('Playing word by word');
  const next = page.getByRole('button', { name: /Word by word · 89:19/ });
  await next.click();
  await expect(phrase).not.toHaveAttribute('data-listening');
  await expect(next).toHaveAttribute('data-listening', '');
  await expect(page.locator('.audio-status')).toHaveText('Recording finished.');
  expect(requested).toEqual(['100_011_001.mp3', '089_019_003.mp3', '089_019_004.mp3']);
});

test('shows incorrect feedback, scores a retry, and preserves the best score', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('navigation').getByRole('link', { name: 'Test', exact: true }).click();
  await page.getByRole('link', { name: /Sukoon.*Start test/ }).click();
  await expect(page).toHaveURL(/#test\/sukoon$/);
  async function finish(first, second) {
    await page.getByRole('button', { name: first, exact: true }).click();
    await expect(page.locator('#quiz-feedback')).toContainText(first === 'Nūn' ? 'Correct.' : 'Try this pattern again');
    await page.getByRole('button', { name: 'Next question' }).click();
    await page.getByRole('button', { name: second, exact: true }).click();
    await page.getByRole('button', { name: 'See results' }).click();
  }
  await finish('Nūn', 'No vowel follows Mīm');
  await expect(page.getByRole('heading', { name: 'Test passed' })).toBeVisible();
  await page.getByRole('button', { name: 'Retry quiz' }).click();
  await finish('Mīm', 'Add a short a');
  await expect(page.getByRole('heading', { name: 'Keep practicing' })).toBeVisible();
  await page.getByRole('link', { name: 'Choose another test' }).click();
  await expect(page.getByRole('link', { name: /Sukoon.*Best 100%/ })).toBeVisible();
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)).scores.sukoon, storageKey)).toBe(100);
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)).studied, storageKey)).toEqual([]);
});

test('keeps studying when browser storage is unavailable', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, 'localStorage', {
    get() { throw new DOMException('Blocked', 'SecurityError'); },
  }));
  await page.goto('./#alphabet');
  await page.getByRole('button', { name: 'Mark as practiced' }).click();
  await expect(page.getByText('This browser could not save changes.', { exact: false })).toBeVisible();
  await expect(page.getByText('1 of 28 practiced')).toBeVisible();
});

test('starts with the Qaida sequence and shows the whole two-letter practice grid', async ({ page }) => {
  await page.goto('./#progress');
  await expect(page.getByRole('heading', { name: 'Learning path' })).toBeVisible();
  await expect(page.getByRole('navigation').getByRole('link', { name: 'Progress' })).toHaveCount(0);
  const openings = await page.locator('.unit').first().locator('.lesson-info strong').allTextContents();
  expect(openings).toEqual([
    '1. Single letters',
    '2. Join two letters',
    '3. Letter names at the start of surahs',
    '4. Fathah, Kasrah, and Dammah',
    '5. Read two-letter words',
  ]);
  await page.getByRole('link', { name: /Join two letters/ }).click();
  await expect(page.getByText('بت', { exact: true })).toHaveAttribute('dir', 'rtl');
  await expect(page.getByText('دب', { exact: true })).toBeVisible();
  await page.goto('./#lesson/words');
  await expect(page.getByRole('heading', { name: 'Blend la and ka' })).toBeVisible();
  const tile = page.locator('.practice-tile').filter({ hasText: 'Blend la and ka' });
  await tile.getByText('How to read').click();
  await expect(tile.locator('.practice-steps li').last()).toContainText('read laka');
});

test('chooses a short surah and plays both a verse and the whole surah in place', async ({ page, context }) => {
  await page.route('https://verses.quran.com/Alafasy/mp3/114002.mp3', route =>
    route.fulfill({ path: 'audio/al-ikhlas/2.mp3', contentType: 'audio/mpeg' }));
  await page.route('https://download.quranicaudio.com/qdc/mishari_al_afasy/murattal/114.mp3', route =>
    route.fulfill({ path: 'audio/al-ikhlas/full.mp3', contentType: 'audio/mpeg' }));
  await page.goto('./#lesson/reading');
  const selector = page.getByLabel('Choose a surah');
  await expect(selector.locator('option')).toHaveCount(38);
  await selector.selectOption('1');
  await expect(page).toHaveURL(/#lesson\/reading\/1$/);
  const fatihah = page.getByRole('region', { name: 'Surat Al-Fatihah verses' });
  await expect(fatihah.locator('.verse-text')).toHaveText(surahs[0].verses);
  await expect(fatihah.locator('.basmala')).toHaveCount(0);
  await expect(fatihah.locator('.verse-text').first()).toHaveText(basmala);
  await selector.selectOption('114');
  await page.reload();
  await expect(selector).toHaveValue('114');
  const nas = page.getByRole('region', { name: 'Surat An-Nas verses' });
  await expect(nas.locator('.verse-text')).toHaveText(surahs.at(-1).verses);
  await Promise.all([
    page.waitForResponse(response => response.url().endsWith('/114002.mp3') && response.ok()),
    nas.getByRole('button', { name: 'Play verse 2' }).click(),
  ]);
  await expect(nas.locator('[data-verse="1"]')).toHaveAttribute('data-listening', '');
  await Promise.all([
    page.waitForResponse(response => response.url().endsWith('/114.mp3') && response.ok()),
    page.getByRole('button', { name: 'Play An-Nas' }).click(),
  ]);
  await expect(page.locator('.audio-status')).toContainText('Mishari Rashid Alafasy');
  await expect(nas.locator('[data-listening]')).toHaveCount(0);
  expect(context.pages()).toHaveLength(1);
});

test('reads the complete Arabic passage and plays recitation in place', async ({ page, context }) => {
  await page.goto('./');
  await page.getByRole('link', { name: 'Quran reading', exact: true }).click();
  const passage = page.getByRole('region', { name: 'Surat Al-Ikhlas verses' });
  await expect(passage.locator('.basmala')).toHaveText(basmala);
  await expect(passage.locator('.verse-text')).toHaveText(alIkhlas);
  await expect(passage.locator('.verse-text').first()).toHaveAttribute('dir', 'rtl');
  await page.getByRole('button', { name: 'Large text' }).click();
  await expect(page.getByRole('button', { name: 'Large text' })).toHaveAttribute('aria-pressed', 'true');
  await expect(passage).toHaveClass(/passage-size-2/);
  await Promise.all([
    page.waitForResponse(response => response.url().endsWith('/audio/al-ikhlas/4.mp3') && response.ok()),
    passage.getByText(alIkhlas[3], { exact: true }).click(),
  ]);
  await expect(passage.locator('[data-verse="3"]')).toHaveAttribute('data-listening', '');
  await expect(page.locator('.audio-status')).toContainText('Aaqib Azeez');
  await expect(page).toHaveURL(/#lesson\/reading$/);
  expect(context.pages()).toHaveLength(1);
  await page.getByRole('button', { name: 'Stop', exact: true }).click();
  await expect(page.locator('.audio-status')).toHaveText('Playback stopped.');
  await expect(passage.locator('[data-listening]')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Finish course' })).toBeVisible();
  await page.getByRole('button', { name: 'Read only' }).click();
  await expect(page.getByRole('button', { name: 'Finish course' })).toHaveCount(0);
  await expect(passage.locator('.verse-text')).toHaveCount(4);
  await Promise.all([
    page.waitForResponse(response => response.url().endsWith('/audio/al-ikhlas/full.mp3') && response.ok()),
    page.getByRole('button', { name: 'Play Al-Ikhlas' }).click(),
  ]);
  await expect(page.locator('.audio-status')).toContainText('Aaqib Azeez');
  await page.getByRole('button', { name: 'Guided practice' }).click();
  await expect(page.getByRole('button', { name: 'Finish course' })).toBeVisible();
  expect(await page.locator('body').evaluate(body => body.scrollWidth)).toBeLessThanOrEqual(await page.locator('body').evaluate(body => innerWidth));
});
