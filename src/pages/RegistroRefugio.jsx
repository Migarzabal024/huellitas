import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../data/store';

export default function RegistroRefugio() {
  const [form, setForm] = useState({ name: '', email: '', city: '', password: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const { registerShelter } = useApp();
  const navigate = useNavigate();

  const update = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await registerShelter(form);
      navigate('/refugio/inicio');
    } catch (err) {
      setError(err.message || 'No pudimos crear la cuenta. Probá de nuevo.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--color-cream)] flex items-center justify-center px-6 py-14 relative overflow-hidden">
      <div className="absolute -top-20 -right-16 w-64 h-64 bg-[var(--color-mustard-soft)]/60 blob-shape" aria-hidden />
      <div className="w-full max-w-sm relative">
        <Link to="/" className="text-sm font-semibold text-[var(--color-forest)] hover:underline">← Volver</Link>
        <p className="uppercase tracking-[0.2em] text-xs font-semibold text-[var(--color-coral-dark)] mt-5 mb-2">
          Cuenta de refugio
        </p>
        <h1 className="text-3xl font-extrabold text-[var(--color-ink)]">Registrá tu organización</h1>
        <p className="mt-2 text-ink/60">Vas a poder seguir a cada familia que adoptó con ustedes.</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <Field label="Nombre del refugio" value={form.name} onChange={update('name')} placeholder="Refugio Patitas Felices" />
          <Field label="Email de contacto" type="email" value={form.email} onChange={update('email')} placeholder="contacto@refugio.org" />
          <Field label="Ciudad" value={form.city} onChange={update('city')} placeholder="Buenos Aires" />
          <Field label="Contraseña" type="password" value={form.password} onChange={update('password')} placeholder="••••••••" />

          {error && <p className="text-sm font-semibold text-[var(--color-coral-dark)]">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="btn-playful w-full bg-[var(--color-forest)] text-white font-bold px-6 py-3 rounded-full disabled:opacity-60"
          >
            {submitting ? 'Creando cuenta…' : 'Crear cuenta de refugio'}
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

function Field({ label, value, onChange, placeholder, type = 'text' }) {
  return (
    <div>
      <label className="block text-sm font-semibold text-ink/70 mb-1.5">{label}</label>
      <input
        type={type}
        required
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full rounded-2xl border border-[var(--color-line)] bg-white px-4 py-3 text-sm outline-none focus:border-[var(--color-forest)]"
      />
    </div>
  );
}
