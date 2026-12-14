import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { nativeBridge } from './services/nativeBridge';

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

void nativeBridge.init();
