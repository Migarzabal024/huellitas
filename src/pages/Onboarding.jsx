import { useNavigate } from 'react-router-dom';

export default function Onboarding() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-[var(--color-forest)] flex flex-col">
      <div className="flex-1 flex flex-col items-center justify-center text-center px-6 py-16 text-white">
        <PawMark className="w-16 h-16 mb-8 opacity-90" />
        <p className="uppercase tracking-[0.2em] text-xs font-semibold text-[var(--color-sand)] mb-4">
          Todo empieza acá
        </p>
        <h1 className="text-4xl md:text-5xl font-extrabold leading-tight max-w-md">
          Los primeros meses, acompañados.
        </h1>
        <p className="mt-5 text-white/70 max-w-sm">
          Organizamos los cuidados de tu mascota y te conectamos con personas listas para ayudarte.
        </p>
      </div>
      <div className="px-6 pb-10 flex items-center justify-between max-w-sm mx-auto w-full">
        <div className="flex gap-1.5">
          <span className="w-6 h-1.5 rounded-full bg-[var(--color-coral)]" />
          <span className="w-1.5 h-1.5 rounded-full bg-white/30" />
        </div>
        <button
          onClick={() => navigate('/cuestionario')}
          className="inline-flex items-center gap-2 bg-[var(--color-coral)] hover:bg-[var(--color-coral-dark)] text-white font-semibold px-6 py-3 rounded-full transition-colors"
        >
          Empezar
          <span aria-hidden>→</span>
        </button>
      </div>
    </div>
  );
}

function PawMark({ className }) {
  return (
    <svg viewBox="0 0 48 48" fill="currentColor" className={className}>
      <ellipse cx="14" cy="14" rx="4.5" ry="5.5" />
      <ellipse cx="24" cy="10" rx="4.5" ry="5.5" />
      <ellipse cx="34" cy="14" rx="4.5" ry="5.5" />
      <path d="M24 20c7 0 12 5.5 12 11.5 0 5.5-5 8.5-12 8.5s-12-3-12-8.5C12 25.5 17 20 24 20Z" />
    </svg>
  );
}
