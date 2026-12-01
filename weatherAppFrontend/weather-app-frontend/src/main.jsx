import { StrictMode } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { CookiesProvider } from 'react-cookie';
import { createRoot } from 'react-dom/client';
import { Toaster } from 'react-hot-toast';
import './index.css';
<<<<<<< HEAD
import App from "./App/App.jsx";
=======
import App from './App/App.jsx';
>>>>>>> origin/main
import { AppContextProvider } from './Context/applicationContext.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <CookiesProvider>
      <AppContextProvider>
        <BrowserRouter>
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
        </BrowserRouter>
      </AppContextProvider>
    </CookiesProvider>
  </StrictMode>
);