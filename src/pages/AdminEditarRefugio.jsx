import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useApp } from '../data/store';

export default function AdminEditarRefugio() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { shelters, households, allPets, updateShelterRecord, toggleShelterStatus, approveShelter, removeShelter, isSuperAdmin } = useApp();
  const record = shelters.find((s) => s.id === id);
  const shelterHouseholds = households.filter((h) => h.shelterId === id);
  const shelterPets = allPets.filter((p) => shelterHouseholds.some((h) => h.id === p.householdId));

  const [form, setForm] = useState(record || { name: '', email: '', city: '' });
  const [saved, setSaved] = useState(false);

  if (!record) {
    return (
      <div className="space-y-4">
        <Link to="/admin/refugios" className="text-sm font-semibold text-[var(--color-forest)]">← Volver</Link>
        <p className="text-ink/50">No encontramos ese refugio.</p>
      </div>
    );
  }

  const update = (key) => (e) => {
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
    setSaved(false);
  };

  const handleSave = (e) => {
    e.preventDefault();
    updateShelterRecord(id, form);
    setSaved(true);
  };

  const handleDelete = () => {
    removeShelter(id);
    navigate('/admin/refugios');
  };

  return (
    <div className="space-y-6">
      <Link to="/admin/refugios" className="text-sm font-semibold text-[var(--color-forest)] hover:underline">← Volver a refugios</Link>

      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-ink/40">Editar organización</p>
        <h1 className="text-2xl font-extrabold mt-1">{record.name}</h1>
        <p className="text-ink/55 mt-1">Alta: {record.joined}</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <InfoCard value={shelterHouseholds.length} label="Hogares adoptantes" />
        <InfoCard value={shelterPets.length} label="Mascotas acompañadas" />
      </div>

      <form onSubmit={handleSave} className="bg-white rounded-3xl card-shadow p-5 space-y-4">
        <Field label="Nombre del refugio" value={form.name} onChange={update('name')} />
        <Field label="Email de contacto" type="email" value={form.email} onChange={update('email')} />
        <Field label="Ciudad" value={form.city} onChange={update('city')} />

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="submit"
            className="btn-playful bg-[var(--color-forest)] text-white font-bold px-5 py-2.5 rounded-full text-sm"
          >
            Guardar cambios
          </button>
          {record.status === 'Pendiente de revisión' && (
            <button
              type="button"
              onClick={() => approveShelter(id)}
              className="btn-playful bg-[var(--color-sage)] text-[var(--color-forest-dark)] font-bold px-5 py-2.5 rounded-full text-sm"
            >
              Aprobar refugio
            </button>
          )}
          <button
            type="button"
            onClick={() => toggleShelterStatus(id)}
            className="btn-playful bg-[var(--color-coral)] text-[var(--color-ink-fixed)] font-bold px-5 py-2.5 rounded-full text-sm"
          >
            {record.status === 'Activo' ? 'Suspender refugio' : 'Reactivar refugio'}
          </button>
          {isSuperAdmin ? (
            <button
              type="button"
              onClick={handleDelete}
              className="text-sm font-semibold text-ink/40 hover:text-[var(--color-coral-dark)] px-3"
            >
              Eliminar refugio (y sus hogares)
            </button>
          ) : (
            <p className="text-xs text-ink/35 px-3 self-center">Eliminar es solo para super admin</p>
          )}
        </div>
        {saved && <p className="text-sm font-semibold text-[var(--color-forest)]">Cambios guardados ✓</p>}
      </form>

      <div>
        <p className="text-sm font-bold mb-2">Hogares de este refugio ({shelterHouseholds.length})</p>
        <div className="space-y-2">
          {shelterHouseholds.map((h) => {
            const hPets = allPets.filter((p) => p.householdId === h.id);
            return (
              <div key={h.id} className="flex items-center gap-3 bg-white rounded-2xl card-shadow px-4 py-3">
                <span className="w-9 h-9 bg-[var(--color-sage)] blob-shape flex items-center justify-center text-sm shrink-0">
                  {h.members.length > 1 ? '👥' : '🐾'}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm">{h.members.join(' y ')}</p>
                  <p className="text-xs text-ink/50">{hPets.length} mascota{hPets.length !== 1 ? 's' : ''} · {h.status}</p>
                </div>
              </div>
            );
          })}
          {shelterHouseholds.length === 0 && <p className="text-sm text-ink/40">Sin hogares cargados.</p>}
        </div>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, type = 'text' }) {
  return (
    <div>
      <label className="block text-sm font-semibold text-ink/70 mb-1.5">{label}</label>
      <input
        type={type}
        value={value}
        onChange={onChange}
        className="w-full rounded-2xl border border-[var(--color-line)] bg-[var(--color-cream)] px-4 py-3 text-sm outline-none focus:border-[var(--color-forest)]"
      />
    </div>
  );
}

function InfoCard({ value, label }) {
  return (
    <div className="rounded-2xl bg-[var(--color-sand)]/60 px-4 py-4 text-center">
      <p className="text-2xl font-extrabold text-[var(--color-ink)]">{value}</p>
      <p className="text-xs text-ink/55 mt-1">{label}</p>
    </div>
  );
}
