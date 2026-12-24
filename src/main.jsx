import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import App from './App.jsx';
import { MusicProvider } from './context/MusicContext.jsx';
import './styles/global.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <MotionConfig reducedMotion="user">
        <MusicProvider>
          <App />
        </MusicProvider>
      </MotionConfig>
    </BrowserRouter>
  </React.StrictMode>
);
