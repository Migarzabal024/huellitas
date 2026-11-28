import { createContext, useContext, useEffect, useState } from 'react';
import { supabase, backendEnabled } from '../lib/supabaseClient';
import * as backend from '../lib/backend';

// Avatar ilustrado determinístico (SVG inline en base64) para mascotas que
// todavía no tienen una foto real subida por el refugio o el adoptante.
// No depende de red: siempre se puede mostrar una "imagen" de la mascota.
function pawAvatar(seed, emoji) {
  const palettes = ['#f3b728', '#7fd0e6', '#bfe6f0', '#fbe6a8', '#1f5f73'];
  const color = palettes[Math.abs([...seed].reduce((a, c) => a + c.charCodeAt(0), 0)) % palettes.length];
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'>
    <rect width='200' height='200' rx='40' fill='${color}'/>
    <text x='50%' y='54%' font-size='96' text-anchor='middle' dominant-baseline='middle'>${emoji}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const AppContext = createContext(null);

// ---------------------------------------------------------------------
// Modelo de datos (en memoria, pero pensado como un esquema relacional
// real para cuando haya backend):
//
//   shelters (refugios)         1 ──< households (hogares adoptantes)
//   households (hogar)          1 ──< pets (mascotas)
//
// Un refugio tiene muchos hogares adoptantes. Un hogar adoptante puede ser
// una persona sola o una pareja (members: 1 o 2 nombres) y puede tener una
// o varias mascotas. Todo referenciado por id (householdId, shelterId),
// como claves foráneas de una base real.
// ---------------------------------------------------------------------

const faqs = [
  { id: 'f1', category: 'Adaptación', q: '¿Cómo sé si Lola está estresada?', a: 'Buscá señales como jadeo excesivo, esconderse o falta de apetito. Es normal las primeras semanas; si persiste más de 10 días, consultá a tu mentora.' },
  { id: 'f2', category: 'Salud', q: '¿Cada cuánto debo bañarla?', a: 'Entre cada 3 y 4 semanas es suficiente para cachorros sanos, salvo indicación veterinaria distinta.' },
  { id: 'f3', category: 'Alimentación', q: '¿Qué hago si no come bien?', a: 'Es común los primeros días. Mantené horarios fijos y evitá premios entre comidas. Si pasan más de 48hs, escribile a tu mentora.' },
  { id: 'f4', category: 'Adaptación', q: '¿Cuánto tarda en adaptarse a la casa?', a: 'La mayoría de las mascotas se acomodan a la rutina en 2 a 3 semanas.' },
  { id: 'f5', category: 'Salud', q: '¿Cuándo es la próxima vacuna?', a: 'Vas a verla reflejada automáticamente en tu Calendario y en la Ficha clínica.' },
];

const initialMessages = [
  { id: 'm1', from: 'mentora', text: '¡Hola, Cami! ¿Cómo están vos y Lola hoy?', time: '10:24' },
  { id: 'm2', from: 'me', text: '¡Hola, Mari! Está comiendo un poco menos. ¿Es normal los primeros días?', time: '10:26' },
  { id: 'm3', from: 'mentora', text: 'Sí, es muy común 🐾 Dale un par de días y avisame si sigue igual.', time: '10:27' },
];

// --- Cuentas de administración (roles diferenciados dentro del propio
//     panel de admin: super admin vs. moderador) -----------------------
const initialAdmins = [
  { id: 'a1', name: 'Marina Costa', email: 'admin@huellitas.app', role: 'Super admin', status: 'Activo', joined: '2 feb 2026' },
  { id: 'a2', name: 'Pedro Luna', email: 'moderador@huellitas.app', role: 'Moderador', status: 'Activo', joined: '20 may 2026' },
];

// --- Mentoras (equipo de acompañamiento de cada refugio) -------------
const initialMentors = [
  { id: 'me1', name: 'Marina Acosta', status: 'En línea · suele responder rápido' },
  { id: 'me2', name: 'Lucas Fernández', status: 'Responde por la tarde' },
  { id: 'me3', name: 'Rocío Páez', status: 'En línea · suele responder rápido' },
];

// --- Refugios --------------------------------------------------------
const initialShelters = [
  { id: 'sh1', name: 'Refugio Patitas Felices', email: 'contacto@patitasfelices.org', city: 'Buenos Aires', joined: '2 feb 2026', status: 'Activo' },
  { id: 'sh2', name: 'Hogar de Huellitas', email: 'info@hogarhuellitas.org', city: 'Rosario', joined: '18 abr 2026', status: 'Activo' },
  { id: 'sh3', name: 'Adopta Una Mascota', email: 'hola@adoptaunamascota.org', city: 'Córdoba', joined: '30 oct 2026', status: 'Pendiente de revisión' },
  { id: 'sh4', name: 'Rescate Sur', email: 'contacto@rescatesur.org', city: 'Bahía Blanca', joined: '12 jun 2026', status: 'Activo' },
];

// --- Hogares adoptantes (1 o 2 personas: puede ser pareja) ------------
const initialHouseholds = [
  { id: 'ho1', members: ['Camila Suárez', 'Nicolás Ibarra'], email: 'cami@email.com', city: 'Buenos Aires', shelterId: 'sh1', joined: '12 ago 2026', status: 'En adaptación', alert: false, mentorId: 'me1' },
  { id: 'ho2', members: ['Juan Pérez'], email: 'juan.perez@email.com', city: 'La Plata', shelterId: 'sh1', joined: '3 jul 2026', status: 'Al día', alert: false, mentorId: 'me1' },
  { id: 'ho3', members: ['Fiorella Gómez'], email: 'fiorella.g@email.com', city: 'Mar del Plata', shelterId: 'sh2', joined: '28 oct 2026', status: 'Requiere seguimiento', alert: true, mentorId: 'me2' },
  { id: 'ho4', members: ['Diego Ramos', 'Sol Medina'], email: 'diego.ramos@email.com', city: 'Rosario', shelterId: 'sh2', joined: '15 sep 2026', status: 'Al día', alert: false, mentorId: null },
  { id: 'ho5', members: ['Valentina Rodríguez'], email: 'valen.rodriguez@email.com', city: 'Córdoba', shelterId: 'sh4', joined: '2 nov 2026', status: 'En adaptación', alert: false, mentorId: null },
];

// --- Mascotas (cada una pertenece a un único hogar, un hogar puede tener
//     varias) ----------------------------------------------------------
const initialPets = [
  {
    id: 'p1', householdId: 'ho1', name: 'Lola', species: 'Perro', breed: 'Beagle', sex: 'Hembra', age: '2 años', weight: '12,4 kg',
    photo: pawAvatar('Lola', '🐶'),
    vaccines: [
      { id: 'v1', date: '4 de septiembre de 2026', name: 'Vacuna séxtuple' },
      { id: 'v2', date: '20 de agosto de 2026', name: 'Vacuna antirrábica' },
    ],
    tasks: [
      { id: 't1', date: '18 SEP', title: 'Refuerzo de vacuna', subtitle: 'Vacuna séxtuple · Veterinaria Huellitas', done: false },
      { id: 't2', date: '25 SEP', title: 'Desparasitación', subtitle: '1 comprimido con el desayuno', done: false },
      { id: 't3', date: '02 OCT', title: 'Transición de alimento', subtitle: 'Comenzar mezcla 75% cachorro · 25% adulto', done: false },
    ],
  },
  {
    id: 'p2', householdId: 'ho1', name: 'Rocky', species: 'Perro', breed: 'Beagle mix', sex: 'Macho', age: '1 año', weight: '9 kg',
    photo: pawAvatar('Rocky', '🐕'),
    vaccines: [{ id: 'v3', date: '10 de octubre de 2026', name: 'Vacuna quíntuple' }],
    tasks: [{ id: 't4', date: '20 SEP', title: 'Primera consulta veterinaria', subtitle: 'Chequeo general', done: false }],
  },
  { id: 'p3', householdId: 'ho2', name: 'Max', species: 'Perro', breed: 'Mestizo', sex: 'Macho', age: '4 años', weight: '18 kg', photo: pawAvatar('Max', '🐕'), vaccines: [], tasks: [] },
  { id: 'p4', householdId: 'ho3', name: 'Nina', species: 'Gato', breed: 'Siamés', sex: 'Hembra', age: '1 año', weight: '3,8 kg', photo: pawAvatar('Nina', '🐱'), vaccines: [], tasks: [] },
  { id: 'p5', householdId: 'ho4', name: 'Toby', species: 'Perro', breed: 'Caniche', sex: 'Macho', age: '3 años', weight: '7 kg', photo: pawAvatar('Toby', '🐶'), vaccines: [], tasks: [] },
  { id: 'p6', householdId: 'ho4', name: 'Mila', species: 'Gato', breed: 'Mestiza', sex: 'Hembra', age: '2 años', weight: '4 kg', photo: pawAvatar('Mila', '🐱'), vaccines: [], tasks: [] },
  { id: 'p7', householdId: 'ho5', name: 'Simón', species: 'Gato', breed: 'Mestizo', sex: 'Macho', age: '6 meses', weight: '2,2 kg', photo: pawAvatar('Simón', '🐱'), vaccines: [], tasks: [] },
];

// --- Mascotas en adopción (fichas publicadas por el refugio, todavía sin
//     hogar asignado): foto + información, para que los adoptantes puedan
//     verlas antes de adoptar. ------------------------------------------
const initialListings = [
  { id: 'l1', shelterId: 'sh1', name: 'Canela', species: 'Perro', breed: 'Mestiza', age: '8 meses', sex: 'Hembra', description: 'Muy jugetona, ideal para casa con patio. Ya está vacunada y desparasitada.', photo: pawAvatar('Canela', '🐕') },
  { id: 'l2', shelterId: 'sh1', name: 'Tom', species: 'Gato', breed: 'Mestizo', age: '2 años', sex: 'Macho', description: 'Tranquilo y cariñoso, se lleva bien con otros gatos.', photo: pawAvatar('Tom', '🐈') },
  { id: 'l3', shelterId: 'sh2', name: 'Perla', species: 'Perro', breed: 'Labrador mix', age: '1 año', sex: 'Hembra', description: 'Muy sociable, le encanta jugar con chicos.', photo: pawAvatar('Perla', '🐶') },
  { id: 'l4', shelterId: 'sh4', name: 'Oliver', species: 'Gato', breed: 'Siamés', age: '5 meses', sex: 'Macho', description: 'Curioso y energético, busca una familia activa.', photo: pawAvatar('Oliver', '🐱') },
];

// --- Mensajería directa refugio ↔ familia (separada del chat con la
//     mentora): un hilo por hogar adoptante. --------------------------
const initialShelterMessages = {
  ho1: [
    { id: 'sm1', from: 'refugio', text: 'Hola Cami, ¿cómo va la adaptación de Lola y Rocky?', time: 'ayer' },
    { id: 'sm2', from: 'familia', text: '¡Hola! Muy bien, ya se llevan genial con nosotros 🐾', time: 'ayer' },
  ],
};

const defaultSettings = {
  requireShelterVerification: true,
  autoAlerts: true,
  allowNewSignups: true,
  maintenanceMode: false,
};

let nextShelterId = initialShelters.length + 1;
let nextHouseholdId = initialHouseholds.length + 1;
let nextPetId = initialPets.length + 1;
let nextListingId = initialListings.length + 1;
let nextAdminId = initialAdmins.length + 1;

export function AppProvider({ children }) {
  // `role` es la única fuente de verdad de qué interfaz puede usar la
  // sesión actual: null (todavía no elegido), 'adoptante', 'refugio' o
  // 'admin'. Elegir un rol bloquea por completo el acceso a los otros dos.
  const [role, setRole] = useState(null);

  // Tema claro/oscuro, con la misma paleta de colores. Se guarda para que
  // la preferencia sobreviva a un refresh de la página.
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('huellitas-theme') || 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('huellitas-theme', theme);
    } catch {
      // modo privado / sin acceso a storage: no pasa nada, solo no persiste
    }
  }, [theme]);

  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'));

  const [onboardingDone, setOnboardingDone] = useState(false);
  const [experience, setExperience] = useState(null);
  const [messages, setMessages] = useState(initialMessages);

  // Datos relacionales globales (lo que en un backend real serían tablas).
  const [shelters, setShelters] = useState(initialShelters);
  const [households, setHouseholds] = useState(initialHouseholds);
  const [pets, setPets] = useState(initialPets);
  const [listings, setListings] = useState(initialListings);
  const [settings, setSettings] = useState(defaultSettings);
  const [admins, setAdmins] = useState(initialAdmins);
  const [auditLog, setAuditLog] = useState([]);
  const [mentors, setMentors] = useState(initialMentors);
  const [shelterMessages, setShelterMessages] = useState(initialShelterMessages);
  // Hogar cuyo hilo de mensajería directa (refugio ↔ familia) está activo:
  // para el adoptante es siempre el propio hogar; para el refugio, el hogar
  // cuyo panel tiene abierto en "Familias". Controla cuándo traemos el
  // historial real y nos suscribimos en vivo.
  const [activeThreadId, setActiveThreadId] = useState(null);

  // Notificaciones nativas del navegador: permiso pedido por el usuario
  // desde la campanita. Sin permiso, las alertas solo se ven dentro de la
  // app (no hace falta para que la app funcione).
  const [notifPermission, setNotifPermission] = useState(
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );

  const requestNotifPermission = async () => {
    if (typeof Notification === 'undefined') return;
    const result = await Notification.requestPermission();
    setNotifPermission(result);
  };

  const notifyBrowser = (title, body) => {
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
    try {
      new Notification(title, { body, icon: undefined });
    } catch {
      // algunos navegadores/entornos no soportan `new Notification`, no pasa nada
    }
  };

  // Qué hogar/refugio corresponde a la sesión actualmente logueada, y qué
  // mascota del hogar se está viendo (un hogar puede tener varias).
  const [currentHouseholdId, setCurrentHouseholdId] = useState(null);
  const [currentShelterId, setCurrentShelterId] = useState(null);
  const [currentAdminId, setCurrentAdminId] = useState(null);
  const [selectedPetId, setSelectedPetId] = useState(null);

  const currentAdmin = admins.find((a) => a.id === currentAdminId) || null;
  const isSuperAdmin = currentAdmin?.role === 'Super admin';

  // Si hay un proyecto de Supabase conectado (ver .env / lib/supabaseClient),
  // reemplazamos los datos de ejemplo por los datos reales de la base ni
  // bien se monta la app. Sin backend configurado, todo sigue funcionando
  // igual que antes (modo demo, en memoria).
  useEffect(() => {
    if (!backendEnabled) return;
    (async () => {
      try {
        const data = await backend.fetchAll();
        setShelters(data.shelters);
        setHouseholds(data.households);
        setPets(data.pets);
        setListings(data.listings);
        setAdmins(data.admins);
        if (data.mentors?.length) setMentors(data.mentors);
        if (data.settings) setSettings(data.settings);
        const log = await backend.fetchAuditLog();
        setAuditLog(log);
      } catch (err) {
        console.error('No se pudo cargar la base real de Supabase:', err);
      }
    })();
  }, []);

  // Chat persistente: cuando hay un hogar logueado y backend real, traemos
  // el historial guardado y nos suscribimos a mensajes nuevos en vivo.
  useEffect(() => {
    if (!backendEnabled || !currentHouseholdId) return;
    let unsubscribe = () => {};
    (async () => {
      try {
        const history = await backend.fetchMessages(currentHouseholdId);
        setMessages(history);
        unsubscribe = backend.subscribeMessages(currentHouseholdId, (msg) => {
          setMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]));
        });
      } catch (err) {
        console.error('No se pudo cargar/suscribir el chat:', err);
      }
    })();
    return () => unsubscribe();
  }, [currentHouseholdId]);

  // El adoptante siempre tiene abierto el hilo de mensajería directa de su
  // propio hogar; el refugio lo activa/desactiva a mano al abrir/cerrar un
  // hogar en "Familias" (ver openHouseholdThread más abajo).
  useEffect(() => {
    if (currentHouseholdId) setActiveThreadId(currentHouseholdId);
  }, [currentHouseholdId]);

  const openHouseholdThread = (householdId) => setActiveThreadId(householdId);
  const closeHouseholdThread = () => {
    if (!currentHouseholdId) setActiveThreadId(null);
  };

  // Mensajería directa refugio ↔ familia: traemos el historial real y nos
  // suscribimos en vivo al hilo activo, cuando hay backend conectado.
  useEffect(() => {
    if (!backendEnabled || !activeThreadId) return;
    let unsubscribe = () => {};
    (async () => {
      try {
        const history = await backend.fetchShelterMessages(activeThreadId);
        setShelterMessages((prev) => ({ ...prev, [activeThreadId]: history }));
        unsubscribe = backend.subscribeShelterMessages(activeThreadId, (msg) => {
          setShelterMessages((prev) => {
            const existing = prev[activeThreadId] || [];
            if (existing.some((m) => m.id === msg.id)) return prev;
            return { ...prev, [activeThreadId]: [...existing, msg] };
          });
          if (msg.from === 'refugio' && activeThreadId === currentHouseholdId) {
            notifyBrowser('Mensaje de tu refugio', msg.text);
          }
        });
      } catch (err) {
        console.error('No se pudo cargar/suscribir la mensajería directa:', err);
      }
    })();
    return () => unsubscribe();
  }, [activeThreadId]);

  // Historial de auditoría: registra quién hizo qué acción administrativa
  // y cuándo. Queda en orden del más reciente al más viejo.
  const logAction = (action, target) => {
    const entry = {
      id: `log${auditLog.length + 1}-${Date.now()}`,
      adminName: currentAdmin?.name || 'Admin',
      adminRole: currentAdmin?.role || '—',
      action,
      target,
      time: new Date().toLocaleString('es-AR', { dateStyle: 'medium', timeStyle: 'short' }),
    };
    setAuditLog((prev) => [entry, ...prev]);
    if (backendEnabled) backend.insertAuditLog(entry).catch((err) => console.error(err));
  };

  // --- Derivados: relaciones resueltas, como un JOIN ------------------
  const household = households.find((h) => h.id === currentHouseholdId) || null;
  const myPets = pets.filter((p) => p.householdId === currentHouseholdId);
  const selectedPet = pets.find((p) => p.id === selectedPetId) || myPets[0] || null;

  const shelter = shelters.find((s) => s.id === currentShelterId) || null;
  const shelterHouseholds = households.filter((h) => h.shelterId === currentShelterId);
  const shelterPets = pets.filter((p) => shelterHouseholds.some((h) => h.id === p.householdId));
  const shelterListings = listings.filter((l) => l.shelterId === currentShelterId);

  // Mascota con nombre de refugio resuelto, para mostrar en el catálogo
  // de adopción que ve el adoptante (fotos + info de todos los refugios).
  const listingsWithShelter = listings.map((l) => ({
    ...l,
    shelterName: shelters.find((s) => s.id === l.shelterId)?.name || 'Refugio',
  }));

  // Mentora realmente asignada al hogar logueado (antes era un nombre fijo
  // para todos). Si el refugio todavía no asignó ninguna, mostramos un
  // estado vacío en vez de inventar una.
  const assignedMentor = mentors.find((m) => m.id === household?.mentorId) || null;

  // Hilo de mensajería directa (refugio ↔ familia) del hogar logueado /
  // visto, separado del chat con la mentora.
  const householdMessages = shelterMessages[currentHouseholdId] || [];

  // --- Centro de notificaciones ---------------------------------------
  // Adoptante: tareas de cuidado pendientes de sus propias mascotas.
  const myTaskNotifications = myPets.flatMap((p) =>
    p.tasks.filter((t) => !t.done).map((t) => ({
      id: `task-${t.id}`,
      kind: 'tarea',
      title: `${t.title} · ${p.name}`,
      detail: `${t.date} · ${t.subtitle}`,
    }))
  );
  // Refugio: hogares marcados con alerta (requieren seguimiento).
  const alertNotifications = shelterHouseholds
    .filter((h) => h.alert)
    .map((h) => ({
      id: `alert-${h.id}`,
      kind: 'alerta',
      title: `${h.members.join(' y ')} requiere seguimiento`,
      detail: 'Marcado con alerta por el equipo del refugio',
    }));

  const toggleTask = (taskId) => {
    if (!selectedPet) return;
    setPets((prev) =>
      prev.map((p) =>
        p.id !== selectedPet.id
          ? p
          : { ...p, tasks: p.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)) }
      )
    );
  };

  const sendMessage = (text) => {
    if (!text.trim()) return;
    if (backendEnabled && currentHouseholdId) {
      // En modo real no lo agregamos "a mano": queda persistido en la base
      // y vuelve por la suscripción en vivo (así el chat es el mismo para
      // cualquier dispositivo donde el hogar inicie sesión).
      backend.sendMessage(currentHouseholdId, 'me', text).catch((err) => console.error('No se pudo enviar el mensaje:', err));
      return;
    }
    setMessages((prev) => [
      ...prev,
      { id: `m${prev.length + 1}`, from: 'me', text, time: 'ahora' },
    ]);
  };

  // El refugio asigna o cambia la mentora de acompañamiento de un hogar.
  const assignMentor = (householdId, mentorId) => {
    const h = households.find((x) => x.id === householdId);
    const m = mentors.find((x) => x.id === mentorId);
    setHouseholds((prev) => prev.map((x) => (x.id === householdId ? { ...x, mentorId } : x)));
    if (currentAdmin) logAction('Asignó una mentora', `${m?.name || 'Sin asignar'} → ${h?.members?.join(' y ') || householdId}`);
    if (backendEnabled) backend.writeHousehold(householdId, { mentorId }).catch((err) => console.error('No se pudo guardar la mentora asignada:', err));
  };

  // Mensajería directa refugio ↔ familia, separada del chat con la
  // mentora. `from` es 'familia' (lo manda el hogar adoptante) o
  // 'refugio' (lo manda el panel del refugio).
  const sendHouseholdMessage = (householdId, from, text) => {
    if (!householdId || !text.trim()) return;
    if (backendEnabled) {
      // En modo real no lo agregamos "a mano": queda persistido y vuelve
      // por la suscripción en vivo (igual que el chat con la mentora).
      backend.sendShelterDirectMessage(householdId, from, text).catch((err) => console.error('No se pudo enviar el mensaje directo:', err));
      return;
    }
    const entry = { id: `sm${Date.now()}`, from, text, time: 'ahora' };
    setShelterMessages((prev) => ({ ...prev, [householdId]: [...(prev[householdId] || []), entry] }));
    if (from === 'refugio') notifyBrowser('Mensaje de tu refugio', text);
  };

  const sendShelterMessage = (text) => sendHouseholdMessage(currentHouseholdId, 'familia', text);
  const sendRefugioMessage = (householdId, text) => sendHouseholdMessage(householdId, 'refugio', text);

  // Sube una foto real (cámara del celular o galería) a Supabase Storage
  // cuando hay backend conectado; si no, cae al modo demo (data URL local,
  // solo visible en este navegador).
  const uploadPhoto = async (file) => {
    if (backendEnabled) {
      return backend.uploadPetPhoto(file);
    }
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  // Alta de una mascota más para el hogar logueado (un hogar puede tener
  // 1 o varias mascotas).
  const addPet = (data) => {
    if (!household) return;
    const newPet = {
      id: `p${nextPetId++}`,
      householdId: household.id,
      species: 'Perro',
      sex: 'Sin dato',
      age: '—',
      weight: '—',
      vaccines: [],
      tasks: [],
      photo: pawAvatar(data.name || 'mascota', data.species === 'Gato' ? '🐱' : '🐶'),
      ...data,
    };
    setPets((prev) => [...prev, newPet]);
    setSelectedPetId(newPet.id);
    if (backendEnabled) {
      backend.insertPet(newPet).catch((err) => console.error('No se pudo guardar la mascota:', err));
    }
  };

  // El adoptante puede actualizar la foto de su propia mascota (por ej.
  // subir una foto real luego de registrarla).
  const setPetPhoto = (petId, photo) => {
    setPets((prev) => prev.map((p) => (p.id === petId ? { ...p, photo } : p)));
    if (backendEnabled) {
      backend.writePet(petId, { photo }).catch((err) => console.error('No se pudo guardar la foto:', err));
    }
  };

  // El refugio publica/edita/retira fichas de mascotas en adopción, cada
  // una con su foto e información, visibles para todos los adoptantes.
  const addListing = (data) => {
    if (!currentShelterId) return;
    const newListing = {
      id: `l${nextListingId++}`,
      shelterId: currentShelterId,
      species: 'Perro',
      breed: '—',
      age: '—',
      sex: 'Sin dato',
      description: '',
      photo: pawAvatar(data.name || 'mascota', data.species === 'Gato' ? '🐱' : '🐶'),
      ...data,
    };
    setListings((prev) => [newListing, ...prev]);
    if (backendEnabled) {
      backend
        .insertListing(currentShelterId, newListing)
        .then(({ data, error }) => {
          if (error) throw error;
          // Reemplazamos el id temporal por el real que asignó la base.
          setListings((prev) => prev.map((l) => (l.id === newListing.id ? { ...l, id: data.id } : l)));
        })
        .catch((err) => console.error('No se pudo publicar la mascota en adopción:', err));
    }
  };

  const updateListing = (id, data) => {
    setListings((prev) => prev.map((l) => (l.id === id ? { ...l, ...data } : l)));
    if (backendEnabled) {
      backend.writeListing(id, data).catch((err) => console.error('No se pudo guardar la ficha:', err));
    }
  };

  const removeListing = (id) => {
    setListings((prev) => prev.filter((l) => l.id !== id));
    if (backendEnabled) {
      backend.deleteListing(id).catch((err) => console.error('No se pudo quitar la ficha:', err));
    }
  };

  // Elegir un perfil deja a los otros dos completamente inaccesibles: cada
  // acción que entra a un rol limpia por completo el estado de los demás.
  const chooseAdoptante = () => {
    setRole('adoptante');
    setCurrentShelterId(null);
  };

  const chooseRefugio = () => {
    setRole('refugio');
    setOnboardingDone(false);
    setExperience(null);
    setCurrentHouseholdId(null);
    setSelectedPetId(null);
  };

  const chooseAdmin = () => {
    setRole('admin');
    setOnboardingDone(false);
    setExperience(null);
    setCurrentHouseholdId(null);
    setSelectedPetId(null);
    setCurrentShelterId(null);
  };

  // Registro de un adoptante: crea el hogar (1 o 2 integrantes, según si
  // adopta en pareja) y su primera mascota, ligados al refugio elegido.
  const registerOwner = async (data) => {
    if (backendEnabled) {
      const members = [data.name, data.partnerName].filter(Boolean);
      const { household: newHousehold, pet: newPet } = await backend.signUpOwner({
        email: data.email,
        password: data.password,
        members,
        city: data.city || '—',
        shelterId: data.shelterId || null,
        petName: data.petName,
        petSpecies: data.petSpecies || 'Perro',
        petPhoto: data.petPhoto || null,
      });
      chooseAdoptante();
      setHouseholds((prev) => [newHousehold, ...prev]);
      setPets((prev) => [...prev, newPet]);
      setCurrentHouseholdId(newHousehold.id);
      setSelectedPetId(newPet.id);
      return;
    }
    chooseAdoptante();
    const members = [data.name, data.partnerName].filter(Boolean);
    const newHousehold = {
      id: `ho${nextHouseholdId++}`,
      members,
      email: data.email,
      city: data.city || '—',
      shelterId: data.shelterId || null,
      joined: 'hoy',
      status: 'En adaptación',
      alert: false,
    };
    const newPet = {
      id: `p${nextPetId++}`,
      householdId: newHousehold.id,
      name: data.petName,
      species: data.petSpecies || 'Perro',
      breed: '—',
      sex: 'Sin dato',
      age: '—',
      weight: '—',
      vaccines: [],
      tasks: [],
      photo: data.petPhoto || pawAvatar(data.petName || 'mascota', data.petSpecies === 'Gato' ? '🐱' : '🐶'),
    };
    setHouseholds((prev) => [newHousehold, ...prev]);
    setPets((prev) => [...prev, newPet]);
    setCurrentHouseholdId(newHousehold.id);
    setSelectedPetId(newPet.id);
  };

  const loginOwner = async (email, password) => {
    if (backendEnabled) {
      const { household: h, pets: ownPets } = await backend.signInOwner(email, password);
      chooseAdoptante();
      setOnboardingDone(true);
      setHouseholds((prev) => (prev.some((x) => x.id === h.id) ? prev : [h, ...prev]));
      setPets((prev) => [...prev.filter((p) => p.householdId !== h.id), ...ownPets]);
      setCurrentHouseholdId(h.id);
      setSelectedPetId(ownPets[0]?.id || null);
      return;
    }
    chooseAdoptante();
    setOnboardingDone(true);
    setCurrentHouseholdId('ho1');
    setSelectedPetId('p1');
  };

  const registerShelter = async (data) => {
    if (backendEnabled) {
      const newShelter = await backend.signUpShelter({
        email: data.email,
        password: data.password,
        name: data.name,
        city: data.city,
      });
      chooseRefugio();
      setShelters((prev) => [newShelter, ...prev]);
      setCurrentShelterId(newShelter.id);
      return;
    }
    chooseRefugio();
    const newShelter = {
      id: `sh${nextShelterId++}`,
      name: data.name,
      email: data.email,
      city: data.city,
      joined: 'hoy',
      status: 'Pendiente de revisión',
    };
    setShelters((prev) => [newShelter, ...prev]);
    setCurrentShelterId(newShelter.id);
  };

  const loginShelter = async (email, password) => {
    if (backendEnabled) {
      const s = await backend.signInShelter(email, password);
      chooseRefugio();
      setShelters((prev) => (prev.some((x) => x.id === s.id) ? prev : [s, ...prev]));
      setCurrentShelterId(s.id);
      return;
    }
    chooseRefugio();
    setCurrentShelterId('sh1');
  };

  const loginAdmin = async (email, password) => {
    if (backendEnabled) {
      const a = await backend.signInAdmin(email, password);
      chooseAdmin();
      setAdmins((prev) => (prev.some((x) => x.id === a.id) ? prev : [a, ...prev]));
      setCurrentAdminId(a.id);
      return;
    }
    chooseAdmin();
    const match = admins.find((a) => a.email.toLowerCase() === (email || '').toLowerCase());
    setCurrentAdminId(match ? match.id : admins[0]?.id || null);
  };

  // Logout total: vuelve a la pantalla de elección de perfil y borra
  // cualquier rastro de la sesión anterior (adoptante, refugio o admin).
  const logout = () => {
    if (backendEnabled) backend.signOut().catch(() => {});
    setRole(null);
    setOnboardingDone(false);
    setExperience(null);
    setCurrentHouseholdId(null);
    setCurrentShelterId(null);
    setCurrentAdminId(null);
    setSelectedPetId(null);
  };

  // --- Funcionalidades propias del admin: editar y moderar el registro
  //     global de hogares adoptantes, sus mascotas y los refugios -------
  // Cada acción queda registrada en el historial de auditoría con quién
  // la hizo y cuándo.
  const updateHousehold = (id, data) => {
    const h = households.find((x) => x.id === id);
    setHouseholds((prev) => prev.map((h) => (h.id === id ? { ...h, ...data } : h)));
    logAction('Editó un hogar adoptante', h?.members?.join(' y ') || id);
    if (backendEnabled) backend.writeHousehold(id, data).catch((err) => console.error(err));
  };

  const toggleHouseholdStatus = (id) => {
    const h = households.find((x) => x.id === id);
    const next = h?.status === 'Suspendido' ? 'Al día' : 'Suspendido';
    setHouseholds((prev) =>
      prev.map((h) => (h.id === id ? { ...h, status: h.status === 'Suspendido' ? 'Al día' : 'Suspendido' } : h))
    );
    logAction(next === 'Suspendido' ? 'Suspendió un hogar adoptante' : 'Reactivó un hogar adoptante', h?.members?.join(' y ') || id);
    if (backendEnabled) backend.writeHousehold(id, { status: next }).catch((err) => console.error(err));
  };

  const removeHousehold = (id) => {
    const h = households.find((x) => x.id === id);
    setHouseholds((prev) => prev.filter((h) => h.id !== id));
    setPets((prev) => prev.filter((p) => p.householdId !== id)); // borrado en cascada de sus mascotas
    logAction('Eliminó un hogar adoptante (y sus mascotas)', h?.members?.join(' y ') || id);
    if (backendEnabled) backend.deleteHousehold(id).catch((err) => console.error(err));
  };

  const updateShelterRecord = (id, data) => {
    const s = shelters.find((x) => x.id === id);
    setShelters((prev) => prev.map((s) => (s.id === id ? { ...s, ...data } : s)));
    logAction('Editó un refugio', s?.name || id);
    if (backendEnabled) backend.writeShelter(id, data).catch((err) => console.error(err));
  };

  const toggleShelterStatus = (id) => {
    const s = shelters.find((x) => x.id === id);
    const next = s?.status === 'Activo' ? 'Suspendido' : 'Activo';
    setShelters((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: s.status === 'Activo' ? 'Suspendido' : 'Activo' } : s))
    );
    logAction(next === 'Suspendido' ? 'Suspendió un refugio' : 'Reactivó un refugio', s?.name || id);
    if (backendEnabled) backend.writeShelter(id, { status: next }).catch((err) => console.error(err));
  };

  const approveShelter = (id) => {
    const s = shelters.find((x) => x.id === id);
    setShelters((prev) => prev.map((s) => (s.id === id ? { ...s, status: 'Activo' } : s)));
    logAction('Aprobó un refugio pendiente de revisión', s?.name || id);
    if (backendEnabled) backend.writeShelter(id, { status: 'Activo' }).catch((err) => console.error(err));
  };

  const removeShelter = (id) => {
    const s = shelters.find((x) => x.id === id);
    setShelters((prev) => prev.filter((s) => s.id !== id));
    // Borrado en cascada: sin refugio, se eliminan sus hogares y mascotas.
    const orphanHouseholdIds = households.filter((h) => h.shelterId === id).map((h) => h.id);
    setHouseholds((prev) => prev.filter((h) => h.shelterId !== id));
    setPets((prev) => prev.filter((p) => !orphanHouseholdIds.includes(p.householdId)));
    logAction('Eliminó un refugio (y sus hogares/mascotas)', s?.name || id);
    // La base ya hace el borrado en cascada sola (foreign keys ON DELETE CASCADE).
    if (backendEnabled) backend.deleteShelter(id).catch((err) => console.error(err));
  };

  const toggleSetting = (key) => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
    logAction('Cambió un parámetro de la plataforma', key);
    if (backendEnabled) backend.writeSettings({ [key]: !settings[key] }).catch((err) => console.error(err));
  };

  // --- Gestión de cuentas de administrador (solo super admin) ----------
  const addAdmin = (data) => {
    const newAdmin = {
      id: `a${nextAdminId++}`,
      status: 'Activo',
      joined: new Date().toLocaleDateString('es-AR', { day: 'numeric', month: 'short', year: 'numeric' }),
      role: 'Moderador',
      ...data,
    };
    setAdmins((prev) => [newAdmin, ...prev]);
    logAction('Invitó una cuenta de administrador', `${newAdmin.name} (${newAdmin.role})`);
    if (backendEnabled) {
      // La Edge Function invite-admin crea de una la cuenta de Auth (le
      // manda un email para elegir contraseña) y la fila en `admins`. Si
      // todavía no está desplegada, caemos al alta manual de antes y
      // avisamos en la consola (ver supabase/functions/invite-admin).
      backend
        .inviteAdmin({ name: newAdmin.name, email: newAdmin.email, role: newAdmin.role })
        .then((row) => setAdmins((prev) => prev.map((x) => (x.id === newAdmin.id ? row : x))))
        .catch((err) => {
          console.error('No se pudo invitar automáticamente (¿está desplegada la función invite-admin?):', err);
          backend
            .insertAdmin({ name: newAdmin.name, email: newAdmin.email, role: newAdmin.role, status: newAdmin.status })
            .then(({ data: row, error }) => {
              if (error) throw error;
              setAdmins((prev) => prev.map((x) => (x.id === newAdmin.id ? { ...x, id: row.id } : x)));
            })
            .catch((err2) => console.error(err2));
        });
    }
  };

  const updateAdminRecord = (id, data) => {
    const a = admins.find((x) => x.id === id);
    setAdmins((prev) => prev.map((x) => (x.id === id ? { ...x, ...data } : x)));
    logAction('Editó una cuenta de administrador', a?.name || id);
    if (backendEnabled) backend.writeAdmin(id, data).catch((err) => console.error(err));
  };

  const toggleAdminStatus = (id) => {
    const a = admins.find((x) => x.id === id);
    const next = a?.status === 'Suspendido' ? 'Activo' : 'Suspendido';
    setAdmins((prev) => prev.map((x) => (x.id === id ? { ...x, status: next } : x)));
    logAction(next === 'Suspendido' ? 'Suspendió una cuenta de administrador' : 'Reactivó una cuenta de administrador', a?.name || id);
    if (backendEnabled) backend.writeAdmin(id, { status: next }).catch((err) => console.error(err));
  };

  const removeAdmin = (id) => {
    const a = admins.find((x) => x.id === id);
    setAdmins((prev) => prev.filter((x) => x.id !== id));
    logAction('Eliminó una cuenta de administrador', a?.name || id);
    if (backendEnabled) backend.deleteAdmin(id).catch((err) => console.error(err));
  };

  // --- Convertir una mascota en adopción en un hogar adoptante real,
  //     cuando la adopción se concreta -----------------------------------
  const adoptListing = (listingId, { member1, member2, email, city }) => {
    const listing = listings.find((l) => l.id === listingId);
    if (!listing) return;
    const newHousehold = {
      id: `ho${nextHouseholdId++}`,
      members: [member1, member2].filter(Boolean),
      email,
      city,
      shelterId: listing.shelterId,
      joined: new Date().toLocaleDateString('es-AR', { day: 'numeric', month: 'short', year: 'numeric' }),
      status: 'En adaptación',
      alert: false,
    };
    const newPet = {
      id: `p${nextPetId++}`,
      householdId: newHousehold.id,
      name: listing.name,
      species: listing.species,
      breed: listing.breed,
      sex: listing.sex,
      age: listing.age,
      weight: '—',
      photo: listing.photo,
      vaccines: [],
      tasks: [],
    };
    setHouseholds((prev) => [newHousehold, ...prev]);
    setPets((prev) => [...prev, newPet]);
    setListings((prev) => prev.filter((l) => l.id !== listingId));
    logAction('Convirtió una mascota en adopción en un hogar adoptante', `${listing.name} → ${[member1, member2].filter(Boolean).join(' y ')}`);
    // Nota: en modo real esto todavía crea el hogar sin una cuenta de auth
    // propia (la familia no eligió contraseña acá); el refugio puede
    // invitarla después a crear su login desde /registro/adoptante.
    if (backendEnabled) {
      supabase
        .from('households')
        .insert({ members: newHousehold.members, email, city, shelter_id: listing.shelterId })
        .select()
        .single()
        .then(({ data: hRow, error: hErr }) => {
          if (hErr) throw hErr;
          setHouseholds((prev) => prev.map((h) => (h.id === newHousehold.id ? { ...h, id: hRow.id } : h)));
          return backend.insertPet({ ...newPet, householdId: hRow.id });
        })
        .then((res) => {
          if (res?.error) throw res.error;
          if (res?.data) setPets((prev) => prev.map((p) => (p.id === newPet.id ? { ...p, id: res.data.id, householdId: res.data.household_id } : p)));
        })
        .then(() => backend.deleteListing(listingId))
        .catch((err) => console.error('No se pudo convertir la ficha en hogar adoptante:', err));
    }
  };

  const value = {
    role,
    isAdoptante: role === 'adoptante',
    isRefugio: role === 'refugio',
    isAdmin: role === 'admin',
    theme,
    toggleTheme,
    backendEnabled,
    uploadPhoto,
    onboardingDone,
    setOnboardingDone,
    chooseAdoptante,
    experience,
    setExperience,
    messages,
    sendMessage,
    faqs,

    // --- sesión de adoptante ---
    household,
    pets: myPets,
    pet: selectedPet,
    selectedPetId,
    setSelectedPetId,
    addPet,
    toggleTask,
    setPetPhoto,
    owner: { name: household?.members?.[0]?.split(' ')[0] || 'Cami' },
    registerOwner,
    loginOwner,
    listings: listingsWithShelter,
    mentor: assignedMentor || { name: 'Sin asignar', status: 'Tu refugio todavía no te asignó una mentora' },
    householdMessages,
    sendShelterMessage,
    notifications: myTaskNotifications,
    notifPermission,
    requestNotifPermission,

    // --- sesión de refugio ---
    shelter,
    shelterHouseholds,
    shelterPets,
    shelterListings,
    addListing,
    updateListing,
    removeListing,
    registerShelter,
    loginShelter,
    mentors,
    assignMentor,
    shelterMessagesByHousehold: shelterMessages,
    sendRefugioMessage,
    shelterNotifications: alertNotifications,
    openHouseholdThread,
    closeHouseholdThread,

    logout,

    // --- admin: ve y edita TODO el registro global ---
    loginAdmin,
    shelters,
    households,
    allPets: pets,
    settings,
    updateHousehold,
    toggleHouseholdStatus,
    removeHousehold,
    updateShelterRecord,
    toggleShelterStatus,
    approveShelter,
    removeShelter,
    toggleSetting,
    admins,
    currentAdmin,
    isSuperAdmin,
    addAdmin,
    updateAdminRecord,
    toggleAdminStatus,
    removeAdmin,
    auditLog,
    adoptListing,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
