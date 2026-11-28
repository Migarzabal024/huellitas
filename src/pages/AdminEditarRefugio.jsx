import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useApp } from '../data/store';

export default function AdminEditarRefugio() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { shelters, updateShelterRecord, toggleShelterStatus, approveShelter, removeShelter } = useApp();
  const record = shelters.find((s) => s.id === id);

  const [form, setForm] = useState(
    record || { name: '', email: '', city: '', families: 0 }
  );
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
    const value = key === 'families' ? Number(e.target.value) : e.target.value;
    setForm((prev) => ({ ...prev, [key]: value }));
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

      <form onSubmit={handleSave} className="bg-white rounded-3xl card-shadow p-5 space-y-4">
        <Field label="Nombre del refugio" value={form.name} onChange={update('name')} />
        <Field label="Email de contacto" type="email" value={form.email} onChange={update('email')} />
        <Field label="Ciudad" value={form.city} onChange={update('city')} />
        <Field label="Familias acompañadas" type="number" value={form.families} onChange={update('families')} />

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
            className="btn-playful bg-[var(--color-coral)] text-[var(--color-ink)] font-bold px-5 py-2.5 rounded-full text-sm"
          >
            {record.status === 'Activo' ? 'Suspender refugio' : 'Reactivar refugio'}
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className="text-sm font-semibold text-ink/40 hover:text-[var(--color-coral-dark)] px-3"
          >
            Eliminar refugio
          </button>
        </div>
        {saved && <p className="text-sm font-semibold text-[var(--color-forest)]">Cambios guardados ✓</p>}
      </form>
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
