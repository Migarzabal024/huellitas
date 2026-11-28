import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../data/store';

const categories = ['Todos', 'Adaptación', 'Salud', 'Alimentación'];

export default function Ayuda() {
  const { faqs } = useApp();
  const [category, setCategory] = useState('Todos');
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState(null);

  const filtered = faqs.filter((f) => {
    const matchesCategory = category === 'Todos' || f.category === category;
    const matchesQuery = f.q.toLowerCase().includes(query.toLowerCase());
    return matchesCategory && matchesQuery;
  });

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-coral)]">
          Aprender también es cuidar
        </p>
        <h1 className="text-2xl font-extrabold mt-1">¿En qué te ayudamos?</h1>
        <p className="text-ink/55 mt-1">Respuestas claras, validadas por el equipo de Huellitas.</p>
        <Link
          to="/como-funciona"
          className="inline-block mt-3 text-sm font-semibold text-[var(--color-forest)] hover:underline"
        >
          Ver el instructivo completo de la app →
        </Link>
      </div>

      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Buscar una pregunta..."
        className="w-full rounded-xl border border-[var(--color-line)] bg-white px-4 py-3 text-sm outline-none focus:border-[var(--color-forest)]"
      />

      <div className="flex gap-2 overflow-x-auto no-scrollbar">
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`shrink-0 px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
              category === c ? 'bg-ink text-white' : 'bg-white border border-[var(--color-line)] text-ink/60'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map((f) => {
          const open = openId === f.id;
          return (
            <div key={f.id} className="bg-white rounded-2xl card-shadow overflow-hidden">
              <button
                onClick={() => setOpenId(open ? null : f.id)}
                className="w-full flex items-center justify-between px-4 py-4 text-left"
              >
                <span className="font-semibold pr-4">{f.q}</span>
                <span className={`text-ink/40 transition-transform ${open ? 'rotate-45' : ''}`}>+</span>
              </button>
              {open && <p className="px-4 pb-4 text-sm text-ink/60 -mt-1">{f.a}</p>}
            </div>
          );
        })}
        {filtered.length === 0 && <p className="text-sm text-ink/40">No encontramos preguntas para tu búsqueda.</p>}
      </div>
    </div>
  );
}
