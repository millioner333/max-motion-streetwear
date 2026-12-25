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
export const STORE_MAX_LINK = "https://max.ru/join/oIK2cuodqQvlpNShsgUW9qYy0QRcz1oqsS56bj0EQpY";
export const ORDER_MAX_LINK = "https://max.ru/u/f9LHodD0cOJPlP0mMg2zpntkUg8ntgyrWfuT-xixM5EH1nHo7xc64Wc45e8";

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

export type SendResult = "copied" | "manual";

export function openOrderContact(): void {
  const max = getMax();
  try {
    if (isInsideMax() && max?.openMaxLink) {
      max.openMaxLink(ORDER_MAX_LINK);
      return;
    }
  } catch {
    // Older MAX clients can fall back to a regular link.
  }
  window.open(ORDER_MAX_LINK, "_blank", "noopener,noreferrer");
}

/**
 * Opens the owner's contact, not the share sheet (which cannot fix a recipient).
 * Copies the order for the buyer to paste and send; opening is not delivery.
 */
export async function sendOrderToMax(text: string): Promise<SendResult> {
  // Open synchronously while the buyer's click still allows a new tab.
  openOrderContact();
  try {
    await navigator.clipboard.writeText(text);
    return "copied";
  } catch {
    return "manual";
  }
}
