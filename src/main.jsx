import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import SoundControls from './components/SoundControls.jsx';
import { SoundProvider } from './context/SoundContext.jsx';
import { useSoundInteractions } from './hooks/useSoundInteractions.js';
import './index.css';

function AppShell() {
  useSoundInteractions();
  return (
    <>
      <App />
      <SoundControls />
    </>
  );
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <SoundProvider>
        <AppShell />
      </SoundProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
