import { createContext, useContext, useState } from 'react';

const AppContext = createContext(null);

const initialTasks = [
  {
    id: 't1',
    date: '18 SEP',
    title: 'Refuerzo de vacuna',
    subtitle: 'Vacuna séxtuple · Veterinaria Huellitas',
    done: false,
  },
  {
    id: 't2',
    date: '25 SEP',
    title: 'Desparasitación',
    subtitle: '1 comprimido con el desayuno',
    done: false,
  },
  {
    id: 't3',
    date: '02 OCT',
    title: 'Transición de alimento',
    subtitle: 'Comenzar mezcla 75% cachorro · 25% adulto',
    done: false,
  },
];

const initialMessages = [
  { id: 'm1', from: 'mentora', text: '¡Hola, Cami! ¿Cómo están vos y Lola hoy?', time: '10:24' },
  { id: 'm2', from: 'me', text: '¡Hola, Mari! Está comiendo un poco menos. ¿Es normal los primeros días?', time: '10:26' },
  { id: 'm3', from: 'mentora', text: 'Sí, es muy común 🐾 Dale un par de días y avisame si sigue igual.', time: '10:27' },
];

const faqs = [
  { id: 'f1', category: 'Adaptación', q: '¿Cómo sé si Lola está estresada?', a: 'Buscá señales como jadeo excesivo, esconderse o falta de apetito. Es normal las primeras semanas; si persiste más de 10 días, consultá a tu mentora.' },
  { id: 'f2', category: 'Salud', q: '¿Cada cuánto debo bañarla?', a: 'Entre cada 3 y 4 semanas es suficiente para cachorros sanos, salvo indicación veterinaria distinta.' },
  { id: 'f3', category: 'Alimentación', q: '¿Qué hago si no come bien?', a: 'Es común los primeros días. Mantené horarios fijos y evitá premios entre comidas. Si pasan más de 48hs, escribile a tu mentora.' },
  { id: 'f4', category: 'Adaptación', q: '¿Cuánto tarda en adaptarse a la casa?', a: 'La mayoría de las mascotas se acomodan a la rutina en 2 a 3 semanas.' },
  { id: 'f5', category: 'Salud', q: '¿Cuándo es la próxima vacuna?', a: 'Vas a verla reflejada automáticamente en tu Calendario y en la Ficha clínica.' },
];

const vaccines = [
  { id: 'v1', date: '4 de septiembre de 2026', name: 'Vacuna séxtuple' },
  { id: 'v2', date: '20 de agosto de 2026', name: 'Vacuna antirrábica' },
];

const initialFamilies = [
  { id: 'fa1', family: 'Cami & Nico', pet: 'Lola · Beagle, 2 años', status: 'En adaptación', since: '12 ago 2026', alert: false },
  { id: 'fa2', family: 'Juan Pérez', pet: 'Max · Mestizo, 4 años', status: 'Al día', since: '3 jul 2026', alert: false },
  { id: 'fa3', family: 'Fiorella G.', pet: 'Nina · Gata, 1 año', status: 'Requiere seguimiento', since: '28 oct 2026', alert: true },
  { id: 'fa4', family: 'Diego & Sol', pet: 'Toby · Caniche, 3 años', status: 'Al día', since: '15 sep 2026', alert: false },
  { id: 'fa5', family: 'Valentina R.', pet: 'Simón · Gato, 6 meses', status: 'En adaptación', since: '2 nov 2026', alert: false },
];

// Registro global de cuentas, visible y editable solo por el admin.
const initialAdopters = [
  { id: 'ad1', name: 'Camila Suárez', email: 'cami@email.com', pet: 'Lola', city: 'Buenos Aires', joined: '15 ago 2026', status: 'Activo' },
  { id: 'ad2', name: 'Juan Pérez', email: 'juan.perez@email.com', pet: 'Max', city: 'La Plata', joined: '3 jul 2026', status: 'Activo' },
  { id: 'ad3', name: 'Fiorella Gómez', email: 'fiorella.g@email.com', pet: 'Nina', city: 'Mar del Plata', joined: '28 oct 2026', status: 'Activo' },
  { id: 'ad4', name: 'Diego Ramos', email: 'diego.ramos@email.com', pet: 'Toby', city: 'Rosario', joined: '10 sep 2026', status: 'Suspendido' },
  { id: 'ad5', name: 'Valentina Rodríguez', email: 'valen.rodriguez@email.com', pet: 'Simón', city: 'Córdoba', joined: '2 nov 2026', status: 'Activo' },
];

const initialShelters = [
  { id: 'sh1', name: 'Refugio Patitas Felices', email: 'contacto@patitasfelices.org', city: 'Buenos Aires', families: 5, joined: '2 feb 2026', status: 'Activo' },
  { id: 'sh2', name: 'Hogar de Huellitas', email: 'info@hogarhuellitas.org', city: 'Rosario', families: 12, joined: '18 abr 2026', status: 'Activo' },
  { id: 'sh3', name: 'Adopta Una Mascota', email: 'hola@adoptaunamascota.org', city: 'Córdoba', families: 3, joined: '30 oct 2026', status: 'Pendiente de revisión' },
  { id: 'sh4', name: 'Rescate Sur', email: 'contacto@rescatesur.org', city: 'Bahía Blanca', families: 7, joined: '12 jun 2026', status: 'Activo' },
];

const defaultSettings = {
  requireShelterVerification: true,
  autoAlerts: true,
  allowNewSignups: true,
  maintenanceMode: false,
};

let nextAdopterId = initialAdopters.length + 1;
let nextShelterId = initialShelters.length + 1;

export function AppProvider({ children }) {
  // `role` es la única fuente de verdad de qué interfaz puede usar la
  // sesión actual: null (todavía no elegido), 'adoptante', 'refugio' o
  // 'admin'. Elegir un rol bloquea por completo el acceso a los otros dos.
  const [role, setRole] = useState(null);

  const [onboardingDone, setOnboardingDone] = useState(false);
  const [experience, setExperience] = useState(null);
  const [tasks, setTasks] = useState(initialTasks);
  const [messages, setMessages] = useState(initialMessages);
  const [ownerAccount, setOwnerAccount] = useState(null);

  const [shelter, setShelter] = useState({ name: 'Refugio Patitas Felices', email: '', city: 'Buenos Aires' });
  const [families] = useState(initialFamilies);

  // Registros globales que administra el admin.
  const [adopters, setAdopters] = useState(initialAdopters);
  const [shelters, setShelters] = useState(initialShelters);
  const [settings, setSettings] = useState(defaultSettings);

  const toggleTask = (id) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  const sendMessage = (text) => {
    if (!text.trim()) return;
    setMessages((prev) => [
      ...prev,
      { id: `m${prev.length + 1}`, from: 'me', text, time: 'ahora' },
    ]);
  };

  // Elegir un perfil deja a los otros dos completamente inaccesibles: cada
  // acción que entra a un rol limpia por completo el estado de los demás.
  const chooseAdoptante = () => {
    setRole('adoptante');
    setShelter({ name: 'Refugio Patitas Felices', email: '', city: 'Buenos Aires' });
  };

  const chooseRefugio = () => {
    setRole('refugio');
    setOnboardingDone(false);
    setExperience(null);
    setOwnerAccount(null);
  };

  const chooseAdmin = () => {
    setRole('admin');
    setOnboardingDone(false);
    setExperience(null);
    setOwnerAccount(null);
    setShelter({ name: 'Refugio Patitas Felices', email: '', city: 'Buenos Aires' });
  };

  const registerOwner = (data) => {
    chooseAdoptante();
    setOwnerAccount(data);
    setAdopters((prev) => [
      { id: `ad${nextAdopterId++}`, name: data.name, email: data.email, pet: data.petName, city: '—', joined: 'hoy', status: 'Activo' },
      ...prev,
    ]);
  };

  const loginOwner = () => {
    chooseAdoptante();
    setOnboardingDone(true);
  };

  const registerShelter = (data) => {
    chooseRefugio();
    setShelter((prev) => ({ ...prev, ...data }));
    setShelters((prev) => [
      { id: `sh${nextShelterId++}`, name: data.name, email: data.email, city: data.city, families: 0, joined: 'hoy', status: 'Pendiente de revisión' },
      ...prev,
    ]);
  };

  const loginShelter = () => {
    chooseRefugio();
  };

  const loginAdmin = () => {
    chooseAdmin();
  };

  // Logout total: vuelve a la pantalla de elección de perfil y borra
  // cualquier rastro de la sesión anterior (adoptante, refugio o admin).
  const logout = () => {
    setRole(null);
    setOnboardingDone(false);
    setExperience(null);
    setOwnerAccount(null);
    setShelter({ name: 'Refugio Patitas Felices', email: '', city: 'Buenos Aires' });
  };

  // --- Funcionalidades propias del admin: editar y moderar cuentas ---
  const updateAdopter = (id, data) => {
    setAdopters((prev) => prev.map((a) => (a.id === id ? { ...a, ...data } : a)));
  };

  const toggleAdopterStatus = (id) => {
    setAdopters((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: a.status === 'Activo' ? 'Suspendido' : 'Activo' } : a))
    );
  };

  const removeAdopter = (id) => {
    setAdopters((prev) => prev.filter((a) => a.id !== id));
  };

  const updateShelterRecord = (id, data) => {
    setShelters((prev) => prev.map((s) => (s.id === id ? { ...s, ...data } : s)));
  };

  const toggleShelterStatus = (id) => {
    setShelters((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: s.status === 'Activo' ? 'Suspendido' : 'Activo' } : s))
    );
  };

  const approveShelter = (id) => {
    setShelters((prev) => prev.map((s) => (s.id === id ? { ...s, status: 'Activo' } : s)));
  };

  const removeShelter = (id) => {
    setShelters((prev) => prev.filter((s) => s.id !== id));
  };

  const toggleSetting = (key) => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const value = {
    role,
    isAdoptante: role === 'adoptante',
    isRefugio: role === 'refugio',
    isAdmin: role === 'admin',
    onboardingDone,
    setOnboardingDone,
    chooseAdoptante,
    experience,
    setExperience,
    tasks,
    toggleTask,
    messages,
    sendMessage,
    faqs,
    vaccines,
    pet: { name: 'Lola', age: '2 años', weight: '12,4 kg', sex: 'Hembra' },
    owner: { name: ownerAccount?.name?.split(' ')[0] || 'Cami' },
    ownerAccount,
    registerOwner,
    loginOwner,
    mentor: { name: 'Marina Acosta', status: 'En línea · suele responder rápido' },
    shelter,
    registerShelter,
    loginShelter,
    families,
    logout,
    // admin
    loginAdmin,
    adopters,
    shelters,
    settings,
    updateAdopter,
    toggleAdopterStatus,
    removeAdopter,
    updateShelterRecord,
    toggleShelterStatus,
    approveShelter,
    removeShelter,
    toggleSetting,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
