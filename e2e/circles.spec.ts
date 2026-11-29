import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { fakeSupabase } from './fakeSupabase.ts'

// The two-minute demo (connection-flow.md §H): a pod at the first event, a circle with the
// people you both chose to keep meeting, "Go together?", a third person, and meeting three
// times. Everything is the made-up "Finding collaborators" scenario; the demo bar's "Next"
// moves time forward.

async function expectAccessible(page: Page) {
  const results = await new AxeBuilder({ page }).analyze()
  expect(results.violations).toEqual([])
}

async function expectNoSideScroll(page: Page) {
  const { scrollWidth, clientWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }))
  expect(scrollWidth).toBeLessThanOrEqual(clientWidth)
}

/** Presses the demo bar's "Next" until it offers `label`, then takes that one. */
async function skipTo(page: Page, label: RegExp) {
  const next = page.getByRole('button', { name: /^Next: / })
  for (let i = 0; i < 6; i++) {
    const text = (await next.textContent()) ?? ''
    if (label.test(text)) {
      await next.click()
      return
    }
    await next.click()
  }
  throw new Error(`the demo never offered ${String(label)}`)
}

/** From the welcome screen to the circle that forms after the first event. */
async function toFirstCircle(page: Page) {
  await fakeSupabase(page)
  await page.goto('/app/welcome')
  await page.getByRole('button', { name: 'Try the demo' }).click()
  await expect(page.getByRole('heading', { name: 'Hi, Alex' })).toBeVisible()
  await expect(page.getByRole('complementary', { name: 'Demo controls' })).toContainText(
    'Made-up people and events',
  )
  await expectAccessible(page)
  await expectNoSideScroll(page)

  await page.getByRole('link', { name: 'Start: open Founders’ build night →' }).click()
  await page.getByRole('button', { name: 'I’m going' }).click()
  await page.getByRole('link', { name: 'Yes, I’m open' }).click()
  await page.getByLabel(/The last thing I got nerdy about/).fill('offline maps')
  await page.getByRole('button', { name: /Put me in a pod/ }).click()
  await expect(page.getByText(/You’re in. Your pod forms/)).toBeVisible()

  await skipTo(page, /The pod forms/)
  await page.getByRole('link', { name: 'See your pod' }).click()
  await expect(page.getByRole('heading', { name: /^Pod Cedar/ })).toBeVisible()
  await skipTo(page, /starts/)
  for (const box of await page.getByRole('checkbox').all()) await box.check()
  await page.getByRole('button', { name: 'Done' }).click()
  await skipTo(page, /^Next: After/)
  for (const keep of await page.getByRole('button', { name: 'Keep meeting' }).all())
    await keep.click()
  await page.getByRole('button', { name: 'Send privately' }).click()
  // Jordan met Alex back but didn't choose to keep meeting: never shown, never hinted at.
  await expect(
    page.getByRole('heading', { name: 'Sam and Priya want to keep meeting you too.' }),
  ).toBeVisible()
  await expect(page.getByText('Jordan')).toHaveCount(0)

  await page.getByRole('link', { name: 'Your circle with Sam' }).click()
  await expect(page.getByRole('heading', { name: 'You and Sam' })).toBeVisible()
}

/** Asks the circle about its first suggestion, hears yes, goes, and says you met. */
async function goTogetherAndMeet(page: Page, names: string, count: string) {
  await page
    .getByRole('button', { name: `Go together with ${names}?` })
    .first()
    .click()
  await expect(page.getByText(`Asked ${names} · waiting for an answer`).first()).toBeVisible()
  await skipTo(page, /repl/)
  await expect(page.getByText(/Going with .*Only your circle can see this plan/)).toBeVisible()
  await skipTo(page, new RegExp(`with ${names} →$`))
  await skipTo(page, /^Next: After/)
  await page.getByRole('button', { name: 'Yes, we met' }).click()
  await expect(page.getByText(count, { exact: true })).toBeVisible()
}

test.describe('circles and the second touch', () => {
  test.use({ reducedMotion: 'reduce' })

  test('the whole demo: pod, circle, go together, a third person, established', async ({
    page,
  }) => {
    await toFirstCircle(page)
    await expect(page.getByText('Met once', { exact: true })).toBeVisible()
    await expectAccessible(page)
    await expectNoSideScroll(page)

    await goTogetherAndMeet(page, 'Sam', 'Met 2 times')
    await expectAccessible(page)

    await page.getByRole('button', { name: 'Invite someone' }).click()
    await page.getByRole('button', { name: 'Invite Priya' }).click()
    await expect(page.getByText('Invited Priya · waiting for everyone to say yes')).toBeVisible()
    await expectAccessible(page)
    await skipTo(page, /Everyone answers the invite/)
    await expect(page.getByText('Priya is in. Your circle is three now.')).toBeVisible()
    await page.getByRole('button', { name: 'OK' }).click()
    await expect(page.getByRole('heading', { name: 'You and Sam and Priya' })).toBeVisible()

    await goTogetherAndMeet(page, 'Sam and Priya', 'Met 3 times')
    await expect(page.getByText(/This is a circle that lasts/)).toBeVisible()
    // Each plan keeps who was asked: the second meeting was with Sam alone.
    await expect(page.getByText('Where you’ve met')).toBeVisible()
    await expectAccessible(page)
    await expectNoSideScroll(page)

    await page.getByRole('link', { name: 'Plans' }).click()
    await expect(page.getByText('Met 3 times · established')).toBeVisible()
    await expectAccessible(page)

    await page.getByRole('link', { name: 'For you' }).click()
    await page.getByRole('link', { name: /^Updates/ }).click()
    await expect(page.getByRole('heading', { name: 'Updates' })).toBeVisible()
    await expect(page.getByRole('link', { name: /You’ve met Sam and Priya 3 times/ })).toBeVisible()
    await expect(
      page.getByRole('link', { name: 'Priya joined your circle with Sam.' }),
    ).toBeVisible()
    await expectAccessible(page)
    await expectNoSideScroll(page)
  })

  test('the met count is still, with reduced motion', async ({ page }) => {
    await toFirstCircle(page)
    const name = await page
      .locator('.circle-count')
      .evaluate((el) => getComputedStyle(el).animationName)
    expect(name).toBe('none')
  })
})

test('the met count settles into place, with motion', async ({ page }) => {
  await toFirstCircle(page)
  const name = await page
    .locator('.circle-count')
    .evaluate((el) => getComputedStyle(el).animationName)
  expect(name).toBe('count-in')
})
