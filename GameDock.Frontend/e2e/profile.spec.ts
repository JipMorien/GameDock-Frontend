import { expect, test } from '@playwright/test'
import { login } from './helpers'

test('logged in user can view profile page', async ({ page }) => {
    await login(page)

    await page.goto('/profile')

    await expect(page.getByRole('link', { name: 'Edit profile' }).or(page.getByRole('button', { name: 'Edit profile' }))).toBeVisible()
    await expect(page.getByRole('region', { name: 'Game statistics' })).toBeVisible()
    await expect(page.getByText('Your profile could not be loaded')).not.toBeVisible()
})
