import { APP } from './brand';
import type { Card } from './card';
import { paintCard } from './paint';

/** Browser versions. The phone versions are in files.native.ts. */
function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = name; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
const day = () => new Date().toISOString().slice(0, 10);
export async function saveBackup(json: string) { download(new Blob([json], { type: 'application/json' }), `${APP.toLowerCase()}-backup-${day()}.json`); return 'Saved to your downloads.'; }
export async function pickBackup(): Promise<string | null> {
  return new Promise((resolve) => {
    const i = document.createElement('input'); i.type = 'file'; i.accept = 'application/json';
    i.onchange = async () => resolve(i.files?.[0] ? await i.files[0].text() : null); i.oncancel = () => resolve(null); i.click();
  });
}
/** Shares the picture where the browser can, and downloads it where it can't. */
export async function shareCard(_view: unknown, card: Card): Promise<string> {
  const blob = await paintCard(card);
  const file = new File([blob], `${APP.toLowerCase()}-${day()}.png`, { type: 'image/png' });
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); } catch (e) { if ((e as Error).name !== 'AbortError') throw e; }
    return '';
  }
  download(blob, file.name); return 'Saved to your downloads.';
}
