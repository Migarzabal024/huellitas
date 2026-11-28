import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../data/store';

export default function Login() {
  const [selectedRole, setSelectedRole] = useState('adoptante');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { loginOwner, loginShelter } = useApp();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (selectedRole === 'adoptante') {
        await loginOwner(email, password);
        navigate('/inicio');
      } else {
        await loginShelter(email, password);
        navigate('/refugio/inicio');
      }
    } catch (err) {
      setError(err.message || 'No pudimos iniciar sesión. Revisá tus datos.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--color-cream)] flex items-center justify-center px-6 py-14 relative overflow-hidden">
      <div className="absolute -top-20 -right-16 w-64 h-64 bg-[var(--color-sky)]/20 blob-shape" aria-hidden />
      <div className="w-full max-w-sm relative">
        <Link to="/" className="text-sm font-semibold text-[var(--color-forest)] hover:underline">← Volver</Link>
        <h1 className="text-3xl font-extrabold mt-5 text-[var(--color-ink)]">Ingresar</h1>
        <p className="mt-2 text-ink/60">Elegí tu perfil y entrá a tu cuenta.</p>

        <div className="mt-6 inline-flex bg-white rounded-full card-shadow p-1 border border-[var(--color-line)]">
          <button
            type="button"
            onClick={() => setSelectedRole('adoptante')}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
              selectedRole === 'adoptante' ? 'bg-[var(--color-forest)] text-white' : 'text-ink/55'
            }`}
          >
            Adoptante
          </button>
          <button
            type="button"
            onClick={() => setSelectedRole('refugio')}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
              selectedRole === 'refugio' ? 'bg-[var(--color-forest)] text-white' : 'text-ink/55'
            }`}
          >
            Refugio
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-ink/70 mb-1.5">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="vos@email.com"
              className="w-full rounded-2xl border border-[var(--color-line)] bg-white px-4 py-3 text-sm outline-none focus:border-[var(--color-forest)]"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-ink/70 mb-1.5">Contraseña</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-2xl border border-[var(--color-line)] bg-white px-4 py-3 text-sm outline-none focus:border-[var(--color-forest)]"
            />
          </div>
          {error && <p className="text-sm font-semibold text-[var(--color-coral-dark)]">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="btn-playful w-full bg-[var(--color-coral)] hover:bg-[var(--color-coral-dark)] text-[var(--color-ink-fixed)] font-bold px-6 py-3 rounded-full disabled:opacity-60"
          >
            {submitting ? 'Ingresando…' : 'Ingresar'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-ink/55">
          ¿No tenés cuenta?{' '}
          <Link
            to={selectedRole === 'adoptante' ? '/bienvenida' : '/registro/refugio'}
            className="font-semibold text-[var(--color-forest)] hover:underline"
          >
            Creá una acá
          </Link>
        </p>
      </div>
    </div>
  );
}
