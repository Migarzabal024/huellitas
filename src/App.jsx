import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './data/store';
import AppShell from './components/AppShell';
import RefugioShell from './components/RefugioShell';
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
import Ayuda from './pages/Ayuda';
import RefugioHome from './pages/RefugioHome';
import RefugioFamilias from './pages/RefugioFamilias';
import RefugioPerfil from './pages/RefugioPerfil';

// Cada sesión tiene un único rol activo (adoptante o refugio). Estos guards
// hacen cumplir esa separación en los dos sentidos: no solo impiden entrar
// sin haber elegido un perfil, sino que si ya hay un perfil activo, cierran
// el paso a las pantallas del otro perfil en lugar de dejarlas conviviR.

function RequireOnboarding({ children }) {
  const { role, onboardingDone } = useApp();
  if (role === 'refugio') return <Navigate to="/refugio/inicio" replace />;
  if (role !== 'adoptante' || !onboardingDone) return <Navigate to="/" replace />;
  return children;
}

function RequireRefugio({ children }) {
  const { role, onboardingDone } = useApp();
  if (role === 'adoptante') return <Navigate to={onboardingDone ? '/inicio' : '/'} replace />;
  if (role !== 'refugio') return <Navigate to="/" replace />;
  return children;
}

// Pantallas previas al login (elegir perfil, ingresar, registrarse). Si la
// sesión ya tiene un rol activo, no dejamos volver a elegir ni registrar
// el otro perfil: se redirige directo a la interfaz que ya le corresponde.
function RedirectIfLoggedIn({ children }) {
  const { role, onboardingDone } = useApp();
  if (role === 'adoptante' && onboardingDone) return <Navigate to="/inicio" replace />;
  if (role === 'refugio') return <Navigate to="/refugio/inicio" replace />;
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
        <Route path="/mentora" element={<Mentora />} />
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
        <Route path="/refugio/perfil" element={<RefugioPerfil />} />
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
