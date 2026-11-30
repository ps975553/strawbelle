interface InstallEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const ua = navigator.userAgent;
const android = /Android/i.test(ua);
const iphoneSafari = /iPhone/i.test(ua) && /Version\/.*Mobile\/.*Safari\//.test(ua)
  && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
const standalone = window.matchMedia('(display-mode: standalone)');
const dismissKey = 'strawbelle.install.dismissed';
const updates = new EventTarget();
let offer: InstallEvent | null = null;
let installed = false;
let dismissed = false;
try { dismissed = sessionStorage.getItem(dismissKey) === '1'; } catch { /* Private browsing */ }

function notify() { updates.dispatchEvent(new Event('change')); }

export function getInstallMode() {
  if (dismissed || installed || standalone.matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone) return null;
  if (iphoneSafari) return 'instructions';
  return offer ? 'install' : null;
}

export function subscribeToInstall(listener: () => void) {
  updates.addEventListener('change', listener);
  return () => updates.removeEventListener('change', listener);
}

export function dismissInstall() {
  dismissed = true;
  offer = null;
  try { sessionStorage.setItem(dismissKey, '1'); } catch { /* Keep the in-memory dismissal. */ }
  notify();
}

if (android) {
  window.addEventListener('beforeinstallprompt', event => {
    if (dismissed || installed || standalone.matches) return;
    event.preventDefault();
    offer = event as InstallEvent;
    notify();
  });
}
window.addEventListener('appinstalled', () => {
  installed = true;
  offer = null;
  notify();
});
if (standalone.addEventListener) standalone.addEventListener('change', notify);
else standalone.addListener(notify);
window.addEventListener('pageshow', notify);

export async function installShop() {
  const current = offer;
  if (!current) return;
  offer = null;
  try {
    const confirmation = current.prompt();
    notify();
    await confirmation;
    if ((await current.userChoice).outcome === 'dismissed') dismissInstall();
    else {
      installed = true;
      offer = null;
      notify();
    }
  } catch {
    // A withdrawn offer can only be retried when the browser supplies a new one.
    notify();
  }
}
