import { test } from '@playwright/test'
import { login } from './helpers'

test('user can log in', async ({ page }) => {
    await login(page)
})
