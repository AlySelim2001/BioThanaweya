import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { StatusBar, Style } from '@capacitor/status-bar';
import { SplashScreen } from '@capacitor/splash-screen';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Share } from '@capacitor/share';

const isNative = (): boolean => Capacitor.isNativePlatform();

export const nativeBridge = {
  async init(onBackPress?: () => boolean): Promise<() => void> {
    if (!isNative()) return () => {};

    try {
      await StatusBar.setOverlaysWebView({ overlay: true });
      await StatusBar.setStyle({ style: Style.Dark });
      await SplashScreen.hide({ fadeOutDuration: 250 });
    } catch {
      // ?????????? ?????????? ?????????????? ?????? ?????????????? ?????? ????????????????
    }

    const listener = await App.addListener('backButton', ({ canGoBack }) => {
      if (onBackPress && onBackPress()) return;
      if (canGoBack) {
        window.history.back();
      } else {
        void App.exitApp();
      }
    });

    return () => {
      void listener.remove();
    };
  },

  async hapticTap(): Promise<void> {
    if (!isNative()) return;
    await Haptics.impact({ style: ImpactStyle.Light }).catch(() => undefined);
  },

  async hapticResult(success: boolean): Promise<void> {
    if (!isNative()) return;
    await Haptics.notification({
      type: success ? NotificationType.Success : NotificationType.Error,
    }).catch(() => undefined);
  },

  async scheduleFsrsReminder(dueCount: number, at: Date): Promise<void> {
    if (!isNative() || dueCount <= 0) return;
    const perm = await LocalNotifications.checkPermissions();
    if (perm.display !== 'granted') {
      const req = await LocalNotifications.requestPermissions();
      if (req.display !== 'granted') return;
    }

    await LocalNotifications.schedule({
      notifications: [
        {
          id: 202701,
          title: '???????????? ?????????????? ???????????? (FSRS)',
          body: `???????? ${dueCount} ?????????? ???????????? ???????????????? ???????? ???????????? ??????????.`,
          schedule: { at },
        },
      ],
    });
  },

  async shareText(title: string, text: string, url?: string): Promise<void> {
    if (isNative()) {
      await Share.share({ title, text, url, dialogTitle: title });
      return;
    }
    if (navigator.share) {
      await navigator.share({ title, text, url });
    }
  },
};
