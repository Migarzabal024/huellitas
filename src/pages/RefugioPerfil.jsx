import { useApp } from '../data/store';

export default function RefugioPerfil() {
  const { shelter, shelterHouseholds, shelterPets } = useApp();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-ink/40">Refugio</p>
        <h1 className="text-2xl font-extrabold mt-1">Perfil de la organización</h1>
      </div>

      <div className="rounded-3xl card-shadow bg-gradient-to-br from-[var(--color-forest)] to-[var(--color-forest-dark)] text-white p-6">
        <div className="w-14 h-14 bg-white/15 blob-shape flex items-center justify-center text-2xl mb-4">🏠</div>
        <h2 className="text-xl font-bold">{shelter?.name}</h2>
        <p className="text-white/70 text-sm mt-1">{shelter?.city || 'Ciudad no especificada'}</p>
        {shelter?.email && <p className="text-white/70 text-sm">{shelter.email}</p>}
      </div>

      <div className="grid grid-cols-3 gap-3">
        <InfoCard label="Hogares adoptantes" value={shelterHouseholds.length} />
        <InfoCard label="Mascotas acompañadas" value={shelterPets.length} />
        <InfoCard label="Mentoras activas" value={3} />
      </div>

      <div className="rounded-2xl bg-white card-shadow px-5 py-4 space-y-3">
        <p className="font-semibold text-[var(--color-ink)]">Datos de contacto</p>
        <Row label="Organización" value={shelter?.name} />
        <Row label="Email" value={shelter?.email || '—'} />
        <Row label="Ciudad" value={shelter?.city || '—'} />
      </div>
    </div>
  );
}

function InfoCard({ label, value }) {
  return (
    <div className="rounded-2xl bg-[var(--color-sand)]/60 px-4 py-4 text-center">
      <p className="text-2xl font-extrabold text-[var(--color-ink)]">{value}</p>
      <p className="text-xs text-ink/55 mt-1">{label}</p>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex items-center justify-between text-sm border-t border-[var(--color-line)] pt-3 first:border-0 first:pt-0">
      <span className="text-ink/50">{label}</span>
      <span className="font-semibold text-[var(--color-ink)]">{value}</span>
    </div>
  );
}
