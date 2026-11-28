import { useState } from 'react';
import { useApp } from '../data/store';

export default function Adoptar() {
  const { listings } = useApp();
  const [query, setQuery] = useState('');
  const [species, setSpecies] = useState('Todas');

  const speciesOptions = ['Todas', 'Perro', 'Gato', 'Otro'];

  const filtered = listings.filter((l) => {
    const matchesQuery = (l.name + l.breed + l.shelterName).toLowerCase().includes(query.toLowerCase());
    const matchesSpecies = species === 'Todas' || l.species === species;
    return matchesQuery && matchesSpecies;
  });

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-coral)]">Mascotas en adopción</p>
        <h1 className="text-2xl font-extrabold mt-1">Conocé a quien te está esperando</h1>
        <p className="text-ink/55 mt-1">Fichas publicadas por los refugios, con foto e información de cada animal.</p>
      </div>

      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Buscar por nombre, raza o refugio..."
        className="w-full rounded-2xl border border-[var(--color-line)] bg-white px-4 py-3 text-sm outline-none focus:border-[var(--color-forest)]"
      />

      <div className="flex gap-2 overflow-x-auto no-scrollbar">
        {speciesOptions.map((s) => (
          <button
            key={s}
            onClick={() => setSpecies(s)}
            className={`shrink-0 px-4 py-2 rounded-full text-sm font-semibold border transition-colors ${
              species === s
                ? 'bg-[var(--color-ink)] text-white border-[var(--color-ink)]'
                : 'bg-white text-ink/60 border-[var(--color-line)] hover:border-ink/30'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {filtered.map((l) => (
          <div key={l.id} className="bg-white rounded-3xl card-shadow overflow-hidden">
            <div className="h-40 bg-[var(--color-sand)]">
              <img src={l.photo} alt={l.name} className="w-full h-full object-cover" />
            </div>
            <div className="p-4 space-y-1.5">
              <div className="flex items-center justify-between">
                <p className="font-bold text-lg">{l.name}</p>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[var(--color-mustard-soft)] text-[var(--color-ink-fixed)]">
                  {l.species}
                </span>
              </div>
              <p className="text-xs text-ink/50">{l.breed} · {l.sex} · {l.age}</p>
              <p className="text-sm text-ink/70">{l.description}</p>
              <p className="text-xs font-semibold text-[var(--color-forest)] pt-1">🏠 {l.shelterName}</p>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <p className="text-center text-ink/40 text-sm py-8 col-span-2">No encontramos mascotas con esa búsqueda.</p>
        )}
      </div>
    </div>
  );
}
