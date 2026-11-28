import { useState } from 'react';
import { useApp } from '../data/store';

const speciesOptions = ['Perro', 'Gato', 'Otro'];

export default function RefugioMascotas() {
  const { shelterListings, addListing, updateListing, removeListing, adoptListing, uploadPhoto } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm());
  const [adoptingId, setAdoptingId] = useState(null);
  const [adoptForm, setAdoptForm] = useState({ member1: '', member2: '', email: '', city: '' });
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  function emptyForm() {
    return { name: '', species: 'Perro', breed: '', age: '', sex: 'Hembra', description: '', photo: '' };
  }

  const update = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const handlePhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const url = await uploadPhoto(file);
      setForm((prev) => ({ ...prev, photo: url }));
    } catch (err) {
      console.error('No se pudo subir la foto:', err);
    } finally {
      setUploadingPhoto(false);
    }
  };

  const openNew = () => {
    setForm(emptyForm());
    setEditingId(null);
    setShowForm(true);
  };

  const openEdit = (listing) => {
    setForm({ ...listing });
    setEditingId(listing.id);
    setShowForm(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (editingId) {
      updateListing(editingId, form);
    } else {
      addListing(form);
    }
    setShowForm(false);
  };

  const openAdopt = (listing) => {
    setAdoptingId(listing.id);
    setAdoptForm({ member1: '', member2: '', email: '', city: '' });
  };

  const updateAdoptField = (key) => (e) => setAdoptForm((prev) => ({ ...prev, [key]: e.target.value }));

  const handleAdoptSubmit = (e) => {
    e.preventDefault();
    if (!adoptForm.member1.trim() || !adoptForm.email.trim()) return;
    adoptListing(adoptingId, adoptForm);
    setAdoptingId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-ink/40">Panel del refugio</p>
          <h1 className="text-2xl font-extrabold mt-1">Mascotas en adopción</h1>
          <p className="text-ink/55 mt-1">
            Publicá la ficha de cada animal con su foto e información para que los adoptantes la vean.
          </p>
        </div>
        <button
          onClick={openNew}
          className="btn-playful shrink-0 bg-[var(--color-forest)] text-white font-bold px-4 py-2.5 rounded-full text-sm"
        >
          + Publicar mascota
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-3xl card-shadow p-5 space-y-4">
          <p className="font-bold">{editingId ? 'Editar ficha' : 'Nueva ficha de adopción'}</p>

          <div>
            <label className="block text-sm font-semibold text-ink/70 mb-1.5">Foto de la mascota</label>
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-2xl overflow-hidden bg-[var(--color-sand)] shrink-0">
                {form.photo
                  ? <img src={form.photo} alt="" className="w-full h-full object-cover" />
                  : <div className="w-full h-full flex items-center justify-center text-2xl">🐾</div>}
              </div>
              <label className="btn-playful inline-block cursor-pointer text-xs font-bold text-white bg-[var(--color-forest)] px-3 py-2 rounded-full">
                {uploadingPhoto ? 'Subiendo…' : 'Subir foto'}
                <input type="file" accept="image/*" capture="environment" className="hidden" onChange={handlePhoto} disabled={uploadingPhoto} />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Nombre" value={form.name} onChange={update('name')} />
            <div>
              <label className="block text-sm font-semibold text-ink/70 mb-1.5">Especie</label>
              <select
                value={form.species}
                onChange={update('species')}
                className="w-full rounded-2xl border border-[var(--color-line)] bg-[var(--color-cream)] px-4 py-3 text-sm outline-none focus:border-[var(--color-forest)]"
              >
                {speciesOptions.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Field label="Raza" value={form.breed} onChange={update('breed')} />
            <Field label="Edad" value={form.age} onChange={update('age')} />
            <Field label="Sexo" value={form.sex} onChange={update('sex')} />
          </div>
          <div>
            <label className="block text-sm font-semibold text-ink/70 mb-1.5">Descripción</label>
            <textarea
              value={form.description}
              onChange={update('description')}
              rows={3}
              className="w-full rounded-2xl border border-[var(--color-line)] bg-[var(--color-cream)] px-4 py-3 text-sm outline-none focus:border-[var(--color-forest)]"
              placeholder="Contá su personalidad, estado de salud, con quién se lleva bien..."
            />
          </div>

          <div className="flex gap-3">
            <button type="submit" className="btn-playful bg-[var(--color-forest)] text-white font-bold px-5 py-2.5 rounded-full text-sm">
              {editingId ? 'Guardar cambios' : 'Publicar'}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-sm font-semibold text-ink/50 px-3"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {shelterListings.map((l) => (
          <div key={l.id} className="bg-white rounded-3xl card-shadow overflow-hidden">
            <div className="h-36 bg-[var(--color-sand)]">
              <img src={l.photo} alt={l.name} className="w-full h-full object-cover" />
            </div>
            <div className="p-4 space-y-1.5">
              <div className="flex items-center justify-between">
                <p className="font-bold">{l.name}</p>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[var(--color-mustard-soft)] text-[var(--color-ink-fixed)]">
                  {l.species}
                </span>
              </div>
              <p className="text-xs text-ink/50">{l.breed} · {l.sex} · {l.age}</p>
              <p className="text-sm text-ink/70 line-clamp-2">{l.description}</p>
              <div className="flex gap-3 pt-2">
                <button onClick={() => openEdit(l)} className="text-xs font-bold text-[var(--color-forest)]">Editar</button>
                <button onClick={() => removeListing(l.id)} className="text-xs font-bold text-ink/40 hover:text-[var(--color-coral-dark)]">Quitar</button>
                <button onClick={() => openAdopt(l)} className="text-xs font-bold text-[var(--color-coral-dark)] ml-auto">
                  🎉 Marcar como adoptada
                </button>
              </div>

              {adoptingId === l.id && (
                <form onSubmit={handleAdoptSubmit} className="mt-3 pt-3 border-t border-[var(--color-line)] space-y-2.5">
                  <p className="text-xs font-bold text-ink/60">Datos de la familia que la adopta</p>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      placeholder="Nombre adoptante"
                      value={adoptForm.member1}
                      onChange={updateAdoptField('member1')}
                      className="rounded-xl border border-[var(--color-line)] bg-[var(--color-cream)] px-3 py-2 text-xs outline-none focus:border-[var(--color-forest)]"
                    />
                    <input
                      placeholder="Pareja (opcional)"
                      value={adoptForm.member2}
                      onChange={updateAdoptField('member2')}
                      className="rounded-xl border border-[var(--color-line)] bg-[var(--color-cream)] px-3 py-2 text-xs outline-none focus:border-[var(--color-forest)]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="email"
                      placeholder="Email"
                      value={adoptForm.email}
                      onChange={updateAdoptField('email')}
                      className="rounded-xl border border-[var(--color-line)] bg-[var(--color-cream)] px-3 py-2 text-xs outline-none focus:border-[var(--color-forest)]"
                    />
                    <input
                      placeholder="Ciudad"
                      value={adoptForm.city}
                      onChange={updateAdoptField('city')}
                      className="rounded-xl border border-[var(--color-line)] bg-[var(--color-cream)] px-3 py-2 text-xs outline-none focus:border-[var(--color-forest)]"
                    />
                  </div>
                  <div className="flex gap-3 pt-1">
                    <button type="submit" className="btn-playful bg-[var(--color-forest)] text-white font-bold px-4 py-2 rounded-full text-xs">
                      Confirmar adopción
                    </button>
                    <button type="button" onClick={() => setAdoptingId(null)} className="text-xs font-semibold text-ink/50">
                      Cancelar
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        ))}
        {shelterListings.length === 0 && !showForm && (
          <p className="text-sm text-ink/40 col-span-2 text-center py-8">Todavía no publicaste ninguna mascota en adopción.</p>
        )}
      </div>
    </div>
  );
}

function Field({ label, value, onChange }) {
  return (
    <div>
      <label className="block text-sm font-semibold text-ink/70 mb-1.5">{label}</label>
      <input
        value={value}
        onChange={onChange}
        className="w-full rounded-2xl border border-[var(--color-line)] bg-[var(--color-cream)] px-4 py-3 text-sm outline-none focus:border-[var(--color-forest)]"
      />
    </div>
  );
}
