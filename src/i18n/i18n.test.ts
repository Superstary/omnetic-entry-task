import i18n from './i18n';

test('the texts are ready as soon as the module is imported, without waiting or <Suspense>', async () => {
  // A fresh copy of the module: the shared one was initialized long before this test.
  await jest.isolateModulesAsync(async () => {
    const {default: fresh} = await import('./i18n');

    expect(fresh.isInitialized).toBe(true);
    expect(fresh.t('auth.logout')).toBe('Log out');
  });
});

test('<html> gets the language the texts are shown in, not the detected one', async () => {
  // Czech has no translations, so the texts fall back to English.
  await i18n.changeLanguage('cs');

  expect(i18n.language).toBe('cs');
  expect(document.documentElement).toHaveAttribute('lang', 'en');
  expect(document.documentElement).toHaveAttribute('dir', 'ltr');
});
