import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../data/store';

export default function RegistroAdoptante() {
  const { registerOwner, shelters } = useApp();
  const [form, setForm] = useState({
    name: '',
    partnerName: '',
    email: '',
    password: '',
    city: '',
    petName: '',
    petSpecies: 'Perro',
    shelterId: shelters[0]?.id || '',
  });
  const [adoptaEnPareja, setAdoptaEnPareja] = useState(false);
  const navigate = useNavigate();

  const update = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    registerOwner({ ...form, partnerName: adoptaEnPareja ? form.partnerName : '' });
    navigate('/cuestionario');
  };

  return (
    <div className="min-h-screen bg-[var(--color-cream)] flex items-center justify-center px-6 py-14 relative overflow-hidden">
      <div className="absolute -bottom-20 -left-16 w-64 h-64 bg-[var(--color-coral)]/15 blob-shape-alt" aria-hidden />
      <div className="w-full max-w-sm relative">
        <Link to="/bienvenida" className="text-sm font-semibold text-[var(--color-forest)] hover:underline">← Volver</Link>
        <p className="uppercase tracking-[0.2em] text-xs font-semibold text-[var(--color-coral-dark)] mt-5 mb-2">
          Cuenta de adoptante
        </p>
        <h1 className="text-3xl font-extrabold text-[var(--color-ink)]">Creá tu cuenta</h1>
        <p className="mt-2 text-ink/60">Así armamos tu calendario y te asignamos una mentora.</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <Field label="Tu nombre" value={form.name} onChange={update('name')} placeholder="Camila Suárez" />

          <label className="flex items-center gap-2 text-sm font-semibold text-ink/70">
            <input
              type="checkbox"
              checked={adoptaEnPareja}
              onChange={(e) => setAdoptaEnPareja(e.target.checked)}
              className="w-4 h-4 accent-[var(--color-forest)]"
            />
            Adoptamos en pareja
          </label>
          {adoptaEnPareja && (
            <Field
              label="Nombre de tu pareja"
              value={form.partnerName}
              onChange={update('partnerName')}
              placeholder="Nicolás Ibarra"
              required={false}
            />
          )}

          <Field label="Email" type="email" value={form.email} onChange={update('email')} placeholder="vos@email.com" />
          <Field label="Contraseña" type="password" value={form.password} onChange={update('password')} placeholder="••••••••" />
          <Field label="Ciudad" value={form.city} onChange={update('city')} placeholder="Buenos Aires" />

          <div>
            <label className="block text-sm font-semibold text-ink/70 mb-1.5">¿De qué refugio adoptaste?</label>
            <select
              value={form.shelterId}
              onChange={update('shelterId')}
              className="w-full rounded-2xl border border-[var(--color-line)] bg-white px-4 py-3 text-sm outline-none focus:border-[var(--color-forest)]"
            >
              {shelters.map((s) => (
                <option key={s.id} value={s.id}>{s.name} · {s.city}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Nombre de tu mascota" value={form.petName} onChange={update('petName')} placeholder="Lola" />
            <div>
              <label className="block text-sm font-semibold text-ink/70 mb-1.5">Especie</label>
              <select
                value={form.petSpecies}
                onChange={update('petSpecies')}
                className="w-full rounded-2xl border border-[var(--color-line)] bg-white px-4 py-3 text-sm outline-none focus:border-[var(--color-forest)]"
              >
                <option>Perro</option>
                <option>Gato</option>
                <option>Otro</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="btn-playful w-full bg-[var(--color-coral)] hover:bg-[var(--color-coral-dark)] text-[var(--color-ink)] font-bold px-6 py-3 rounded-full"
          >
            Crear mi cuenta
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-ink/55">
          ¿Ya tenés cuenta?{' '}
          <Link to="/ingresar" className="font-semibold text-[var(--color-forest)] hover:underline">
            Ingresá acá
          </Link>
        </p>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, placeholder, type = 'text', required = true }) {
  return (
    <div>
      <label className="block text-sm font-semibold text-ink/70 mb-1.5">{label}</label>
      <input
        type={type}
        required={required}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full rounded-2xl border border-[var(--color-line)] bg-white px-4 py-3 text-sm outline-none focus:border-[var(--color-forest)]"
      />
    </div>
  );
}
