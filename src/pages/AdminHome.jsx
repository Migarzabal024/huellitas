import { Link } from 'react-router-dom';
import { useApp } from '../data/store';

export default function AdminHome() {
  const { households, shelters, allPets, isSuperAdmin } = useApp();

  const activeHouseholds = households.filter((h) => h.status !== 'Suspendido').length;
  const suspendedHouseholds = households.filter((h) => h.status === 'Suspendido').length;
  const activeShelters = shelters.filter((s) => s.status === 'Activo').length;
  const pendingShelters = shelters.filter((s) => s.status === 'Pendiente de revisión').length;
  const alerts = households.filter((h) => h.alert).length;
  const soloHouseholds = households.filter((h) => h.members.length === 1).length;
  const coupleHouseholds = households.filter((h) => h.members.length > 1).length;
  const multiPetHouseholds = households.filter((h) => allPets.filter((p) => p.householdId === h.id).length > 1).length;

  const recentHouseholds = [...households].slice(0, 4);
  const recentShelters = [...shelters].slice(0, 4);

  const petsOf = (householdId) => allPets.filter((p) => p.householdId === householdId);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-ink/40">Panel de administración</p>
        <h1 className="text-2xl font-extrabold mt-1">Indicadores generales</h1>
        <p className="text-ink/55 mt-1">Vista global de refugios, hogares adoptantes y mascotas.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Stat value={households.length} label="Hogares adoptantes" bg="bg-[var(--color-forest)]" text="text-white" />
        <Stat value={shelters.length} label="Refugios totales" bg="bg-[var(--color-ink)]" text="text-white" />
        <Stat value={allPets.length} label="Mascotas en la plataforma" bg="bg-[var(--color-sand)]" text="text-[var(--color-ink)]" />
        <Stat value={alerts} label="Alertas activas" bg="bg-[var(--color-coral)]" text="text-[var(--color-ink-fixed)]" />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MiniStat value={soloHouseholds} label="Hogares individuales" />
        <MiniStat value={coupleHouseholds} label="Hogares en pareja" />
        <MiniStat value={multiPetHouseholds} label="Hogares con 2+ mascotas" />
        <MiniStat value={pendingShelters} label="Refugios pendientes" />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MiniStat value={activeHouseholds} label="Hogares activos" />
        <MiniStat value={suspendedHouseholds} label="Hogares suspendidos" />
        <MiniStat value={activeShelters} label="Refugios activos" />
        <MiniStat value={shelters.length - activeShelters - pendingShelters} label="Refugios suspendidos" />
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-bold">Últimos hogares</h3>
            <Link to="/admin/adoptantes" className="text-sm font-semibold text-[var(--color-coral-dark)]">Ver todos</Link>
          </div>
          <div className="space-y-2">
            {recentHouseholds.map((h) => (
              <Link
                key={h.id}
                to={`/admin/adoptantes/${h.id}`}
                className="flex items-center gap-3 bg-white rounded-2xl card-shadow px-4 py-3"
              >
                <span className="w-9 h-9 bg-[var(--color-sage)] blob-shape flex items-center justify-center text-sm shrink-0">
                  {h.members.length > 1 ? '👥' : '🐾'}
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block font-semibold text-sm truncate">{h.members.join(' y ')}</span>
                  <span className="block text-xs text-ink/45 truncate">
                    {petsOf(h.id).length} mascota{petsOf(h.id).length !== 1 ? 's' : ''}
                  </span>
                </span>
                <AdminBadge status={h.status} />
              </Link>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-bold">Últimos refugios</h3>
            <Link to="/admin/refugios" className="text-sm font-semibold text-[var(--color-coral-dark)]">Ver todos</Link>
          </div>
          <div className="space-y-2">
            {recentShelters.map((s) => {
              const shelterHouseholdCount = households.filter((h) => h.shelterId === s.id).length;
              return (
                <Link
                  key={s.id}
                  to={`/admin/refugios/${s.id}`}
                  className="flex items-center gap-3 bg-white rounded-2xl card-shadow px-4 py-3"
                >
                  <span className="w-9 h-9 bg-[var(--color-mustard-soft)] blob-shape-alt flex items-center justify-center text-sm shrink-0">🏠</span>
                  <span className="flex-1 min-w-0">
                    <span className="block font-semibold text-sm truncate">{s.name}</span>
                    <span className="block text-xs text-ink/45 truncate">{s.city} · {shelterHouseholdCount} hogares</span>
                  </span>
                  <AdminBadge status={s.status} />
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {isSuperAdmin && (
        <Link
          to="/admin/configuracion"
          className="block rounded-2xl bg-[var(--color-ink)] text-white px-5 py-4 text-sm font-semibold"
        >
          Ajustar parámetros de la plataforma →
        </Link>
      )}
    </div>
  );
}

function Stat({ value, label, bg, text }) {
  return (
    <div className={`rounded-2xl card-shadow px-3 py-4 text-center ${bg} ${text}`}>
      <p className="text-2xl font-extrabold">{value}</p>
      <p className="text-[11px] font-semibold mt-1 opacity-80 leading-tight">{label}</p>
    </div>
  );
}

function MiniStat({ value, label }) {
  return (
    <div className="rounded-2xl bg-white card-shadow px-3 py-3 text-center">
      <p className="text-xl font-extrabold text-[var(--color-ink)]">{value}</p>
      <p className="text-[11px] text-ink/50 mt-0.5 leading-tight">{label}</p>
    </div>
  );
}

export function AdminBadge({ status }) {
  const styles = {
    Activo: 'bg-[var(--color-sage)] text-[var(--color-forest-dark)]',
    'Al día': 'bg-[var(--color-sage)] text-[var(--color-forest-dark)]',
    'En adaptación': 'bg-[var(--color-mustard-soft)] text-[var(--color-ink-fixed)]',
    'Requiere seguimiento': 'bg-[var(--color-coral)] text-[var(--color-ink-fixed)]',
    Suspendido: 'bg-[var(--color-coral)] text-[var(--color-ink-fixed)]',
    'Pendiente de revisión': 'bg-[var(--color-mustard-soft)] text-[var(--color-ink-fixed)]',
  };
  return (
    <span className={`shrink-0 text-[11px] font-semibold px-2.5 py-1 rounded-full whitespace-nowrap ${styles[status] || 'bg-ink/10'}`}>
      {status}
    </span>
  );
}
