import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { captureRef } from 'react-native-view-shot';
import type { ComponentRef, RefObject } from 'react';
import type { View } from 'react-native';
import type { Card } from './card';

export async function saveBackup(json: string) {
  const f = new File(Paths.cache, `nightcrumb-backup-${new Date().toISOString().slice(0, 10)}.json`);
  if (f.exists) f.delete(); f.create(); f.write(json);
  await Sharing.shareAsync(f.uri, { mimeType: 'application/json', UTI: 'public.json' });
  return 'Backup ready.';
}
export async function pickBackup(): Promise<string | null> {
  const r = await File.pickFileAsync({ mimeTypes: ['application/json'] });
  const f = 'result' in r ? r.result : r; const one = Array.isArray(f) ? f[0] : f;
  return one ? (one as File).text() : null;
}
export async function shareCard(view: RefObject<ComponentRef<typeof View> | null>, _card: Card): Promise<string> {
  const uri = await captureRef(view, { format: 'png', quality: 1, result: 'tmpfile' });
  await Sharing.shareAsync(uri, { mimeType: 'image/png', UTI: 'public.png' }); return '';
}
