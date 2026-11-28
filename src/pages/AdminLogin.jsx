import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../data/store';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { loginAdmin, backendEnabled } = useApp();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await loginAdmin(email, password);
      navigate('/admin/inicio');
    } catch (err) {
      setError(err.message || 'No pudimos iniciar sesión. Revisá tus datos.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--color-ink)] flex items-center justify-center px-6 py-14 relative overflow-hidden">
      <div className="absolute -top-20 -left-16 w-64 h-64 bg-[var(--color-forest)]/50 blob-shape" aria-hidden />
      <div className="absolute -bottom-24 -right-20 w-72 h-72 bg-[var(--color-coral)]/15 blob-shape-alt" aria-hidden />
      <div className="w-full max-w-sm relative">
        <Link to="/" className="text-sm font-semibold text-white/60 hover:text-white">← Volver</Link>

        <div className="w-14 h-14 mt-6 mb-4 bg-[var(--color-coral)] text-[var(--color-ink-fixed)] blob-shape flex items-center justify-center text-xl font-extrabold">
          A
        </div>
        <p className="uppercase tracking-[0.2em] text-xs font-semibold text-[var(--color-coral)] mb-2">
          Acceso restringido
        </p>
        <h1 className="text-3xl font-extrabold text-white">Panel de administración</h1>
        <p className="mt-2 text-white/60">Gestión interna de Huellitas. Uso exclusivo del equipo.</p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-white/70 mb-1.5">Email corporativo</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@huellitas.app"
              className="w-full rounded-2xl border border-white/15 bg-white/10 text-white placeholder:text-white/30 px-4 py-3 text-sm outline-none focus:border-[var(--color-coral)]"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-white/70 mb-1.5">Contraseña</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-2xl border border-white/15 bg-white/10 text-white placeholder:text-white/30 px-4 py-3 text-sm outline-none focus:border-[var(--color-coral)]"
            />
          </div>
          {error && <p className="text-sm font-semibold text-[var(--color-coral)]">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="btn-playful w-full bg-[var(--color-coral)] hover:bg-[var(--color-coral-dark)] text-[var(--color-ink-fixed)] font-bold px-6 py-3 rounded-full disabled:opacity-60"
          >
            {submitting ? 'Ingresando…' : 'Ingresar como admin'}
          </button>
        </form>

        <p className="mt-5 text-xs text-white/40 leading-relaxed">
          {backendEnabled
            ? 'Ingresá con el email y la contraseña de una cuenta de admin ya creada en la base.'
            : (<>Demo: <span className="text-white/60">admin@huellitas.app</span> (Super admin) o{' '}
              <span className="text-white/60">moderador@huellitas.app</span> (Moderador), cualquier contraseña.</>)}
        </p>
      </div>
    </div>
  );
}
