export interface CartLine {
  productId: string;
  size: string;
  qty: number;
}

export interface PricedItem {
  name: string;
  price: number;
}

export type ItemLookup = (productId: string) => PricedItem | undefined;

/** 12490 -> "12 490 ₽" (non-breaking spaces, same on server and browser). */
export function rub(value: number): string {
  return `${Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0")}\u00A0₽`;
}

export function cartCount(lines: CartLine[]): number {
  return lines.reduce((sum, line) => sum + line.qty, 0);
}

export function cartTotal(lines: CartLine[], lookup: ItemLookup): number {
  return lines.reduce((sum, line) => sum + (lookup(line.productId)?.price ?? 0) * line.qty, 0);
}

export function addLine(lines: CartLine[], productId: string, size: string): CartLine[] {
  const existing = lines.find((l) => l.productId === productId && l.size === size);
  if (!existing) return [...lines, { productId, size, qty: 1 }];
  return lines.map((l) => (l === existing ? { ...l, qty: l.qty + 1 } : l));
}

/** Sets the quantity of a line; zero or less removes it. */
export function setLineQty(
  lines: CartLine[],
  productId: string,
  size: string,
  qty: number,
): CartLine[] {
  if (qty <= 0) return lines.filter((l) => !(l.productId === productId && l.size === size));
  return lines.map((l) => (l.productId === productId && l.size === size ? { ...l, qty } : l));
}

export function buildOrderText(lines: CartLine[], lookup: ItemLookup, storeName: string): string {
  const rows = lines.flatMap((line, i) => {
    const item = lookup(line.productId);
    if (!item) return [];
    return [
      `${i + 1}. ${item.name} — размер ${line.size} × ${line.qty} — ${rub(item.price * line.qty)}`,
    ];
  });
  return [
    `Здравствуйте! Хочу оформить заказ в ${storeName}:`,
    ...rows,
    `Итого: ${rub(cartTotal(lines, lookup))}`,
  ].join("\n");
}
