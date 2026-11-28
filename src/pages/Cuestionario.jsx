import { useNavigate } from 'react-router-dom';
import { useApp } from '../data/store';

const options = [
  { id: 'nueva', title: 'Es mi primera mascota', subtitle: 'Quiero una guía paso a paso', icon: '🐾' },
  { id: 'experiencia', title: 'Ya cuidé mascotas', subtitle: 'Necesito organizar sus cuidados', icon: '❤️' },
];

export default function Cuestionario() {
  const { experience, setExperience, setOnboardingDone } = useApp();
  const navigate = useNavigate();

  const handleSubmit = () => {
    setOnboardingDone(true);
    navigate('/inicio');
  };

  return (
    <div className="min-h-screen bg-[var(--color-cream)] flex items-center justify-center px-6 py-14">
      <div className="w-full max-w-md">
        <p className="uppercase tracking-[0.2em] text-xs font-semibold text-[var(--color-coral)] mb-3">
          Un plan hecho para ustedes
        </p>
        <h1 className="text-3xl font-extrabold">Contanos un poco de vos</h1>
        <p className="mt-2 text-ink/60">Así armamos tu calendario y elegimos tu mentor.</p>

        <p className="mt-8 mb-3 font-semibold text-sm">¿Tenés experiencia cuidando mascotas?</p>
        <div className="space-y-3">
          {options.map((opt) => (
            <button
              key={opt.id}
              onClick={() => setExperience(opt.id)}
              className={`w-full flex items-center gap-4 text-left rounded-2xl border px-4 py-4 transition-colors card-shadow ${
                experience === opt.id
                  ? 'border-[var(--color-coral)] bg-white'
                  : 'border-[var(--color-line)] bg-white hover:border-ink/20'
              }`}
            >
              <span className="w-10 h-10 rounded-xl bg-[var(--color-sage)] flex items-center justify-center text-lg">
                {opt.icon}
              </span>
              <span className="flex-1">
                <span className="block font-semibold">{opt.title}</span>
                <span className="block text-sm text-ink/55">{opt.subtitle}</span>
              </span>
              <span
                className={`w-5 h-5 rounded-full border-2 shrink-0 ${
                  experience === opt.id ? 'border-[var(--color-coral)] bg-[var(--color-coral)]' : 'border-ink/20'
                }`}
              />
            </button>
          ))}
        </div>

        <div className="mt-8 flex items-center justify-between">
          <div className="flex gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-ink/15" />
            <span className="w-6 h-1.5 rounded-full bg-[var(--color-coral)]" />
          </div>
          <button
            disabled={!experience}
            onClick={handleSubmit}
            className="inline-flex items-center gap-2 bg-[var(--color-forest)] disabled:bg-ink/15 disabled:cursor-not-allowed text-white font-semibold px-6 py-3 rounded-full transition-colors"
          >
            Crear mi plan
            <span aria-hidden>→</span>
          </button>
        </div>
      </div>
    </div>
  );
}
