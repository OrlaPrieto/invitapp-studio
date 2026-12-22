import { createElement } from 'react';
import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { DEFAULT_LOCALE, MESSAGES } from '@/engine/i18n/messages';
import { I18nProvider, useI18n } from '@/engine/i18n/I18nProvider';
import { LanguageSwitcher } from '@/engine/i18n/LanguageSwitcher';

function SampleConsumer() {
  const { t } = useI18n();
  return createElement('div', null, [
    createElement(LanguageSwitcher, { key: 'switcher' }),
    createElement('p', { key: 'label' }, t.admin.eventBuilder),
  ]);
}

describe('i18n bilingual UI (Spanish default + English switcher)', () => {
  it('defaults to Spanish (es) and maintains identical keys between es and en', () => {
    expect(DEFAULT_LOCALE).toBe('es');
    expect(Object.keys(MESSAGES.es)).toEqual(Object.keys(MESSAGES.en));
    expect(Object.keys(MESSAGES.es.common)).toEqual(Object.keys(MESSAGES.en.common));
    expect(Object.keys(MESSAGES.es.invitation)).toEqual(Object.keys(MESSAGES.en.invitation));
    expect(Object.keys(MESSAGES.es.admin)).toEqual(Object.keys(MESSAGES.en.admin));
  });

  it('renders Spanish by default and switches live to English when EN is clicked', () => {
    render(createElement(I18nProvider, null, createElement(SampleConsumer)));

    expect(screen.getByText('Constructor de Bloques')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'EN' }));
    expect(screen.getByText('Event Builder')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'ES' }));
    expect(screen.getByText('Constructor de Bloques')).toBeInTheDocument();
  });
});
