import React from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import App from './App.jsx';
// Built CSS and third-party assets are served by the same Express origin.
createRoot(document.getElementById('app')).render(<HashRouter><App /></HashRouter>);
