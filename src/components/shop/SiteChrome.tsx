import { Link } from "@tanstack/react-router";
import { Home, LayoutGrid, ShoppingBag } from "lucide-react";
import { motion } from "motion/react";
import { useCart } from "@/lib/cart";
import { STORE_MAX_LINK, STORE_NAME } from "@/lib/max";

function CartBadge({ count }: { count: number }) {
  if (count === 0) return null;
  return (
    <motion.span
      key={count}
      initial={{ scale: 1.9, rotate: -12 }}
      animate={{ scale: 1, rotate: 0 }}
      transition={{ type: "spring", stiffness: 500, damping: 14 }}
      data-testid="cart-count"
      className="absolute -right-2 -top-2 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[11px] font-bold text-primary-foreground"
    >
      {count}
    </motion.span>
  );
}

export function SiteHeader() {
  const { count } = useCart();
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-border bg-background/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-8">
        <Link
          to="/"
          className="font-display text-lg font-black uppercase tracking-tight transition-colors hover:text-primary"
        >
          {STORE_NAME}
          <span className="text-primary">.</span>
        </Link>
        <nav className="hidden items-center gap-8 text-sm font-medium md:flex">
          <Link
            to="/"
            activeOptions={{ exact: true }}
            activeProps={{ className: "text-primary" }}
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            Главная
          </Link>
          <Link
            to="/catalog"
            activeProps={{ className: "text-primary" }}
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            Каталог
          </Link>
        </nav>
        <Link
          to="/cart"
          aria-label="Корзина"
          className="relative grid h-10 w-10 place-items-center rounded-full border border-border bg-card transition-colors hover:border-primary hover:text-primary"
        >
          <ShoppingBag className="h-4 w-4" />
          <CartBadge count={count} />
        </Link>
      </div>
    </header>
  );
}

const tabs = [
  { to: "/", label: "Главная", icon: Home, exact: true },
  { to: "/catalog", label: "Каталог", icon: LayoutGrid, exact: false },
  { to: "/cart", label: "Корзина", icon: ShoppingBag, exact: false },
] as const;

export function BottomNav() {
  const { count } = useCart();
  return (
    <nav
      aria-label="Разделы магазина"
      className="fixed inset-x-3 bottom-3 z-40 rounded-full border border-border bg-card/85 p-1.5 backdrop-blur-xl md:hidden"
    >
      <ul className="grid grid-cols-3">
        {tabs.map(({ to, label, icon: Icon, exact }) => (
          <li key={to}>
            <Link
              to={to}
              activeOptions={{ exact }}
              activeProps={{ className: "bg-primary text-primary-foreground" }}
              inactiveProps={{ className: "text-muted-foreground" }}
              className="flex items-center justify-center gap-2 rounded-full py-2.5 text-xs font-semibold transition-colors"
            >
              <span className="relative">
                <Icon className="h-4 w-4" />
                {to === "/cart" && count > 0 ? (
                  <span className="absolute -right-2 -top-2 h-2 w-2 rounded-full bg-foreground" />
                ) : null}
              </span>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border px-4 pb-28 pt-10 sm:px-8 md:pb-10">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p className="font-display text-base font-black uppercase text-foreground">
          {STORE_NAME}
          <span className="text-primary">.</span>
        </p>
        <a
          href={STORE_MAX_LINK}
          target="_blank"
          rel="noreferrer"
          className="transition-colors hover:text-primary"
        >
          Наш канал в MAX →
        </a>
      </div>
    </footer>
  );
}
