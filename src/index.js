
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.scss';
import { BrowserRouter } from 'react-router-dom';

const root = ReactDOM.createRoot(document.getElementById('root'));

root.render(
    <BrowserRouter>
        <App />
    </BrowserRouter>
);

// Service Worker
if (
    process.env.NODE_ENV === 'production' &&
    'serviceWorker' in navigator
) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/service-worker.js')
            .then((registration) => {
                console.log(
                    'AJONIX Offline Mode activated!',
                    registration
                );
            })
            .catch((error) => {
                console.error('Service Worker error:', error);
            });
    });
}

