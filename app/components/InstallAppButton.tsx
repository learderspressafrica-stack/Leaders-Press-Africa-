"use client";

import { useEffect, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISS_KEY = "cime_install_dismissed_until";
const DISMISS_DAYS = 7;

export default function InstallAppButton() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isIos, setIsIos] = useState(false);
  const [installed, setInstalled] = useState(false);
  const [dismissed, setDismissed] = useState(true);
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;

    const ua = window.navigator.userAgent.toLowerCase();
    const iosDetected = /iphone|ipad|ipod/.test(ua);

    let dismissedUntil = 0;
    try {
      dismissedUntil = Number(window.localStorage.getItem(DISMISS_KEY) || "0");
    } catch {
      dismissedUntil = 0;
    }
    const isDismissed = Date.now() < dismissedUntil;

    const timerId = window.setTimeout(() => {
      setInstalled(standalone);
      setIsIos(iosDetected);
      setDismissed(standalone || isDismissed);
      if (!standalone && !isDismissed) setDismissed(false);
    }, 0);

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      if (!standalone && !isDismissed) {
        setDismissed(false);
      }
    };

    const onInstalled = () => {
      setInstalled(true);
      setDismissed(true);
      setDeferredPrompt(null);
      try {
        window.localStorage.removeItem(DISMISS_KEY);
      } catch {}
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.clearTimeout(timerId);
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const handleLater = () => {
    try {
      window.localStorage.setItem(
        DISMISS_KEY,
        String(Date.now() + DISMISS_DAYS * 24 * 60 * 60 * 1000)
      );
    } catch {}
    setShowGuide(false);
    setDismissed(true);
  };

  const handleDownload = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      setDeferredPrompt(null);
      if (choice.outcome === "accepted") {
        setDismissed(true);
      }
      return;
    }
    setShowGuide((v) => !v);
  };

  if (installed || dismissed) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-xl rounded-xl border border-gray-200 bg-white p-3 shadow-2xl">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <img
            src="/logo-cime.jpg"
            alt="Logo CIME"
            className="h-10 w-10 shrink-0 rounded-lg border border-gray-100 object-contain"
          />
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-gray-900">Installer l&apos;application CIME</p>
            <p className="truncate text-xs text-gray-600">
              Accès rapide sur téléphone et ordinateur, sans Play Store.
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={handleLater}
            className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100"
          >
            Plus tard
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
          >
            Télécharger
          </button>
        </div>
      </div>

      {showGuide && (
        <div className="mt-2.5 rounded-lg bg-gray-50 p-2.5 text-xs text-gray-700">
          {isIos ? (
            <>
              Sur iPhone/iPad (Safari) : appuyez sur <strong>Partager</strong> puis sur{" "}
              <strong>Sur l&apos;écran d&apos;accueil</strong>.
            </>
          ) : (
            <>
              Si la fenêtre d&apos;installation ne s&apos;ouvre pas : ouvrez le menu du navigateur (<strong>⋮</strong>)
              et choisissez <strong>Installer l&apos;application</strong> ou <strong>Ajouter à l&apos;écran d&apos;accueil</strong>.
            </>
          )}
        </div>
      )}
    </div>
  );
}