import { useState } from 'react';
import { useApp } from '../data/store';
import { StatusBadge } from './RefugioHome';

export default function RefugioFamilias() {
  const {
    shelterHouseholds,
    allPets,
    mentors,
    assignMentor,
    shelterMessagesByHousehold,
    sendRefugioMessage,
    openHouseholdThread,
    closeHouseholdThread,
  } = useApp();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('Todos');
  const [openId, setOpenId] = useState(null);
  const [draft, setDraft] = useState('');

  const filters = ['Todos', 'Al día', 'En adaptación', 'Requiere seguimiento'];

  const petsOf = (householdId) => allPets.filter((p) => p.householdId === householdId);

  const filtered = shelterHouseholds.filter((h) => {
    const haystack = (h.members.join(' ') + petsOf(h.id).map((p) => p.name).join(' ')).toLowerCase();
    const matchesQuery = haystack.includes(query.toLowerCase());
    const matchesFilter = filter === 'Todos' || h.status === filter;
    return matchesQuery && matchesFilter;
  });

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-ink/40">Refugio</p>
        <h1 className="text-2xl font-extrabold mt-1">Hogares adoptantes</h1>
        <p className="text-ink/55 mt-1">Cada hogar puede ser una persona o una pareja, con una o varias mascotas.</p>
      </div>

      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Buscar por integrante o mascota..."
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
          const isOpen = openId === h.id;
          const mentor = mentors.find((m) => m.id === h.mentorId);
          const thread = shelterMessagesByHousehold[h.id] || [];
          return (
            <div key={h.id} className="bg-white rounded-2xl card-shadow px-4 py-4">
              <button
                type="button"
                onClick={() => {
                  if (isOpen) {
                    setOpenId(null);
                    closeHouseholdThread();
                  } else {
                    setOpenId(h.id);
                    openHouseholdThread(h.id);
                  }
                }}
                className="w-full flex items-center gap-4 text-left"
              >
                <div className="w-11 h-11 bg-[var(--color-sage)] blob-shape flex items-center justify-center text-lg shrink-0">
                  {h.members.length > 1 ? '👥' : '🐾'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold">{h.members.join(' y ')}</p>
                  <p className="text-sm text-ink/50">{h.email}</p>
                </div>
                <StatusBadge status={h.status} />
              </button>
              <div className="mt-3 flex flex-wrap gap-2">
                {hPets.map((p) => (
                  <span key={p.id} className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[var(--color-cream)] border border-[var(--color-line)]">
                    {p.species === 'Gato' ? '🐱' : '🐕'} {p.name} · {p.breed}
                  </span>
                ))}
                {hPets.length === 0 && <span className="text-xs text-ink/40">Sin mascotas cargadas</span>}
              </div>
              <p className="text-xs text-ink/40 mt-3">Adopción desde {h.joined}</p>
              <p className="text-xs text-ink/40 mt-1">
                Mentora: <span className="font-semibold text-ink/60">{mentor?.name || 'Sin asignar'}</span>
              </p>

              {isOpen && (
                <div className="mt-4 pt-4 border-t border-[var(--color-line)] space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-ink/60 mb-1.5">Mentora asignada</label>
                    <select
                      value={h.mentorId || ''}
                      onChange={(e) => assignMentor(h.id, e.target.value || null)}
                      className="w-full rounded-xl border border-[var(--color-line)] bg-white px-3 py-2 text-sm outline-none focus:border-[var(--color-forest)]"
                    >
                      <option value="">Sin asignar</option>
                      {mentors.map((m) => (
                        <option key={m.id} value={m.id}>{m.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-ink/60 mb-1.5">Mensaje directo con la familia</label>
                    <div className="max-h-40 overflow-y-auto space-y-2 bg-[var(--color-cream)]/60 rounded-xl p-3">
                      {thread.length === 0 && <p className="text-xs text-ink/40 text-center py-2">Todavía no hablaron por acá.</p>}
                      {thread.map((m) => (
                        <div key={m.id} className={`flex ${m.from === 'refugio' ? 'justify-end' : 'justify-start'}`}>
                          <div className={`max-w-[80%] rounded-xl px-3 py-1.5 text-xs ${m.from === 'refugio' ? 'bg-[var(--color-forest)] text-white' : 'bg-white'}`}>
                            {m.text}
                          </div>
                        </div>
                      ))}
                    </div>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!draft.trim()) return;
                        sendRefugioMessage(h.id, draft);
                        setDraft('');
                      }}
                      className="mt-2 flex gap-2"
                    >
                      <input
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        placeholder="Escribile a la familia..."
                        className="flex-1 rounded-full border border-[var(--color-line)] bg-white px-3 py-2 text-xs outline-none focus:border-[var(--color-forest)]"
                      />
                      <button
                        type="submit"
                        className="btn-playful px-4 py-2 rounded-full bg-[var(--color-forest)] text-white text-xs font-bold shrink-0"
                      >
                        Enviar
                      </button>
                    </form>
                  </div>
                </div>
              )}
            </div>
          );
        })}
        {filtered.length === 0 && (
          <p className="text-center text-ink/40 text-sm py-8">No encontramos hogares con esa búsqueda.</p>
        )}
      </div>
    </div>
  );
}
