import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../data/store';
import { ThemeToggle } from '../components/AppShell';

export default function Entrada() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useApp();
  return (
    <div className="min-h-screen bg-[var(--color-cream)] flex flex-col relative overflow-hidden">
      <div className="absolute top-4 right-4 z-10">
        <ThemeToggle theme={theme} onToggle={toggleTheme} compact />
      </div>
      <div className="absolute -top-24 -left-20 w-72 h-72 bg-[var(--color-sky)]/25 blob-shape" aria-hidden />
      <div className="absolute -bottom-28 -right-24 w-80 h-80 bg-[var(--color-coral)]/15 blob-shape-alt" aria-hidden />

      <div className="flex-1 flex flex-col items-center justify-center px-6 py-16 relative text-center">
        <div className="w-16 h-16 mb-6 bg-[var(--color-forest)] text-[var(--color-mustard-soft)] blob-shape flex items-center justify-center text-2xl font-extrabold">
          H
        </div>
        <p className="uppercase tracking-[0.2em] text-xs font-semibold text-[var(--color-coral-dark)] mb-3">
          Bienvenido a Huellitas
        </p>
        <h1 className="text-3xl md:text-4xl font-extrabold max-w-sm text-[var(--color-ink)]">
          ¿Quién sos vos?
        </h1>
        <p className="mt-3 text-ink/60 max-w-sm">
          Elegí tu perfil para empezar. Podés crear una cuenta nueva en segundos.
        </p>

        <div className="mt-10 w-full max-w-sm space-y-4 text-left">
          <button
            onClick={() => navigate('/bienvenida')}
            className="btn-playful w-full flex items-center gap-4 bg-white card-shadow rounded-3xl px-5 py-5 border border-[var(--color-line)]"
          >
            <span className="w-12 h-12 shrink-0 bg-[var(--color-sage)] blob-shape flex items-center justify-center text-2xl">🐾</span>
            <span className="flex-1">
              <span className="block font-bold text-[var(--color-ink)]">Soy adoptante</span>
              <span className="block text-sm text-ink/55">Tengo una mascota adoptada y quiero acompañarla</span>
            </span>
            <span className="text-[var(--color-forest)] text-lg">→</span>
          </button>

          <button
            onClick={() => navigate('/registro/refugio')}
            className="btn-playful w-full flex items-center gap-4 bg-white card-shadow rounded-3xl px-5 py-5 border border-[var(--color-line)]"
          >
            <span className="w-12 h-12 shrink-0 bg-[var(--color-mustard-soft)] blob-shape-alt flex items-center justify-center text-2xl">🏠</span>
            <span className="flex-1">
              <span className="block font-bold text-[var(--color-ink)]">Soy un refugio o centro de adopción</span>
              <span className="block text-sm text-ink/55">Quiero acompañar a las familias que adoptaron con nosotros</span>
            </span>
            <span className="text-[var(--color-forest)] text-lg">→</span>
          </button>
        </div>

        <div className="mt-8 flex flex-col items-center gap-2 text-sm">
          <Link to="/ingresar" className="font-semibold text-[var(--color-forest)] hover:underline">
            Ya tengo una cuenta · Ingresar
          </Link>
          <Link to="/como-funciona" className="text-ink/50 hover:text-[var(--color-forest)]">
            ¿Cómo funciona Huellitas? →
          </Link>
        </div>

        <Link to="/admin/ingresar" className="mt-10 text-xs text-ink/30 hover:text-ink/50">
          Acceso administrador
        </Link>
      </div>
    </div>
  );
}
