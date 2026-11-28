import { supabase } from './supabaseClient';

// Esta capa traduce entre las columnas de Postgres (snake_case) y la forma
// que ya usaba el store en memoria (camelCase), para que el resto de la app
// no tenga que cambiar casi nada al pasar de datos simulados a datos reales.

const fmtDate = (iso) =>
  iso ? new Date(iso).toLocaleDateString('es-AR', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';

const fmtTime = (iso) =>
  iso ? new Date(iso).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }) : '';

const mapShelter = (s) => ({ id: s.id, name: s.name, email: s.email, city: s.city, status: s.status, joined: fmtDate(s.joined) });
const mapHousehold = (h) => ({
  id: h.id,
  members: h.members,
  email: h.email,
  city: h.city,
  shelterId: h.shelter_id,
  status: h.status,
  alert: h.alert,
  mentorId: h.mentor_id,
  joined: fmtDate(h.joined),
});
const mapMentor = (m) => ({ id: m.id, name: m.name, status: m.status });
const mapShelterMessage = (m) => ({ id: m.id, from: m.sender, text: m.text, time: fmtTime(m.created_at), householdId: m.household_id });
const mapPet = (p) => ({
  id: p.id,
  householdId: p.household_id,
  name: p.name,
  species: p.species,
  breed: p.breed,
  sex: p.sex,
  age: p.age,
  weight: p.weight,
  photo: p.photo_url,
  vaccines: p.vaccines || [],
  tasks: p.tasks || [],
});
const mapListing = (l) => ({
  id: l.id,
  shelterId: l.shelter_id,
  name: l.name,
  species: l.species,
  breed: l.breed,
  sex: l.sex,
  age: l.age,
  description: l.description,
  photo: l.photo_url,
});
const mapAdmin = (a) => ({ id: a.id, name: a.name, email: a.email, role: a.role, status: a.status, joined: fmtDate(a.joined) });
const mapAudit = (a) => ({
  id: a.id,
  adminName: a.admin_name,
  adminRole: a.admin_role,
  action: a.action,
  target: a.target,
  time: new Date(a.created_at).toLocaleString('es-AR', { dateStyle: 'medium', timeStyle: 'short' }),
});
const mapMessage = (m) => ({ id: m.id, from: m.sender, text: m.text, time: fmtTime(m.created_at), householdId: m.household_id });

// --- Lectura inicial de todo lo público/compartido ----------------------
export async function fetchAll() {
  const [shelters, households, pets, listings, admins, settings, mentors] = await Promise.all([
    supabase.from('shelters').select('*').order('joined', { ascending: false }),
    supabase.from('households').select('*').order('joined', { ascending: false }),
    supabase.from('pets').select('*'),
    supabase.from('listings').select('*').order('created_at', { ascending: false }),
    supabase.from('admins').select('*'),
    supabase.from('platform_settings').select('*').eq('id', 1).single(),
    supabase.from('mentors').select('*').order('name'),
  ]);
  return {
    shelters: (shelters.data || []).map(mapShelter),
    households: (households.data || []).map(mapHousehold),
    pets: (pets.data || []).map(mapPet),
    listings: (listings.data || []).map(mapListing),
    admins: (admins.data || []).map(mapAdmin),
    mentors: (mentors.data || []).map(mapMentor),
    settings: settings.data
      ? {
          requireShelterVerification: settings.data.require_shelter_verification,
          autoAlerts: settings.data.auto_alerts,
          allowNewSignups: settings.data.allow_new_signups,
          maintenanceMode: settings.data.maintenance_mode,
        }
      : null,
  };
}

export async function fetchAuditLog() {
  const { data } = await supabase.from('audit_log').select('*').order('created_at', { ascending: false });
  return (data || []).map(mapAudit);
}

export async function fetchMessages(householdId) {
  const { data } = await supabase
    .from('messages')
    .select('*')
    .eq('household_id', householdId)
    .order('created_at', { ascending: true });
  return (data || []).map(mapMessage);
}

// Suscripción en vivo a mensajes nuevos de un hogar (chat persistente con
// la mentora). Devuelve una función para cancelar la suscripción.
export function subscribeMessages(householdId, onInsert) {
  const channel = supabase
    .channel(`messages-${householdId}`)
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'messages', filter: `household_id=eq.${householdId}` },
      (payload) => onInsert(mapMessage(payload.new))
    )
    .subscribe();
  return () => supabase.removeChannel(channel);
}

export async function sendMessage(householdId, from, text) {
  const { data, error } = await supabase
    .from('messages')
    .insert({ household_id: householdId, sender: from, text })
    .select()
    .single();
  if (error) throw error;
  return mapMessage(data);
}

// --- Mensajería directa refugio ↔ familia (hilo separado del chat con
//     la mentora) --------------------------------------------------------
export async function fetchShelterMessages(householdId) {
  const { data } = await supabase
    .from('shelter_messages')
    .select('*')
    .eq('household_id', householdId)
    .order('created_at', { ascending: true });
  return (data || []).map(mapShelterMessage);
}

export function subscribeShelterMessages(householdId, onInsert) {
  const channel = supabase
    .channel(`shelter-messages-${householdId}`)
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'shelter_messages', filter: `household_id=eq.${householdId}` },
      (payload) => onInsert(mapShelterMessage(payload.new))
    )
    .subscribe();
  return () => supabase.removeChannel(channel);
}

export async function sendShelterDirectMessage(householdId, from, text) {
  const { data, error } = await supabase
    .from('shelter_messages')
    .insert({ household_id: householdId, sender: from, text })
    .select()
    .single();
  if (error) throw error;
  return mapShelterMessage(data);
}

// --- Storage: fotos de mascotas (sacadas con el celular o de la galería) -
export async function uploadPetPhoto(file) {
  const ext = file.name?.split('.').pop() || 'jpg';
  const path = `${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from('mascota-fotos').upload(path, file, {
    cacheControl: '3600',
    upsert: false,
    contentType: file.type || 'image/jpeg',
  });
  if (error) throw error;
  const { data } = supabase.storage.from('mascota-fotos').getPublicUrl(path);
  return data.publicUrl;
}

// --- Autenticación + alta de cuentas -------------------------------------
export async function signUpOwner({ email, password, members, city, shelterId, petName, petSpecies, petPhoto }) {
  const { data: auth, error: authError } = await supabase.auth.signUp({ email, password });
  if (authError) throw authError;
  const { data: household, error: hError } = await supabase
    .from('households')
    .insert({ auth_user_id: auth.user.id, members, email, city, shelter_id: shelterId })
    .select()
    .single();
  if (hError) throw hError;
  const { data: pet, error: pError } = await supabase
    .from('pets')
    .insert({ household_id: household.id, name: petName, species: petSpecies, photo_url: petPhoto || null })
    .select()
    .single();
  if (pError) throw pError;
  return { household: mapHousehold(household), pet: mapPet(pet) };
}

export async function signInOwner(email, password) {
  const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
  if (authError) throw authError;
  const { data: auth } = await supabase.auth.getUser();
  const { data: household, error } = await supabase
    .from('households')
    .select('*, pets(*)')
    .eq('auth_user_id', auth.user.id)
    .single();
  if (error) throw error;
  const { pets, ...householdFields } = household;
  return { household: mapHousehold(householdFields), pets: (pets || []).map(mapPet) };
}

export async function signUpShelter({ email, password, name, city }) {
  const { data: auth, error: authError } = await supabase.auth.signUp({ email, password });
  if (authError) throw authError;
  const { data: shelter, error } = await supabase
    .from('shelters')
    .insert({ auth_user_id: auth.user.id, name, email, city })
    .select()
    .single();
  if (error) throw error;
  return mapShelter(shelter);
}

export async function signInShelter(email, password) {
  const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
  if (authError) throw authError;
  const { data: auth } = await supabase.auth.getUser();
  const { data: shelter, error } = await supabase.from('shelters').select('*').eq('auth_user_id', auth.user.id).single();
  if (error) throw error;
  return mapShelter(shelter);
}

export async function signInAdmin(email, password) {
  const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
  if (authError) throw authError;
  const { data: auth } = await supabase.auth.getUser();
  const { data: admin, error } = await supabase.from('admins').select('*').eq('auth_user_id', auth.user.id).single();
  if (error) throw error;
  return mapAdmin(admin);
}

export async function signOut() {
  await supabase.auth.signOut();
}

// --- Escrituras (hogares, mascotas, refugios, fichas, admins) ------------
// Cada función espeja una acción del store; se llaman "en paralelo" al
// setState local para que la UI responda al instante y la base quede
// persistida en segundo plano.
export const writeHousehold = (id, data) => {
  const patch = {};
  if ('members' in data) patch.members = data.members;
  if ('email' in data) patch.email = data.email;
  if ('city' in data) patch.city = data.city;
  if ('shelterId' in data) patch.shelter_id = data.shelterId;
  if ('status' in data) patch.status = data.status;
  if ('alert' in data) patch.alert = data.alert;
  if ('mentorId' in data) patch.mentor_id = data.mentorId;
  return supabase.from('households').update(patch).eq('id', id);
};
export const deleteHousehold = (id) => supabase.from('households').delete().eq('id', id);

export const writeShelter = (id, data) => supabase.from('shelters').update(data).eq('id', id);
export const deleteShelter = (id) => supabase.from('shelters').delete().eq('id', id);

export const writePet = (id, data) => {
  const patch = { ...data };
  if ('photo' in patch) {
    patch.photo_url = patch.photo;
    delete patch.photo;
  }
  if ('householdId' in patch) {
    patch.household_id = patch.householdId;
    delete patch.householdId;
  }
  return supabase.from('pets').update(patch).eq('id', id);
};
export const insertPet = (data) =>
  supabase
    .from('pets')
    .insert({
      household_id: data.householdId,
      name: data.name,
      species: data.species,
      breed: data.breed,
      sex: data.sex,
      age: data.age,
      weight: data.weight,
      photo_url: data.photo,
    })
    .select()
    .single();

export const writeListing = (id, data) => {
  const patch = { ...data };
  if ('photo' in patch) {
    patch.photo_url = patch.photo;
    delete patch.photo;
  }
  return supabase.from('listings').update(patch).eq('id', id);
};
export const insertListing = (shelterId, data) =>
  supabase
    .from('listings')
    .insert({
      shelter_id: shelterId,
      name: data.name,
      species: data.species,
      breed: data.breed,
      sex: data.sex,
      age: data.age,
      description: data.description,
      photo_url: data.photo,
    })
    .select()
    .single();
export const deleteListing = (id) => supabase.from('listings').delete().eq('id', id);

export const writeAdmin = (id, data) => supabase.from('admins').update(data).eq('id', id);
export const insertAdmin = (data) => supabase.from('admins').insert(data).select().single();
export const deleteAdmin = (id) => supabase.from('admins').delete().eq('id', id);

// Invita a un admin nuevo (crea su cuenta de Auth + su fila en `admins`)
// en un solo paso, a través de la Edge Function `invite-admin` (ver
// supabase/functions/invite-admin). Requiere que esa función ya esté
// desplegada en el proyecto de Supabase; si no lo está, esta llamada
// falla y el store cae de vuelta al alta manual (ver README).
export async function inviteAdmin({ name, email, role }) {
  const { data, error } = await supabase.functions.invoke('invite-admin', {
    body: { name, email, role },
  });
  if (error) throw error;
  if (data?.error) throw new Error(data.error);
  return mapAdmin(data.admin);
}

export const writeSettings = (data) => {
  const patch = {};
  if ('requireShelterVerification' in data) patch.require_shelter_verification = data.requireShelterVerification;
  if ('autoAlerts' in data) patch.auto_alerts = data.autoAlerts;
  if ('allowNewSignups' in data) patch.allow_new_signups = data.allowNewSignups;
  if ('maintenanceMode' in data) patch.maintenance_mode = data.maintenanceMode;
  return supabase.from('platform_settings').update(patch).eq('id', 1);
};

export const insertAuditLog = (entry) =>
  supabase.from('audit_log').insert({
    admin_name: entry.adminName,
    admin_role: entry.adminRole,
    action: entry.action,
    target: entry.target,
  });
