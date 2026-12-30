'use client';
import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Columns2,
  Globe2,
  Layers,
  Search,
  Upload,
  X,
} from 'lucide-react';
import {
  blogImagePath,
  normalizeSearch,
  type ContentChange,
  type ContentLocale,
  type ContentValues,
  type Opportunity,
} from '@faraz/contracts';
import { useAdminLocale } from '@/features/i18n/admin-locale';
import { Button } from '@/components/ui/button';
import {
  editorFields,
  editorChangeSchema,
  guideField,
  guideKeys,
} from '@faraz/guides';
import { GuidePicker, GuidePreview, firstGuide } from './guide-editor';
import { publish } from './actions';
import {
  allLanguages,
  FieldContext,
  fieldById,
  meaningfulTitle,
} from './inline-field';
import { ServiceEditorDialog, ServiceEditorSheet } from './service-editor';
import { editorLabel } from './editor-labels';
import {
  interfaceFields,
  interfacePageSize,
  SectionPreview,
  sectionIds,
} from './section-preview';

type Locator = { id: string; lang: ContentLocale };
type Mode = ContentLocale | 'both';
function setValue(
  values: ContentValues,
  id: string,
  lang: ContentLocale,
  value?: string,
) {
  const next = { ...values },
    pair = { ...values[id] };
  if (value === undefined) delete pair[lang];
  else pair[lang] = value;
  if (Object.keys(pair).length) next[id] = pair;
  else delete next[id];
  return next;
}
export function WebsiteEditor({
  initial,
  opportunities,
  initialSection,
  initialGuide,
}: {
  initialGuide?: string;
  initialSection?: string;
  initial: ContentValues;
  opportunities: Opportunity[];
}) {
  const { locale, t } = useAdminLocale();
  const [saved, setSaved] = useState(initial),
    [draft, setDraft] = useState<ContentValues>({});
  const [section, setSection] = useState(
      initialSection && sectionIds.includes(initialSection)
        ? initialSection
        : 'hero',
    ),
    [mode, setMode] = useState<Mode>(locale);
  const [guide, setGuide] = useState(
    initialGuide && guideKeys.includes(initialGuide)
      ? initialGuide
      : 'services/consultation',
  );
  const [block, setBlock] = useState('header');
  function selectGuide(key: string) {
    setGuide(key);
    setBlock('header');
    setService(null);
    setSection('guides');
    requestAnimationFrame(() => {
      const select = document.querySelector<HTMLSelectElement>(
        '.guide-picker select',
      );
      select?.focus({ preventScroll: true });
      select?.closest('.guide-picker')?.scrollIntoView({ block: 'nearest' });
    });
  }
  const [page, setPage] = useState(0),
    [query, setQuery] = useState('');
  const [message, setMessage] = useState(''),
    [error, setError] = useState('');
  const [busy, setBusy] = useState(false),
    [conflicts, setConflicts] = useState<Locator[]>([]);
  const [service, setService] = useState<string | null>(null);
  const [jump, setJump] = useState<Locator | null>(null);
  const finder = useRef<HTMLDialogElement>(null),
    review = useRef<HTMLDialogElement>(null),
    canvas = useRef<HTMLDivElement>(null);
  const titlebar = useRef<HTMLDivElement>(null);
  const [headerVisible, setHeaderVisible] = useState(true);
  useEffect(() => {
    if (!titlebar.current) return;
    const observer = new IntersectionObserver(([entry]) =>
      setHeaderVisible(entry?.isIntersecting ?? true),
    );
    observer.observe(titlebar.current);
    return () => observer.disconnect();
  }, []);
  const languages = mode === 'both' ? allLanguages : ([mode] as const);
  const original = (id: string, lang: ContentLocale) =>
    saved[id]?.[lang] ?? fieldById.get(id)!.defaults[lang];
  const value = (id: string, lang: ContentLocale) =>
    draft[id]?.[lang] ?? original(id, lang);
  const isChanged = (id: string, lang: ContentLocale) =>
    draft[id]?.[lang] !== undefined;
  const changes: ContentChange[] = Object.entries(draft).flatMap(([id, pair]) =>
    allLanguages
      .filter((lang) => pair[lang] !== undefined)
      .map((lang) => ({
        id,
        locale: lang,
        previous: saved[id]?.[lang] ?? null,
        value:
          pair[lang] === fieldById.get(id)!.defaults[lang] ? null : pair[lang]!,
      })),
  );
  const count = changes.length;
  const term = normalizeSearch(query);
  const found = term
    ? editorFields
        .filter((f) =>
          normalizeSearch(
            [
              meaningfulTitle(f, 'fa'),
              meaningfulTitle(f, 'en'),
              value(f.id, 'fa'),
              value(f.id, 'en'),
            ].join(' '),
          ).includes(term),
        )
        .slice(0, 40)
    : [];
  const sectionName = editorLabel(section, locale);
  const totalPages = Math.ceil(interfaceFields.length / interfacePageSize);

  useEffect(() => {
    if (!count && !busy) return;
    const before = (e: BeforeUnloadEvent) => e.preventDefault();
    const leave = (e: MouseEvent) => {
      if (
        e.defaultPrevented ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey ||
        e.button !== 0
      )
        return;
      const link =
        e.target instanceof Element ? e.target.closest('a[href]') : null;
      if (link && !window.confirm(t('Discard unsaved changes?'))) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener('beforeunload', before);
    document.addEventListener('click', leave, true);
    return () => {
      window.removeEventListener('beforeunload', before);
      document.removeEventListener('click', leave, true);
    };
  }, [count, busy, t]);

  useEffect(() => {
    if (!jump) return;
    const element = Array.from(
      canvas.current?.querySelectorAll<HTMLElement>('[data-field]') ?? [],
    ).find(
      (el) => el.dataset.field === jump.id && el.dataset.lang === jump.lang,
    );
    if (!element) return;
    for (
      let p = element.parentElement;
      p && p !== canvas.current;
      p = p.parentElement
    )
      if (p instanceof HTMLDetailsElement) p.open = true;
    const button = element.querySelector<HTMLButtonElement>('.field-hit');
    button?.focus({ preventScroll: true });
    button?.click();
    element.scrollIntoView({ block: 'center' });
    setJump(null);
  }, [jump]);
  function goTo(id: string, lang: ContentLocale) {
    const f = fieldById.get(id)!;
    finder.current?.close();
    review.current?.close();
    const target = guideField(id);
    if (target) {
      setGuide(target.page);
      setBlock(target.block);
      if (!target.languages.includes(lang)) lang = target.languages[0]!;
    }
    setSection(f.group);
    setService(
      id.startsWith('courses/')
        ? 'language'
        : id.startsWith('consultations/')
          ? 'consultation'
          : f.group === 'services' && id.startsWith('services/')
            ? id.split('/')[1]!
            : null,
    );
    if (mode !== 'both') setMode(lang);
    if (f.group === 'interface')
      setPage(Math.floor(interfaceFields.indexOf(f) / interfacePageSize));
    setJump({ id, lang });
  }
  function edit(id: string, lang: ContentLocale, text: string) {
    setDraft((old) => {
      const next = setValue(
        old,
        id,
        lang,
        text === original(id, lang) ? undefined : text,
      );
      if (!id.startsWith('courses/') || !id.endsWith('/capacity')) return next;
      const other = lang === 'fa' ? 'en' : 'fa';
      return setValue(
        next,
        id,
        other,
        text === original(id, other) ? undefined : text,
      );
    });
    setMessage('');
    setError('');
    if (text === original(id, lang))
      setConflicts((prev) =>
        prev.filter((c) => c.id !== id || c.lang !== lang),
      );
  }
  async function upload(id: string, lang: ContentLocale, file: File) {
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const data = new FormData();
      data.set('file', file);
      const response = await fetch('/posts/upload', {
        method: 'POST',
        body: data,
      });
      if (!response.ok) throw Error();
      const image = await response.json();
      edit(id, lang, blogImagePath(image.id));
      setMessage('Image uploaded. Publish to use it on the website.');
    } catch {
      setError('Choose a JPEG, PNG or WebP image under 5 MB.');
    } finally {
      setBusy(false);
    }
  }
  async function save() {
    if (!count || busy) return;
    if (conflicts.length) {
      review.current?.showModal();
      return;
    }
    const invalid = changes.find(
      (c) => !editorChangeSchema.safeParse(c).success,
    );
    if (invalid) {
      goTo(invalid.id, invalid.locale);
      setError('Check the value and try again.');
      return;
    }
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const result = await publish(changes);
      if (result.values) {
        setSaved(result.values);
        setDraft({});
        setConflicts([]);
        setMessage('Published on the website');
        review.current?.close();
        return;
      }
      if (result.latest) {
        let pending = draft;
        const problems: Locator[] = [];
        for (const c of changes) {
          const remote = result.latest[c.id]?.[c.locale] ?? null;
          if (remote === c.value) pending = setValue(pending, c.id, c.locale);
          else if (remote !== c.previous)
            problems.push({ id: c.id, lang: c.locale });
        }
        setDraft(pending);
        setSaved(result.latest);
        setConflicts(problems);
        if (problems.length) {
          setError('Review the conflicting edits before publishing.');
          if (!review.current?.open) review.current?.showModal();
        }
        return;
      }
      setError(result.error);
    } catch {
      setError('Could not save. Please try again.');
    } finally {
      setBusy(false);
    }
  }
  function resolve(id: string, lang: ContentLocale, keep: boolean) {
    if (!keep) setDraft((prev) => setValue(prev, id, lang));
    setConflicts((prev) => prev.filter((c) => c.id !== id || c.lang !== lang));
    setError('');
  }
  function openSearch() {
    setQuery('');
    finder.current?.showModal();
  }
  const languagePicker = (
    <div
      className="view-options"
      role="group"
      aria-label={t('Content language')}
    >
      {(['fa', 'en', 'both'] as const).map((v) => (
        <button
          type="button"
          key={v}
          lang={v === 'both' ? locale : v}
          aria-pressed={mode === v}
          onClick={() => setMode(v)}
        >
          {v === 'both' && <Columns2 size={14} />}{' '}
          {v === 'fa' ? 'فارسی' : v === 'en' ? 'English' : t('Compare')}
        </button>
      ))}
    </div>
  );
  function workspace(lang: ContentLocale) {
    return { lang, value, isChanged, edit, upload };
  }
  return (
    <section className="studio">
      <div className="studio-titlebar" ref={titlebar}>
        <div>
          <h1>{t('Website content')}</h1>
          <p>{t('Select a section, then click its text or images to edit.')}</p>
        </div>
        <div className="studio-actions">
          {!!count && (
            <button
              type="button"
              className="review-button"
              disabled={busy}
              onClick={() => review.current?.showModal()}
            >
              {t('Review changes')} <b>{count.toLocaleString(locale)}</b>
            </button>
          )}
          <Button
            type="button"
            disabled={!count || busy}
            onClick={() => void save()}
          >
            <Upload size={15} />
            {t('Publish changes')}
          </Button>
        </div>
      </div>
      <div className="studio-notice" aria-live="polite">
        {error ? (
          <span role="alert">{t(error)}</span>
        ) : (
          message && (
            <span>
              <Check size={14} />
              {t(message)}
            </span>
          )
        )}
      </div>
      <div className="studio-toolbar">
        <label className="section-picker">
          <Layers size={17} />
          <span>
            <small>{t('Website section')}</small>
            <select
              aria-label={t('Website section')}
              value={section}
              onChange={(e) => {
                setSection(e.target.value);
                setPage(0);
              }}
            >
              {[sectionIds.slice(0, 10), sectionIds.slice(10)].map(
                (group, i) => (
                  <optgroup
                    key={i}
                    label={t(i ? 'Shared content' : 'Homepage')}
                  >
                    {group.map((s) => (
                      <option key={s} value={s}>
                        {editorLabel(s, locale)}
                      </option>
                    ))}
                  </optgroup>
                ),
              )}
            </select>
          </span>
          <ChevronDown size={14} />
        </label>
        {firstGuide(section) && (
          <button
            type="button"
            className="studio-link"
            onClick={() => selectGuide(firstGuide(section)!)}
          >
            {editorLabel('guides', locale)} <ArrowUpRight size={15} />
          </button>
        )}
        {languagePicker}
        <button
          className="studio-find"
          type="button"
          onClick={openSearch}
          aria-label={t('Find content')}
        >
          <Search size={16} />
          <span>{t('Find content')}</span>
        </button>
      </div>
      {section === 'guides' && (
        <GuidePicker
          value={value}
          page={guide}
          block={block}
          selectPage={selectGuide}
          selectBlock={setBlock}
          changed={(id) => !!draft[id]}
        />
      )}
      <div className="preview-deck" ref={canvas} data-compare={mode === 'both'}>
        {languages.map((lang) => (
          <article
            className="preview-sheet"
            key={lang}
            lang={lang}
            dir={lang === 'fa' ? 'rtl' : 'ltr'}
            aria-label={
              sectionName + ' · ' + (lang === 'fa' ? 'فارسی' : 'English')
            }
          >
            <div className="sheet-strip">
              <div>
                <Globe2 size={14} />
                <span>{editorLabel(section, lang)}</span>
              </div>
              <b>{lang === 'fa' ? 'فارسی' : 'English'}</b>
            </div>
            <fieldset
              className={'sheet-body section-' + section}
              disabled={busy}
              key={section}
            >
              <FieldContext.Provider value={workspace(lang)}>
                {section === 'guides' ? (
                  <GuidePreview
                    key={guide + ':' + block}
                    page={guide}
                    block={block}
                  />
                ) : (
                  <SectionPreview
                    onSelectService={setService}
                    openGuide={selectGuide}
                    section={section}
                    opportunities={opportunities}
                    page={page}
                  />
                )}
              </FieldContext.Provider>
            </fieldset>
          </article>
        ))}
        {service && section === 'services' && (
          <ServiceEditorDialog
            controls={languagePicker}
            changeCount={count}
            onReview={() => {
              setService(null);
              review.current?.showModal();
            }}
            onDismiss={() => {
              setService(null);
              requestAnimationFrame(() => {
                if (!canvas.current?.contains(document.activeElement)) {
                  Array.from(
                    canvas.current?.querySelectorAll<HTMLButtonElement>(
                      '.service-edit-card',
                    ) ?? [],
                  )
                    .find((button) => button.value === service)
                    ?.focus({ preventScroll: true });
                }
              });
            }}
          >
            {languages.map((lang) => (
              <FieldContext.Provider key={lang} value={workspace(lang)}>
                <ServiceEditorSheet
                  slug={service}
                  openGuide={() => selectGuide('services/' + service)}
                />
              </FieldContext.Provider>
            ))}
          </ServiceEditorDialog>
        )}
      </div>
      {section === 'interface' && (
        <div className="wire-pages">
          <button
            type="button"
            aria-label={t('Previous')}
            disabled={!page}
            onClick={() => setPage(page - 1)}
          >
            <ChevronLeft size={17} />
          </button>
          <span>
            {(page + 1).toLocaleString(locale)} /{' '}
            {totalPages.toLocaleString(locale)}
          </span>
          <button
            type="button"
            aria-label={t('Next')}
            disabled={page + 1 >= totalPages}
            onClick={() => setPage(page + 1)}
          >
            <ChevronRight size={17} />
          </button>
        </div>
      )}
      {!!count && !headerVisible && (
        <div className="floating-publish">
          <button
            className="review-button"
            type="button"
            disabled={busy}
            onClick={() => review.current?.showModal()}
          >
            {t('Review changes')} <b>{count.toLocaleString(locale)}</b>
          </button>
          <Button type="button" disabled={busy} onClick={() => void save()}>
            <Upload size={15} />
            {t('Publish changes')}
          </Button>
        </div>
      )}
      <dialog ref={finder} className="studio-dialog">
        <header>
          <h2>{t('Find content')}</h2>
          <button
            aria-label={t('Close')}
            onClick={() => finder.current?.close()}
          >
            <X size={18} />
          </button>
        </header>
        <label className="finder-input">
          <Search size={17} />
          <input
            autoFocus
            type="search"
            aria-label={t('Search content')}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('Search titles or text in either language')}
          />
        </label>
        <div className="finder-results">
          {found.map((f) => {
            const lang = mode === 'both' ? locale : mode;
            const other = lang === 'fa' ? 'en' : 'fa';
            const matchLang =
              normalizeSearch(value(f.id, other)).includes(term) &&
              !normalizeSearch(value(f.id, lang)).includes(term)
                ? other
                : lang;
            return (
              <button key={f.id} onClick={() => goTo(f.id, matchLang)}>
                <small>
                  {editorLabel(f.group, locale)} · {meaningfulTitle(f, locale)}
                </small>
                <span dir="auto">
                  {value(f.id, matchLang) ||
                    fieldById.get(f.id)?.defaults[matchLang]}
                </span>
                <ArrowUpRight size={14} />
              </button>
            );
          })}
          {term && !found.length && <p>{t('No matching content')}</p>}
        </div>
      </dialog>
      <dialog ref={review} className="studio-dialog">
        <header>
          <h2>{t('Review changes')}</h2>
          <button
            aria-label={t('Close')}
            onClick={() => review.current?.close()}
          >
            <X size={18} />
          </button>
        </header>
        <div className="change-list">
          {changes.map((c) => {
            const f = fieldById.get(c.id)!,
              clash = conflicts.some(
                (x) => x.id === c.id && x.lang === c.locale,
              );
            return (
              <div key={c.id + c.locale}>
                <small>
                  {editorLabel(f.group, locale)} ·{' '}
                  {c.locale === 'fa' ? 'فارسی' : 'English'}
                </small>
                <strong>{meaningfulTitle(f, locale)}</strong>
                <div lang={c.locale} dir={c.locale === 'fa' ? 'rtl' : 'ltr'}>
                  <del>{original(c.id, c.locale) || '—'}</del>
                  <ins>{value(c.id, c.locale) || '—'}</ins>
                </div>
                {clash ? (
                  <div className="review-controls">
                    <span>{t('Changed by another editor')}</span>
                    <button onClick={() => resolve(c.id, c.locale, true)}>
                      {t('Keep my edit')}
                    </button>
                    <button onClick={() => resolve(c.id, c.locale, false)}>
                      {t('Use published version')}
                    </button>
                  </div>
                ) : (
                  <button
                    className="review-undo"
                    disabled={busy}
                    onClick={() => resolve(c.id, c.locale, false)}
                  >
                    {t('Undo change')}
                  </button>
                )}
              </div>
            );
          })}
          {!count && <p>{t('No pending changes')}</p>}
        </div>
        <footer>
          <Button
            disabled={!count || busy || !!conflicts.length}
            onClick={() => void save()}
          >
            {t('Publish changes')}
          </Button>
        </footer>
      </dialog>
    </section>
  );
}
