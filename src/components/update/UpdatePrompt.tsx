import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Capacitor } from "@capacitor/core";
import { Download } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { logEvent } from "@/lib/analytics";

/** "Later" hides the prompt for this new version for a day; it asks again after that. */
const SNOOZE_KEY = "jp_update_snooze";
const SNOOZE_MS = 24 * 60 * 60 * 1000;

function snoozed(version: string): boolean {
  try {
    const raw = localStorage.getItem(SNOOZE_KEY);
    if (!raw) return false;
    const s = JSON.parse(raw) as { version?: string; until?: number };
    return s.version === version && typeof s.until === "number" && s.until > Date.now();
  } catch {
    return false;
  }
}

function snooze(version: string) {
  try {
    localStorage.setItem(SNOOZE_KEY, JSON.stringify({ version, until: Date.now() + SNOOZE_MS }));
  } catch {
    /* storage unavailable: the prompt simply comes back next launch */
  }
}

/**
 * At launch of the Android app, asks Google Play whether a newer version is published and,
 * if so, offers to update (Google's in-app update screen) or to skip ("Later").
 * Only works for installs from the Play Store; silently does nothing elsewhere.
 */
export function UpdatePrompt() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [version, setVersion] = useState("");
  const [immediateAllowed, setImmediateAllowed] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (Capacitor.getPlatform() !== "android") return;
    let cancelled = false;
    (async () => {
      try {
        const { AppUpdate, AppUpdateAvailability } = await import("@capawesome/capacitor-app-update");
        const info = await AppUpdate.getAppUpdateInfo();
        if (cancelled || info.updateAvailability !== AppUpdateAvailability.UPDATE_AVAILABLE) return;
        const v = info.availableVersionCode ?? "new";
        if (snoozed(v)) return;
        setVersion(v);
        setImmediateAllowed(!!info.immediateUpdateAllowed);
        setOpen(true);
        logEvent("update_prompt_shown", { available: v, current: info.currentVersionCode });
      } catch {
        /* not installed from Play, offline, or Play services unavailable */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const onUpdate = async () => {
    setBusy(true);
    logEvent("update_prompt_accepted", { available: version });
    try {
      const { AppUpdate } = await import("@capawesome/capacitor-app-update");
      if (immediateAllowed) await AppUpdate.performImmediateUpdate();
      else await AppUpdate.openAppStore();
      setOpen(false);
    } catch {
      // Google's update screen was cancelled or failed: fall back to the store page.
      try {
        const { AppUpdate } = await import("@capawesome/capacitor-app-update");
        await AppUpdate.openAppStore();
      } catch {
        /* nothing else to try */
      }
    } finally {
      setBusy(false);
    }
  };

  const onLater = () => {
    snooze(version);
    logEvent("update_prompt_later", { available: version });
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={(v) => (v ? setOpen(true) : onLater())}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-brand text-primary-foreground shadow-cta">
            <Download className="h-6 w-6" />
          </div>
          <DialogTitle className="pt-2 text-center">{t("update.title")}</DialogTitle>
          <DialogDescription className="text-center">{t("update.body")}</DialogDescription>
        </DialogHeader>
        <Button size="lg" className="w-full" disabled={busy} onClick={onUpdate}>
          {t("update.now")}
        </Button>
        <Button variant="ghost" size="sm" className="w-full" disabled={busy} onClick={onLater}>
          {t("update.later")}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
