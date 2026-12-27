/** Web only: putting the app on the home screen, and asking the browser not to clear it. */
interface Prompt extends Event { prompt(): Promise<void> }
let waiting: Prompt | undefined; const subs = new Set<() => void>();
if (typeof window !== 'undefined' && window.addEventListener) {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); waiting = e as Prompt; subs.forEach((f) => f()); });
  window.addEventListener('appinstalled', () => { waiting = undefined; subs.forEach((f) => f()); });
}
export const onInstallChange = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const installed = () => matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;
export const canInstall = () => !!waiting;
export const install = async () => { const p = waiting; waiting = undefined; await p?.prompt(); subs.forEach((f) => f()); };
export const isAppleTouch = () => /iPhone|iPad/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
/** Browsers may clear a site's storage when space runs low, unless they agree not to. */
export const keepStorage = async () => { try { return (await navigator.storage?.persist?.()) ?? false; } catch { return false; } };
