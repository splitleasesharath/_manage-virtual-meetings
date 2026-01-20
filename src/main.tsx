/**
 * Development entry point
 * Used for running the component in development mode
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from '../example/App';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
