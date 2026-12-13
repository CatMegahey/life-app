import { File, Paths } from 'expo-file-system';
import * as DocumentPicker from 'expo-document-picker';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

/** Let the person pick a file and return its text, or null if they cancelled. */
export async function pickText(types: string[]): Promise<{ name: string; text: string } | null> {
  const res = await DocumentPicker.getDocumentAsync({ type: types, copyToCacheDirectory: true, multiple: false });
  if (res.canceled || !res.assets?.length) return null;
  const a = res.assets[0];
  if (Platform.OS === 'web') {
    const r = await fetch(a.uri);
    return { name: a.name, text: await r.text() };
  }
  return { name: a.name, text: await new File(a.uri).text() };
}

/** Write text to a file and open the share sheet, so it can go to Files, iCloud Drive, Google Drive or mail. */
export async function shareText(fileName: string, text: string, mimeType: string, uti: string) {
  if (Platform.OS === 'web') {
    const blob = new Blob([text], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url; link.download = fileName; link.click();
    URL.revokeObjectURL(url);
    return;
  }
  const f = new File(Paths.cache, fileName);
  if (f.exists) f.delete();
  f.create();
  await f.write(text);
  await Sharing.shareAsync(f.uri, { mimeType, UTI: uti, dialogTitle: fileName });
}
