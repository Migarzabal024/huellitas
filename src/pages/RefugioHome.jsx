import { Link } from 'react-router-dom';
import { useApp } from '../data/store';

export default function RefugioHome() {
  const { shelter, shelterHouseholds, shelterPets, allPets } = useApp();
  const alerts = shelterHouseholds.filter((h) => h.alert).length;
  const enAdaptacion = shelterHouseholds.filter((h) => h.status === 'En adaptación').length;

  const petsOf = (householdId) => allPets.filter((p) => p.householdId === householdId);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-ink/40">Panel del refugio</p>
        <h1 className="text-2xl font-extrabold mt-1">Hola, {shelter?.name}</h1>
        <p className="text-ink/55 mt-1">Así está la adaptación de los hogares que adoptaron con ustedes.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard value={shelterHouseholds.length} label="Hogares adoptantes" bg="bg-[var(--color-forest)]" text="text-white" />
        <StatCard value={shelterPets.length} label="Mascotas acompañadas" bg="bg-[var(--color-ink)]" text="text-white" />
        <StatCard value={enAdaptacion} label="En adaptación" bg="bg-[var(--color-sand)]" text="text-[var(--color-ink)]" />
        <StatCard value={alerts} label="Con alertas" bg="bg-[var(--color-coral)]" text="text-[var(--color-ink-fixed)]" />
      </div>

      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-bold">Hogares recientes</h3>
          <Link to="/refugio/familias" className="text-sm font-semibold text-[var(--color-coral-dark)]">Ver todos</Link>
        </div>
        <div className="space-y-3">
          {shelterHouseholds.slice(0, 4).map((h) => {
            const hPets = petsOf(h.id);
            return (
              <div key={h.id} className="flex items-center gap-4 bg-white rounded-2xl card-shadow px-4 py-3">
                <div className="w-11 h-11 bg-[var(--color-sage)] blob-shape flex items-center justify-center text-lg shrink-0">🐾</div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold truncate">{h.members.join(' y ')}</p>
                  <p className="text-sm text-ink/50 truncate">
                    {hPets.length === 1 ? hPets[0].name : `${hPets.length} mascotas: ${hPets.map((p) => p.name).join(', ')}`}
                  </p>
                </div>
                <StatusBadge status={h.status} />
              </div>
            );
          })}
        </div>
      </div>

      <Link
        to="/como-funciona"
        className="block rounded-2xl bg-[var(--color-sand)]/60 px-5 py-4 text-sm font-semibold text-[var(--color-forest-dark)]"
      >
        Ver el instructivo completo de Huellitas →
      </Link>
    </div>
  );
}

function StatCard({ value, label, bg, text }) {
  return (
    <div className={`rounded-2xl card-shadow px-3 py-4 text-center ${bg} ${text}`}>
      <p className="text-2xl font-extrabold">{value}</p>
      <p className="text-[11px] font-semibold mt-1 opacity-80 leading-tight">{label}</p>
    </div>
  );
}

export function StatusBadge({ status }) {
  const styles = {
    'Al día': 'bg-[var(--color-sage)] text-[var(--color-forest-dark)]',
    'En adaptación': 'bg-[var(--color-mustard-soft)] text-[var(--color-ink-fixed)]',
    'Requiere seguimiento': 'bg-[var(--color-coral)] text-[var(--color-ink-fixed)]',
    'Suspendido': 'bg-ink/15 text-ink/60',
  };
  return (
    <span className={`shrink-0 text-xs font-semibold px-2.5 py-1 rounded-full ${styles[status] || 'bg-ink/10'}`}>
      {status}
    </span>
  );
}
