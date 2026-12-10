import { test, expect } from '@playwright/test';
import { letters } from '../app/letters.js';
import { readingMarks } from '../app/reading-marks.js';
import { recordings } from '../app/audio.js';

test('all alphabet letters play their own short reading-mark recordings', async ({ page }) => {
  test.setTimeout(60000);
  await page.route('**/audio/marks/**/*.mp3', route => route.continue());
  await page.goto('./#alphabet');
  const grid = page.getByRole('region', { name: '28 Arabic letters' });
  const marks = page.getByRole('group', { name: 'Reading mark examples' });
  expect(readingMarks(letters.find(letter => letter.id === 'ba')).map(mark => mark.spoken))
    .toEqual(['بَ', 'بِ', 'بُ', 'أَبْ']);
  expect(readingMarks(letters.find(letter => letter.id === 'ba')).map(mark => mark.file))
    .toEqual(['marks/short-vowels/ba-fathah.mp3', 'marks/short-vowels/ba-kasrah.mp3',
      'marks/short-vowels/ba-dammah.mp3', 'marks/ba-sukoon.mp3']);
  expect(readingMarks(letters.find(letter => letter.id === 'ta')).at(-1).spoken).toBe('أَتْ');
  for (const letter of letters) {
    await grid.locator('[data-value="' + letter.id + '"]').click();
    const tiles = marks.getByRole('button');
    await expect(tiles).toHaveCount(4);
    for (const [index, example] of readingMarks(letter).entries()) {
      const tile = tiles.nth(index);
      const expectedText = example.spoken === example.glyph ? [example.glyph] : [example.glyph, example.spoken];
      await expect(tile.locator('[lang="ar"]')).toHaveText(expectedText);
      expect(recordings[example.recording].file).toBe(example.file);
      const [response] = await Promise.all([
        page.waitForResponse(response => response.url().includes('/audio/marks/')),
        tile.click(),
      ]);
      expect(new URL(response.url()).pathname).toBe('/Alhamdulillah/audio/' + example.file);
      expect(response.ok()).toBe(true);
    }
  }
  await expect(page.locator('.audio-status')).toHaveText('Recording finished.');
  await expect(marks.locator('[data-listening]')).toHaveCount(0);
  const files = letters.flatMap(letter => readingMarks(letter).map(mark => mark.file));
  const silentFiles = await page.evaluate(async paths => {
    const context = new OfflineAudioContext(1, 1, 16000);
    const silent = [];
    for (const file of paths) {
      const response = await fetch('./audio/' + file);
      const clip = await context.decodeAudioData(await response.arrayBuffer());
      if (!clip.getChannelData(0).some(sample => Math.abs(sample) > 0.01)) silent.push(file);
    }
    return silent;
  }, files);
  expect(silentFiles).toEqual([]);
});

test('shows 28 RTL letters and persists practice for a selected letter', async ({ page }) => {
  await page.goto('./#alphabet');
  const grid = page.getByRole('region', { name: '28 Arabic letters' });
  await expect(grid.getByRole('button')).toHaveCount(28);
  await expect(grid).toHaveAttribute('dir', 'rtl');
  const ba = grid.getByRole('button', { name: /Bāʾ/ });
  await ba.focus();
  await page.keyboard.press('Enter');
  await expect(ba).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('heading', { name: 'Bāʾ' })).toBeVisible();
  await expect(page.getByText('ـبـ', { exact: true })).toHaveAttribute('lang', 'ar');
  await page.getByRole('button', { name: 'Mark as practiced' }).click();
  await page.reload();
  await expect(ba).toContainText('✓');
  await ba.click();
  await page.getByRole('button', { name: /Undo/ }).click();
  await expect(ba).not.toContainText('✓');
});

test('diagram hotspots update instructions and open the matching letter', async ({ page }) => {
  await page.goto('./#articulation');
  await expect(page.getByRole('img', { name: /Schematic/ })).toBeVisible();
  await page.locator('.hotspot').getByText('3', { exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Throat', exact: true })).toBeVisible();
  await page.locator('.region-letters').getByRole('button', { name: /Ghayn/ }).click();
  await expect(page.getByRole('heading', { name: 'Ghayn' })).toBeVisible();
  await expect(page.getByText(/upper throat, nearest the mouth, with voice/)).toBeVisible();
});

test('shows the isolated short vowel as text and offers recorded words separately', async ({ page }) => {
  await page.goto('./#lesson/vowels');
  await expect(page.getByText('بَ', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'بَ', exact: true })).toHaveCount(0);
  await expect(page.locator('.sample-grid button')).toHaveCount(3);
});

test('requests the recording for the displayed word past Quranic pause marks', async ({ page }) => {
  // Use a local clip for playback. The requested URL identifies the Quran word.
  await page.route('https://audio.qurancdn.com/wbw/*.mp3', route =>
    route.fulfill({ path: 'audio/letters/ba.mp3', contentType: 'audio/mpeg' }));
  const examples = [
    ['vowels', [
      ['بَلْ', '002_154_009'], ['بِسْمِ', '001_001_001'], ['بُعْدًا', '011_044_015'],
    ]],
    ['words', [['لَكَ', '002_030_022'], ['كَتَبَ', '006_012_009']]],
    ['tanween', [['عَادًا', '011_060_010']]],
    ['madd', [['نُورُهُمْ', '066_008_029']]],
  ];
  for (const [lesson, clips] of examples) {
    await page.goto('./#lesson/' + lesson);
    for (const [word, file] of clips) {
      const play = page.locator('button').filter({ has: page.getByText(word, { exact: true }) });
      const [request] = await Promise.all([
        page.waitForRequest(request => request.url().startsWith('https://audio.qurancdn.com/wbw/')),
        play.click(),
      ]);
      expect(request.url()).toBe('https://audio.qurancdn.com/wbw/' + file + '.mp3');
    }
  }
  await expect(page.locator('.audio-status')).toHaveText('Recording finished.');
});

test('a configured verse recording loads and plays under the GitHub Pages subpath', async ({ page }) => {
  const samples = 8000;
  const wave = Buffer.alloc(44 + samples * 2);
  wave.write('RIFF', 0);
  wave.writeUInt32LE(wave.length - 8, 4);
  wave.write('WAVEfmt ', 8);
  wave.writeUInt32LE(16, 16);
  wave.writeUInt16LE(1, 20);
  wave.writeUInt16LE(1, 22);
  wave.writeUInt32LE(samples, 24);
  wave.writeUInt32LE(samples * 2, 28);
  wave.writeUInt16LE(2, 32);
  wave.writeUInt16LE(16, 34);
  wave.write('data', 36);
  wave.writeUInt32LE(samples * 2, 40);
  await page.route('**/app/audio.js', async route => {
    const response = await route.fetch();
    const body = (await response.text()) +
      '\nrecordings["reading-1"] = { file: "test.wav", reader: "Test reader" };';
    await route.fulfill({ response, body });
  });
  await page.route('**/Alhamdulillah/audio/test.wav', route => route.fulfill({ body: wave, contentType: 'audio/wav' }));
  await page.goto('./#lesson/reading');
  await page.getByRole('button', { name: 'Play verse 1', exact: true }).click();
  await expect(page.getByText('Recording finished.')).toBeVisible();
});

test('plays the two names of a joined pair from the bundled recording', async ({ page }) => {
  await page.goto('./#lesson/joining');
  const pair = page.getByRole('button', { name: 'بت Letter names', exact: true });
  await Promise.all([
    page.waitForResponse(response => response.url().endsWith('/audio/pairs/ba-ta.mp3') && response.ok()),
    pair.click(),
  ]);
  await expect(pair).toHaveAttribute('data-listening', '');
  await expect(page.locator('.audio-status')).toHaveText('Recording finished.');
});

test('alternates each letter between name and sound across the square and large glyph', async ({ page }) => {
  await page.route('**/audio/{names,letters}/*.mp3', route => route.continue());
  await page.goto('./#alphabet');
  const ba = page.getByRole('button', { name: 'Play Bāʾ', exact: true });
  const play = async (control, file) => {
    const [response] = await Promise.all([
      page.waitForResponse(response => response.url().includes('/Alhamdulillah/audio/')),
      control.click(),
    ]);
    expect(response.url()).toContain('/Alhamdulillah/audio/' + file + '.mp3');
    expect(response.ok()).toBe(true);
  };
  await play(ba.getByText('ب', { exact: true }), 'names/ba');
  await play(page.getByRole('button', { name: 'Play recording for Bāʾ' }), 'letters/ba');
  await play(page.getByRole('button', { name: 'Hear sound' }), 'letters/ba');
  await play(ba, 'names/ba');
  await play(page.getByRole('button', { name: 'Play Tāʾ', exact: true }), 'names/ta');
  await play(ba, 'letters/ba');
  await expect(page.locator('.audio-status')).toHaveText('Recording finished.');
  await page.goto('./#lesson/letters');
  const grid = page.getByRole('group', { name: '28 Arabic letters' });
  await expect(grid.getByRole('button')).toHaveCount(28);
  await play(grid.getByText('ت', { exact: true }), 'letters/ta');
  await expect(page.locator('.audio-status')).toHaveText('Recording finished.');
  await expect(page).toHaveURL(/#lesson\/letters$/);
});

test('compares shapes and reading marks while playing the separate letter name', async ({ page }) => {
  await page.goto('./#alphabet');
  const details = page.getByRole('region', { name: 'Letter details' });
  await expect(details.getByText('إِ', { exact: true })).toBeVisible();
  await details.getByRole('button', { name: 'Next letter' }).click();
  await expect(details.getByRole('heading', { name: 'Bāʾ' })).toBeVisible();
  await expect(details.getByText('ـبـ', { exact: true })).toBeVisible();
  await expect(details.getByText('بِ', { exact: true })).toBeVisible();
  await Promise.all([
    page.waitForResponse(response => response.url().endsWith('/audio/names/ba.mp3') && response.ok()),
    details.getByRole('button', { name: 'Hear name' }).click(),
  ]);
  await expect(page.locator('.audio-status')).toHaveText('Recording finished.');
});

test('changes joining positions and highlights the square that plays', async ({ page }) => {
  await page.goto('./#alphabet');
  const grid = page.getByRole('region', { name: '28 Arabic letters' });
  await page.getByRole('button', { name: 'Middle', exact: true }).click();
  const ba = grid.getByRole('button', { name: 'Play Bāʾ', exact: true });
  await expect(ba.getByText('ـبـ', { exact: true })).toBeVisible();
  await Promise.all([
    page.waitForResponse(response => response.url().endsWith('/audio/names/ba.mp3') && response.ok()),
    ba.getByText('ـبـ', { exact: true }).click(),
  ]);
  await expect(ba).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.audio-status')).toHaveText('Recording finished.');
});
