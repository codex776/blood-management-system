import { defineConfig } from 'next-intl/config';

export default defineConfig({
  locales: ['en', 'sw', 'fr'],
  defaultLocale: 'en',
  localePrefix: 'always',
});
