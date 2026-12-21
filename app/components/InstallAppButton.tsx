"use client";

import { useEffect, useRef, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISS_KEY = "cime_install_dismissed_until";
const DISMISS_DAYS = 7;

declare global {
  interface Window {
    __cimeDeferredPrompt?: BeforeInstallPromptEvent | null;
  }
}

export default function InstallAppButton() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isIos, setIsIos] = useState(false);
  const [installed, setInstalled] = useState(false);
  const [dismissed, setDismissed] = useState(true);
  const [installing, setInstalling] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const waitingPromptResolver = useRef<((ev: BeforeInstallPromptEvent) => void) | null>(null);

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

    const existingPrompt = window.__cimeDeferredPrompt ?? null;

    const timerId = window.setTimeout(() => {
      setInstalled(standalone);
      setIsIos(iosDetected);
      if (existingPrompt) setDeferredPrompt(existingPrompt);
      setDismissed(standalone || isDismissed);
    }, 0);

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      const promptEvent = e as BeforeInstallPromptEvent;
      window.__cimeDeferredPrompt = promptEvent;
      setDeferredPrompt(promptEvent);
      if (!standalone && !isDismissed) {
        setDismissed(false);
      }
      if (waitingPromptResolver.current) {
        const resolve = waitingPromptResolver.current;
        waitingPromptResolver.current = null;
        resolve(promptEvent);
      }
    };

    const onInstalled = () => {
      window.__cimeDeferredPrompt = null;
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

  const triggerPrompt = async (promptEvent: BeforeInstallPromptEvent) => {
    setInstalling(true);
    setShowGuide(false);
    try {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      window.__cimeDeferredPrompt = null;
      setDeferredPrompt(null);
      if (choice.outcome === "accepted") {
        setDismissed(true);
      }
    } finally {
      setInstalling(false);
    }
  };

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
    const promptEvent = deferredPrompt ?? window.__cimeDeferredPrompt ?? null;
    if (promptEvent) {
      await triggerPrompt(promptEvent);
      return;
    }

    if (isIos) {
      setShowGuide((v) => !v);
      return;
    }

    // Attend brièvement si le navigateur émet beforeinstallprompt avec un léger délai
    setInstalling(true);
    const received = await new Promise<BeforeInstallPromptEvent | null>((resolve) => {
      const timeout = window.setTimeout(() => {
        waitingPromptResolver.current = null;
        resolve(null);
      }, 2500);

      waitingPromptResolver.current = (ev) => {
        window.clearTimeout(timeout);
        resolve(ev);
      };
    });
    setInstalling(false);

    if (received) {
      await triggerPrompt(received);
    } else {
      setShowGuide(true);
    }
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
            disabled={installing}
            className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
          >
            {installing ? "Installation..." : "Télécharger"}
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