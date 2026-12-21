import hoodie from "@/assets/product-hoodie.webp";
import bomber from "@/assets/product-bomber.webp";
import cargo from "@/assets/product-cargo.webp";
import tee from "@/assets/product-tee.webp";
import puffer from "@/assets/product-puffer.webp";
import sweatshirt from "@/assets/product-sweatshirt.webp";
import jeans from "@/assets/product-jeans.webp";
import cap from "@/assets/product-cap.webp";

export type CategoryId = "outerwear" | "tops" | "bottoms" | "accessories";

export const categories: { id: CategoryId; label: string }[] = [
  { id: "outerwear", label: "Верхняя одежда" },
  { id: "tops", label: "Худи и футболки" },
  { id: "bottoms", label: "Брюки и джинсы" },
  { id: "accessories", label: "Аксессуары" },
];

export interface Product {
  id: string;
  name: string;
  kind: string;
  category: CategoryId;
  price: number;
  oldPrice?: number;
  badge?: string;
  image: string;
  description: string;
  sizes: string[];
  details: string[];
}

const SIZES = ["S", "M", "L", "XL"];

export const products: Product[] = [
  {
    id: "hoodie-shadow",
    name: "Худи «Shadow»",
    kind: "Худи оверсайз",
    category: "tops",
    price: 7990,
    badge: "Хит",
    image: hoodie,
    description:
      "Плотное худи свободного кроя с объёмным капюшоном и спущенным плечом. Вещь, в которой хочется жить.",
    sizes: SIZES,
    details: ["Хлопок 100%, плотность 420 г/м²", "Свободный крой", "Вышитый логотип на груди"],
  },
  {
    id: "bomber-night-run",
    name: "Бомбер «Night Run»",
    kind: "Бомбер",
    category: "outerwear",
    price: 12490,
    oldPrice: 14990,
    badge: "−17%",
    image: bomber,
    description:
      "Классический бомбер с матовым блеском и яркой подкладкой. Тёплый, лёгкий, не боится ветра.",
    sizes: SIZES,
    details: ["Нейлон с водоотталкивающей пропиткой", "Утеплитель 100 г", "Яркая подкладка"],
  },
  {
    id: "cargo-utility",
    name: "Карго «Utility»",
    kind: "Брюки карго",
    category: "bottoms",
    price: 8490,
    image: cargo,
    description:
      "Широкие карго с шестью карманами и утяжками по низу. Сидят свободно, двигаются вместе с вами.",
    sizes: SIZES,
    details: ["Хлопковый рипстоп", "Шесть карманов", "Регулируемый низ штанин"],
  },
  {
    id: "tee-acid",
    name: "Футболка «Acid»",
    kind: "Футболка",
    category: "tops",
    price: 3490,
    badge: "New",
    image: tee,
    description: "Кислотная футболка прямого кроя из плотного хлопка. Держит форму после стирок.",
    sizes: SIZES,
    details: ["Хлопок 100%, плотность 240 г/м²", "Прямой крой", "Усиленная горловина"],
  },
  {
    id: "puffer-void",
    name: "Пуховик «Void»",
    kind: "Пуховик",
    category: "outerwear",
    price: 18990,
    badge: "New",
    image: puffer,
    description:
      "Объёмный короткий пуховик с высоким воротом. Греет в мороз и выглядит как из будущего.",
    sizes: SIZES,
    details: ["Матовая ветрозащитная ткань", "Высокий ворот", "Двусторонняя молния"],
  },
  {
    id: "sweatshirt-concrete",
    name: "Свитшот «Concrete»",
    kind: "Свитшот",
    category: "tops",
    price: 6490,
    image: sweatshirt,
    description: "Свитшот цвета мокрого бетона с мягким начёсом внутри. База на каждый день.",
    sizes: SIZES,
    details: ["Футер с начёсом", "Свободный крой", "Эффект гарментной окраски"],
  },
  {
    id: "jeans-raw",
    name: "Джинсы «Raw»",
    kind: "Джинсы багги",
    category: "bottoms",
    price: 7490,
    image: jeans,
    description: "Широкие джинсы из плотного чёрного денима с высокой посадкой.",
    sizes: ["28", "30", "32", "34"],
    details: ["Деним 14 oz", "Широкий крой багги", "Высокая посадка"],
  },
  {
    id: "cap-signal",
    name: "Кепка «Signal»",
    kind: "Кепка",
    category: "accessories",
    price: 2490,
    image: cap,
    description: "Шестипанельная кепка с вышивкой и металлической застёжкой.",
    sizes: ["ONE"],
    details: ["Хлопковый твил", "Регулируемая застёжка", "Вышивка спереди"],
  },
];

const byId = new Map(products.map((p) => [p.id, p]));

export function getProduct(id: string): Product | undefined {
  return byId.get(id);
}
