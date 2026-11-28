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

export function AppProvider({ children }) {
  const [onboardingDone, setOnboardingDone] = useState(false);
  const [experience, setExperience] = useState(null);
  const [tasks, setTasks] = useState(initialTasks);
  const [messages, setMessages] = useState(initialMessages);
  const [ownerAccount, setOwnerAccount] = useState(null);

  const [refugioDone, setRefugioDone] = useState(false);
  const [shelter, setShelter] = useState({ name: 'Refugio Patitas Felices', email: '', city: 'Buenos Aires' });
  const [families] = useState(initialFamilies);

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

  const registerOwner = (data) => {
    setOwnerAccount(data);
  };

  const registerShelter = (data) => {
    setShelter((prev) => ({ ...prev, ...data }));
    setRefugioDone(true);
  };

  const value = {
    onboardingDone,
    setOnboardingDone,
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
    mentor: { name: 'Marina Acosta', status: 'En línea · suele responder rápido' },
    refugioDone,
    setRefugioDone,
    shelter,
    registerShelter,
    families,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
