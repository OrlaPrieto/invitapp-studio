import { expect, test } from '@playwright/test';

test.describe('Invitación pública móvil (390x844)', () => {
  test('renderiza classic-elegance sin scroll horizontal, ignora ?preview=1 sin sesión y permite confirmar RSVP', async ({
    page,
  }) => {
    await page.goto('/boda-elena-y-mateo?invitado=demo-martinez&preview=1&eventDay=1');

    await expect(page.getByRole('heading', { name: 'Elena & Mateo' })).toBeVisible();

    // Sin sesión admin, ?preview=1&eventDay=1 NO debe activar el banner de Modo Día del Evento
    await expect(page.getByText('Hoy es el Gran Día')).toHaveCount(0);

    // Marcador JS presente en el DOM
    await expect(
      page.locator('[data-theme-js-marker="INVITAPP_JS_MARKER::classic-elegance"]')
    ).toBeVisible();

    // Cero overflow horizontal en viewport móvil 390x844
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasOverflow).toBe(false);

    // Confirmación RSVP
    await page.getByRole('button', { name: 'Confirmar respuesta' }).click();
    await expect(page.getByText(/Confirmación registrada/i)).toBeVisible();
  });
});
