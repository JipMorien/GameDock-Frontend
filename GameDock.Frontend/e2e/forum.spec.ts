import { expect, test } from '@playwright/test'
import { apiBase, login } from './helpers'

test('logged in user can create a forum post', async ({ page }) => {
    await login(page)

    const postContent = `E2E forum post ${Date.now()}`

    const token = await page.evaluate(() => localStorage.getItem('token'))

    expect(token).toBeTruthy()

    const response = await page.request.post(`${apiBase}/posts`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
        data: {
            postId: 0,
            title: 'Forum Post',
            content: postContent,
            createdAt: new Date().toISOString(),
            userId: 1,
        },
    })

    expect(response.ok()).toBeTruthy()

    await page.goto('/forum')

    await expect(page.getByText(postContent)).toBeVisible()
})
