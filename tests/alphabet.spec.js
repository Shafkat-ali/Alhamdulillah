import { test, expect } from '@playwright/test';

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

test('labels synthetic previews and reports an unavailable voice', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window.speechSynthesis, 'getVoices', { value: () => [] });
  });
  await page.goto('./#lesson/vowels');
  await page.getByRole('button', { name: 'Play synthetic preview' }).click();
  await expect(page.getByText(/Synthetic audio \(unverified\)/)).toBeVisible();
  await expect(page.getByText('No Arabic preview voice is available in this browser.')).toBeVisible();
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

test('uses an available Arabic voice for an explicitly requested preview', async ({ page }) => {
  await page.addInitScript(() => {
    const spoken = [];
    window.previewCalls = spoken;
    Object.defineProperty(window.speechSynthesis, 'getVoices', { value: () => [{ lang: 'ar-SA' }] });
    Object.defineProperty(window.speechSynthesis, 'speak', {
      value: utterance => spoken.push({ text: utterance.text, lang: utterance.lang }),
    });
    window.SpeechSynthesisUtterance = class {
      constructor(text) { this.text = text; }
    };
  });
  await page.goto('./#lesson/vowels');
  await page.getByRole('button', { name: 'Play synthetic preview' }).click();
  await expect(page.getByText('Playing synthetic audio (unverified).')).toBeVisible();
  expect(await page.evaluate(() => window.previewCalls)).toEqual([{ text: 'بَ', lang: 'ar-SA' }]);
});

test('taps a letter to play its human recording and replays the large glyph', async ({ page }) => {
  await page.goto('./#alphabet');
  const ba = page.getByRole('button', { name: 'Play Bāʾ', exact: true });
  await Promise.all([
    page.waitForResponse(response => response.url().endsWith('/Alhamdulillah/audio/letters/ba.mp3') && response.ok()),
    ba.getByText('ب', { exact: true }).click(),
  ]);
  await expect(page.locator('.audio-status')).toHaveText('Recording finished.');
  await page.getByRole('button', { name: 'Play the sound for Bāʾ' }).click();
  await expect(page.locator('.audio-status')).toHaveText('Recording finished.');
  await page.goto('./#lesson/letters');
  await page.locator('.study-letters').getByText('ت', { exact: true }).click();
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
    page.waitForResponse(response => response.url().endsWith('/audio/letters/ba.mp3') && response.ok()),
    ba.getByText('ـبـ', { exact: true }).click(),
  ]);
  await expect(ba).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.audio-status')).toHaveText('Recording finished.');
});
