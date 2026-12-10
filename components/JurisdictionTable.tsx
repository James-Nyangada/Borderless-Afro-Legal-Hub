'use client';

import { useMemo, useState } from 'react';
import type { JurisdictionRow } from '@/lib/tools';

const COLUMNS: { key: keyof JurisdictionRow; label: string }[] = [
  { key: 'entityTypes', label: 'Entity types' },
  { key: 'minimumCapital', label: 'Minimum capital' },
  { key: 'foreignOwnership', label: 'Foreign ownership' },
  { key: 'timeline', label: 'Typical timeline' },
  { key: 'registrationBody', label: 'Registration body' },
];

const reviewed = (d?: string) =>
  d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Not yet reviewed';

/** Filterable comparison table; cards on small screens (brief P3.12). */
export default function JurisdictionTable({ rows }: { rows: JurisdictionRow[] }) {
  const [selected, setSelected] = useState<string[]>([]);
  const [query, setQuery] = useState('');

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter(
      (r) =>
        (selected.length === 0 || selected.includes(r._id)) &&
        (!q || Object.values(r).some((v) => typeof v === 'string' && v.toLowerCase().includes(q)))
    );
  }, [rows, selected, query]);

  const toggle = (id: string) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  return (
    <div className="mt-10">
      <fieldset>
        <legend className="text-sm font-semibold text-navy">Compare countries</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {rows.map((r) => (
            <button
              key={r._id}
              type="button"
              aria-pressed={selected.includes(r._id)}
              onClick={() => toggle(r._id)}
              className={`min-h-[44px] rounded-full border px-4 text-sm font-medium transition-colors ${
                selected.includes(r._id) ? 'border-navy bg-navy text-white' : 'border-navy/15 text-navy hover:border-gold'
              }`}
            >
              {r.country}
            </button>
          ))}
          {selected.length > 0 && (
            <button type="button" onClick={() => setSelected([])} className="min-h-[44px] px-3 text-sm text-navy/70 underline">
              Show all
            </button>
          )}
        </div>
      </fieldset>
      <label className="mt-5 block max-w-sm">
        <span className="sr-only">Filter the table</span>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter, e.g. LLC, 100%, 30 days"
          className="min-h-[44px] w-full rounded-lg border border-navy/15 px-3 text-sm focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/30"
        />
      </label>

      {/* Desktop table */}
      <div className="mt-6 hidden overflow-x-auto rounded-2xl border border-navy/10 md:block">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Company set-up requirements by country</caption>
          <thead className="bg-cream text-navy">
            <tr>
              <th scope="col" className="p-4 font-semibold">Country</th>
              {COLUMNS.map((c) => <th key={c.key} scope="col" className="p-4 font-semibold">{c.label}</th>)}
              <th scope="col" className="p-4 font-semibold">Last reviewed</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((r) => (
              <tr key={r._id} className="border-t border-navy/10 align-top">
                <th scope="row" className="p-4 font-bold text-navy">{r.country}</th>
                {COLUMNS.map((c) => <td key={c.key} className="whitespace-pre-line p-4 text-navy/80">{(r[c.key] as string) || '–'}</td>)}
                <td className="p-4 text-navy/70">
                  {reviewed(r.lastReviewed)}
                  {r.source && <span className="mt-1 block text-xs text-navy/50">Source: {r.source}</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="mt-6 space-y-4 md:hidden">
        {visible.map((r) => (
          <section key={r._id} className="rounded-2xl border border-navy/10 p-5">
            <h2 className="text-lg font-bold text-navy">{r.country}</h2>
            <dl className="mt-3 space-y-2 text-sm">
              {COLUMNS.map((c) => (
                <div key={c.key}>
                  <dt className="font-semibold text-navy/60">{c.label}</dt>
                  <dd className="whitespace-pre-line text-navy/85">{(r[c.key] as string) || '–'}</dd>
                </div>
              ))}
              <div>
                <dt className="font-semibold text-navy/60">Last reviewed</dt>
                <dd className="text-navy/85">{reviewed(r.lastReviewed)}</dd>
              </div>
            </dl>
          </section>
        ))}
      </div>

      {visible.length === 0 && <p className="mt-6 text-navy/70">No rows match that filter.</p>}
      {visible.some((r) => r.notes) && (
        <div className="mt-6 space-y-2 text-sm text-navy/70">
          {visible.filter((r) => r.notes).map((r) => <p key={r._id}><strong className="text-navy">{r.country}:</strong> {r.notes}</p>)}
        </div>
      )}
    </div>
  );
}
