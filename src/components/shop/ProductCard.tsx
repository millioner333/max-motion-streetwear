import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import type { PointerEvent } from "react";
import { rub } from "@/lib/order";
import type { Product } from "@/lib/products";
import { EASE } from "./Motion";

const SPRING = { stiffness: 220, damping: 18 };

export function ProductCard({
  product,
  index = 0,
  reveal = true,
}: {
  product: Product;
  index?: number;
  reveal?: boolean;
}) {
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [9, -9]), SPRING);
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-9, 9]), SPRING);

  function onMove(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - rect.left) / rect.width - 0.5);
    py.set((e.clientY - rect.top) / rect.height - 0.5);
  }
  function onLeave() {
    px.set(0);
    py.set(0);
  }

  return (
    <motion.div
      {...(reveal
        ? {
            initial: { opacity: 0, y: 56 },
            whileInView: { opacity: 1, y: 0 },
            viewport: { once: true, margin: "-40px" },
            transition: { duration: 0.8, ease: EASE, delay: (index % 4) * 0.09 },
          }
        : {})}
      style={{ perspective: 900 }}
    >
      <motion.div style={{ rotateX, rotateY }} onPointerMove={onMove} onPointerLeave={onLeave}>
        <Link to="/product/$id" params={{ id: product.id }} className="group block">
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-card">
            <img
              src={product.image}
              alt={product.name}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-linear-to-t from-background/70 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
            {product.badge ? (
              <span className="absolute left-3 top-3 rounded-full bg-primary px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-primary-foreground">
                {product.badge}
              </span>
            ) : null}
            <span className="absolute bottom-3 right-3 grid h-10 w-10 translate-y-4 place-items-center rounded-full bg-primary text-primary-foreground opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] gap-3">
            <div className="min-w-0">
              <p className="truncate text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                {product.kind}
              </p>
              <h3 className="truncate text-sm font-semibold transition-colors group-hover:text-primary sm:text-base">
                {product.name}
              </h3>
            </div>
            <div className="shrink-0 text-right">
              <p className="text-sm font-bold sm:text-base">{rub(product.price)}</p>
              {product.oldPrice ? (
                <p className="text-xs text-muted-foreground line-through">
                  {rub(product.oldPrice)}
                </p>
              ) : null}
            </div>
          </div>
        </Link>
      </motion.div>
    </motion.div>
  );
}
