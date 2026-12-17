import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import {initReactI18next} from 'react-i18next';

import enTranslations from './en.json';

i18n.on('languageChanged', () => {
  const lng = i18n.resolvedLanguage ?? 'en';
  document.documentElement.lang = lng;
  document.documentElement.dir = i18n.dir(lng);
});

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    fallbackLng: 'en',
    defaultNS: 'translation',
    resources: {
      en: {
        translation: enTranslations,
      },
    },
    debug: false,
    keySeparator: false,
    interpolation: {
      escapeValue: false,
      formatSeparator: ',',
    },
    react: {
      // The translations are inline, so init is synchronous and nothing needs to suspend.
      useSuspense: false,
    },
  })
  .catch((error: unknown) => {
    console.error('i18next init failed', error);
  });

export default i18n;
