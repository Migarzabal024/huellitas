import { useApp } from '../data/store';

const options = [
  {
    key: 'requireShelterVerification',
    title: 'Verificación obligatoria de refugios',
    text: 'Los refugios nuevos quedan "Pendiente de revisión" hasta que un admin los apruebe.',
  },
  {
    key: 'autoAlerts',
    title: 'Alertas automáticas de adaptación',
    text: 'Marca automáticamente a una familia como "Requiere seguimiento" si no completa tareas.',
  },
  {
    key: 'allowNewSignups',
    title: 'Permitir nuevos registros',
    text: 'Habilita el alta de nuevas cuentas de adoptantes y refugios desde la app.',
  },
  {
    key: 'maintenanceMode',
    title: 'Modo mantenimiento',
    text: 'Muestra un aviso a los usuarios y restringe el uso de la app temporalmente.',
  },
];

export default function AdminConfiguracion() {
  const { settings, toggleSetting } = useApp();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-ink/40">Administración</p>
        <h1 className="text-2xl font-extrabold mt-1">Parámetros de la plataforma</h1>
        <p className="text-ink/55 mt-1">Configuración global que afecta a todos los usuarios.</p>
      </div>

      <div className="space-y-3">
        {options.map((opt) => (
          <div key={opt.key} className="flex items-center gap-4 bg-white rounded-2xl card-shadow px-5 py-4">
            <div className="flex-1">
              <p className="font-semibold text-[var(--color-ink)]">{opt.title}</p>
              <p className="text-sm text-ink/55 mt-0.5">{opt.text}</p>
            </div>
            <Toggle checked={settings[opt.key]} onChange={() => toggleSetting(opt.key)} />
          </div>
        ))}
      </div>

      {settings.maintenanceMode && (
        <div className="rounded-2xl bg-[var(--color-coral)] text-[var(--color-ink-fixed)] px-5 py-4 text-sm font-semibold">
          ⚠️ Modo mantenimiento activo: los adoptantes y refugios verán un aviso al ingresar.
        </div>
      )}
    </div>
  );
}

function Toggle({ checked, onChange }) {
  return (
    <button
      type="button"
      onClick={onChange}
      aria-pressed={checked}
      className={`relative w-12 h-7 rounded-full shrink-0 transition-colors ${
        checked ? 'bg-[var(--color-forest)]' : 'bg-ink/15'
      }`}
    >
      <span
        className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white shadow transition-transform ${
          checked ? 'translate-x-5' : ''
        }`}
      />
    </button>
  );
}
