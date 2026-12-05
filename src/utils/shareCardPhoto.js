import * as Sharing from 'expo-sharing';
import { captureRef } from 'react-native-view-shot';

/**
 * Captura una vista como PNG y abre la hoja nativa para compartirla (ej. WhatsApp).
 */
export async function shareCardPhoto(viewRef, dialogTitle) {
  if (!viewRef.current) {
    return { ok: false, error: 'No se pudo generar la foto para compartir.' };
  }

  try {
    const uri = await captureRef(viewRef, {
      format: 'png',
      quality: 1,
      result: 'tmpfile',
    });

    const available = await Sharing.isAvailableAsync();
    if (!available) {
      return {
        ok: false,
        error: 'La función de compartir no está disponible aquí.',
      };
    }

    await Sharing.shareAsync(uri, {
      mimeType: 'image/png',
      dialogTitle,
      UTI: 'public.png',
    });

    return { ok: true, error: '' };
  } catch {
    return { ok: false, error: 'No se pudo generar la foto para compartir.' };
  }
}
