import { useState } from 'react';
import { useApp } from '../data/store';

// Campanita de notificaciones, reutilizada en el panel de adoptante (tareas
// de cuidado próximas/vencidas) y en el de refugio (hogares con alerta).
// Además deja pedir permiso para notificaciones nativas del navegador.
export function NotificationBell({ items, emptyLabel }) {
  const { notifPermission, requestNotifPermission } = useApp();
  const [open, setOpen] = useState(false);
  const count = items.length;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Notificaciones"
        className="relative w-9 h-9 rounded-full border border-[var(--color-line)] bg-[var(--color-sand)]/50 text-ink/70 flex items-center justify-center"
      >
        <BellIcon className="w-4 h-4" />
        {count > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[var(--color-coral)] text-[var(--color-ink-fixed)] text-[10px] font-bold flex items-center justify-center">
            {count}
          </span>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />
          <div className="absolute left-0 mt-2 w-72 max-w-[85vw] bg-white rounded-2xl card-shadow border border-[var(--color-line)] p-3 z-40">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink/40 px-1 mb-2">Notificaciones</p>
            <div className="max-h-64 overflow-y-auto space-y-2">
              {items.length === 0 && <p className="text-sm text-ink/40 text-center py-4">{emptyLabel}</p>}
              {items.map((n) => (
                <div key={n.id} className="rounded-xl bg-[var(--color-cream)]/60 px-3 py-2">
                  <p className="text-sm font-semibold">{n.title}</p>
                  <p className="text-xs text-ink/50">{n.detail}</p>
                </div>
              ))}
            </div>
            {notifPermission !== 'granted' && notifPermission !== 'unsupported' && (
              <button
                type="button"
                onClick={requestNotifPermission}
                className="mt-3 w-full text-xs font-semibold text-[var(--color-forest)] hover:underline"
              >
                Activar notificaciones del navegador
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function BellIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M6 10.5a6 6 0 1 1 12 0v4l1.5 3h-15l1.5-3v-4Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M10 20a2 2 0 0 0 4 0" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
