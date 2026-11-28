import { useState } from 'react';
import { useApp } from '../data/store';

export default function MensajesRefugio() {
  const { shelter, householdMessages, sendShelterMessage } = useApp();
  const [draft, setDraft] = useState('');

  const handleSend = (e) => {
    e.preventDefault();
    if (!draft.trim()) return;
    sendShelterMessage(draft);
    setDraft('');
  };

  return (
    <div className="space-y-5 flex flex-col h-[calc(100vh-7rem)] md:h-[calc(100vh-6rem)]">
      <div className="flex items-center gap-4 bg-white rounded-2xl card-shadow px-5 py-4 shrink-0">
        <div className="w-12 h-12 blob-shape bg-[var(--color-forest)] text-[var(--color-mustard-soft)] flex items-center justify-center font-bold text-lg">
          🏠
        </div>
        <div className="flex-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink/40">Mensajes directos</p>
          <h2 className="font-bold">{shelter?.name || 'Tu refugio'}</h2>
          <p className="text-sm text-ink/50">Distinto del chat con tu mentora: es directo con el refugio.</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 pr-1">
        {householdMessages.length === 0 && (
          <p className="text-center text-ink/40 text-sm py-8">Todavía no tenés mensajes del refugio por acá.</p>
        )}
        {householdMessages.map((m) => (
          <div key={m.id} className={`flex ${m.from === 'familia' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm card-shadow ${
                m.from === 'familia'
                  ? 'bg-[var(--color-forest)] text-white rounded-br-sm'
                  : 'bg-white text-ink rounded-bl-sm'
              }`}
            >
              <p>{m.text}</p>
              <p className={`text-[10px] mt-1 ${m.from === 'familia' ? 'text-white/60' : 'text-ink/35'}`}>{m.time}</p>
            </div>
          </div>
        ))}
      </div>

      <form onSubmit={handleSend} className="flex items-center gap-2 shrink-0">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Escribile a tu refugio..."
          className="flex-1 rounded-full border border-[var(--color-line)] bg-white px-4 py-3 text-sm outline-none focus:border-[var(--color-forest)]"
        />
        <button
          type="submit"
          className="btn-playful w-11 h-11 rounded-full bg-[var(--color-forest)] text-white flex items-center justify-center shrink-0"
        >
          ➤
        </button>
      </form>
    </div>
  );
}
