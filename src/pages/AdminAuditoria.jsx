import { useApp } from '../data/store';

export default function AdminAuditoria() {
  const { auditLog } = useApp();

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-ink/40">Administración</p>
        <h1 className="text-2xl font-extrabold mt-1">Historial de auditoría</h1>
        <p className="text-ink/55 mt-1">
          Quién hizo qué acción administrativa y cuándo: ediciones, suspensiones, aprobaciones y eliminaciones.
        </p>
      </div>

      <div className="space-y-2">
        {auditLog.map((entry) => (
          <div key={entry.id} className="flex items-start gap-3 bg-white rounded-2xl card-shadow px-4 py-3.5">
            <span className="w-9 h-9 bg-[var(--color-sand)] blob-shape flex items-center justify-center text-sm shrink-0 mt-0.5">
              📋
            </span>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm">{entry.action}</p>
              <p className="text-xs text-ink/55 truncate">{entry.target}</p>
              <p className="text-xs text-ink/40 mt-1">
                {entry.adminName} · <span className="font-semibold">{entry.adminRole}</span> · {entry.time}
              </p>
            </div>
          </div>
        ))}
        {auditLog.length === 0 && (
          <p className="text-center text-ink/40 text-sm py-10">
            Todavía no hay acciones registradas en esta sesión. Editá, suspendé o aprobá algo desde Adoptantes o Refugios y va a aparecer acá.
          </p>
        )}
      </div>
    </div>
  );
}
