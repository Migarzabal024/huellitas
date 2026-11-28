import { Link } from 'react-router-dom';
import { useApp } from '../data/store';

export default function AdminHome() {
  const { adopters, shelters, families } = useApp();

  const activeAdopters = adopters.filter((a) => a.status === 'Activo').length;
  const suspendedAdopters = adopters.filter((a) => a.status === 'Suspendido').length;
  const activeShelters = shelters.filter((s) => s.status === 'Activo').length;
  const pendingShelters = shelters.filter((s) => s.status === 'Pendiente de revisión').length;
  const totalFamiliesTracked = shelters.reduce((sum, s) => sum + s.families, 0);
  const alerts = families.filter((f) => f.alert).length;

  const recentAdopters = [...adopters].slice(0, 4);
  const recentShelters = [...shelters].slice(0, 4);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-ink/40">Panel de administración</p>
        <h1 className="text-2xl font-extrabold mt-1">Indicadores generales</h1>
        <p className="text-ink/55 mt-1">Vista global de todas las cuentas de Huellitas.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Stat value={adopters.length} label="Adoptantes totales" bg="bg-[var(--color-forest)]" text="text-white" />
        <Stat value={shelters.length} label="Refugios totales" bg="bg-[var(--color-ink)]" text="text-white" />
        <Stat value={totalFamiliesTracked} label="Familias en seguimiento" bg="bg-[var(--color-sand)]" text="text-[var(--color-ink)]" />
        <Stat value={alerts} label="Alertas activas" bg="bg-[var(--color-coral)]" text="text-[var(--color-ink)]" />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MiniStat value={activeAdopters} label="Adoptantes activos" />
        <MiniStat value={suspendedAdopters} label="Adoptantes suspendidos" />
        <MiniStat value={activeShelters} label="Refugios activos" />
        <MiniStat value={pendingShelters} label="Refugios pendientes" />
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-bold">Últimos adoptantes</h3>
            <Link to="/admin/adoptantes" className="text-sm font-semibold text-[var(--color-coral-dark)]">Ver todos</Link>
          </div>
          <div className="space-y-2">
            {recentAdopters.map((a) => (
              <Link
                key={a.id}
                to={`/admin/adoptantes/${a.id}`}
                className="flex items-center gap-3 bg-white rounded-2xl card-shadow px-4 py-3"
              >
                <span className="w-9 h-9 bg-[var(--color-sage)] blob-shape flex items-center justify-center text-sm shrink-0">🐾</span>
                <span className="flex-1 min-w-0">
                  <span className="block font-semibold text-sm truncate">{a.name}</span>
                  <span className="block text-xs text-ink/45 truncate">{a.email}</span>
                </span>
                <AdminBadge status={a.status} />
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
            {recentShelters.map((s) => (
              <Link
                key={s.id}
                to={`/admin/refugios/${s.id}`}
                className="flex items-center gap-3 bg-white rounded-2xl card-shadow px-4 py-3"
              >
                <span className="w-9 h-9 bg-[var(--color-mustard-soft)] blob-shape-alt flex items-center justify-center text-sm shrink-0">🏠</span>
                <span className="flex-1 min-w-0">
                  <span className="block font-semibold text-sm truncate">{s.name}</span>
                  <span className="block text-xs text-ink/45 truncate">{s.city} · {s.families} familias</span>
                </span>
                <AdminBadge status={s.status} />
              </Link>
            ))}
          </div>
        </div>
      </div>

      <Link
        to="/admin/configuracion"
        className="block rounded-2xl bg-[var(--color-ink)] text-white px-5 py-4 text-sm font-semibold"
      >
        Ajustar parámetros de la plataforma →
      </Link>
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
    Suspendido: 'bg-[var(--color-coral)] text-[var(--color-ink)]',
    'Pendiente de revisión': 'bg-[var(--color-mustard-soft)] text-[var(--color-ink)]',
  };
  return (
    <span className={`shrink-0 text-[11px] font-semibold px-2.5 py-1 rounded-full whitespace-nowrap ${styles[status] || 'bg-ink/10'}`}>
      {status}
    </span>
  );
}
