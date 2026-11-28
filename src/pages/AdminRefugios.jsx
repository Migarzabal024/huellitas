import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../data/store';
import { AdminBadge } from './AdminHome';

export default function AdminRefugios() {
  const { shelters, households, allPets } = useApp();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('Todos');

  const filters = ['Todos', 'Activo', 'Pendiente de revisión', 'Suspendido'];

  const householdsOf = (shelterId) => households.filter((h) => h.shelterId === shelterId);
  const petsOf = (shelterId) => {
    const ids = householdsOf(shelterId).map((h) => h.id);
    return allPets.filter((p) => ids.includes(p.householdId));
  };

  const filtered = shelters.filter((s) => {
    const matchesQuery = (s.name + s.email + s.city).toLowerCase().includes(query.toLowerCase());
    const matchesFilter = filter === 'Todos' || s.status === filter;
    return matchesQuery && matchesFilter;
  });

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-ink/40">Administración</p>
        <h1 className="text-2xl font-extrabold mt-1">Refugios registrados</h1>
        <p className="text-ink/55 mt-1">{shelters.length} organizaciones en la plataforma.</p>
      </div>

      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Buscar por nombre, email o ciudad..."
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
        {filtered.map((s) => (
          <Link
            key={s.id}
            to={`/admin/refugios/${s.id}`}
            className="flex items-center gap-4 bg-white rounded-2xl card-shadow px-4 py-4"
          >
            <span className="w-11 h-11 bg-[var(--color-mustard-soft)] blob-shape-alt flex items-center justify-center text-lg shrink-0">🏠</span>
            <div className="flex-1 min-w-0">
              <p className="font-semibold truncate">{s.name}</p>
              <p className="text-sm text-ink/50 truncate">
                {s.city} · {householdsOf(s.id).length} hogares · {petsOf(s.id).length} mascotas
              </p>
            </div>
            <AdminBadge status={s.status} />
            <span className="text-ink/30 text-lg">→</span>
          </Link>
        ))}
        {filtered.length === 0 && (
          <p className="text-center text-ink/40 text-sm py-8">No encontramos refugios con esa búsqueda.</p>
        )}
      </div>
    </div>
  );
}
