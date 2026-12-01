// Entry point: starts the app, and registers the offline helper (service worker) when served over the web.
import { mount } from 'svelte';
import App from './app/App.svelte';

mount(App, { target: document.getElementById('app')! });

// Offline + home-screen install when served over http(s) (not in previews or when opened as a file).
if ('serviceWorker' in navigator && location.protocol.startsWith('http') && window.top === window.self) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
