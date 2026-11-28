import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../data/store';
import { AdminBadge } from './AdminHome';

export default function AdminAdoptantes() {
  const { households, allPets, shelters } = useApp();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('Todos');

  const filters = ['Todos', 'Al día', 'En adaptación', 'Requiere seguimiento', 'Suspendido'];

  const petsOf = (householdId) => allPets.filter((p) => p.householdId === householdId);
  const shelterName = (id) => shelters.find((s) => s.id === id)?.name || '—';

  const filtered = households.filter((h) => {
    const haystack = (h.members.join(' ') + h.email + petsOf(h.id).map((p) => p.name).join(' ')).toLowerCase();
    const matchesQuery = haystack.includes(query.toLowerCase());
    const matchesFilter = filter === 'Todos' || h.status === filter;
    return matchesQuery && matchesFilter;
  });

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-ink/40">Administración</p>
        <h1 className="text-2xl font-extrabold mt-1">Hogares adoptantes</h1>
        <p className="text-ink/55 mt-1">
          {households.length} hogares · {allPets.length} mascotas en total. Un hogar puede ser una persona o una pareja, con una o varias mascotas.
        </p>
      </div>

      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Buscar por integrante, email o mascota..."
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
        {filtered.map((h) => {
          const hPets = petsOf(h.id);
          return (
            <Link
              key={h.id}
              to={`/admin/adoptantes/${h.id}`}
              className="flex items-center gap-4 bg-white rounded-2xl card-shadow px-4 py-4"
            >
              <span className="w-11 h-11 bg-[var(--color-sage)] blob-shape flex items-center justify-center text-lg shrink-0">
                {h.members.length > 1 ? '👥' : '🐾'}
              </span>
              <div className="flex-1 min-w-0">
                <p className="font-semibold truncate">{h.members.join(' y ')}</p>
                <p className="text-sm text-ink/50 truncate">
                  {hPets.length} mascota{hPets.length !== 1 ? 's' : ''}
                  {hPets.length > 0 && ` (${hPets.map((p) => p.name).join(', ')})`} · {shelterName(h.shelterId)}
                </p>
              </div>
              <AdminBadge status={h.status} />
              <span className="text-ink/30 text-lg">→</span>
            </Link>
          );
        })}
        {filtered.length === 0 && (
          <p className="text-center text-ink/40 text-sm py-8">No encontramos hogares con esa búsqueda.</p>
        )}
      </div>
    </div>
  );
}
