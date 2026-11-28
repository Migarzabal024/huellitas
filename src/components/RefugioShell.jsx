import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useApp } from '../data/store';
import { ThemeToggle } from './AppShell';
import { NotificationBell } from './NotificationBell';

const navItems = [
  { to: '/refugio/inicio', label: 'Inicio', icon: HomeIcon },
  { to: '/refugio/familias', label: 'Familias', icon: FamiliesIcon },
  { to: '/refugio/mascotas', label: 'Mascotas', icon: PawIcon },
  { to: '/refugio/perfil', label: 'Perfil', icon: ProfileIcon },
];

export default function RefugioShell() {
  const { logout: doLogout, theme, toggleTheme, shelterNotifications } = useApp();
  const navigate = useNavigate();

  const logout = () => {
    doLogout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[var(--color-cream)] md:flex">
      <aside className="hidden md:flex md:flex-col md:w-64 md:shrink-0 border-r border-[var(--color-line)] bg-white px-5 py-6">
        <div className="flex items-center justify-between">
          <Brand />
          <NotificationBell items={shelterNotifications} emptyLabel="Sin alertas por ahora" />
        </div>
        <nav className="mt-10 flex flex-col gap-1">
          {navItems.map((item) => (
            <SideLink key={item.to} {...item} />
          ))}
        </nav>
        <div className="mt-auto pt-6 flex items-center justify-between">
          <button onClick={logout} className="text-xs text-ink/40 text-left hover:text-[var(--color-forest)]">
            Cerrar sesión
          </button>
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
        </div>
      </aside>

      <header className="md:hidden sticky top-0 z-20 flex items-center justify-between px-5 py-4 bg-white/90 backdrop-blur border-b border-[var(--color-line)]">
        <Brand compact />
        <div className="flex items-center gap-3">
          <NotificationBell items={shelterNotifications} emptyLabel="Sin alertas por ahora" />
          <ThemeToggle theme={theme} onToggle={toggleTheme} compact />
          <button onClick={logout} className="text-xs font-semibold text-ink/40">Salir</button>
        </div>
      </header>

      <main className="flex-1 min-h-screen pb-24 md:pb-0">
        <div className="mx-auto max-w-3xl px-5 py-6 md:px-10 md:py-10">
          <Outlet />
        </div>
      </main>

      <nav className="md:hidden fixed bottom-0 inset-x-0 z-20 bg-white border-t border-[var(--color-line)] px-2 pt-2 pb-[max(env(safe-area-inset-bottom),10px)]">
        <div className="flex justify-around">
          {navItems.map((item) => (
            <TabLink key={item.to} {...item} />
          ))}
        </div>
      </nav>
    </div>
  );
}

function Brand({ compact }) {
  return (
    <div className="flex items-center gap-2">
      <div className="w-9 h-9 blob-shape bg-[var(--color-forest)] text-[var(--color-mustard-soft)] flex items-center justify-center font-bold">
        H
      </div>
      <span className={`font-bold tracking-tight ${compact ? 'text-base' : 'text-lg'}`}>Huellitas · Refugio</span>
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
function FamiliesIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <circle cx="8" cy="8" r="3" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="16" cy="8" r="3" stroke="currentColor" strokeWidth="1.8" />
      <path d="M2.5 19c.5-3 2.7-5 5.5-5s5 2 5.5 5M11 19c.5-3 2.7-5 5.5-5s5 2 5.5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
function ProfileIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <circle cx="12" cy="8" r="3.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="M4.5 20c1-4 4-6 7.5-6s6.5 2 7.5 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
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
