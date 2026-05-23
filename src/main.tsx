import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import AppPremium from './AppPremium.tsx';
import AdminDashboardScreen from './components/AdminDashboardScreen.tsx';
import './index.css';

const isAdminRoute = window.location.pathname.startsWith('/admin');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isAdminRoute ? (
      <AdminDashboardScreen onBack={() => { window.location.href = '/'; }} />
    ) : (
      <AppPremium />
    )}
  </StrictMode>,
);
