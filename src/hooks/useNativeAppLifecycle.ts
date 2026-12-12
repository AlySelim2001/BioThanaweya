import { useEffect, useRef } from 'react';
import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';

/**
 * Wires native (Android) hardware back-button + app pause/resume/state
 * lifecycle handlers when running inside a Capacitor native shell.
 *
 * On web this is a no-op so the browser's own history/back behaviour is
 * preserved. Listeners are registered once and cleaned up on unmount.
 */
export function useNativeAppLifecycle(onBack: () => void) {
  const onBackRef = useRef(onBack);
  onBackRef.current = onBack;

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    let cancelled = false;
    const handles: { remove: () => Promise<void> }[] = [];
    const lastResumeRef = { current: 0 };
    const dispatchResume = () => {
      const now = Date.now();
      if (now - lastResumeRef.current < 500) return;
      lastResumeRef.current = now;
      try { window.dispatchEvent(new Event('biothanaweya:resume')); } catch { /* noop */ }
    };

    (async () => {
      try {
        const backHandle = await App.addListener('backButton', ({ canGoBack }) => {
          if (canGoBack && window.history.length > 1) {
            window.history.back();
          } else {
            onBackRef.current();
          }
        });
        if (cancelled) { await backHandle.remove(); return; }
        handles.push(backHandle);

        const pauseHandle = await App.addListener('pause', () => {
          // Storage layer persists synchronously via IndexedDB; nothing extra.
        });
        if (cancelled) { await pauseHandle.remove(); return; }
        handles.push(pauseHandle);

        const resumeHandle = await App.addListener('resume', () => {
          // Re-hydrate in-memory caches after resume (best-effort).
          dispatchResume();
        });
        if (cancelled) { await resumeHandle.remove(); return; }
        handles.push(resumeHandle);

        const stateHandle = await App.addListener('appStateChange', ({ isActive }) => {
          if (isActive) {
            dispatchResume();
          }
        });
        if (cancelled) { await stateHandle.remove(); return; }
        handles.push(stateHandle);
      } catch {
        // Plugin unavailable (e.g. web fallback) — ignore.
      }
    })();

    return () => {
      cancelled = true;
      handles.forEach((h) => { void h.remove(); });
    };
  }, []);
}
