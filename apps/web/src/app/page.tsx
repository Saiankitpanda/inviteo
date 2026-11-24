import Image from 'next/image';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { SiteHeader } from '@/components/site-header';
import { templates } from '@inviteo/domain';

export default async function HomePage() {
  const t = await getTranslations('landing');
  const nav = await getTranslations('nav');
  return (
    <>
      <SiteHeader />
      <main>
        <section className="section-pad">
          <div className="container-page grid items-center gap-10 lg:grid-cols-2">
            <div>
              <p className="mb-4 inline-flex rounded-full border px-4 py-1.5 text-sm font-medium" style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}>
                {t('eyebrow')}
              </p>
              <h1 className="max-w-xl text-4xl font-semibold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
                {t('title')}
              </h1>
              <p className="muted mt-5 max-w-xl text-lg leading-relaxed">{t('subtitle')}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/app/events/new" className="btn btn-primary">{t('cta')}</Link>
                <Link href="/app/templates" className="btn btn-secondary">{t('secondaryCta')}</Link>
              </div>
            </div>
            <div className="glass card-pad relative overflow-hidden">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(109,40,217,0.18),transparent_45%)]" aria-hidden="true" />
              <div className="relative">
                <Image src="/assets/covers/dinner.svg" alt="" width={800} height={1000} className="w-full rounded-[20px] border" style={{ borderColor: 'var(--border)' }} priority />
                <div className="glass absolute bottom-4 left-4 right-4 p-4 sm:bottom-6 sm:left-6 sm:right-6">
                  <p className="text-sm font-medium" style={{ color: 'var(--primary)' }}>inviteo preview</p>
                  <p className="mt-1 text-xl font-semibold">Rooftop Dinner</p>
                  <p className="muted text-sm">Saturday, 7:00 PM · Jaipur</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="section-pad pt-0">
          <div className="container-page">
            <h2 className="text-3xl font-semibold tracking-tight">{t('howTitle')}</h2>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {[
                { title: t('how1Title'), body: t('how1Body'), icon: '/assets/ui/calendar.svg' },
                { title: t('how2Title'), body: t('how2Body'), icon: '/assets/ui/share.svg' },
                { title: t('how3Title'), body: t('how3Body'), icon: '/assets/ui/check.svg' },
              ].map((item) => (
                <div key={item.title} className="glass card-pad">
                  <Image src={item.icon} alt="" width={28} height={28} />
                  <h3 className="mt-4 text-xl font-semibold">{item.title}</h3>
                  <p className="muted mt-2 leading-relaxed">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section-pad pt-0" id="templates">
          <div className="container-page">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-3xl font-semibold tracking-tight">{t('templatesTitle')}</h2>
                <p className="muted mt-2">{t('templatesSubtitle')}</p>
              </div>
              <Link href="/app/templates" className="btn btn-secondary">{nav('templates')}</Link>
            </div>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {templates.map((tpl) => (
                <Link key={tpl.id} href={`/app/events/new?template=${tpl.id}`} className="glass group overflow-hidden">
                  <Image src={tpl.coverPath} alt="" width={600} height={750} className="aspect-[4/5] w-full object-cover transition duration-300 group-hover:scale-[1.02]" />
                  <div className="p-4">
                    <p className="font-semibold capitalize">{tpl.id.replace('-', ' ')}</p>
                    <p className="muted text-sm capitalize">{tpl.category}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
      <footer className="px-4 pb-8">
        <div className="container-page glass flex flex-col gap-2 px-6 py-5 text-sm sm:flex-row sm:items-center sm:justify-between">
          <span className="font-medium">inviteo</span>
          <span className="muted">Bring people together. · M1 local prototype</span>
        </div>
      </footer>
    </>
  );
}
