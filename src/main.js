import { mount } from 'svelte';
import App from './App.svelte';
mount(App, { target: document.getElementById('app') });

// Offline + home-screen install when served over http(s) (not in previews or file://)
if ('serviceWorker' in navigator && location.protocol.startsWith('http') && window.top === window.self) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
