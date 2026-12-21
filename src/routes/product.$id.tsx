import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import type { ErrorComponentProps } from "@tanstack/react-router";
import { ArrowLeft, Check, ShoppingBag } from "lucide-react";
import { AnimatePresence, motion, useAnimationControls } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { EASE, MaskLine, Reveal } from "@/components/shop/Motion";
import { ProductCard } from "@/components/shop/ProductCard";
import { useCart } from "@/lib/cart";
import { haptic, useMaxBackButton } from "@/lib/max";
import { rub } from "@/lib/order";
import { getProduct, products } from "@/lib/products";

function Missing() {
  return (
    <div className="mx-auto max-w-xl px-4 py-32 text-center">
      <h1 className="font-display text-3xl font-black uppercase">Товар не найден</h1>
      <p className="mt-3 text-muted-foreground">Возможно, он уже распродан.</p>
      <Link
        to="/catalog"
        className="mt-8 inline-flex rounded-full bg-primary px-6 py-3 text-sm font-bold uppercase text-primary-foreground"
      >
        В каталог
      </Link>
    </div>
  );
}

function Failed({ error }: ErrorComponentProps) {
  console.error(error);
  return (
    <div className="mx-auto max-w-xl px-4 py-32 text-center">
      <h1 className="font-display text-3xl font-black uppercase">Не получилось открыть товар</h1>
      <Link to="/catalog" className="mt-8 inline-flex text-primary underline underline-offset-4">
        Вернуться в каталог
      </Link>
    </div>
  );
}

export const Route = createFileRoute("/product/$id")({
  loader: ({ params }) => {
    const product = getProduct(params.id);
    if (!product) throw notFound();
    return { product };
  },
  head: ({ loaderData }) => {
    const product = loaderData?.product;
    if (!product) {
      return {
        meta: [{ title: "Товар не найден — Модник" }, { name: "robots", content: "noindex" }],
      };
    }
    const title = `${product.name} — Модник`;
    return {
      meta: [
        { title },
        { name: "description", content: product.description },
        { property: "og:title", content: title },
        { property: "og:description", content: product.description },
        { property: "og:type", content: "product" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  notFoundComponent: Missing,
  errorComponent: Failed,
  component: ProductPage,
});

function ProductPage() {
  const { product } = Route.useLoaderData();
  const cart = useCart();
  useMaxBackButton();
  const onlySize = product.sizes.length === 1 ? (product.sizes[0] ?? null) : null;
  const [size, setSize] = useState<string | null>(onlySize);
  const [added, setAdded] = useState(false);
  const shake = useAnimationControls();
  const related = products.filter((p) => p.id !== product.id).slice(0, 4);

  function addToCart() {
    if (!size) {
      haptic("error");
      toast.error("Выберите размер");
      void shake.start({ x: [0, -10, 10, -6, 6, 0], transition: { duration: 0.45 } });
      return;
    }
    cart.add(product.id, size);
    haptic("success");
    setAdded(true);
    toast.success(`${product.name} — в корзине`);
    window.setTimeout(() => setAdded(false), 1800);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-6 sm:px-8 sm:pt-10">
      <Link
        to="/catalog"
        className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" /> Каталог
      </Link>

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-16">
        <motion.div
          initial={{ clipPath: "inset(0% 0% 100% 0% round 2rem)" }}
          animate={{ clipPath: "inset(0% 0% 0% 0% round 2rem)" }}
          transition={{ duration: 1.1, ease: EASE }}
          className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-card lg:sticky lg:top-24 lg:self-start"
        >
          <motion.img
            src={product.image}
            alt={product.name}
            fetchPriority="high"
            initial={{ scale: 1.3 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1.6, ease: EASE }}
            className="h-full w-full object-cover"
          />
          {product.badge ? (
            <span className="absolute left-4 top-4 rounded-full bg-primary px-3 py-1.5 text-xs font-bold uppercase text-primary-foreground">
              {product.badge}
            </span>
          ) : null}
        </motion.div>

        <div className="lg:py-8">
          <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">
            {product.kind}
          </p>
          <h1 className="mt-3 font-display text-4xl font-black uppercase leading-[0.95] sm:text-6xl">
            <MaskLine>{product.name}</MaskLine>
          </h1>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE, delay: 0.4 }}
          >
            <div className="mt-6 flex items-baseline gap-3">
              <span className="text-3xl font-bold text-primary">{rub(product.price)}</span>
              {product.oldPrice ? (
                <span className="text-lg text-muted-foreground line-through">
                  {rub(product.oldPrice)}
                </span>
              ) : null}
            </div>
            <p className="mt-6 max-w-lg text-muted-foreground">{product.description}</p>

            <div className="mt-8">
              <p className="mb-3 text-sm font-semibold">Размер</p>
              <motion.div
                animate={shake}
                role="radiogroup"
                aria-label="Размер"
                className="flex flex-wrap gap-2"
              >
                {product.sizes.map((s) => {
                  const selected = s === size;
                  return (
                    <button
                      key={s}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => {
                        setSize(s);
                        haptic("select");
                      }}
                      className={`relative h-12 min-w-14 rounded-xl border px-4 text-sm font-bold transition-colors ${
                        selected
                          ? "border-primary text-primary-foreground"
                          : "border-border hover:border-foreground"
                      }`}
                    >
                      {selected ? (
                        <motion.span
                          layoutId="size"
                          className="absolute inset-0 rounded-xl bg-primary"
                          transition={{ type: "spring", stiffness: 400, damping: 28 }}
                        />
                      ) : null}
                      <span className="relative">{s === "ONE" ? "Единый" : s}</span>
                    </button>
                  );
                })}
              </motion.div>
            </div>

            <motion.button
              type="button"
              onClick={addToCart}
              whileTap={{ scale: 0.96 }}
              className="mt-8 flex h-14 w-full items-center justify-center gap-3 overflow-hidden rounded-full bg-primary text-sm font-bold uppercase tracking-wide text-primary-foreground shadow-glow sm:max-w-sm"
            >
              <AnimatePresence mode="wait" initial={false}>
                {added ? (
                  <motion.span
                    key="added"
                    initial={{ y: 30, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -30, opacity: 0 }}
                    className="flex items-center gap-2"
                  >
                    <Check className="h-5 w-5" /> Добавлено
                  </motion.span>
                ) : (
                  <motion.span
                    key="add"
                    initial={{ y: 30, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -30, opacity: 0 }}
                    className="flex items-center gap-2"
                  >
                    <ShoppingBag className="h-5 w-5" /> В корзину
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>

            <ul className="mt-10 divide-y divide-border border-y border-border text-sm">
              {product.details.map((detail) => (
                <li key={detail} className="flex items-center gap-3 py-3.5 text-muted-foreground">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                  {detail}
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      </div>

      <section className="mt-20 sm:mt-28">
        <Reveal>
          <h2 className="mb-8 font-display text-2xl font-black uppercase sm:text-4xl">
            С этим <span className="text-primary">носят</span>
          </h2>
        </Reveal>
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-6">
          {related.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
      </section>
    </div>
  );
}
