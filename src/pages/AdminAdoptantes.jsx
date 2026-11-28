import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../data/store';
import { AdminBadge } from './AdminHome';

export default function AdminAdoptantes() {
  const { adopters } = useApp();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('Todos');

  const filters = ['Todos', 'Activo', 'Suspendido'];

  const filtered = adopters.filter((a) => {
    const matchesQuery = (a.name + a.email + a.pet).toLowerCase().includes(query.toLowerCase());
    const matchesFilter = filter === 'Todos' || a.status === filter;
    return matchesQuery && matchesFilter;
  });

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-ink/40">Administración</p>
        <h1 className="text-2xl font-extrabold mt-1">Adoptantes registrados</h1>
        <p className="text-ink/55 mt-1">{adopters.length} cuentas de adoptantes en la plataforma.</p>
      </div>

      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Buscar por nombre, email o mascota..."
        className="w-full rounded-2xl border border-[var(--color-line)] bg-white px-4 py-3 text-sm outline-none focus:border-[var(--color-forest)]"
      />

      <div className="flex gap-2">
        {filters.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-full text-sm font-semibold border transition-colors ${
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
        {filtered.map((a) => (
          <Link
            key={a.id}
            to={`/admin/adoptantes/${a.id}`}
            className="flex items-center gap-4 bg-white rounded-2xl card-shadow px-4 py-4"
          >
            <span className="w-11 h-11 bg-[var(--color-sage)] blob-shape flex items-center justify-center text-lg shrink-0">🐾</span>
            <div className="flex-1 min-w-0">
              <p className="font-semibold truncate">{a.name}</p>
              <p className="text-sm text-ink/50 truncate">{a.email} · mascota: {a.pet}</p>
            </div>
            <AdminBadge status={a.status} />
            <span className="text-ink/30 text-lg">→</span>
          </Link>
        ))}
        {filtered.length === 0 && (
          <p className="text-center text-ink/40 text-sm py-8">No encontramos adoptantes con esa búsqueda.</p>
        )}
      </div>
    </div>
  );
}
