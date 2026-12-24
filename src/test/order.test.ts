import { describe, expect, it } from "vitest";
import { addLine, buildOrderText, cartCount, cartTotal, rub, setLineQty } from "@/lib/order";
import { getProduct } from "@/lib/products";

const lookup = (id: string) =>
  ({ hoodie: { name: "Худи", price: 7990 }, cap: { name: "Кепка", price: 2490 } })[id];

describe("cart", () => {
  it("prices Raw jeans at 11 rubles in the cart and order", () => {
    const lines = [{ productId: "jeans-raw", size: "30", qty: 1 }];
    expect(getProduct("jeans-raw")?.price).toBe(11);
    expect(cartTotal(lines, getProduct)).toBe(11);
    expect(buildOrderText(lines, getProduct, "Модник")).toContain("Итого: " + rub(11));
  });

  it("sums price times quantity over all lines", () => {
    const lines = [
      { productId: "hoodie", size: "M", qty: 2 },
      { productId: "cap", size: "ONE", qty: 1 },
    ];
    expect(cartTotal(lines, lookup)).toBe(18470);
    expect(cartCount(lines)).toBe(3);
  });

  it("adding the same item and size increases quantity, another size is a new line", () => {
    let lines = addLine([], "hoodie", "M");
    lines = addLine(lines, "hoodie", "M");
    lines = addLine(lines, "hoodie", "L");
    expect(lines).toEqual([
      { productId: "hoodie", size: "M", qty: 2 },
      { productId: "hoodie", size: "L", qty: 1 },
    ]);
  });

  it("setting quantity to zero removes the line", () => {
    const lines = [{ productId: "hoodie", size: "M", qty: 1 }];
    expect(setLineQty(lines, "hoodie", "M", 0)).toEqual([]);
  });

  it("order message lists every line and the total", () => {
    const text = buildOrderText([{ productId: "hoodie", size: "M", qty: 2 }], lookup, "Модник");
    expect(text).toContain("Худи — размер M × 2 — " + rub(15980));
    expect(text).toContain("Итого: " + rub(15980));
  });
});
