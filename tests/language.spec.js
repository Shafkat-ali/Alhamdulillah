import { test, expect } from '@playwright/test';
import { alIkhlas } from '../app/quran-text.js';

test('switches the whole course to Uyghur and remembers the choice', async ({ page }) => {
  await page.goto('./#lesson/joining');
  const language = page.locator('#language-select');
  await expect(language).toHaveValue('en');
  await language.selectOption('ug');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ug-Arab');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('ئىككى ھەرپنى ئۇلاش');
  const drill = page.getByRole('region', { name: 'جۈپ ھالەتتىكى ھەرپلەرنى تونۇش' });
  await expect(drill.locator('p')).toContainText('ئوڭدىن سولغا ئوقۇڭ');
  await drill.getByRole('button', { name: 'بس ھەرپ ناملىرى' }).click();
  await expect(page.locator('.audio-status')).toContainText('ھەرپ ناملىرى قويۇلۇۋاتىدۇ');
  await expect(page.locator('.audio-status')).toHaveText('ئاۋاز خاتىرىسى تاماملاندى.');
  await page.locator('nav a[href="#lesson/reading"]').click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('قۇرئان ئوقۇش');
  await expect(page.getByRole('combobox', { name: 'سۈرە تاللاش' })).toBeVisible();
  await expect(page.locator('.verse-text')).toHaveText(alIkhlas);
  await expect(page.locator('.verse-text').first()).toHaveAttribute('lang', 'ar');
  await page.reload();
  await expect(language).toHaveValue('ug');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('قۇرئان ئوقۇش');
  await language.selectOption('en');
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Quran reading');
  await page.reload();
  await expect(language).toHaveValue('en');
});

test('keeps a quiz answer when the learner changes interface language', async ({ page }) => {
  await page.goto('./#test/sukoon');
  await page.getByRole('button', { name: 'Nūn', exact: true }).click();
  await page.locator('#language-select').selectOption('ug');
  await expect(page.locator('#quiz-feedback')).toContainText('توغرا.');
  await page.getByRole('button', { name: 'كېيىنكى سوئال' }).click();
  await expect(page.getByRole('heading', { name: 'بۇ يەردە سۇكۇن نېمىنى بىلدۈرىدۇ؟' })).toBeVisible();
  await page.getByRole('button', { name: 'مىمدىن كېيىن سوزۇق تاۋۇش كەلمەيدۇ' }).click();
  await page.getByRole('button', { name: 'نەتىجىنى كۆرۈش' }).click();
  await expect(page.getByRole('heading', { name: 'سىناقتىن ئۆتتىڭىز' })).toBeVisible();
  await expect(page.locator('.score')).toHaveText('100%');
});
