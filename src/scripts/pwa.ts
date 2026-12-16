const banner = document.querySelector<HTMLElement>('[data-offline]');
function connection() { if (banner) banner.hidden = navigator.onLine; }
addEventListener('online', connection); addEventListener('offline', connection); connection();
if ('serviceWorker' in navigator) {
  addEventListener('load', () => { void navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).then(r => r.update()).catch(() => {}); });
  let controlled = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (controlled) location.reload(); else void fetch(location.href, { headers: { 'X-Mihwar-Cache': 'page' } }).catch(() => {}); controlled = true; });
}
type InstallPrompt = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
const install = document.querySelector<HTMLButtonElement>('[data-install]'); let installEvent: InstallPrompt | undefined;
addEventListener('beforeinstallprompt', event => { event.preventDefault(); installEvent = event as InstallPrompt; if (install) install.hidden = false; });
install?.addEventListener('click', async () => { if (!installEvent) return; await installEvent.prompt(); await installEvent.userChoice; install.hidden = true; installEvent = undefined; });
