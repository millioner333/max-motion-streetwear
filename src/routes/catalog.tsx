import { createFileRoute, Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { EASE, MaskLine } from "@/components/shop/Motion";
import { ProductCard } from "@/components/shop/ProductCard";
import { categories, products } from "@/lib/products";

export const Route = createFileRoute("/catalog")({
  validateSearch: (search: Record<string, unknown>): { category?: string } => {
    const category = search["category"];
    return typeof category === "string" ? { category } : {};
  },
  head: () => ({
    meta: [
      { title: "Каталог — Модник" },
      {
        name: "description",
        content:
          "Каталог «Модник»: верхняя одежда, худи и футболки, брюки и джинсы, аксессуары. Уличная мода с заказом в MAX.",
      },
      { property: "og:title", content: "Каталог — Модник" },
      {
        property: "og:description",
        content: "Верхняя одежда, худи, брюки и аксессуары в уличном стиле.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CatalogPage,
});

function CatalogPage() {
  const { category } = Route.useSearch();
  const active = categories.find((c) => c.id === category)?.id ?? "all";
  const shown = active === "all" ? products : products.filter((p) => p.category === active);
  const chips = [{ id: "all", label: "Всё" }, ...categories];

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-8 sm:pt-16">
      <h1 className="font-display text-5xl font-black uppercase leading-none sm:text-8xl">
        <MaskLine>
          Каталог<span className="text-primary">.</span>
        </MaskLine>
      </h1>
      <p className="mt-4 text-sm text-muted-foreground" data-testid="catalog-count">
        Товаров: {shown.length}
      </p>

      <div className="-mx-4 mt-8 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <div className="flex w-max gap-2">
          {chips.map((chip) => {
            const isActive = chip.id === active;
            return (
              <Link
                key={chip.id}
                to="/catalog"
                search={chip.id === "all" ? {} : { category: chip.id }}
                replace
                resetScroll={false}
                aria-current={isActive ? "true" : undefined}
                className={`relative rounded-full border px-5 py-2.5 text-sm font-semibold transition-colors ${
                  isActive
                    ? "border-primary text-primary-foreground"
                    : "border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                {isActive ? (
                  <motion.span
                    layoutId="chip"
                    className="absolute inset-0 rounded-full bg-primary"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                ) : null}
                <span className="relative">{chip.label}</span>
              </Link>
            );
          })}
        </div>
      </div>

      <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-6">
        <AnimatePresence mode="popLayout" initial={false}>
          {shown.map((product, i) => (
            <motion.div
              key={product.id}
              layout
              initial={{ opacity: 0, scale: 0.85, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.85 }}
              transition={{ duration: 0.5, ease: EASE, delay: i * 0.04 }}
            >
              <ProductCard product={product} reveal={false} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
