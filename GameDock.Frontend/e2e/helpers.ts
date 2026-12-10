import { expect, type Page } from '@playwright/test'

// Same API the app talks to: NUXT_PUBLIC_API_BASE when set, production otherwise.
export const apiBase = process.env.NUXT_PUBLIC_API_BASE ?? 'https://api.gamedoc.tech/api'

// Signs in through the header button and the login modal.
export async function login(page: Page) {
    await page.goto('/')

    await page.getByRole('button', { name: 'Sign in', exact: true }).click()

    const dialog = page.getByRole('dialog', { name: 'Welcome back' })
    await expect(dialog).toBeVisible()

    await dialog.getByLabel('Email').fill('test@gmail.com')
    await dialog.getByLabel('Password', { exact: true }).fill('Password')

    await dialog.getByRole('button', { name: 'Sign in', exact: true }).click()

    await expect(dialog).not.toBeVisible()
}
