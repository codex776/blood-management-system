"use client";
import React from 'react';
import Head from 'next/head';
import { useTranslations } from 'next-intl';

export default function SupportPage() {
  const t = useTranslations('support');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const data = {
      name: (form.elements.namedItem('name') as HTMLInputElement).value,
      email: (form.elements.namedItem('email') as HTMLInputElement).value,
      message: (form.elements.namedItem('message') as HTMLTextAreaElement).value,
    };
    try {
      const res = await fetch('/api/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        alert(t('successAlert'));
        form.reset();
      } else {
        alert(t('failureAlert'));
      }
    } catch (err) {
      console.error(err);
      alert(t('errorAlert'));
    }
  };

  return (
    <>
      <Head>
        <title>{t('title')}</title>
        <meta name="description" content={t('description')} />
      </Head>
      <main className="p-8 max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">{t('heading')}</h1>
        <section className="space-y-4">
          <p className="text-lg text-on-surface-variant">
            {t('body')}
          </p>
          <ul className="list-disc list-inside space-y-2">
            <li>{t('email')}: <a href="mailto:support@lifeline.org" className="text-primary underline">support@lifeline.org</a></li>
            <li>{t('phone')}: <a href="tel:+255123456789" className="text-primary underline">+255 123 456 789</a></li>
            <li>{t('formLink')}</li>
          </ul>
          <form onSubmit={handleSubmit} className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 shadow-sm space-y-4">
            <div className="flex flex-col gap-1">
              <label className="font-label-sm text-label-sm text-on-surface-variant" htmlFor="name">{t('nameLabel')}</label>
              <input id="name" name="name" type="text" required className="px-3 py-2 border border-outline-variant rounded bg-surface focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>
            <div className="flex flex-col gap-1">
              <label className="font-label-sm text-label-sm text-on-surface-variant" htmlFor="email">{t('emailLabel')}</label>
              <input id="email" name="email" type="email" required className="px-3 py-2 border border-outline-variant rounded bg-surface focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>
            <div className="flex flex-col gap-1">
              <label className="font-label-sm text-label-sm text-on-surface-variant" htmlFor="message">{t('messageLabel')}</label>
              <textarea id="message" name="message" rows={5} required className="px-3 py-2 border border-outline-variant rounded bg-surface focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>
            <button type="submit" className="px-4 py-2 bg-primary text-on-primary rounded-lg hover:shadow-md transition-all">
              {t('submit')}
            </button>
          </form>
        </section>
      </main>
    </>
  );
}
