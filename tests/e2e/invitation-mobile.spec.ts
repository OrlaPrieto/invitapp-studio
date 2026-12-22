import { expect, test } from '@playwright/test';

test.describe('Invitaciones públicas móviles (390x844) y aislamiento de bundles', () => {
  test('classic-elegance renderiza sin overflow, ignora ?preview=1 sin sesión y NO descarga travel-boarding', async ({
    page,
  }) => {
    const downloadedBodies: string[] = [];
    page.on('response', async (response) => {
      const url = response.url();
      if (url.endsWith('.js') || url.endsWith('.css')) {
        try {
          downloadedBodies.push(await response.text());
        } catch {
          // ignorar respuestas canceladas
        }
      }
    });

    await page.goto('/boda-elena-y-mateo?invitado=demo-martinez&preview=1&eventDay=1');

    await expect(page.getByRole('heading', { name: 'Elena & Mateo' })).toBeVisible();
    await expect(page.getByText('Hoy es el Gran Día')).toHaveCount(0);
    await expect(
      page.locator('[data-theme-js-marker="INVITAPP_JS_MARKER::classic-elegance"]')
    ).toBeVisible();

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasOverflow).toBe(false);

    // Ningún recurso JS/CSS descargado debe contener marcadores de travel-boarding
    const combined = downloadedBodies.join('\n');
    expect(combined).not.toContain('INVITAPP_JS_MARKER::travel-boarding');
    expect(combined).not.toContain('INVITAPP_CSS_MARKER::travel-boarding');

    await page.getByRole('button', { name: 'Confirmar respuesta' }).click();
    await expect(page.getByText(/Confirmación registrada/i)).toBeVisible();
  });

  test('travel-boarding renderiza Boarding Pass sin overflow y NO descarga classic-elegance', async ({
    page,
  }) => {
    const downloadedBodies: string[] = [];
    page.on('response', async (response) => {
      const url = response.url();
      if (url.endsWith('.js') || url.endsWith('.css')) {
        try {
          downloadedBodies.push(await response.text());
        } catch {
          // ignorar respuestas canceladas
        }
      }
    });

    await page.goto('/boda-valeria-y-alejandro?invitado=travel-martinez');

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
