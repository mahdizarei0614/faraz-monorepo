'use client';
import { useState, useTransition } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  PauseCircle,
  EyeOff,
  GraduationCap,
  BriefcaseBusiness,
  Search,
  CalendarDays,
  Pencil,
} from 'lucide-react';
import {
  siteContent,
  opportunityIsCurrent,
  sortOpportunities,
  type Opportunity,
} from '@faraz/contracts';
import { Button } from '@/components/ui/button';
import { saveEntry } from './actions';

type State = 'active' | 'inactive' | 'hidden';
const states = [
  {
    id: 'active',
    title: 'Active',
    hint: 'Open for applications',
    Icon: CheckCircle2,
  },
  {
    id: 'inactive',
    title: 'Inactive',
    hint: 'Visible, applications closed',
    Icon: PauseCircle,
  },
  {
    id: 'hidden',
    title: 'Hidden',
    hint: 'Only visible to your team',
    Icon: EyeOff,
  },
] as const;
function stateOf(entry: Opportunity): State {
  return entry.hidden
    ? 'hidden'
    : opportunityIsCurrent(entry)
      ? 'active'
      : 'inactive';
}
export function OpportunityManager({
  entries: initial,
}: {
  entries: Opportunity[] | null;
}) {
  const [entries, setEntries] = useState(initial);
  const [filter, setFilter] = useState<State | 'all'>('all');
  const [kind, setKind] = useState('all');
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [saving, setSaving] = useState('');
  const [pending, startTransition] = useTransition();
  const normalized = query.normalize('NFKC').toLocaleLowerCase();
  const visible = entries
    ? sortOpportunities(entries).filter(
        (entry) =>
          (filter === 'all' || stateOf(entry) === filter) &&
          (kind === 'all' || entry.kind === kind) &&
          [
            entry.title,
            entry.organization,
            entry.english.title,
            entry.english.organization,
            entry.country,
          ]
            .join(' ')
            .normalize('NFKC')
            .toLocaleLowerCase()
            .includes(normalized),
      )
    : [];
  function change(entry: Opportunity, state: State) {
    if (state === stateOf(entry)) return;
    if (
      state === 'active' &&
      entry.deadline &&
      entry.deadline < new Date().toISOString().slice(0, 10)
    ) {
      setError(
        'Update this listing’s application deadline in the editor before activating it.',
      );
      return;
    }
    setError('');
    setNotice('');
    setSaving(entry.id);
    startTransition(async () => {
      const result = await saveEntry(
        { ...entry, active: state === 'active', hidden: state === 'hidden' },
        entry,
      );
      if (result.error) setError(result.error);
      if (result.entry) {
        setEntries(
          (previous) =>
            previous?.map((item) =>
              item.id === entry.id ? result.entry! : item,
            ) ?? [],
        );
        setNotice(`${entry.english.title || entry.title} is now ${state}.`);
      }
      setSaving('');
    });
  }
  return (
    <div className="opportunity-manager">
      <div className="opportunity-metrics" aria-label="Filter by visibility">
        <button
          className="opportunity-metric"
          aria-pressed={filter === 'all'}
          onClick={() => setFilter('all')}
        >
          <span>All listings</span>
          <strong>{entries?.length ?? '—'}</strong>
          <small>Your complete opportunity library</small>
        </button>
        {states.map(({ id, title, hint, Icon }) => (
          <button
            key={id}
            className="opportunity-metric"
            data-state={id}
            aria-pressed={filter === id}
            onClick={() => setFilter(filter === id ? 'all' : id)}
          >
            <span>
              <Icon size={17} aria-hidden="true" />
              {title}
            </span>
            <strong>
              {entries?.filter((e) => stateOf(e) === id).length ?? '—'}
            </strong>
            <small>{hint}</small>
          </button>
        ))}
      </div>
      <div className="opportunity-toolbar">
        <label className="opportunity-admin-search">
          <Search size={18} aria-hidden="true" />
          <input
            type="search"
            placeholder="Search titles, organisations or countries"
            aria-label="Search opportunities"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <select
          aria-label="Opportunity type"
          value={kind}
          onChange={(e) => setKind(e.target.value)}
        >
          <option value="all">All types</option>
          <option value="academic">Academic positions</option>
          <option value="work">Work positions</option>
        </select>
        <span>
          {visible.length} {visible.length === 1 ? 'listing' : 'listings'}
        </span>
      </div>
      {error && (
        <p role="alert" className="opportunity-admin-error">
          {error}
        </p>
      )}
      <p role="status" className="opportunity-admin-notice">
        {notice}
      </p>
      {!entries ? (
        <div className="opportunity-admin-empty">
          Could not load opportunities. Refresh to retry.
        </div>
      ) : !visible.length ? (
        <div className="opportunity-admin-empty">
          {entries.length
            ? 'No listings match these filters.'
            : 'Create your first opportunity to start building your library.'}
        </div>
      ) : (
        <div className="opportunity-admin-list">
          {visible.map((entry) => {
            const state = stateOf(entry);
            const Icon =
              entry.kind === 'academic' ? GraduationCap : BriefcaseBusiness;
            return (
              <article
                className="opportunity-admin-row"
                key={entry.id}
                data-state={state}
                aria-busy={pending && saving === entry.id}
              >
                <div className="opportunity-kind-icon">
                  <Icon size={23} aria-hidden="true" />
                </div>
                <div className="opportunity-admin-copy">
                  <div className="opportunity-admin-badges">
                    <span className="opportunity-visibility" data-state={state}>
                      {state}
                    </span>
                    <span>
                      {entry.kind === 'academic' ? 'Academic' : 'Work'}
                    </span>
                    {entry.demo && <span>Demo</span>}
                    {entry.active &&
                      !opportunityIsCurrent(entry) &&
                      !entry.hidden && <span>Deadline passed</span>}
                  </div>
                  <Link
                    href={`/opportunities/${entry.id}`}
                    className="opportunity-admin-title"
                    dir="auto"
                  >
                    {entry.english.title || entry.title}
                  </Link>
                  <p dir="auto">
                    {entry.english.organization || entry.organization} ·{' '}
                    {
                      siteContent.countries.find(
                        (c) => c.slug === entry.country,
                      )?.code
                    }
                  </p>
                  <span className="opportunity-admin-date">
                    <CalendarDays size={13} aria-hidden="true" />
                    {entry.deadline
                      ? `Deadline ${entry.deadline}`
                      : 'No fixed deadline'}
                    <span>· Revision {entry.revision}</span>
                  </span>
                </div>
                <div className="opportunity-row-controls">
                  <div
                    className="opportunity-state-control"
                    role="group"
                    aria-label={`Visibility for ${entry.english.title || entry.title}`}
                  >
                    {states.map(({ id, title, Icon: StatusIcon }) => (
                      <button
                        key={id}
                        type="button"
                        aria-pressed={state === id}
                        disabled={pending}
                        data-state={id}
                        onClick={() => change(entry, id)}
                        title={
                          id === 'hidden'
                            ? 'Hide completely from the website'
                            : id === 'inactive'
                              ? 'Keep visible, close applications'
                              : 'Open for applications'
                        }
                      >
                        <StatusIcon size={15} aria-hidden="true" />
                        <span>{title}</span>
                      </button>
                    ))}
                  </div>
                  <Button asChild variant="outline" size="sm">
                    <Link
                      href={`/opportunities/${entry.id}`}
                      aria-label={`Edit ${entry.english.title || entry.title}`}
                    >
                      <Pencil size={14} aria-hidden="true" />
                      Edit
                    </Link>
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
