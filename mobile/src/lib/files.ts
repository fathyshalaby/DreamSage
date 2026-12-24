/** Browser versions. The phone versions are in files.native.ts. */
export async function saveBackup(json: string) { await navigator.clipboard.writeText(json); return 'Copied. Paste it somewhere safe.'; }
export async function pickBackup(): Promise<string | null> {
  return new Promise((resolve) => {
    const i = document.createElement('input'); i.type = 'file'; i.accept = 'application/json';
    i.onchange = async () => resolve(i.files?.[0] ? await i.files[0].text() : null); i.oncancel = () => resolve(null); i.click();
  });
}
export async function shareView(_view: unknown): Promise<string | null> { return 'Sharing works in the phone app. Here, take a screenshot.'; }
