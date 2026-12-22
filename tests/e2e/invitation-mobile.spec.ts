import { expect, test } from '@playwright/test';

test.describe('Mobile public invitations (390x844) and bundle isolation', () => {
  test('classic-elegance renders without overflow, ignores ?preview=1 without session, and does NOT download travel-boarding', async ({
    page,
  }) => {
    const downloadedBodies: string[] = [];
    page.on('response', async (response) => {
      const url = response.url();
      if (url.endsWith('.js') || url.endsWith('.css')) {
        try {
          downloadedBodies.push(await response.text());
        } catch {
          // ignore aborted responses
        }
      }
    });

    await page.goto('/elena-and-mateo?guest=demo-martinez&preview=1&eventDay=1');

    await expect(page.getByRole('heading', { name: 'Elena & Mateo' })).toBeVisible();
    await expect(page.getByText('Today Is the Big Day')).toHaveCount(0);
    await expect(
      page.locator('[data-theme-js-marker="INVITAPP_JS_MARKER::classic-elegance"]')
    ).toBeVisible();

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasOverflow).toBe(false);

    const combined = downloadedBodies.join('\n');
    expect(combined).not.toContain('INVITAPP_JS_MARKER::travel-boarding');
    expect(combined).not.toContain('INVITAPP_CSS_MARKER::travel-boarding');

    await page.getByRole('button', { name: 'Confirmar respuesta' }).click();
    await expect(page.getByText(/Confirmación registrada/i)).toBeVisible();

    // Switch UI live from Spanish (default) to English
    await page.getByRole('button', { name: 'EN' }).click();
    await expect(page.getByRole('button', { name: 'Confirm RSVP' })).toBeVisible();
  });

  test('travel-boarding renders Boarding Pass without overflow and does NOT download classic-elegance', async ({
    page,
  }) => {
    const downloadedBodies: string[] = [];
    page.on('response', async (response) => {
      const url = response.url();
      if (url.endsWith('.js') || url.endsWith('.css')) {
        try {
          downloadedBodies.push(await response.text());
        } catch {
          // ignore aborted responses
        }
      }
    });

    await page.goto('/valeria-and-alejandro?guest=travel-martinez');

    await expect(page.getByText('Valeria & Alejandro')).toBeVisible();
    await expect(
      page.locator('[data-theme-js-marker="INVITAPP_JS_MARKER::travel-boarding"]')
    ).toBeVisible();

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasOverflow).toBe(false);

    const combined = downloadedBodies.join('\n');
    expect(combined).not.toContain('INVITAPP_JS_MARKER::classic-elegance');
    expect(combined).not.toContain('INVITAPP_CSS_MARKER::classic-elegance');
  });
});
