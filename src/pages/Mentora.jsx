import { useState } from 'react';
import { useApp } from '../data/store';

export default function Mentora() {
  const { mentor, messages, sendMessage } = useApp();
  const [draft, setDraft] = useState('');
  const hasMentor = mentor.name !== 'Sin asignar';
  const initials = mentor.name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleSend = (e) => {
    e.preventDefault();
    sendMessage(draft);
    setDraft('');
  };

  return (
    <div className="space-y-5 flex flex-col h-[calc(100vh-7rem)] md:h-[calc(100vh-6rem)]">
      <div className="flex items-center gap-4 bg-white rounded-2xl card-shadow px-5 py-4 shrink-0">
        <div className="w-12 h-12 rounded-full bg-[var(--color-coral)]/15 text-[var(--color-coral)] font-bold flex items-center justify-center relative">
          {initials}
          {hasMentor && <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-[var(--color-forest)] border-2 border-white" />}
        </div>
        <div className="flex-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink/40">Tu mentora asignada</p>
          <h2 className="font-bold">{mentor.name}</h2>
          <p className="text-sm text-[var(--color-forest)]">{mentor.status}</p>
        </div>
        <button className="w-10 h-10 rounded-full bg-[var(--color-sage)] flex items-center justify-center text-[var(--color-forest-dark)]">
          📞
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 pr-1">
        <p className="text-center text-xs font-semibold text-ink/35 uppercase tracking-wide">Hoy</p>
        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.from === 'me' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm card-shadow ${
                m.from === 'me'
                  ? 'bg-[var(--color-forest)] text-white rounded-br-sm'
                  : 'bg-white text-ink rounded-bl-sm'
              }`}
            >
              <p>{m.text}</p>
              <p className={`text-[10px] mt-1 ${m.from === 'me' ? 'text-white/60' : 'text-ink/35'}`}>{m.time}</p>
            </div>
          </div>
        ))}
      </div>

      <form onSubmit={handleSend} className="flex items-center gap-2 shrink-0">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          disabled={!hasMentor}
          placeholder={hasMentor ? `Escribile a ${mentor.name.split(' ')[0]}...` : 'Esperando que te asignen una mentora...'}
          className="flex-1 rounded-full border border-[var(--color-line)] bg-white px-4 py-3 text-sm outline-none focus:border-[var(--color-forest)] disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={!hasMentor}
          className="btn-playful w-11 h-11 rounded-full bg-[var(--color-coral)] text-[var(--color-ink-fixed)] flex items-center justify-center shrink-0 disabled:opacity-60"
        >
          ➤
        </button>
      </form>
    </div>
  );
}
