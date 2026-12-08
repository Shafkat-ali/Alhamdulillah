import { test, expect } from '@playwright/test';
import { lessons } from '../app/curriculum.js';
import { alIkhlas, basmala } from '../app/quran-text.js';

test('opens all lesson cards and completes the course with persisted achievements', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('./');
  await page.getByRole('link', { name: 'Start learning' }).click();
  for (const lesson of lessons) {
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(lesson.title);
    for (let cardIndex = 1; cardIndex < lesson.cards.length; cardIndex++) {
      await page.getByRole('button', { name: 'Next card' }).click();
    }
    await page.getByRole('button', { name: 'Take the quiz' }).click();
    for (const [index, question] of lesson.questions.entries()) {
      await page.getByRole('button', { name: question.correct, exact: true }).click();
      await expect(page.locator('#quiz-feedback')).toContainText('Correct.');
      await expect(page.locator('#quiz-feedback')).toBeFocused();
      await page.getByRole('button', { name: index === lesson.questions.length - 1 ? 'See results' : 'Next question' }).click();
    }
    await expect(page.getByRole('heading', { name: 'Lesson complete' })).toBeVisible();
    await page.getByRole('link', { name: lesson === lessons.at(-1) ? 'View progress' : 'Next lesson' }).click();
  }
  await page.reload();
  await expect(page.getByRole('progressbar', { name: 'Lessons completed' })).toHaveAttribute('value', '12');
  await expect(page.getByText('100%', { exact: true })).toHaveCount(12);
  await expect(page.getByText('Earned', { exact: true })).toHaveCount(2);
  expect(errors).toEqual([]);
  expect(await page.locator('body').evaluate(body => body.scrollWidth)).toBeLessThanOrEqual(await page.locator('body').evaluate(body => innerWidth));
});

test('shows incorrect feedback, scores a retry, and preserves the best score', async ({ page }) => {
  await page.goto('./#lesson/sukoon');
  await page.getByRole('button', { name: 'Next card' }).click();
  await page.getByRole('button', { name: 'Take the quiz' }).click();
  async function finish(first, second) {
    await page.getByRole('button', { name: first, exact: true }).click();
    await expect(page.locator('#quiz-feedback')).toContainText(first === 'Nūn' ? 'Correct.' : 'Try this pattern again');
    await page.getByRole('button', { name: 'Next question' }).click();
    await page.getByRole('button', { name: second, exact: true }).click();
    await page.getByRole('button', { name: 'See results' }).click();
  }
  await finish('Nūn', 'No vowel follows Mīm');
  await expect(page.getByRole('heading', { name: 'Lesson complete' })).toBeVisible();
  await page.getByRole('button', { name: 'Retry quiz' }).click();
  await finish('Mīm', 'Add a short a');
  await expect(page.getByRole('heading', { name: 'Keep practicing' })).toBeVisible();
  await page.getByRole('link', { name: 'View progress' }).click();
  await expect(page.getByRole('listitem').filter({ hasText: 'Sukoon' })).toContainText('100%');
});

test('keeps studying when browser storage is unavailable', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, 'localStorage', {
    get() { throw new DOMException('Blocked', 'SecurityError'); },
  }));
  await page.goto('./#alphabet');
  await page.getByRole('button', { name: 'Mark as practiced' }).click();
  await expect(page.getByText('This browser could not save changes.', { exact: false })).toBeVisible();
  await page.getByRole('link', { name: 'Progress' }).click();
  await expect(page.getByRole('progressbar', { name: 'Letters practiced' })).toHaveAttribute('value', '1');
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
  await expect(page.getByRole('button', { name: 'Take the quiz' })).toBeVisible();
  await page.getByRole('button', { name: 'Read only' }).click();
  await expect(page.getByRole('button', { name: 'Take the quiz' })).toHaveCount(0);
  await expect(passage.locator('.verse-text')).toHaveCount(4);
  await Promise.all([
    page.waitForResponse(response => response.url().endsWith('/audio/al-ikhlas/full.mp3') && response.ok()),
    page.getByRole('button', { name: 'Play Al-Ikhlas' }).click(),
  ]);
  await expect(page.locator('.audio-status')).toContainText('Aaqib Azeez');
  await page.getByRole('button', { name: 'Guided practice' }).click();
  await expect(page.getByRole('button', { name: 'Take the quiz' })).toBeVisible();
  expect(await page.locator('body').evaluate(body => body.scrollWidth)).toBeLessThanOrEqual(await page.locator('body').evaluate(body => innerWidth));
});
