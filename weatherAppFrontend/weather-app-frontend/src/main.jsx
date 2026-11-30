import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Toaster } from 'react-hot-toast';
import './index.css';
import App from './App.jsx';
import { AppContextProvider } from './Context/applicationContext.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AppContextProvider>
      <Toaster
        toastOptions={{
          duration: 5000,
          style: {
            background: '#1e293b',
            color: '#ffffff',
          },
        }}
      />
      <App />
    </AppContextProvider>
  </StrictMode>
);