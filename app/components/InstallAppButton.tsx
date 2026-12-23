"use client";

import { useEffect, useState } from "react";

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
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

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
      setFeedback(null);
      if (!standalone && !isDismissed) {
        setDismissed(false);
      }
    };

    const onInstalled = () => {
      window.__cimeDeferredPrompt = null;
      setInstalled(true);
      setDismissed(true);
      setConfirmOpen(false);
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
    setConfirmOpen(false);
    setDismissed(true);
  };

  const launchNativeInstall = async () => {
    const promptEvent = deferredPrompt ?? window.__cimeDeferredPrompt ?? null;
    if (!promptEvent) {
      setFeedback(
        isIos
          ? "Appuyez sur Partager puis sur « Sur l'écran d'accueil »."
          : "Ouvrez le menu du navigateur (⋮) puis choisissez « Installer l'application »."
      );
      return;
    }

    setInstalling(true);
    setFeedback(null);
    try {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      window.__cimeDeferredPrompt = null;
      setDeferredPrompt(null);
      if (choice.outcome === "accepted") {
        setDismissed(true);
        setConfirmOpen(false);
      } else {
        setFeedback("Installation annulée.");
      }
    } finally {
      setInstalling(false);
    }
  };

  const handleDownloadClick = async () => {
    const promptEvent = deferredPrompt ?? window.__cimeDeferredPrompt ?? null;
    setConfirmOpen(true);
    if (promptEvent && !isIos) {
      await launchNativeInstall();
    }
  };

  if (installed || dismissed) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-xl rounded-xl border border-gray-200 bg-white p-3 shadow-2xl">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <img
            src="/icon-192.png"
            alt="Logo CIME"
            className="h-10 w-10 shrink-0 rounded-lg border border-gray-100 object-contain"
          />
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-gray-900">Application CIME</p>
            <p className="truncate text-xs text-gray-600">
              Lire les actualités même sans connexion.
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
            onClick={handleDownloadClick}
            disabled={installing}
            className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
          >
            {installing ? "Téléchargement..." : "Télécharger"}
          </button>
        </div>
      </div>

      {confirmOpen && (
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-gray-50 p-2.5 text-xs text-gray-700">
          <div className="min-w-0 flex-1">
            <p className="font-medium text-gray-900">
              {feedback ?? "Voulez-vous installer l'application CIME sur cet appareil ?"}
            </p>
            {isIos && (
              <p className="mt-0.5 text-gray-600">
                Sur iPhone/iPad : touchez <strong>Partager</strong> puis <strong>Sur l&apos;écran d&apos;accueil</strong>.
              </p>
            )}
          </div>
          {!isIos && (deferredPrompt || window.__cimeDeferredPrompt) && (
            <button
              type="button"
              onClick={launchNativeInstall}
              disabled={installing}
              className="rounded-lg bg-gray-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-gray-800"
            >
              Confirmer
            </button>
          )}
        </div>
      )}
    </div>
  );
}