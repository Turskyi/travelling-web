import Head from 'next/head'
import Image from 'next/image';
import '@/styles/globals.css'
import type { AppProps } from 'next/app'
import Link from 'next/link';
import type { ReactNode } from 'react';
import useAppLanguage, { LanguageProvider } from '@/hooks/useAppLanguage';

export default function App({ Component, pageProps }: AppProps) {
  return (
    <LanguageProvider>
      <Head>
        <meta name="description" content="A personal travel tracker for countries and cities you have visited." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
        <meta property="og:title" content="Travelling" />
        <meta property="og:description" content="A personal travel tracker for countries and cities you have visited." />
        <meta property="og:image" content="https://travelling.turskyi.com/travelling-og-1200x630.png" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content="https://travelling.turskyi.com/travelling-og-1200x630.png" />
      </Head>
      <AppShell>
        <Component {...pageProps} />
      </AppShell>
    </LanguageProvider>
  );
}

function AppShell({ children }: { children: ReactNode }) {
  const { language, setLanguage, t } = useAppLanguage();
  const playStoreBadgeSrc =
    language === 'uk'
      ? 'https://play.google.com/intl/en_us/badges/static/images/badges/ua_badge_web_generic.png'
      : 'https://play.google.com/intl/en_us/badges/static/images/badges/en_badge_web_generic.png';
  const appStoreBadgeSrc =
    language === 'uk' ? '/app-store-badge-uk.svg' : '/app-store-badge-en.svg';

  return (
    <div className="app-shell">
      <header className="site-header">
        <Link className="brand" href="/">{t('appName')}</Link>
        <nav aria-label={t('mainNavigation')}>
          <Link href="/">{t('explore')}</Link>
          <Link href="/travellers">{t('travellers')}</Link>
          <Link href="/privacy">{t('privacy')}</Link>
          <Link href="/terms">{t('terms')}</Link>
          <Link href="/account">{t('account')}</Link>
        </nav>
        <div className="store-badges">
          <div className="store-badge">
            <span>{t('freeAppLabel')}</span>
            <a
              href="https://play.google.com/store/apps/details?id=ua.turskyi.travelling"
              target="_blank"
              rel="noreferrer"
              aria-label={t('freeAndroidApp')}
            >
              <Image
                src={playStoreBadgeSrc}
                alt=""
                width={140}
                height={54}
              />
            </a>
          </div>
          <div className="store-badge">
            <span>{t('proAppLabel')}</span>
            <a
              href="https://play.google.com/store/apps/details?id=io.github.turskyi.travellingpro"
              target="_blank"
              rel="noreferrer"
              aria-label={t('proAndroidApp')}
            >
              <Image
                src={playStoreBadgeSrc}
                alt=""
                width={140}
                height={54}
              />
            </a>
          </div>
          <div className="store-badge">
            <span>{t('iosAppLabel')}</span>
            <a
              href="https://apps.apple.com/ca/app/travelling/id6837844424"
              target="_blank"
              rel="noreferrer"
              aria-label={t('iosAppStore')}
            >
              <Image
                src={appStoreBadgeSrc}
                alt=""
                width={140}
                height={54}
              />
            </a>
          </div>
        </div>
        <label className="language-picker">
          <span>{t('language')}</span>
          <select
            aria-label={t('language')}
            value={language}
            onChange={(event) => setLanguage(event.target.value as 'en' | 'uk')}
          >
            <option value="en">English</option>
            <option value="uk">Українська</option>
          </select>
        </label>
      </header>
      <main>{children}</main>
      <footer className="site-footer">
        <span>Travelling</span>
        <span>{t('footerNote')}</span>
      </footer>
    </div>
  );
}
