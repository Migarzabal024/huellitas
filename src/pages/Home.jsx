import { Link } from 'react-router-dom';
import { useApp } from '../data/store';

export default function Home() {
  const { pet, pets, selectedPetId, setSelectedPetId, household, owner, toggleTask } = useApp();

  if (!pet) {
    return <p className="text-ink/50">Todavía no cargaste ninguna mascota.</p>;
  }

  const greeting = household?.members?.length > 1
    ? `Hola, ${household.members.join(' y ')}`
    : `Hola, ${owner.name}`;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-ink/40">
            Miércoles, 16 de septiembre
          </p>
          <h1 className="text-2xl font-extrabold mt-1">{greeting}</h1>
          <p className="text-ink/55 mt-1">
            {pets.length > 1 ? `Tus ${pets.length} mascotas tienen todo bajo control.` : `${pet.name} tiene todo bajo control.`}
          </p>
        </div>
        <div className="w-12 h-12 bg-[var(--color-sand)] blob-shape overflow-hidden shrink-0">
          {pet.photo
            ? <img src={pet.photo} alt={pet.name} className="w-full h-full object-cover" />
            : <div className="w-full h-full flex items-center justify-center text-xl">{pet.species === 'Gato' ? '🐱' : '🐕'}</div>}
        </div>
      </div>

      {pets.length > 1 && (
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {pets.map((p) => (
            <button
              key={p.id}
              onClick={() => setSelectedPetId(p.id)}
              className={`shrink-0 px-4 py-2 rounded-full text-sm font-semibold border transition-colors ${
                p.id === pet.id
                  ? 'bg-[var(--color-ink)] text-white border-[var(--color-ink)]'
                  : 'bg-white text-ink/60 border-[var(--color-line)]'
              }`}
            >
              {p.species === 'Gato' ? '🐱' : '🐕'} {p.name}
            </button>
          ))}
        </div>
      )}

      <div className="rounded-3xl card-shadow bg-gradient-to-br from-[var(--color-forest)] to-[var(--color-forest-dark)] text-white p-5">
        <p className="text-xs uppercase tracking-wide text-white/60 font-semibold">
          {pets.length > 1 ? `Mi compañera (${pets.length} mascotas)` : 'Mi compañera'}
        </p>
        <div className="flex items-center justify-between mt-2">
          <div>
            <h2 className="text-2xl font-bold">{pet.name}</h2>
            <p className="text-white/70 text-sm mt-0.5">{pet.breed} · {pet.age} · {pet.weight}</p>
          </div>
          <div className="w-14 h-14 rounded-2xl bg-white/15 overflow-hidden shrink-0">
            {pet.photo
              ? <img src={pet.photo} alt={pet.name} className="w-full h-full object-cover" />
              : <div className="w-full h-full flex items-center justify-center text-2xl">🐾</div>}
          </div>
        </div>
      </div>

      <Link
        to="/ficha-clinica"
        className="flex items-center justify-between rounded-2xl bg-[var(--color-sage)] px-5 py-4 hover:bg-[var(--color-sage)]/70 transition-colors"
      >
        <div>
          <p className="font-semibold text-[var(--color-forest-dark)]">Ficha clínica de {pet.name}</p>
          <p className="text-sm text-ink/55">Vacunas, atenciones y alimentación</p>
        </div>
        <span className="text-[var(--color-forest-dark)] text-lg">→</span>
      </Link>

      <div>
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink/40">Para no olvidar</p>
          <Link to="/calendario" className="text-sm font-semibold text-[var(--color-coral)]">Ver calendario</Link>
        </div>
        <h3 className="text-lg font-bold mb-3">Próximos cuidados de {pet.name}</h3>
        <div className="space-y-3">
          {pet.tasks.length === 0 && (
            <p className="text-sm text-ink/45 bg-white rounded-2xl card-shadow px-4 py-4">
              {pet.name} no tiene cuidados pendientes cargados todavía.
            </p>
          )}
          {pet.tasks.map((task) => (
            <button
              key={task.id}
              onClick={() => toggleTask(task.id)}
              className="w-full flex items-center gap-4 bg-white rounded-2xl card-shadow px-4 py-3 text-left"
            >
              <div className="w-12 h-12 rounded-xl bg-[var(--color-sand)] flex flex-col items-center justify-center leading-none shrink-0">
                <span className="text-sm font-extrabold">{task.date.split(' ')[0]}</span>
                <span className="text-[10px] font-semibold text-ink/50">{task.date.split(' ')[1]}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className={`font-semibold truncate ${task.done ? 'line-through text-ink/40' : ''}`}>{task.title}</p>
                <p className="text-sm text-ink/50 truncate">{task.subtitle}</p>
              </div>
              <span
                className={`w-6 h-6 rounded-full border-2 shrink-0 flex items-center justify-center ${
                  task.done ? 'bg-[var(--color-forest)] border-[var(--color-forest)] text-white' : 'border-ink/20'
                }`}
              >
                {task.done && '✓'}
              </span>
            </button>
          ))}
        </div>
      </div>

      <Link
        to="/mentora"
        className="flex items-center gap-4 bg-white rounded-2xl card-shadow px-5 py-4"
      >
        <div className="w-11 h-11 rounded-full bg-[var(--color-coral)]/15 text-[var(--color-coral)] flex items-center justify-center font-bold">
          M
        </div>
        <div className="flex-1">
          <p className="font-semibold">Tu mentora</p>
          <p className="text-sm text-ink/55">Respondé tus dudas por chat</p>
        </div>
        <span className="text-ink/40">→</span>
      </Link>

      <div className="rounded-2xl bg-[var(--color-sand)]/60 px-5 py-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-coral)] mb-1">
          Tip de la semana
        </p>
        <p className="text-sm text-ink/70">
          Mantené horarios fijos de comida los primeros 30 días: ayuda a {pet.name} a adaptarse más rápido.
        </p>
      </div>
    </div>
  );
}
