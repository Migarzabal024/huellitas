import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './data/store';
import AppShell from './components/AppShell';
import Onboarding from './pages/Onboarding';
import Cuestionario from './pages/Cuestionario';
import Home from './pages/Home';
import Calendario from './pages/Calendario';
import FichaClinica from './pages/FichaClinica';
import Mentora from './pages/Mentora';
import Ayuda from './pages/Ayuda';

function RequireOnboarding({ children }) {
  const { onboardingDone } = useApp();
  if (!onboardingDone) return <Navigate to="/" replace />;
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Onboarding />} />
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
