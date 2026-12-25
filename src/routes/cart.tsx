import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, Minus, Plus, Send, Trash2 } from "lucide-react";
import { AnimatePresence, motion, useSpring, useTransform } from "motion/react";
import { useEffect, useState } from "react";
import { EASE, MaskLine } from "@/components/shop/Motion";
import { useCart } from "@/lib/cart";
import {
  haptic,
  openOrderContact,
  sendOrderToMax,
  STORE_NAME,
  useMaxBackButton,
  type SendResult,
} from "@/lib/max";
import { buildOrderText, rub } from "@/lib/order";
import { getProduct } from "@/lib/products";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Корзина — Модник" },
      { name: "description", content: "Ваша корзина в магазине «Модник». Отправьте заказ в MAX." },
      { property: "og:title", content: "Корзина — Модник" },
      { property: "og:description", content: "Проверьте товары и отправьте заказ в MAX." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CartPage,
});

function AnimatedPrice({ value }: { value: number }) {
  const spring = useSpring(value, { stiffness: 140, damping: 22 });
  useEffect(() => {
    spring.set(value);
  }, [spring, value]);
  const text = useTransform(spring, (v) => rub(v));
  return <motion.span data-testid="cart-total">{text}</motion.span>;
}

function CartPage() {
  const cart = useCart();
  useMaxBackButton();
  const [result, setResult] = useState<SendResult | null>(null);
  const [sending, setSending] = useState(false);
  const [orderText, setOrderText] = useState("");

  async function send() {
    if (sending || !cart.ready || cart.lines.length === 0) return;
    setSending(true);
    const text = buildOrderText(cart.lines, getProduct, STORE_NAME);
    setOrderText(text);
    const outcome = await sendOrderToMax(text);
    setSending(false);
    haptic("success");
    setResult(outcome);
  }

  if (result) {
    return (
      <div className="mx-auto grid min-h-[70vh] max-w-xl place-items-center px-4 py-16 text-center">
        <div>
          <motion.div
            initial={{ scale: 0, rotate: -90 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 12 }}
            className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-primary text-primary-foreground shadow-glow"
          >
            <Check className="h-12 w-12" strokeWidth={3} />
          </motion.div>
          <h1 className="mt-8 font-display text-3xl font-black uppercase sm:text-4xl">
            Заказ подготовлен
          </h1>
          <p className="mt-4 text-muted-foreground">
            {result === "copied"
              ? "Текст заказа скопирован. Вставьте его в чат указанного контакта в MAX и нажмите «Отправить»."
              : "Не удалось скопировать автоматически. Выделите и скопируйте текст ниже, затем вставьте его в чат контакта в MAX и нажмите «Отправить»."}
          </p>
          <textarea
            aria-label="Текст заказа"
            readOnly
            value={orderText}
            onFocus={(event) => event.currentTarget.select()}
            className="mt-6 min-h-40 w-full rounded-2xl border border-border bg-card p-4 text-left text-sm"
          />
          <p className="mt-3 text-xs text-muted-foreground">
            Заказ ещё не отправлен. Корзина сохранена до отправки сообщения в MAX.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={openOrderContact}
                className="rounded-full bg-primary px-6 py-3 text-sm font-bold uppercase text-primary-foreground"
              >
                Открыть контакт в MAX
              </button>
            <button
              type="button"
              onClick={() => setResult(null)}
              className="rounded-full border border-border px-6 py-3 text-sm font-bold uppercase"
            >
              Вернуться в корзину
            </button>
            <Link
              to="/catalog"
              className="rounded-full border border-border px-6 py-3 text-sm font-bold uppercase transition-colors hover:border-primary hover:text-primary"
            >
              Продолжить покупки
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 pb-20 pt-10 sm:px-8 sm:pt-16">
      <h1 className="font-display text-5xl font-black uppercase leading-none sm:text-7xl">
        <MaskLine>
          Корзина<span className="text-primary">.</span>
        </MaskLine>
      </h1>

      {cart.ready && cart.lines.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE }}
          className="mt-12 rounded-[2rem] border border-dashed border-border p-10 text-center"
        >
          <p className="text-lg font-semibold">Здесь пока пусто</p>
          <p className="mt-2 text-muted-foreground">Загляните в каталог — там есть что надеть.</p>
          <Link
            to="/catalog"
            className="mt-6 inline-flex rounded-full bg-primary px-6 py-3 text-sm font-bold uppercase text-primary-foreground"
          >
            В каталог
          </Link>
        </motion.div>
      ) : null}

      {cart.lines.length > 0 ? (
        <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <ul className="space-y-3">
            <AnimatePresence initial={false}>
              {cart.lines.map((line) => {
                const product = getProduct(line.productId);
                if (!product) return null;
                return (
                  <motion.li
                    key={`${line.productId}-${line.size}`}
                    layout
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 80, height: 0, marginTop: 0 }}
                    transition={{ duration: 0.4, ease: EASE }}
                    className="grid grid-cols-[auto_minmax(0,1fr)] gap-4 rounded-2xl border border-border bg-card p-3"
                  >
                    <Link to="/product/$id" params={{ id: product.id }} className="shrink-0">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-28 w-[5.6rem] rounded-xl object-cover"
                      />
                    </Link>
                    <div className="flex min-w-0 flex-col justify-between py-1">
                      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
                        <div className="min-w-0">
                          <h2 className="truncate font-semibold">{product.name}</h2>
                          <p className="text-sm text-muted-foreground">
                            Размер: {line.size === "ONE" ? "единый" : line.size}
                          </p>
                        </div>
                        <button
                          type="button"
                          aria-label={`Удалить ${product.name}`}
                          onClick={() => cart.setQty(line.productId, line.size, 0)}
                          className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-destructive hover:text-destructive-foreground"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center rounded-full border border-border">
                          <button
                            type="button"
                            aria-label="Меньше"
                            onClick={() => {
                              haptic("tap");
                              cart.setQty(line.productId, line.size, line.qty - 1);
                            }}
                            className="grid h-9 w-9 place-items-center rounded-full transition-colors hover:text-primary"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-6 text-center text-sm font-bold">{line.qty}</span>
                          <button
                            type="button"
                            aria-label="Больше"
                            onClick={() => {
                              haptic("tap");
                              cart.setQty(line.productId, line.size, line.qty + 1);
                            }}
                            className="grid h-9 w-9 place-items-center rounded-full transition-colors hover:text-primary"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <p className="font-bold">{rub(product.price * line.qty)}</p>
                      </div>
                    </div>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>

          <aside className="h-fit rounded-[2rem] border border-border bg-card p-6 lg:sticky lg:top-24">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-sm text-muted-foreground">Товаров: {cart.count}</span>
              <span className="text-xs uppercase tracking-widest text-muted-foreground">
                Итого
              </span>
            </div>
            <p className="mt-2 text-right font-display text-3xl font-black text-primary">
              <AnimatedPrice value={cart.total} />
            </p>
            <motion.button
              type="button"
              onClick={() => void send()}
              disabled={sending}
              whileTap={{ scale: 0.96 }}
              className="mt-6 flex h-14 w-full items-center justify-center gap-3 rounded-full bg-primary text-sm font-bold uppercase tracking-wide text-primary-foreground shadow-glow disabled:opacity-60"
            >
              <Send className="h-4 w-4" /> Отправить заказ в MAX
            </motion.button>
            <p className="mt-4 text-center text-xs text-muted-foreground">
              Откроется контакт магазина в MAX, а текст заказа скопируется. Вставьте его в чат и отправьте. Оплату и доставку согласуем в переписке.
            </p>
          </aside>
        </div>
      ) : null}
    </div>
  );
}
