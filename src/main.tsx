import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import AppIntegrated from './AppIntegrated.tsx';
import AdminDashboardScreen from './components/AdminDashboardScreen.tsx';
import AdminLoginScreen from './components/AdminLoginScreen.tsx';
import AppContentBridge from './components/AppContentBridge.tsx';
import './index.css';

const isAdminRoute = window.location.pathname.startsWith('/admin');
const isAdminLoggedIn = sessionStorage.getItem('crt_admin_logged_in') === 'true';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isAdminRoute ? (
      isAdminLoggedIn ? (
        <AdminDashboardScreen onBack={() => { window.location.href = '/'; }} />
      ) : (
        <AdminLoginScreen onLogin={() => window.location.reload()} />
      )
    ) : (
      <AppContentBridge>
        <AppIntegrated />
      </AppContentBridge>
    )}
  </StrictMode>,
);
