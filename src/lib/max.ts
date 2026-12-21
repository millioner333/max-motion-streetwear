import { useRouter } from "@tanstack/react-router";
import { useEffect } from "react";

/** The parts of the MAX Bridge (window.WebApp) this shop uses. https://dev.max.ru/docs/webapps/bridge */
interface MaxWebApp {
  initData?: string;
  initDataUnsafe?: { user?: { first_name?: string } };
  ready?: () => void;
  openMaxLink?: (url: string) => void;
  shareMaxContent?: (params: { text?: string; link?: string }) => Promise<{ status: string }>;
  BackButton?: {
    show: () => void;
    hide: () => void;
    onClick: (cb: () => void) => void;
    offClick: (cb: () => void) => void;
  };
  HapticFeedback?: {
    impactOccurred?: (style: "soft" | "light" | "medium" | "heavy" | "rigid") => void;
    notificationOccurred?: (type: "error" | "success" | "warning") => void;
    selectionChanged?: () => void;
  };
}

declare global {
  interface Window {
    WebApp?: MaxWebApp;
  }
}

export const STORE_NAME = "Модник";
export const STORE_MAX_LINK = "https://max.ru/join/3mZH38yvY1pGrYaWsMdhEVRf29wvmtK-oxHF4icBJSw";

export function getMax(): MaxWebApp | undefined {
  return typeof window === "undefined" ? undefined : window.WebApp;
}

/** True only when the shop is opened as a mini app inside MAX. */
export function isInsideMax(): boolean {
  return Boolean(getMax()?.initData);
}

export function haptic(kind: "tap" | "select" | "success" | "error"): void {
  if (!isInsideMax()) return;
  const h = getMax()?.HapticFeedback;
  try {
    if (kind === "tap") h?.impactOccurred?.("light");
    else if (kind === "select") h?.selectionChanged?.();
    else h?.notificationOccurred?.(kind);
  } catch {
    // haptics are a nicety; ignore clients that lack them
  }
}

/** Shows the MAX header "Back" button on inner screens. */
export function useMaxBackButton(): void {
  const router = useRouter();
  useEffect(() => {
    if (!isInsideMax()) return;
    const button = getMax()?.BackButton;
    if (!button) return;
    const onBack = () => router.history.back();
    button.show();
    button.onClick(onBack);
    return () => {
      button.offClick(onBack);
      button.hide();
    };
  }, [router]);
}

export type SendResult = "shared" | "cancelled" | "copied" | "failed";

/**
 * Inside MAX: opens the MAX share sheet with the order text.
 * In a regular browser: copies the order so the customer can paste it in MAX.
 */
export async function sendOrderToMax(text: string): Promise<SendResult> {
  const max = getMax();
  if (isInsideMax() && max?.shareMaxContent) {
    try {
      const { status } = await max.shareMaxContent({ text, link: STORE_MAX_LINK });
      return status === "shared" ? "shared" : "cancelled";
    } catch {
      return "failed";
    }
  }
  try {
    await navigator.clipboard.writeText(text);
    return "copied";
  } catch {
    return "failed";
  }
}
