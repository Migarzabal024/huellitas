import { useState } from 'react';
import { useApp } from '../data/store';

const weekDays = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const monthNames = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];
function buildMonthGrid(year, month) {
  const first = new Date(year, month, 1);
  const startOffset = (first.getDay() + 6) % 7; // make Monday = 0
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  return cells;
}

export default function Calendario() {
  const { pets, household } = useApp();
  // Agenda combinada: todas las mascotas del hogar (puede ser 1 o varias).
  const tasks = pets.flatMap((p) => p.tasks.map((t) => ({ ...t, petName: p.name })));
  const taskDays = new Set(tasks.map((t) => Number(t.date.split(' ')[0])));
  const [cursor, setCursor] = useState(new Date(2026, 8, 1)); // Sept 2026
  const today = 16;
  const cells = buildMonthGrid(cursor.getFullYear(), cursor.getMonth());

  const changeMonth = (delta) => {
    setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + delta, 1));
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-coral)]">
          {pets.length > 1 ? `Plan de ${pets.map((p) => p.name).join(' y ')}` : `Plan de ${pets[0]?.name || 'tu mascota'}`}
        </p>
        <h1 className="text-2xl font-extrabold mt-1">Calendario</h1>
        <p className="text-ink/55 mt-1">
          {household?.members?.length > 1 ? 'Sus' : 'Tus'} próximos 6 meses de cuidados, en un solo lugar.
        </p>
      </div>

      <div className="bg-white rounded-3xl card-shadow p-5">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => changeMonth(-1)}
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[var(--color-sand)]/60 text-ink/60"
          >
            ‹
          </button>
          <p className="font-bold">
            {monthNames[cursor.getMonth()]} {cursor.getFullYear()}
          </p>
          <button
            onClick={() => changeMonth(1)}
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[var(--color-sand)]/60 text-ink/60"
          >
            ›
          </button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-ink/40 mb-2">
          {weekDays.map((d, i) => (
            <span key={i}>{d}</span>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {cells.map((day, i) => {
            const isToday = cursor.getMonth() === 8 && day === today;
            const hasTask = cursor.getMonth() === 8 && taskDays.has(day);
            return (
              <div key={i} className="aspect-square flex items-center justify-center">
                {day && (
                  <div
                    className={`relative w-full h-full flex items-center justify-center rounded-xl text-sm font-semibold ${
                      isToday
                        ? 'bg-[var(--color-coral)] text-[var(--color-ink-fixed)]'
                        : 'text-ink/80 hover:bg-[var(--color-sand)]/50'
                    }`}
                  >
                    {day}
                    {hasTask && !isToday && (
                      <span className="absolute bottom-1 w-1 h-1 rounded-full bg-[var(--color-coral)]" />
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-ink/40 mb-3">Próximamente</p>
        <h3 className="text-lg font-bold mb-3">Tu agenda</h3>
        <div className="space-y-3">
          {tasks.map((task) => (
            <div key={task.id} className="flex items-center gap-4 bg-white rounded-2xl card-shadow px-4 py-3">
              <div className="w-12 h-12 rounded-xl bg-[var(--color-sand)] flex flex-col items-center justify-center leading-none shrink-0">
                <span className="text-sm font-extrabold">{task.date.split(' ')[0]}</span>
                <span className="text-[10px] font-semibold text-ink/50">{task.date.split(' ')[1]}</span>
              </div>
              <div>
                <p className="font-semibold">
                  {task.title}
                  {pets.length > 1 && <span className="text-ink/40 font-normal"> · {task.petName}</span>}
                </p>
                <p className="text-sm text-ink/50">{task.subtitle}</p>
              </div>
            </div>
          ))}
          {tasks.length === 0 && (
            <p className="text-sm text-ink/45 bg-white rounded-2xl card-shadow px-4 py-4">
              No hay cuidados cargados todavía.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
