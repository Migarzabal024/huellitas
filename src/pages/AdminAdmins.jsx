import { useState } from 'react';
import { useApp } from '../data/store';

export default function AdminAdmins() {
  const { admins, currentAdmin, addAdmin, updateAdminRecord, toggleAdminStatus, removeAdmin } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', role: 'Moderador' });

  const update = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) return;
    addAdmin(form);
    setForm({ name: '', email: '', role: 'Moderador' });
    setShowForm(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-ink/40">Administración</p>
          <h1 className="text-2xl font-extrabold mt-1">Equipo de administración</h1>
          <p className="text-ink/55 mt-1">
            Super admin y moderadores de la plataforma. Solo el super admin puede ver y editar esta pantalla.
          </p>
        </div>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="btn-playful shrink-0 bg-[var(--color-forest)] text-white font-bold px-4 py-2.5 rounded-full text-sm"
        >
          + Invitar
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-3xl card-shadow p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Nombre" value={form.name} onChange={update('name')} />
            <Field label="Email" type="email" value={form.email} onChange={update('email')} />
          </div>
          <div>
            <label className="block text-sm font-semibold text-ink/70 mb-1.5">Rol</label>
            <select
              value={form.role}
              onChange={update('role')}
              className="w-full rounded-2xl border border-[var(--color-line)] bg-[var(--color-cream)] px-4 py-3 text-sm outline-none focus:border-[var(--color-forest)]"
            >
              <option>Moderador</option>
              <option>Super admin</option>
            </select>
          </div>
          <button type="submit" className="btn-playful bg-[var(--color-forest)] text-white font-bold px-5 py-2.5 rounded-full text-sm">
            Invitar
          </button>
        </form>
      )}

      <div className="space-y-2">
        {admins.map((a) => (
          <div key={a.id} className="flex items-center gap-3 bg-white rounded-2xl card-shadow px-4 py-3.5">
            <span className="w-10 h-10 bg-[var(--color-sage)] blob-shape flex items-center justify-center text-sm font-bold text-[var(--color-forest-dark)] shrink-0">
              {a.name.charAt(0)}
            </span>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm truncate">
                {a.name} {a.id === currentAdmin?.id && <span className="text-xs font-normal text-ink/40">(vos)</span>}
              </p>
              <p className="text-xs text-ink/50 truncate">{a.email}</p>
            </div>
            <RoleBadge role={a.role} />
            <StatusDot status={a.status} />
            {a.id !== currentAdmin?.id && (
              <div className="flex gap-2 shrink-0">
                <button
                  onClick={() => updateAdminRecord(a.id, { role: a.role === 'Super admin' ? 'Moderador' : 'Super admin' })}
                  className="text-xs font-bold text-[var(--color-forest)]"
                >
                  {a.role === 'Super admin' ? 'Bajar a moderador' : 'Ascender'}
                </button>
                <button onClick={() => toggleAdminStatus(a.id)} className="text-xs font-bold text-ink/50">
                  {a.status === 'Suspendido' ? 'Reactivar' : 'Suspender'}
                </button>
                <button onClick={() => removeAdmin(a.id)} className="text-xs font-bold text-ink/40 hover:text-[var(--color-coral-dark)]">
                  Eliminar
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function RoleBadge({ role }) {
  const isSuper = role === 'Super admin';
  return (
    <span
      className={`text-xs font-semibold px-2.5 py-1 rounded-full shrink-0 ${
        isSuper ? 'bg-[var(--color-coral)] text-[var(--color-ink-fixed)]' : 'bg-[var(--color-sand)] text-ink/70'
      }`}
    >
      {role}
    </span>
  );
}

function StatusDot({ status }) {
  const isActive = status !== 'Suspendido';
  return (
    <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${isActive ? 'bg-[var(--color-forest)]' : 'bg-ink/20'}`} title={status} />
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
