import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  // List all locales you want to support in your app
  locales: ['en', 'sw'],
  // The default locale when visiting a URL without a locale prefix
  defaultLocale: 'en',
  // The locale used for all paths that lack a locale prefix (you can keep it the same as defaultLocale)
  localePrefix: 'as-needed',
});
