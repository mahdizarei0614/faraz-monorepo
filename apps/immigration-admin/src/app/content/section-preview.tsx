'use client';
import type { ReactNode } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  Globe2,
  Search,
  ChevronDown,
  Mail,
  BookOpen,
  FilePenLine,
  BriefcaseBusiness,
} from 'lucide-react';
import {
  catalogues,
  navigation,
  roadmapSteps,
  opportunityText,
  websiteFields,
  websitePhraseId,
  type Opportunity,
} from '@faraz/contracts';
import { guideKeys } from '@faraz/guides';
import { useAdminLocale } from '@/features/i18n/admin-locale';
import { InlineField as Field, useFields } from './inline-field';
import { ServiceCards } from './service-editor';
import { editorLabel } from './editor-labels';

export const sectionIds = [
  'hero',
  ...navigation.map((n) =>
    n.id === 'faq' ? 'roadmap' : n.id === 'blog' ? 'knowledge' : n.id,
  ),
  'guides',
  'navigation',
  'images',
  'links',
  'interface',
];
export const interfaceFields = websiteFields.filter(
  (f) => f.group === 'interface',
);
export const interfacePageSize = 18;
function phrase(text: string) {
  const id = websitePhraseId(text);
  if (!id) throw new Error('Unregistered website phrase: ' + text);
  return id;
}
function Details({ children, label }: { children: ReactNode; label?: string }) {
  const { t } = useAdminLocale();
  return (
    <details className="preview-details">
      <summary>
        <ChevronDown size={14} />
        {label ?? t('Page details')}
      </summary>
      <div>{children}</div>
    </details>
  );
}
function Heading({
  title,
  intro,
  eyebrow,
}: {
  title: string;
  intro?: string;
  eyebrow?: string;
}) {
  return (
    <header className="preview-heading">
      {eyebrow && <Field id={eyebrow} appearance="label" />}
      <Field id={title} appearance="heading" />
      {intro && <Field id={intro} />}
    </header>
  );
}
function HeroIllustration() {
  return (
    <div className="helix-study" aria-hidden="true">
      <div className="helix-rails">
        {Array.from({ length: 34 }, (_, i) => {
          const phase = i / 3.3;
          return (
            <i
              key={i}
              style={{
                inlineSize: 8 + Math.abs(Math.sin(phase)) * 85 + '%',
                opacity: 0.38 + (0.57 * (1 + Math.cos(phase))) / 2,
                transform:
                  'rotate(' + Math.round(Math.cos(phase) * 15) + 'deg)',
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
type GuideAction = { openGuide: (page: string) => void };
function EditPage({ page, openGuide }: GuideAction & { page: string }) {
  const { locale } = useAdminLocale();
  const { lang, value } = useFields();
  if (!guideKeys.includes(page)) return null;
  const action = locale === 'fa' ? 'ویرایش صفحه' : 'Edit page';
  return (
    <button
      type="button"
      className="studio-link edit-detail-page"
      aria-label={action + ' · ' + value('guides/' + page + '/title', lang)}
      onClick={() => openGuide(page)}
    >
      <FilePenLine size={14} aria-hidden="true" /> {action}
    </button>
  );
}
function Catalogue({
  section,
  openGuide,
}: GuideAction & { section: 'countries' | 'disciplines' }) {
  const { lang } = useFields();
  const countries = section === 'countries';
  return (
    <>
      <Heading
        title={phrase(countries ? 'کشورهای تحت پوشش' : 'رشته‌های تحت پوشش')}
        intro={countries ? 'countriesIntro' : 'disciplinesIntro'}
      />
      <div className="preview-search">
        <Search size={16} />
        <Field
          id={countries ? 'countrySearch' : 'disciplineSearch'}
          appearance="search"
        />
      </div>
      <div className="catalog-tiles">
        {catalogues[lang][section].map((item) => {
          const prefix = section + '/' + item.slug + '/';
          return (
            <article className="catalog-tile" key={item.slug}>
              <Field id={prefix + 'title'} appearance="card-title" />
              {countries && (
                <Details>
                  <Field id={prefix + 'code'} caption />
                  <Field id={prefix + 'aliases'} caption />
                  <Field id={prefix + 'region'} caption />
                </Details>
              )}
              <EditPage
                page={section + '/' + item.slug}
                openGuide={openGuide}
              />
            </article>
          );
        })}
      </div>
      <Field
        id={phrase(countries ? 'مشاهده همه کشورها' : 'مشاهده همه رشته‌ها')}
        appearance="secondary"
      />
      {!countries && (
        <Details>
          <Field id="disciplineHeadings" caption />
        </Details>
      )}
    </>
  );
}
function Contact() {
  const { lang } = useFields();
  return (
    <>
      <div className="contact-intro">
        <Heading title="contact/title" intro="contact/intro" />
        <Field id="images/contactEmblem" appearance="image" />
      </div>
      <div className="contact-preview-grid">
        <section className="preview-card">
          <Field id="contact/follow" appearance="card-title" />
          <Field id={phrase('شبکه‌های اجتماعی')} appearance="label" />
          {catalogues[lang].contact.channels.map((_, i) => (
            <div className="channel-row" key={i}>
              <Field
                id={'contact/channels/' + i + '/title'}
                appearance="card-title"
              />
              <Field id={'contact/channels/' + i + '/value'} />
              <Details>
                <Field id={'contact/channels/' + i + '/href'} caption />
              </Details>
            </div>
          ))}
          <Field id="contact/consultation" appearance="secondary" />
        </section>
        <section className="preview-card contact-form-study">
          <Mail size={21} />
          {['نام', 'شماره تماس', 'ایمیل', 'موضوع', 'پیام'].map((s) => (
            <div className="form-wire" key={s}>
              <Field id={phrase(s)} appearance="label" />
              <span aria-hidden="true" />
            </div>
          ))}
          <Field id={phrase('ارسال پیام')} appearance="primary" />
        </section>
      </div>
      <Details>
        <Field id="contact/imageTitle" caption />
      </Details>
    </>
  );
}

export function SectionPreview({
  onSelectService,
  openGuide,
  section,
  opportunities,
  page,
}: {
  section: string;
  openGuide: GuideAction['openGuide'];
  opportunities: Opportunity[];
  onSelectService: (slug: string) => void;
  page: number;
}) {
  const { lang, value } = useFields();
  const { locale, t } = useAdminLocale();
  const c = catalogues[lang];
  switch (section) {
    case 'hero':
      return (
        <div className="hero-study">
          <div className="hero-masthead">
            <Field id="images/headerLogo" appearance="logo" />
            <Field id={phrase('دپارتمان بین الملل')} appearance="label" />
          </div>
          <div className="hero-columns">
            <div className="hero-copy-study">
              <Field id="hero/title" appearance="hero" />
              <Field id="hero/description" />
              <div className="preview-actions">
                <Field id="hero/primary" appearance="primary" />
                <Field id="hero/secondary" appearance="secondary" />
              </div>
            </div>
            <HeroIllustration />
          </div>
        </div>
      );
    case 'services':
      return (
        <>
          <Heading
            title="servicesPage/title"
            intro="servicesIntro"
            eyebrow={phrase('تخصص، در هر قدم')}
          />
          <ServiceCards onSelect={onSelectService} />
          <Details label={value('servicesPage/title', lang)}>
            <Field id="servicesPage/paragraphs" caption />
            <Field id="servicesPage/statsLabel" appearance="label" />
            <Field id="servicesPage/statsTitle" appearance="card-title" />
            <div className="preview-cards">
              {c.servicesPage.stats.map(({ id }) => (
                <div key={id} className="preview-card">
                  <Field
                    id={'servicesPage/stats/' + id + '/value'}
                    appearance="card-title"
                  />
                  <Field id={'servicesPage/stats/' + id + '/label'} />
                </div>
              ))}
            </div>
            <Field id="servicesPage/preparationTitle" caption />
            <Field id="servicesPage/portugalTitle" caption />
            <Field
              id="servicesPage/cardAction"
              appearance="secondary"
              caption
            />
            <Field id="servicesPage/closingLabel" appearance="label" />
            <Field id="servicesPage/closingTitle" appearance="card-title" />
            <Field id="servicesPage/closingText" />
            <Field id="servicesPage/closingAction" appearance="primary" />
          </Details>
          <Details label={value('servicesPage/experiencesTitle', lang)}>
            <Field id="servicesPage/experiencesTitle" appearance="card-title" />
            <p>
              {t(
                'Publish only accounts you have permission to share. Both a quote and a full name are required to display an account.',
              )}
            </p>
            {c.servicesPage.experiences.map(({ id }) => (
              <div className="preview-card" key={id}>
                <Field
                  id={'servicesPage/experiences/' + id + '/quote'}
                  caption
                />
                <Field
                  id={'servicesPage/experiences/' + id + '/author'}
                  caption
                />
              </div>
            ))}
          </Details>
        </>
      );
    case 'disciplines':
    case 'countries':
      return <Catalogue section={section} openGuide={openGuide} />;
    case 'pathways':
      return (
        <>
          <Heading title={phrase('مسیرهای تحت پوشش')} />
          <div className="preview-cards">
            {c.pathways.map((row) => (
              <article key={row.slug} className="preview-card">
                <Field
                  id={'pathways/' + row.slug + '/title'}
                  appearance="card-title"
                />
                <Field id={'pathways/' + row.slug + '/description'} />
                <Field id={'pathways/' + row.slug + '/tags'} appearance="tag" />
                <Details>
                  <Field
                    id={'pathways/' + row.slug + '/imageDescription'}
                    caption
                  />
                  <Field id={'pathways/' + row.slug + '/imageTags'} caption />
                </Details>
                <EditPage page={'pathways/' + row.slug} openGuide={openGuide} />
              </article>
            ))}
          </div>
        </>
      );
    case 'roadmap':
      return (
        <>
          <Heading title="roadmap/title" intro="roadmap/intro" />
          <div className="roadmap-study">
            {c.roadmap.spheres.map((_, i) => (
              <article key={i} className="preview-card">
                <span className="roadmap-point" aria-hidden="true" />
                <Field
                  id={'roadmap/spheres/' + i + '/title'}
                  appearance="card-title"
                />
                <Field id={'roadmap/spheres/' + i + '/description'} />
                <Details>
                  <Field id={'roadmap/spheres/' + i + '/service'} caption />
                </Details>
                <EditPage
                  page={'roadmap/' + roadmapSteps[i]}
                  openGuide={openGuide}
                />
              </article>
            ))}
          </div>
          <Details>
            <Field id="roadmap/imageIntro" caption />
          </Details>
        </>
      );
    case 'opportunities':
      return (
        <>
          <Heading title="opportunities/title" intro="opportunities/intro" />
          {!!opportunities.length && (
            <div className="preview-cards">
              {opportunities.map((o) => (
                <Link
                  className="preview-record"
                  href={'/opportunities/' + o.id}
                  key={o.id}
                >
                  <BriefcaseBusiness size={16} />
                  <strong>{opportunityText(o, 'title', lang)}</strong>
                  <small>{opportunityText(o, 'organization', lang)}</small>
                  <ArrowUpRight size={14} />
                </Link>
              ))}
            </div>
          )}
          <Field id="opportunities/action" appearance="secondary" />
          <Details label={t('Empty state')}>
            <Field id="opportunities/empty" />
            <Field id="opportunities/emptyAction" appearance="secondary" />
          </Details>
          <Link className="studio-link" href="/opportunities">
            {t('Manage opportunities')} <ArrowUpRight size={14} />
          </Link>
        </>
      );
    case 'knowledge':
      return (
        <>
          <Heading title="knowledge/title" intro="knowledge/intro" />
          <div className="preview-cards">
            {c.regions.map((r) => (
              <article key={r.id} className="preview-card region-study">
                <Globe2 size={26} strokeWidth={1} />
                <Field
                  id={'regions/' + r.id + '/title'}
                  appearance="card-title"
                />
                <div className="preview-actions">
                  <Field id={'regions/' + r.id + '/count'} />
                  <Field id={phrase('تعداد کشورها')} />
                </div>
                <Field id="knowledge/action" appearance="label" />
              </article>
            ))}
          </div>
          <Field id={phrase('مشاهده بیشتر')} appearance="secondary" />
          <Link className="studio-link" href="/posts">
            <BookOpen size={15} />
            {t('Knowledge Hub')} <ArrowUpRight size={14} />
          </Link>
        </>
      );
    case 'about':
      return (
        <>
          <Heading title="about/title" intro="about/subtitle" />
          <div className="about-study">
            <div>
              <Field id="images/journey" appearance="image" />
              <Details>
                <Field id="about/journeyAlt" caption />
              </Details>
            </div>
            <div>
              {c.about.tabs.map((_, i) => (
                <details
                  className="story-panel"
                  key={i}
                  open={i === 0 ? true : undefined}
                >
                  <summary>
                    <span>{value('about/tabs/' + i + '/title', lang)}</span>
                    <ChevronDown size={14} />
                  </summary>
                  <Field
                    id={'about/tabs/' + i + '/title'}
                    appearance="card-title"
                  />
                  <Field id={'about/tabs/' + i + '/paragraphs'} />
                </details>
              ))}
            </div>
          </div>
          <Field id={phrase('فراز را بیشتر بشناسید')} appearance="secondary" />
          <EditPage page="about" openGuide={openGuide} />
          <Details>
            <Field id="about/imageParagraph" caption />
            <Field id="about/subjects" caption />
          </Details>
        </>
      );
    case 'contact':
      return <Contact />;
    case 'navigation':
      return (
        <>
          <h2 className="sheet-heading">{editorLabel(section, locale)}</h2>
          <div className="brand-study">
            <Field id="images/headerLogo" appearance="logo" />
            <Field id={phrase('دپارتمان بین الملل')} appearance="card-title" />
          </div>
          <div className="nav-study">
            {['overview', ...navigation.map((n) => n.id)].map((id) => (
              <Field key={id} id={'navigation/' + id} appearance="tag" />
            ))}
          </div>
          <div className="footer-study">
            <Field id="images/footerLogo" appearance="logo" />
            <Field id={phrase('فراز')} appearance="card-title" />
            <Field id="contact/follow" />
          </div>
        </>
      );
    case 'images':
      return (
        <>
          <h2 className="sheet-heading">{editorLabel(section, locale)}</h2>
          <div className="media-grid">
            {websiteFields
              .filter((f) => f.group === 'images')
              .map((f) => (
                <div className="preview-card" key={f.id}>
                  <Field id={f.id} caption appearance="image" />
                </div>
              ))}
          </div>
        </>
      );
    case 'links':
      return (
        <>
          <h2 className="sheet-heading">{editorLabel(section, locale)}</h2>
          <div className="link-grid">
            {websiteFields
              .filter((f) => f.group === 'links')
              .map((f) => (
                <div className="link-wire" key={f.id}>
                  <ArrowUpRight size={15} />
                  <Field id={f.id} caption />
                </div>
              ))}
          </div>
        </>
      );
    case 'interface':
      return (
        <>
          <h2 className="sheet-heading">{editorLabel(section, locale)}</h2>
          <div className="word-grid">
            {interfaceFields
              .slice(page * interfacePageSize, (page + 1) * interfacePageSize)
              .map((f) => (
                <Field key={f.id} id={f.id} />
              ))}
          </div>
        </>
      );
    default:
      return null;
  }
}
