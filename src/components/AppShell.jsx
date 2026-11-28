import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useApp } from '../data/store';
import { NotificationBell } from './NotificationBell';

const navItems = [
  { to: '/inicio', label: 'Inicio', icon: HomeIcon },
  { to: '/calendario', label: 'Calendario', icon: CalendarIcon },
  { to: '/ficha-clinica', label: 'Ficha clínica', icon: HeartIcon },
  { to: '/adoptar', label: 'Adoptar', icon: PawIcon },
  { to: '/mentora', label: 'Mentora', icon: ChatIcon },
  { to: '/mensajes-refugio', label: 'Refugio', icon: HouseIcon },
  { to: '/ayuda', label: 'Ayuda', icon: BookIcon },
];

export default function AppShell() {
  const { logout, theme, toggleTheme, notifications } = useApp();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[var(--color-cream)] md:flex">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex md:flex-col md:w-64 md:shrink-0 border-r border-[var(--color-line)] bg-white px-5 py-6">
        <div className="flex items-center justify-between">
          <Brand />
          <NotificationBell items={notifications} emptyLabel="Sin tareas pendientes" />
        </div>
        <nav className="mt-10 flex flex-col gap-1">
          {navItems.map((item) => (
            <SideLink key={item.to} {...item} />
          ))}
        </nav>
        <div className="mt-auto pt-6 flex items-center justify-between">
          <button onClick={handleLogout} className="text-xs text-ink/40 text-left hover:text-[var(--color-forest)]">
            Cerrar sesión
          </button>
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="md:hidden sticky top-0 z-20 flex items-center justify-between px-5 py-4 bg-white/90 backdrop-blur border-b border-[var(--color-line)]">
        <Brand compact />
        <div className="flex items-center gap-3">
          <NotificationBell items={notifications} emptyLabel="Sin tareas pendientes" />
          <ThemeToggle theme={theme} onToggle={toggleTheme} compact />
          <button onClick={handleLogout} className="text-xs font-semibold text-ink/40">Salir</button>
        </div>
      </header>

      <main className="flex-1 min-h-screen pb-24 md:pb-0">
        <div className="mx-auto max-w-3xl px-5 py-6 md:px-10 md:py-10">
          <Outlet />
        </div>
      </main>

      {/* Mobile bottom tabs */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-20 bg-white border-t border-[var(--color-line)] px-2 pt-2 pb-[max(env(safe-area-inset-bottom),10px)]">
        <div className="flex justify-between">
          {navItems.map((item) => (
            <TabLink key={item.to} {...item} />
          ))}
        </div>
      </nav>
    </div>
  );
}

export function ThemeToggle({ theme, onToggle, compact }) {
  const isDark = theme === 'dark';
  return (
    <button
      onClick={onToggle}
      aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
      className={`btn-playful flex items-center justify-center rounded-full border border-[var(--color-line)] bg-[var(--color-sand)]/50 text-ink/70 ${
        compact ? 'w-9 h-9' : 'w-8 h-8'
      }`}
    >
      {isDark ? (
        <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4">
          <path d="M12 3.5v2M12 18.5v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M3.5 12h2M18.5 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="12" cy="12" r="4.2" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4">
          <path d="M20 14.2A8.2 8.2 0 1 1 9.8 4a6.4 6.4 0 0 0 10.2 10.2Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        </svg>
      )}
    </button>
  );
}

function PawIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <ellipse cx="12" cy="16" rx="5.2" ry="4.2" stroke="currentColor" strokeWidth="1.8" />
      <ellipse cx="6" cy="9" rx="1.8" ry="2.4" stroke="currentColor" strokeWidth="1.8" />
      <ellipse cx="11" cy="6" rx="1.8" ry="2.4" stroke="currentColor" strokeWidth="1.8" />
      <ellipse cx="16.5" cy="6.5" rx="1.8" ry="2.4" stroke="currentColor" strokeWidth="1.8" />
      <ellipse cx="19.5" cy="10.5" rx="1.8" ry="2.4" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

function Brand({ compact }) {
  return (
    <div className="flex items-center gap-2">
      <div className="w-9 h-9 blob-shape bg-[var(--color-forest)] text-[var(--color-mustard-soft)] flex items-center justify-center font-bold">
        H
      </div>
      {!compact && <span className="text-lg font-bold tracking-tight">Huellitas</span>}
      {compact && <span className="text-base font-bold tracking-tight">Huellitas</span>}
    </div>
  );
}

function SideLink({ to, label, icon: Icon }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
          isActive
            ? 'bg-[var(--color-sage)] text-[var(--color-forest-dark)]'
            : 'text-ink/60 hover:bg-[var(--color-sand)]/60 hover:text-ink'
        }`
      }
    >
      <Icon className="w-5 h-5 shrink-0" />
      {label}
    </NavLink>
  );
}

function TabLink({ to, label, icon: Icon }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex flex-col items-center gap-1 px-2 py-1 text-[11px] font-medium ${
          isActive ? 'text-[var(--color-forest)]' : 'text-ink/40'
        }`
      }
    >
      {({ isActive }) => (
        <>
          <Icon className="w-5 h-5" filled={isActive} />
          {label}
        </>
      )}
    </NavLink>
  );
}

function HomeIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M4 11.5 12 4l8 7.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6 10v9a1 1 0 0 0 1 1h3v-5a2 2 0 0 1 4 0v5h3a1 1 0 0 0 1-1v-9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function CalendarIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <rect x="4" y="5.5" width="16" height="15" rx="2.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="M8 3.5v4M16 3.5v4M4 10h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
function HeartIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M12 20s-7.5-4.6-9.8-9.1C.9 7.8 2.6 4.5 6 4a5 5 0 0 1 6 2 5 5 0 0 1 6-2c3.4.5 5.1 3.8 3.8 6.9C19.5 15.4 12 20 12 20Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}
function ChatIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M4 5h16v11H9l-4 4v-4H4V5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}
function HouseIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M4 11.5 12 4l8 7.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6 10v9a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9.5 20v-5h5v5" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}
function BookIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M5 4.5h7a3 3 0 0 1 3 3V20H8a3 3 0 0 1-3-3V4.5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M15 7.5h4V17a3 3 0 0 1-3 3h-1" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}
