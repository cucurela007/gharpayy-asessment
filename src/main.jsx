// src/main.jsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';
import { DBProvider } from './db/DBContext.jsx';
import { ToastProvider } from './hooks/useToast.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <DBProvider>
      <ToastProvider>
        <App />
      </ToastProvider>
    </DBProvider>
  </StrictMode>
);
