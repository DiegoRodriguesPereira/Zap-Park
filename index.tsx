
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import InstitutionalSite from './components/InstitutionalSite';
import ClientAreaPage from './components/ClientAreaPage';
import ClientLoginPage from './components/ClientLoginPage';
import ClientTutorialPage from './components/ClientTutorialPage';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
const isInstitutional = Boolean(import.meta.env.VITE_INSTITUCIONAL);
const path = typeof window !== 'undefined' ? window.location.pathname : '';
const isClientLogin = isInstitutional && path.startsWith('/client/login');
const isClientTutorial = isInstitutional && path.startsWith('/client/tutorial');
const isClientArea = isInstitutional && !isClientLogin && !isClientTutorial && path.startsWith('/client');

root.render(
  <React.StrictMode>
    {isInstitutional ? (
      isClientLogin ? <ClientLoginPage /> : isClientTutorial ? <ClientTutorialPage /> : isClientArea ? <ClientAreaPage /> : <InstitutionalSite />
    ) : (
      <App />
    )}
  </React.StrictMode>
);
