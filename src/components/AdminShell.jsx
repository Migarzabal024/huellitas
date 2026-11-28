import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useApp } from '../data/store';
import { ThemeToggle } from './AppShell';

const baseNavItems = [
  { to: '/admin/inicio', label: 'Inicio', icon: HomeIcon },
  { to: '/admin/adoptantes', label: 'Adoptantes', icon: PawIcon },
  { to: '/admin/refugios', label: 'Refugios', icon: ShelterIcon },
  { to: '/admin/auditoria', label: 'Auditoría', icon: LogIcon },
];

const superAdminNavItems = [
  { to: '/admin/admins', label: 'Equipo', icon: TeamIcon },
  { to: '/admin/configuracion', label: 'Config.', icon: GearIcon },
];

export default function AdminShell() {
  const { logout: doLogout, theme, toggleTheme, isSuperAdmin, currentAdmin } = useApp();
  const navigate = useNavigate();
  const navItems = isSuperAdmin ? [...baseNavItems, ...superAdminNavItems] : baseNavItems;

  const logout = () => {
    doLogout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[var(--color-cream)] md:flex">
      <aside className="hidden md:flex md:flex-col md:w-64 md:shrink-0 border-r border-[var(--color-line)] bg-white px-5 py-6">
        <Brand />
        {currentAdmin && (
          <p className="mt-3 text-xs font-semibold text-ink/50">
            {currentAdmin.name} · <span className="text-[var(--color-forest)]">{currentAdmin.role}</span>
          </p>
        )}
        <nav className="mt-6 flex flex-col gap-1">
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
          <ThemeToggle theme={theme} onToggle={toggleTheme} compact />
          <button onClick={logout} className="text-xs font-semibold text-ink/40">Salir</button>
        </div>
      </header>

      <main className="flex-1 min-h-screen pb-24 md:pb-0">
        <div className="mx-auto max-w-4xl px-5 py-6 md:px-10 md:py-10">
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
      <div className="w-9 h-9 blob-shape bg-[var(--color-ink)] text-[var(--color-coral)] flex items-center justify-center font-bold">
        H
      </div>
      <span className={`font-bold tracking-tight ${compact ? 'text-base' : 'text-lg'}`}>Huellitas · Admin</span>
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
      <Icon className="w-5 h-5" />
      {label}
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
function PawIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <ellipse cx="7.5" cy="8" rx="2.2" ry="2.8" />
      <ellipse cx="12.5" cy="5.5" rx="2.2" ry="2.8" />
      <ellipse cx="17.5" cy="8" rx="2.2" ry="2.8" />
      <path d="M12.5 11c3.5 0 6 2.8 6 5.8 0 2.8-2.5 4.2-6 4.2s-6-1.4-6-4.2c0-3 2.5-5.8 6-5.8Z" />
    </svg>
  );
}
function ShelterIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M4 11.5 12 4l8 7.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6 10v9a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-9" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M10 20v-5h4v5" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}
function LogIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M12 7.5V12l3 2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}
function TeamIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <circle cx="9" cy="8" r="2.8" stroke="currentColor" strokeWidth="1.8" />
      <path d="M3.5 19c.8-3.2 3-4.8 5.5-4.8s4.7 1.6 5.5 4.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="16.5" cy="7.5" r="2.2" stroke="currentColor" strokeWidth="1.6" />
      <path d="M14.8 14.6c2.1.3 3.6 1.7 4.2 4.4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
function GearIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M12 3.5v2M12 18.5v2M20.5 12h-2M5.5 12h-2M17.7 6.3l-1.4 1.4M7.7 16.3l-1.4 1.4M17.7 17.7l-1.4-1.4M7.7 7.7 6.3 6.3"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}
