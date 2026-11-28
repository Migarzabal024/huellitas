import { useState } from 'react';
import { Link } from 'react-router-dom';

const stepsAdoptante = [
  { title: 'Creá tu cuenta', text: 'Contanos tu nombre y los datos básicos de tu mascota adoptada.' },
  { title: 'Respondé el cuestionario', text: 'En 1 minuto armamos un plan de cuidados a tu medida.' },
  { title: 'Mirá tu calendario', text: 'Vacunas, desparasitaciones y alimentación, todo en una sola agenda.' },
  { title: 'Consultá la ficha clínica', text: 'Historial de vacunas y atenciones siempre a mano.' },
  { title: 'Chateá con tu mentora', text: 'Una persona real te responde dudas durante la adaptación.' },
  { title: 'Buscá respuestas en Ayuda', text: 'Preguntas frecuentes organizadas por categoría, cuando las necesites.' },
];

const stepsRefugio = [
  { title: 'Registrá tu refugio', text: 'Creá la cuenta de tu organización en minutos.' },
  { title: 'Cargá a las familias adoptantes', text: 'Sumá cada adopción con los datos de la familia y la mascota.' },
  { title: 'Seguí la adaptación', text: 'Visualizá el estado de cada familia: en adaptación, al día o con alertas.' },
  { title: 'Detectá alertas a tiempo', text: 'El panel resalta las familias que necesitan más acompañamiento.' },
  { title: 'Asigná una mentora', text: 'Conectá a cada familia con una persona que las guíe por chat.' },
  { title: 'Reducí las devoluciones', text: 'Con datos reales de adaptación, mejorá la retención post-adopción.' },
];

export default function ComoFunciona() {
  const [tab, setTab] = useState('adoptante');
  const steps = tab === 'adoptante' ? stepsAdoptante : stepsRefugio;

  return (
    <div className="min-h-screen bg-[var(--color-cream)] px-6 py-10 md:py-14">
      <div className="max-w-2xl mx-auto">
        <Link to="/" className="text-sm font-semibold text-[var(--color-forest)] hover:underline">
          ← Volver
        </Link>

        <p className="uppercase tracking-[0.2em] text-xs font-semibold text-[var(--color-coral-dark)] mt-6 mb-2">
          Instructivo
        </p>
        <h1 className="text-3xl md:text-4xl font-extrabold text-[var(--color-ink)]">¿Cómo funciona Huellitas?</h1>
        <p className="mt-2 text-ink/60 max-w-lg">
          Una app pensada para dos públicos: quienes adoptan una mascota y los refugios que acompañan esa adopción.
        </p>

        <div className="mt-7 inline-flex bg-white rounded-full card-shadow p-1 border border-[var(--color-line)]">
          <button
            onClick={() => setTab('adoptante')}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
              tab === 'adoptante' ? 'bg-[var(--color-forest)] text-white' : 'text-ink/55'
            }`}
          >
            Para adoptantes
          </button>
          <button
            onClick={() => setTab('refugio')}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
              tab === 'refugio' ? 'bg-[var(--color-forest)] text-white' : 'text-ink/55'
            }`}
          >
            Para refugios
          </button>
        </div>

        <div className="mt-8 space-y-4">
          {steps.map((step, i) => (
            <div key={step.title} className="flex gap-4 bg-white rounded-3xl card-shadow px-5 py-4 border border-[var(--color-line)]">
              <span className="w-9 h-9 shrink-0 rounded-full bg-[var(--color-coral)] text-[var(--color-ink-fixed)] font-extrabold flex items-center justify-center">
                {i + 1}
              </span>
              <div>
                <p className="font-bold text-[var(--color-ink)]">{step.title}</p>
                <p className="text-sm text-ink/60 mt-0.5">{step.text}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 rounded-3xl bg-[var(--color-forest)] text-white px-6 py-6 text-center">
          <p className="font-bold text-lg">¿Listo para empezar?</p>
          <div className="mt-4 flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/bienvenida"
              className="btn-playful inline-flex items-center justify-center gap-2 bg-[var(--color-coral)] text-[var(--color-ink-fixed)] font-bold px-5 py-3 rounded-full"
            >
              Soy adoptante
            </Link>
            <Link
              to="/registro/refugio"
              className="btn-playful inline-flex items-center justify-center gap-2 bg-white/15 text-white font-bold px-5 py-3 rounded-full border border-white/30"
            >
              Soy un refugio
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
