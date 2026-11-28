import { useState } from 'react';
import { useApp } from '../data/store';
import { StatusBadge } from './RefugioHome';

export default function RefugioFamilias() {
  const { families } = useApp();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('Todos');

  const filters = ['Todos', 'Al día', 'En adaptación', 'Requiere seguimiento'];

  const filtered = families.filter((f) => {
    const matchesQuery = (f.family + f.pet).toLowerCase().includes(query.toLowerCase());
    const matchesFilter = filter === 'Todos' || f.status === filter;
    return matchesQuery && matchesFilter;
  });

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-ink/40">Refugio</p>
        <h1 className="text-2xl font-extrabold mt-1">Familias adoptantes</h1>
        <p className="text-ink/55 mt-1">Seguimiento de cada adopción realizada por ustedes.</p>
      </div>

      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Buscar familia o mascota..."
        className="w-full rounded-2xl border border-[var(--color-line)] bg-white px-4 py-3 text-sm outline-none focus:border-[var(--color-forest)]"
      />

      <div className="flex gap-2 overflow-x-auto no-scrollbar">
        {filters.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`shrink-0 px-4 py-2 rounded-full text-sm font-semibold border transition-colors ${
              filter === f
                ? 'bg-[var(--color-ink)] text-white border-[var(--color-ink)]'
                : 'bg-white text-ink/60 border-[var(--color-line)] hover:border-ink/30'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map((f) => (
          <div key={f.id} className="bg-white rounded-2xl card-shadow px-4 py-4">
            <div className="flex items-center gap-4">
              <div className="w-11 h-11 bg-[var(--color-sage)] blob-shape flex items-center justify-center text-lg shrink-0">🐾</div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold">{f.family}</p>
                <p className="text-sm text-ink/50">{f.pet}</p>
              </div>
              <StatusBadge status={f.status} />
            </div>
            <p className="text-xs text-ink/40 mt-3">Adopción desde {f.since}</p>
          </div>
        ))}
        {filtered.length === 0 && (
          <p className="text-center text-ink/40 text-sm py-8">No encontramos familias con esa búsqueda.</p>
        )}
      </div>
    </div>
  );
}
