import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../data/store';

const tabs = [
  { id: 'vacunas', label: 'Vacunas' },
  { id: 'atenciones', label: 'Atenciones' },
  { id: 'alimentacion', label: 'Alimentación' },
];

export default function FichaClinica() {
  const { pet, pets, selectedPetId, setSelectedPetId, setPetPhoto, uploadPhoto } = useApp();
  const [tab, setTab] = useState('vacunas');
  const [query, setQuery] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const handlePhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !pet) return;
    setUploadingPhoto(true);
    try {
      const url = await uploadPhoto(file);
      setPetPhoto(pet.id, url);
    } catch (err) {
      console.error('No se pudo subir la foto:', err);
    } finally {
      setUploadingPhoto(false);
    }
  };

  const vaccines = pet?.vaccines || [];
  const filtered = vaccines.filter((v) => v.name.toLowerCase().includes(query.toLowerCase()));

  if (!pet) {
    return <p className="text-ink/50">Todavía no cargaste ninguna mascota.</p>;
  }

  return (
    <div className="space-y-6">
      <Link to="/inicio" className="text-sm font-semibold text-ink/50 hover:text-ink inline-flex items-center gap-1">
        ← Volver al inicio
      </Link>

      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-coral)]">
          Su historia, siempre a mano
        </p>
        <h1 className="text-2xl font-extrabold mt-1">Ficha clínica de {pet.name}</h1>
        <p className="text-ink/55 mt-1">Sus vacunas, visitas y alimentación, en un mismo lugar.</p>
      </div>

      <div className="flex items-center gap-4 bg-white rounded-2xl card-shadow px-4 py-4">
        <div className="w-16 h-16 rounded-2xl overflow-hidden bg-[var(--color-sand)] shrink-0">
          {pet.photo
            ? <img src={pet.photo} alt={pet.name} className="w-full h-full object-cover" />
            : <div className="w-full h-full flex items-center justify-center text-2xl">{pet.species === 'Gato' ? '🐱' : '🐕'}</div>}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm">Foto de {pet.name}</p>
          <p className="text-xs text-ink/50 mb-2">Subí una foto real para reconocerla fácil en toda la app.</p>
          <label className="btn-playful inline-block cursor-pointer text-xs font-bold text-white bg-[var(--color-forest)] px-3 py-1.5 rounded-full">
            {uploadingPhoto ? 'Subiendo…' : 'Cambiar foto'}
            <input type="file" accept="image/*" capture="environment" className="hidden" onChange={handlePhoto} disabled={uploadingPhoto} />
          </label>
        </div>
      </div>

      {pets.length > 1 && (
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {pets.map((p) => (
            <button
              key={p.id}
              onClick={() => setSelectedPetId(p.id)}
              className={`shrink-0 px-4 py-2 rounded-full text-sm font-semibold border transition-colors ${
                p.id === pet.id
                  ? 'bg-[var(--color-ink)] text-white border-[var(--color-ink)]'
                  : 'bg-white text-ink/60 border-[var(--color-line)]'
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>
      )}

      <div className="rounded-3xl card-shadow bg-gradient-to-br from-[var(--color-sand)] to-[var(--color-cream)] p-5 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">{pet.name}</h2>
          <p className="text-sm text-ink/55 mt-0.5">{pet.breed} · {pet.age} · {pet.sex} · {pet.weight}</p>
        </div>
        <div className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center text-2xl card-shadow">🐾</div>
      </div>

      <div className="flex gap-3">
        <button className="flex-1 bg-[var(--color-forest)] text-white font-semibold text-sm rounded-xl py-2.5">
          + Agregar registro
        </button>
        <button className="flex-1 bg-white border border-[var(--color-line)] font-semibold text-sm rounded-xl py-2.5">
          Exportar historial
        </button>
      </div>

      <div className="flex gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
              tab === t.id ? 'bg-ink text-white' : 'bg-white border border-[var(--color-line)] text-ink/60'
            }`}
          >
            {t.label} {t.id === 'vacunas' ? `(${vaccines.length})` : t.id === 'atenciones' ? '(1)' : '(1)'}
          </button>
        ))}
      </div>

      {tab === 'vacunas' && (
        <div>
          <p className="text-sm font-semibold mb-2">Vacunaciones registradas</p>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar una vacuna..."
            className="w-full rounded-xl border border-[var(--color-line)] px-4 py-2.5 text-sm mb-3 outline-none focus:border-[var(--color-forest)]"
          />
          <div className="space-y-3">
            {filtered.map((v) => (
              <div key={v.id} className="flex items-center justify-between bg-white rounded-2xl card-shadow px-4 py-3">
                <div>
                  <p className="font-semibold">{v.name}</p>
                  <p className="text-sm text-ink/50">{v.date}</p>
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[var(--color-sage)] text-[var(--color-forest-dark)]">
                  Aplicada
                </span>
              </div>
            ))}
            {filtered.length === 0 && <p className="text-sm text-ink/40">Sin resultados.</p>}
          </div>
        </div>
      )}

      {tab === 'atenciones' && (
        <div className="bg-white rounded-2xl card-shadow px-4 py-4">
          <p className="font-semibold">Control veterinario general</p>
          <p className="text-sm text-ink/50 mt-1">28 de agosto de 2026 · Sin observaciones</p>
        </div>
      )}

      {tab === 'alimentacion' && (
        <div className="bg-white rounded-2xl card-shadow px-4 py-4">
          <p className="font-semibold">Alimento balanceado cachorro</p>
          <p className="text-sm text-ink/50 mt-1">120g dos veces al día · transición en curso</p>
        </div>
      )}
    </div>
  );
}
