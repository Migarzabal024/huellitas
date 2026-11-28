import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useApp } from '../data/store';

const statusOptions = ['En adaptación', 'Al día', 'Requiere seguimiento', 'Suspendido'];

export default function AdminEditarAdoptante() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { households, allPets, shelters, updateHousehold, removeHousehold, isSuperAdmin } = useApp();
  const household = households.find((h) => h.id === id);
  const petsOfHousehold = allPets.filter((p) => p.householdId === id);

  const [form, setForm] = useState(
    household
      ? {
          member1: household.members[0] || '',
          member2: household.members[1] || '',
          email: household.email,
          city: household.city,
          shelterId: household.shelterId,
          status: household.status,
          alert: household.alert,
        }
      : { member1: '', member2: '', email: '', city: '', shelterId: '', status: 'En adaptación', alert: false }
  );
  const [saved, setSaved] = useState(false);

  if (!household) {
    return (
      <div className="space-y-4">
        <Link to="/admin/adoptantes" className="text-sm font-semibold text-[var(--color-forest)]">← Volver</Link>
        <p className="text-ink/50">No encontramos ese hogar adoptante.</p>
      </div>
    );
  }

  const update = (key) => (e) => {
    const value = key === 'alert' ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  };

  const handleSave = (e) => {
    e.preventDefault();
    updateHousehold(id, {
      members: [form.member1, form.member2].filter(Boolean),
      email: form.email,
      city: form.city,
      shelterId: form.shelterId,
      status: form.status,
      alert: form.alert,
    });
    setSaved(true);
  };

  const handleDelete = () => {
    removeHousehold(id);
    navigate('/admin/adoptantes');
  };

  return (
    <div className="space-y-6">
      <Link to="/admin/adoptantes" className="text-sm font-semibold text-[var(--color-forest)] hover:underline">← Volver a hogares</Link>

      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-ink/40">Editar hogar adoptante</p>
        <h1 className="text-2xl font-extrabold mt-1">{household.members.join(' y ')}</h1>
        <p className="text-ink/55 mt-1">Alta: {household.joined}</p>
      </div>

      <form onSubmit={handleSave} className="bg-white rounded-3xl card-shadow p-5 space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Integrante 1" value={form.member1} onChange={update('member1')} />
          <Field label="Integrante 2 (pareja, opcional)" value={form.member2} onChange={update('member2')} />
        </div>
        <Field label="Email" type="email" value={form.email} onChange={update('email')} />
        <Field label="Ciudad" value={form.city} onChange={update('city')} />

        <div>
          <label className="block text-sm font-semibold text-ink/70 mb-1.5">Refugio de adopción</label>
          <select
            value={form.shelterId}
            onChange={update('shelterId')}
            className="w-full rounded-2xl border border-[var(--color-line)] bg-[var(--color-cream)] px-4 py-3 text-sm outline-none focus:border-[var(--color-forest)]"
          >
            {shelters.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-ink/70 mb-1.5">Estado de adaptación</label>
          <select
            value={form.status}
            onChange={update('status')}
            className="w-full rounded-2xl border border-[var(--color-line)] bg-[var(--color-cream)] px-4 py-3 text-sm outline-none focus:border-[var(--color-forest)]"
          >
            {statusOptions.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>

        <label className="flex items-center gap-2 text-sm font-semibold text-ink/70">
          <input type="checkbox" checked={form.alert} onChange={update('alert')} className="w-4 h-4 accent-[var(--color-coral)]" />
          Marcar con alerta para el refugio
        </label>

        <div className="flex flex-wrap gap-3 pt-2">
          <button type="submit" className="btn-playful bg-[var(--color-forest)] text-white font-bold px-5 py-2.5 rounded-full text-sm">
            Guardar cambios
          </button>
          {isSuperAdmin ? (
            <button
              type="button"
              onClick={handleDelete}
              className="text-sm font-semibold text-ink/40 hover:text-[var(--color-coral-dark)] px-3"
            >
              Eliminar hogar (y sus mascotas)
            </button>
          ) : (
            <p className="text-xs text-ink/35 px-3 self-center">Eliminar es solo para super admin</p>
          )}
        </div>
        {saved && <p className="text-sm font-semibold text-[var(--color-forest)]">Cambios guardados ✓</p>}
      </form>

      <div>
        <p className="text-sm font-bold mb-2">Mascotas de este hogar ({petsOfHousehold.length})</p>
        <div className="space-y-2">
          {petsOfHousehold.map((p) => (
            <div key={p.id} className="flex items-center gap-3 bg-white rounded-2xl card-shadow px-4 py-3">
              <span className="w-9 h-9 bg-[var(--color-sand)] blob-shape-alt flex items-center justify-center text-sm shrink-0">
                {p.species === 'Gato' ? '🐱' : '🐕'}
              </span>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm">{p.name}</p>
                <p className="text-xs text-ink/50">{p.breed} · {p.sex} · {p.age}</p>
              </div>
            </div>
          ))}
          {petsOfHousehold.length === 0 && <p className="text-sm text-ink/40">Sin mascotas cargadas.</p>}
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
