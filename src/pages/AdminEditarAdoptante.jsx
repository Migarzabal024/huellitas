import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useApp } from '../data/store';

export default function AdminEditarAdoptante() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { adopters, updateAdopter, toggleAdopterStatus, removeAdopter } = useApp();
  const adopter = adopters.find((a) => a.id === id);

  const [form, setForm] = useState(
    adopter || { name: '', email: '', pet: '', city: '' }
  );
  const [saved, setSaved] = useState(false);

  if (!adopter) {
    return (
      <div className="space-y-4">
        <Link to="/admin/adoptantes" className="text-sm font-semibold text-[var(--color-forest)]">← Volver</Link>
        <p className="text-ink/50">No encontramos esa cuenta de adoptante.</p>
      </div>
    );
  }

  const update = (key) => (e) => {
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
    setSaved(false);
  };

  const handleSave = (e) => {
    e.preventDefault();
    updateAdopter(id, form);
    setSaved(true);
  };

  const handleDelete = () => {
    removeAdopter(id);
    navigate('/admin/adoptantes');
  };

  return (
    <div className="space-y-6">
      <Link to="/admin/adoptantes" className="text-sm font-semibold text-[var(--color-forest)] hover:underline">← Volver a adoptantes</Link>

      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-ink/40">Editar cuenta</p>
        <h1 className="text-2xl font-extrabold mt-1">{adopter.name}</h1>
        <p className="text-ink/55 mt-1">Alta: {adopter.joined}</p>
      </div>

      <form onSubmit={handleSave} className="bg-white rounded-3xl card-shadow p-5 space-y-4">
        <Field label="Nombre" value={form.name} onChange={update('name')} />
        <Field label="Email" type="email" value={form.email} onChange={update('email')} />
        <Field label="Mascota" value={form.pet} onChange={update('pet')} />
        <Field label="Ciudad" value={form.city} onChange={update('city')} />

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="submit"
            className="btn-playful bg-[var(--color-forest)] text-white font-bold px-5 py-2.5 rounded-full text-sm"
          >
            Guardar cambios
          </button>
          <button
            type="button"
            onClick={() => toggleAdopterStatus(id)}
            className="btn-playful bg-[var(--color-coral)] text-[var(--color-ink)] font-bold px-5 py-2.5 rounded-full text-sm"
          >
            {adopter.status === 'Activo' ? 'Suspender cuenta' : 'Reactivar cuenta'}
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className="text-sm font-semibold text-ink/40 hover:text-[var(--color-coral-dark)] px-3"
          >
            Eliminar cuenta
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
