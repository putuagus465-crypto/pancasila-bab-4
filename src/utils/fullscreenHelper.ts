/**
 * Helper Utilitas Fullscreen, Screen Wake Lock & Integritas Ujian
 * Mendukung berbagai browser modern (HP Android/iOS & Laptop/Desktop) serta fallback aman
 */

export interface ScreenWakeLockSentinel {
  released: boolean;
  release: () => Promise<void>;
  addEventListener?: (type: string, listener: EventListenerOrEventListenerObject) => void;
  removeEventListener?: (type: string, listener: EventListenerOrEventListenerObject) => void;
}

export const isFullscreenSupported = (element?: HTMLElement): boolean => {
  if (typeof document === 'undefined') return false;
  const target = (element || document.documentElement) as any;
  const doc = document as any;
  const hasMethod = Boolean(
    target?.requestFullscreen ||
      target?.webkitRequestFullscreen ||
      target?.mozRequestFullScreen ||
      target?.msRequestFullscreen
  );
  const enabledFlag =
    doc.fullscreenEnabled ??
    doc.webkitFullscreenEnabled ??
    doc.mozFullScreenEnabled ??
    doc.msFullscreenEnabled;

  // Jika browser secara eksplisit menonaktifkan fullscreen (mis. iPhone Safari), kembalikan false
  if (enabledFlag === false) return false;
  return hasMethod;
};

export const enterFullscreen = async (element?: HTMLElement): Promise<boolean> => {
  const target = element || document.documentElement;
  try {
    const el = target as any;
    if (el.requestFullscreen) {
      await el.requestFullscreen();
      return true;
    } else if (el.webkitRequestFullscreen) {
      await el.webkitRequestFullscreen();
      return true;
    } else if (el.mozRequestFullScreen) {
      await el.mozRequestFullScreen();
      return true;
    } else if (el.msRequestFullscreen) {
      await el.msRequestFullscreen();
      return true;
    }
  } catch (err) {
    console.warn('Mode layar penuh diblokir oleh browser atau membutuhkan interaksi pengguna langsung:', err);
  }
  return false;
};

export const exitFullscreen = async (): Promise<void> => {
  try {
    const doc = document as any;
    if (
      doc.fullscreenElement ||
      doc.webkitFullscreenElement ||
      doc.mozFullScreenElement ||
      doc.msFullscreenElement
    ) {
      if (doc.exitFullscreen) {
        await doc.exitFullscreen();
      } else if (doc.webkitExitFullscreen) {
        await doc.webkitExitFullscreen();
      } else if (doc.mozCancelFullScreen) {
        await doc.mozCancelFullScreen();
      } else if (doc.msExitFullscreen) {
        await doc.msExitFullscreen();
      }
    }
  } catch {
    // Abaikan jika tidak sedang fullscreen
  }
};

export const isFullscreenActive = (): boolean => {
  if (typeof document === 'undefined') return false;
  const doc = document as any;
  return Boolean(
    doc.fullscreenElement ||
      doc.webkitFullscreenElement ||
      doc.mozFullScreenElement ||
      doc.msFullscreenElement
  );
};

/**
 * Mengecek dukungan Screen Wake Lock API (mencegah layar HP/laptop mati otomatis saat ujian).
 */
export const isWakeLockSupported = (): boolean => {
  if (typeof navigator === 'undefined') return false;
  const nav = navigator as any;
  return Boolean(nav.wakeLock && typeof nav.wakeLock.request === 'function');
};

/**
 * Meminta Screen Wake Lock agar layar tetap menyala saat siswa menghitung di kertas buram.
 */
export const requestScreenWakeLock = async (): Promise<ScreenWakeLockSentinel | null> => {
  if (!isWakeLockSupported()) return null;
  if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return null;

  try {
    const nav = navigator as any;
    const sentinel: ScreenWakeLockSentinel = await nav.wakeLock.request('screen');
    return sentinel;
  } catch {
    // Browser dapat menolak Wake Lock (mis. mode hemat baterai ekstrem atau belum ada gesture pengguna)
    return null;
  }
};

/**
 * Melepaskan Screen Wake Lock secara aman saat ujian selesai atau halaman ditutup.
 */
export const releaseScreenWakeLock = async (
  sentinel: ScreenWakeLockSentinel | null
): Promise<void> => {
  if (!sentinel || sentinel.released) return;
  try {
    await sentinel.release();
  } catch {
    // Abaikan jika sudah dilepas otomatis oleh browser
  }
};
