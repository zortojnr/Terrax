import { test, expect } from '@playwright/test'
import type { Page } from '@playwright/test'

function setRole(page: Page, role: 'admin' | 'agent' | 'client') {
  return page.addInitScript(
    ({ r }: { r: 'admin' | 'agent' | 'client' }) => {
      const expiry = new Date(Date.now() + 30 * 60 * 1000).toISOString()
      localStorage.setItem('token', 'mock-jwt-token')
      localStorage.setItem('role', r)
      localStorage.setItem('sessionExpiry', expiry)
    },
    { r: role }
  )
}

test.describe('Terrax Landing & Public Discovery', () => {
  test('renders modern hero, filters, currency switcher, and sticky stack without breadcrumbs', async ({
    page,
  }) => {
    await page.goto('/')
    await expect(page.locator('nav[aria-label="Breadcrumb"]')).toHaveCount(0)
    await expect(page.getByRole('heading', { name: /Where AI Meets Modern Real Estate/i })).toBeVisible()
    await expect(page.getByRole('link', { name: /Explore Collection/i })).toBeVisible()
    await expect(page.getByRole('link', { name: /Ask Terrax AI/i })).toBeVisible()
    await expect(page.getByRole('group', { name: /Select display currency/i })).toBeVisible()
    await expect(page.locator('#signature-collection article')).toHaveCount(6)
    await expect(page.locator('a[href="/about"], a[href="/contact"], a[href="/properties"]')).toHaveCount(0)
  })

  test('navigating from mid-page shows on-image property details, fades text on 3D view, and restores on exit', async ({
    page,
  }) => {
    await page.goto('/')
    await page.evaluate(() => window.scrollTo({ top: 900, behavior: 'instant' }))
    await page.locator('#signature-collection a[href^="/property/"]').first().click()
    await expect(page).toHaveURL(/\/property\/1/)
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)

    const infoOverlay = page.getByTestId('property-info-overlay')
    await expect(infoOverlay).toBeVisible()
    await expect(page.getByRole('heading', { name: /Banana Island Waterfront Villa/i })).toBeVisible()

    await page.getByRole('button', { name: /3D View/i }).first().click()
    await expect(page).toHaveURL(/view=3d/)
    await expect(infoOverlay).toHaveAttribute('aria-hidden', 'true')
    await expect(page.getByRole('button', { name: /02 Grand Foyer/i })).toBeVisible({
      timeout: 12000,
    })

    await page.getByRole('button', { name: /Exit 3D View/i }).click()
    await expect(infoOverlay).toHaveAttribute('aria-hidden', 'false')
  })

  test('no horizontal overflow on mobile 320px and tablet 768px', async ({ page }) => {
    for (const vp of [
      { width: 320, height: 640 },
      { width: 768, height: 1024 },
      { width: 1440, height: 900 },
    ]) {
      await page.setViewportSize(vp)
      await page.goto('/')
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      )
      expect(overflow).toBeFalsy()
    }
  })
})

test.describe('Agent Dashboard Navigation & Menus', () => {
  test.beforeEach(async ({ page }) => {
    await setRole(page, 'agent')
  })

  test('dropdowns open independently without overlap', async ({ page }) => {
    await page.goto('/agent/dashboard')

    const notifBtn = page.getByRole('button', { name: /Notifications/i })
    await expect(notifBtn).toBeVisible()
    await notifBtn.click()
    await expect(page.getByRole('menu', { name: /Notifications menu/i })).toBeVisible()

    const profileBtn = page.getByRole('button', { name: /Elena\s+Vance/i })
    await profileBtn.click()
    await expect(page.getByRole('menu', { name: /Profile menu/i })).toBeVisible()
    await expect(page.getByRole('menu', { name: /Notifications menu/i })).toHaveCount(0)
  })

  test('mobile sidebar opens and closes via overlay', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 740 })
    await page.goto('/agent/dashboard')

    const toggle = page.getByRole('button', { name: /Toggle sidebar/i })
    await expect(toggle).toBeVisible()
    await toggle.click()

    const overlayClose = page.locator('button[aria-label="Close sidebar"].fixed')
    await expect(overlayClose).toBeVisible()
    await overlayClose.click({ position: { x: 330, y: 370 } })
    await expect(overlayClose).toHaveCount(0)
  })
})

test.describe('Admin Dashboard & Users', () => {
  test.beforeEach(async ({ page }) => {
    await setRole(page, 'admin')
  })

  test('admin header dropdowns and sidebar Users link render', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/admin/dashboard')
    await expect(page.getByRole('navigation', { name: /Breadcrumb/i })).toBeVisible()
    await expect(page.getByRole('link', { name: /^Users$/i })).toBeVisible()

    const notifBtn = page.getByRole('button', { name: /Notifications/i })
    await notifBtn.click()
    await expect(page.getByRole('menu', { name: /Notifications menu/i })).toBeVisible()
  })

  test('responsive header controls at 320px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await page.goto('/admin/dashboard')
    await expect(page.getByRole('button', { name: /Toggle sidebar/i })).toBeVisible()
  })
})
