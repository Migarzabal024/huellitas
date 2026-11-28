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

function RequireOnboarding({ children }) {
  const { onboardingDone } = useApp();
  if (!onboardingDone) return <Navigate to="/" replace />;
  return children;
}

function RequireRefugio({ children }) {
  const { refugioDone } = useApp();
  if (!refugioDone) return <Navigate to="/" replace />;
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Entrada />} />
      <Route path="/como-funciona" element={<ComoFunciona />} />
      <Route path="/ingresar" element={<Login />} />
      <Route path="/bienvenida" element={<Onboarding />} />
      <Route path="/registro/adoptante" element={<RegistroAdoptante />} />
      <Route path="/registro/refugio" element={<RegistroRefugio />} />
      <Route path="/cuestionario" element={<Cuestionario />} />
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
