"use client";
import { useTranslations } from 'next-intl';

export default function InfoPage() {
  const t = useTranslations('info');

  return (
    <main className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">{t('heading')}</h1>
      <section className="space-y-4">
        <p>{t('body')}</p>
        <ul className="list-disc list-inside">
          <li>{t('item1')}</li>
          <li>{t('item2')}</li>
          <li>{t('item3')}</li>
        </ul>
        <p>{t('contact')}</p>
      </section>
    </main>
  );
}
