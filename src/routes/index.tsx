import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { PointerEvent } from "react";
import heroImage from "@/assets/hero.webp";
import lookbookImage from "@/assets/lookbook.webp";
import { EASE, Marquee, MaskLine, Reveal } from "@/components/shop/Motion";
import { ProductCard } from "@/components/shop/ProductCard";
import { getMax } from "@/lib/max";
import { rub } from "@/lib/order";
import { categories, products } from "@/lib/products";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Модник — магазин уличной одежды в MAX" },
      {
        name: "description",
        content:
          "Новый дроп уличной одежды «Модник»: худи, бомберы, пуховики, карго. Выбирайте и заказывайте прямо в MAX.",
      },
      { property: "og:title", content: "Модник — магазин уличной одежды в MAX" },
      {
        property: "og:description",
        content: "Новый дроп: худи, бомберы, пуховики, карго. Заказ прямо в MAX.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

function Hero() {
  const ref = useRef<HTMLElement>(null);
  const [name, setName] = useState<string | null>(null);
  const mx = useMotionValue(300);
  const my = useMotionValue(200);
  const sx = useSpring(mx, { stiffness: 80, damping: 20 });
  const sy = useSpring(my, { stiffness: 80, damping: 20 });
  const glow = useMotionTemplate`radial-gradient(520px circle at ${sx}px ${sy}px, color-mix(in oklab, var(--primary) 20%, transparent), transparent 70%)`;

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const imageScale = useTransform(scrollYProgress, [0, 1], [1.08, 1.25]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "-25%"]);

  useEffect(() => {
    const firstName = getMax()?.initDataUnsafe?.user?.first_name;
    if (firstName) setName(firstName);
  }, []);

  function onMove(e: PointerEvent<HTMLElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    mx.set(e.clientX - rect.left);
    my.set(e.clientY - rect.top);
  }

  const featured = products[0];

  return (
    <section ref={ref} onPointerMove={onMove} className="relative overflow-hidden">
      <motion.div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: glow }} />
      <div className="relative mx-auto grid max-w-7xl gap-10 px-4 pb-16 pt-10 sm:px-8 lg:min-h-[calc(100vh-4rem)] lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-6 lg:pb-20">
        <motion.div style={{ y: textY }} className="relative z-10">
          <motion.p
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, ease: EASE }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-4 py-2 text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground backdrop-blur"
          >
            <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
            {name ? `Привет, ${name}! Новый дроп уже здесь` : "Новый дроп · Зима 26/27"}
          </motion.p>
          <h1 className="font-display text-[13vw] font-black uppercase leading-[0.92] tracking-tight sm:text-7xl lg:text-[5.6rem]">
            <MaskLine index={0}>Одежда</MaskLine>
            <MaskLine index={1}>
              <span className="text-outline">для тех,</span>
            </MaskLine>
            <MaskLine index={2}>
              кто <span className="text-primary">в теме</span>
            </MaskLine>
          </h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.7 }}
            className="mt-6 max-w-md text-base text-muted-foreground sm:text-lg"
          >
            Худи, бомберы, карго и пуховики свободного кроя. Выбирайте образ и оформляйте заказ, не
            выходя из MAX.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.85 }}
            className="mt-8 flex flex-wrap items-center gap-4"
          >
            <Link
              to="/catalog"
              className="group relative inline-flex items-center gap-3 overflow-hidden rounded-full bg-primary px-7 py-4 text-sm font-bold uppercase tracking-wide text-primary-foreground shadow-glow transition-transform duration-300 hover:scale-105 active:scale-95"
            >
              <span className="absolute inset-0 -translate-x-full bg-foreground/25 transition-transform duration-500 group-hover:translate-x-0" />
              <span className="relative">Смотреть каталог</span>
              <ArrowRight className="relative h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
            <a
              href="#drop"
              className="text-sm font-semibold underline decoration-primary decoration-2 underline-offset-8 transition-colors hover:text-primary"
            >
              Хиты дропа
            </a>
          </motion.div>
        </motion.div>

        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <motion.div
            initial={{ clipPath: "inset(100% 0% 0% 0% round 2rem)" }}
            animate={{ clipPath: "inset(0% 0% 0% 0% round 2rem)" }}
            transition={{ duration: 1.3, ease: EASE, delay: 0.2 }}
            className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-card"
          >
            <motion.img
              src={heroImage}
              alt="Модель в чёрном худи и карго из новой коллекции «Модник»"
              fetchPriority="high"
              style={{ y: imageY, scale: imageScale }}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-linear-to-t from-background/60 via-transparent to-transparent" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 160, damping: 14, delay: 1 }}
            aria-hidden
            className="absolute -left-4 -top-6 h-28 w-28 sm:-left-10 sm:h-36 sm:w-36"
          >
            <svg viewBox="0 0 200 200" className="h-full w-full animate-spin-slow">
              <defs>
                <path id="ring" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
              </defs>
              <circle cx="100" cy="100" r="98" className="fill-primary" />
              <text className="fill-primary-foreground font-display text-[16px] font-bold uppercase">
                <textPath href="#ring" textLength={480} lengthAdjust="spacing">Новый дроп ✦ Модник ✦ Зима 26/27 ✦</textPath>
              </text>
            </svg>
            <ArrowUpRight className="absolute inset-0 m-auto h-8 w-8 text-primary-foreground" />
          </motion.div>

          {featured ? (
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, ease: EASE, delay: 1.2 }}
              className="absolute -right-2 bottom-8 sm:-right-6"
            >
              <Link
                to="/product/$id"
                params={{ id: featured.id }}
                className="flex animate-float items-center gap-3 rounded-2xl border border-border bg-card/80 p-3 pr-5 backdrop-blur-xl transition-colors hover:border-primary"
              >
                <img src={featured.image} alt="" className="h-14 w-12 rounded-lg object-cover" />
                <span>
                  <span className="block text-xs text-muted-foreground">{featured.name}</span>
                  <span className="block font-bold text-primary">{rub(featured.price)}</span>
                </span>
              </Link>
            </motion.div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function CategoryRows() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-8 sm:py-24">
      <Reveal>
        <p className="mb-8 text-xs uppercase tracking-[0.25em] text-muted-foreground">
          Категории
        </p>
      </Reveal>
      <ul className="border-t border-border">
        {categories.map((category, i) => (
          <motion.li
            key={category.id}
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.7, ease: EASE, delay: i * 0.08 }}
            className="border-b border-border"
          >
            <Link
              to="/catalog"
              search={{ category: category.id }}
              className="group relative grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 overflow-hidden px-2 py-6 sm:gap-8 sm:py-8"
            >
              <span className="absolute inset-0 origin-bottom scale-y-0 bg-primary transition-transform duration-500 ease-out group-hover:scale-y-100" />
              <span className="relative text-xs text-muted-foreground transition-colors duration-300 group-hover:text-primary-foreground">
                0{i + 1}
              </span>
              <span className="relative truncate font-display text-2xl font-black uppercase transition-all duration-500 group-hover:translate-x-3 group-hover:text-primary-foreground sm:text-5xl">
                {category.label}
              </span>
              <ArrowUpRight className="relative h-6 w-6 shrink-0 transition-all duration-500 group-hover:rotate-45 group-hover:text-primary-foreground sm:h-9 sm:w-9" />
            </Link>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}

function Lookbook() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const x = useTransform(scrollYProgress, [0, 1], ["8%", "-45%"]);
  const imageY = useTransform(scrollYProgress, [0, 1], ["-12%", "12%"]);

  return (
    <section ref={ref} className="relative overflow-hidden py-16 sm:py-24">
      <motion.p
        aria-hidden
        style={{ x }}
        className="text-outline whitespace-nowrap font-display text-[18vw] font-black uppercase leading-none opacity-40 sm:text-[11rem]"
      >
        Город наш ✦ Ночь наша ✦ Город наш
      </motion.p>
      <div className="mx-auto -mt-[7vw] max-w-7xl px-4 sm:-mt-20 sm:px-8">
        <Reveal>
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] sm:aspect-[16/9]">
            <motion.img
              src={lookbookImage}
              alt="Трое друзей в одежде «Модник» идут по ночному городу"
              loading="lazy"
              style={{ y: imageY, scale: 1.25 }}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-linear-to-t from-background via-background/20 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 flex flex-col gap-5 p-6 sm:flex-row sm:items-end sm:justify-between sm:p-10">
              <h2 className="max-w-xl font-display text-3xl font-black uppercase leading-tight sm:text-5xl">
                Соберите <span className="text-primary">образ</span> целиком
              </h2>
              <Link
                to="/catalog"
                className="group inline-flex w-fit items-center gap-3 rounded-full border border-foreground px-6 py-3 text-sm font-bold uppercase transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"
              >
                Весь каталог
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function HomePage() {
  const hits = products.slice(0, 4);
  return (
    <>
      <Hero />
      <Marquee items={["Новый дроп", "Зима 26/27", "Оверсайз", "Модник", "Уличная мода"]} />
      <section id="drop" className="mx-auto max-w-7xl scroll-mt-20 px-4 pt-16 sm:px-8 sm:pt-24">
        <Reveal className="mb-10 flex items-end justify-between gap-4">
          <h2 className="font-display text-3xl font-black uppercase leading-none sm:text-6xl">
            Хиты <span className="text-primary">дропа</span>
          </h2>
          <Link
            to="/catalog"
            className="shrink-0 text-sm font-semibold text-muted-foreground transition-colors hover:text-primary"
          >
            Все товары →
          </Link>
        </Reveal>
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-6">
          {hits.map((product, i) => (
            <ProductCard key={product.id} product={product} index={i} />
          ))}
        </div>
      </section>
      <CategoryRows />
      <Lookbook />
    </>
  );
}
