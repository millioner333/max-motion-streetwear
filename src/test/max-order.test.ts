import { afterEach, describe, expect, it, vi } from "vitest";
import { ORDER_MAX_LINK, sendOrderToMax } from "@/lib/max";

afterEach(() => {
  delete window.WebApp;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("orders go to the owner's MAX contact", () => {
  it("opens the exact contact and copies the complete order in a browser", async () => {
    const open = vi.spyOn(window, "open").mockReturnValue(null);
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    const text = "Джинсы «Raw» — размер M × 1 — 11 ₽\nИтого: 11 ₽";
    expect(await sendOrderToMax(text)).toBe("copied");
    expect(open).toHaveBeenCalledWith(
      "https://max.ru/u/f9LHodD0cOJPlP0mMg2zpntkUg8ntgyrWfuT-xixM5EH1nHo7xc64Wc45e8",
      "_blank", "noopener,noreferrer",
    );
    expect(writeText).toHaveBeenCalledWith(text);
  });

  it("opens the fixed contact inside MAX instead of letting the share sheet choose another recipient", async () => {
    const openMaxLink = vi.fn();
    const shareMaxContent = vi.fn();
    window.WebApp = { initData: "test", openMaxLink, shareMaxContent };
    vi.stubGlobal("navigator", { clipboard: { writeText: vi.fn().mockResolvedValue(undefined) } });
    expect(await sendOrderToMax("Заказ")).toBe("copied");
    expect(openMaxLink).toHaveBeenCalledWith(ORDER_MAX_LINK);
    expect(shareMaxContent).not.toHaveBeenCalled();
  });

  it("offers manual copying when clipboard access fails, never claims delivery", async () => {
    vi.spyOn(window, "open").mockReturnValue(null);
    vi.stubGlobal("navigator", { clipboard: { writeText: vi.fn().mockRejectedValue(new Error("denied")) } });
    expect(await sendOrderToMax("Заказ")).toBe("manual");
  });
});