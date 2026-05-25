import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import AppIntegrated from './AppIntegrated.tsx';
import AdminDashboardScreen from './components/AdminDashboardScreen.tsx';
import AdminLoginScreen from './components/AdminLoginScreen.tsx';
import AppContentBridge from './components/AppContentBridge.tsx';
import './index.css';

const isAdminRoute = window.location.pathname.startsWith('/admin');

// Old demo sessions used crt_admin_logged_in. Do not trust that key anymore.
// Only the Firebase email/password login writes this v2 key.
const isAdminLoggedIn = sessionStorage.getItem('crt_firebase_admin_logged_in_v2') === 'true';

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