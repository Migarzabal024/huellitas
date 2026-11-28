import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './data/store';
import AppShell from './components/AppShell';
import RefugioShell from './components/RefugioShell';
import AdminShell from './components/AdminShell';
import Entrada from './pages/Entrada';
import ComoFunciona from './pages/ComoFunciona';
import Login from './pages/Login';
import Onboarding from './pages/Onboarding';
import RegistroAdoptante from './pages/RegistroAdoptante';
import RegistroRefugio from './pages/RegistroRefugio';
import Cuestionario from './pages/Cuestionario';
import Home from './pages/Home';
import Calendario from './pages/Calendario';
import FichaClinica from './pages/FichaClinica';
import Mentora from './pages/Mentora';
import MensajesRefugio from './pages/MensajesRefugio';
import Ayuda from './pages/Ayuda';
import RefugioHome from './pages/RefugioHome';
import RefugioFamilias from './pages/RefugioFamilias';
import RefugioPerfil from './pages/RefugioPerfil';
import RefugioMascotas from './pages/RefugioMascotas';
import Adoptar from './pages/Adoptar';
import AdminLogin from './pages/AdminLogin';
import AdminHome from './pages/AdminHome';
import AdminAdoptantes from './pages/AdminAdoptantes';
import AdminEditarAdoptante from './pages/AdminEditarAdoptante';
import AdminRefugios from './pages/AdminRefugios';
import AdminEditarRefugio from './pages/AdminEditarRefugio';
import AdminConfiguracion from './pages/AdminConfiguracion';
import AdminAdmins from './pages/AdminAdmins';
import AdminAuditoria from './pages/AdminAuditoria';

// Cada sesión tiene un único rol activo: adoptante, refugio o admin. Estos
// guards hacen cumplir esa separación en los tres sentidos: no solo impiden
// entrar sin haber elegido un perfil, sino que si ya hay uno activo, cierran
// el paso a las pantallas de los otros dos en lugar de dejarlas convivir.

function roleHome(role, onboardingDone) {
  if (role === 'adoptante') return onboardingDone ? '/inicio' : '/';
  if (role === 'refugio') return '/refugio/inicio';
  if (role === 'admin') return '/admin/inicio';
  return '/';
}

function RequireOnboarding({ children }) {
  const { role, onboardingDone } = useApp();
  if (role === 'refugio' || role === 'admin') return <Navigate to={roleHome(role)} replace />;
  if (role !== 'adoptante' || !onboardingDone) return <Navigate to="/" replace />;
  return children;
}

function RequireRefugio({ children }) {
  const { role, onboardingDone } = useApp();
  if (role === 'adoptante' || role === 'admin') return <Navigate to={roleHome(role, onboardingDone)} replace />;
  if (role !== 'refugio') return <Navigate to="/" replace />;
  return children;
}

function RequireAdmin({ children }) {
  const { role, onboardingDone } = useApp();
  if (role === 'adoptante' || role === 'refugio') return <Navigate to={roleHome(role, onboardingDone)} replace />;
  if (role !== 'admin') return <Navigate to="/" replace />;
  return children;
}

// Dentro del panel de admin, algunas pantallas (gestión de otros admins y
// configuración global de la plataforma) son exclusivas del super admin.
// Un moderador que intente entrar vuelve a su propio dashboard.
function RequireSuperAdmin({ children }) {
  const { role, isSuperAdmin } = useApp();
  if (role !== 'admin') return <Navigate to="/" replace />;
  if (!isSuperAdmin) return <Navigate to="/admin/inicio" replace />;
  return children;
}

// Pantallas previas al login (elegir perfil, ingresar, registrarse). Si la
// sesión ya tiene un rol activo, no dejamos volver a elegir ni registrar
// otro perfil: se redirige directo a la interfaz que ya le corresponde.
function RedirectIfLoggedIn({ children }) {
  const { role, onboardingDone } = useApp();
  if (role === 'adoptante' && onboardingDone) return <Navigate to="/inicio" replace />;
  if (role === 'refugio') return <Navigate to="/refugio/inicio" replace />;
  if (role === 'admin') return <Navigate to="/admin/inicio" replace />;
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<RedirectIfLoggedIn><Entrada /></RedirectIfLoggedIn>} />
      <Route path="/como-funciona" element={<ComoFunciona />} />
      <Route path="/ingresar" element={<RedirectIfLoggedIn><Login /></RedirectIfLoggedIn>} />
      <Route path="/bienvenida" element={<RedirectIfLoggedIn><Onboarding /></RedirectIfLoggedIn>} />
      <Route path="/registro/adoptante" element={<RedirectIfLoggedIn><RegistroAdoptante /></RedirectIfLoggedIn>} />
      <Route path="/registro/refugio" element={<RedirectIfLoggedIn><RegistroRefugio /></RedirectIfLoggedIn>} />
      <Route path="/cuestionario" element={<RedirectIfLoggedIn><Cuestionario /></RedirectIfLoggedIn>} />
      <Route path="/admin/ingresar" element={<RedirectIfLoggedIn><AdminLogin /></RedirectIfLoggedIn>} />
      <Route
        element={
          <RequireOnboarding>
            <AppShell />
          </RequireOnboarding>
        }
      >
        <Route path="/inicio" element={<Home />} />
        <Route path="/calendario" element={<Calendario />} />
        <Route path="/ficha-clinica" element={<FichaClinica />} />
        <Route path="/adoptar" element={<Adoptar />} />
        <Route path="/mentora" element={<Mentora />} />
        <Route path="/mensajes-refugio" element={<MensajesRefugio />} />
        <Route path="/ayuda" element={<Ayuda />} />
      </Route>
      <Route
        element={
          <RequireRefugio>
            <RefugioShell />
          </RequireRefugio>
        }
      >
        <Route path="/refugio/inicio" element={<RefugioHome />} />
        <Route path="/refugio/familias" element={<RefugioFamilias />} />
        <Route path="/refugio/mascotas" element={<RefugioMascotas />} />
        <Route path="/refugio/perfil" element={<RefugioPerfil />} />
      </Route>
      <Route
        element={
          <RequireAdmin>
            <AdminShell />
          </RequireAdmin>
        }
      >
        <Route path="/admin/inicio" element={<AdminHome />} />
        <Route path="/admin/adoptantes" element={<AdminAdoptantes />} />
        <Route path="/admin/adoptantes/:id" element={<AdminEditarAdoptante />} />
        <Route path="/admin/refugios" element={<AdminRefugios />} />
        <Route path="/admin/refugios/:id" element={<AdminEditarRefugio />} />
        <Route path="/admin/auditoria" element={<AdminAuditoria />} />
        <Route
          path="/admin/configuracion"
          element={
            <RequireSuperAdmin>
              <AdminConfiguracion />
            </RequireSuperAdmin>
          }
        />
        <Route
          path="/admin/admins"
          element={
            <RequireSuperAdmin>
              <AdminAdmins />
            </RequireSuperAdmin>
          }
        />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AppProvider>
  );
}
