import type { ComponentType } from "react";
import { Layers, Maximize, Package, Ruler, ShieldCheck, Thermometer, Weight } from "lucide-react";
import type { Lang } from "@/i18n/translations";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

import paloxGris from "@/assets/products/palox-gris.jpg";
import paloxJaune from "@/assets/products/palox-jaune.jpg";
import paloxAjoure from "@/assets/products/6ed5ba17-f3c6-430c-89f4-732d54aa53c0.jpeg";
import paloxAjoureRoulettes from "@/assets/products/palox-ajoure-roulettes.jpg";
import caissePlastique from "@/assets/products/caisse-plastique.jpg";
import caisse4Carreaux from "@/assets/products/caisse-4carreaux.jpg";
import caisseDattes from "@/assets/products/caisse-dattes.jpg";
import mini2kg from "@/assets/products/mini-2kg.jpg";
import mini1kg from "@/assets/products/mini-1kg.jpg";
import mini5kg from "@/assets/products/mini-5kg.jpg";
import poubelle770 from "@/assets/products/poubelle-770l-clean.jpg";

export const PRODUCT_STORAGE_KEY = "bmst-products-v1";
export const PRODUCT_CHANGE_EVENT = "bmst-products-change";

export const productCategories = [
  "stockage",
  "agriculture",
  "manutention",
  "conditionnement",
  "agroalimentaire",
  "collectivites",
] as const;

export type ProductCategory = (typeof productCategories)[number];

export const highlightIcons = {
  package: Package,
  ruler: Ruler,
  weight: Weight,
  thermometer: Thermometer,
  layers: Layers,
  maximize: Maximize,
  shield: ShieldCheck,
} satisfies Record<string, ComponentType<{ className?: string }>>;

export type HighlightIcon = keyof typeof highlightIcons;

export interface ProductHighlight {
  icon: HighlightIcon;
  label: string;
}

export interface Product {
  id: string;
  title: string;
  categoryKey: ProductCategory;
  desc: Record<Lang, string>;
  image: string;
  highlights: ProductHighlight[];
  colors: string[];
  visible: boolean;
}

export type ProductDraft = Omit<Product, "id"> & { id?: string };

interface ProductRow {
  id: string;
  title: string;
  category_key: ProductCategory;
  description_fr: string;
  description_en: string | null;
  description_ar: string | null;
  image_url: string;
  highlights: ProductHighlight[] | null;
  colors: string[] | null;
  visible: boolean;
  sort_order: number | null;
}

export const createProductId = () => {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `product-${Date.now()}-${Math.random().toString(16).slice(2)}`;
};

export const defaultProducts: Product[] = [
  {
    id: "palox-parois-pleines-gris",
    image: paloxGris,
    title: "Palox - Parois pleines (Gris)",
    categoryKey: "stockage",
    desc: {
      fr: "Conteneur grand volume a parois pleines en HDPE Haute Densite avec Protection UV. Fabrication BMST, reference #5 sur facture. Structure renforcee pour usage industriel intensif.",
      en: "Large volume solid-wall container made of High Density HDPE with UV Protection. BMST Manufacturing, reference #5. Reinforced structure for heavy industrial use.",
      ar: "حاوية كبيرة الحجم بجدران صلبة مصنوعة من البولي إيثيلين عالي الكثافة مع حماية من الاشعة فوق البنفسجية. تصنيع BMST، المرجع رقم 5. هيكل معزز للاستخدام الصناعي الشاق.",
    },
    highlights: [
      { icon: "package", label: "690 L" },
      { icon: "ruler", label: "Ext: 1200x1000x772 mm" },
      { icon: "maximize", label: "Int: 1130x930x630 mm" },
      { icon: "weight", label: "Poids: 41 kg" },
      { icon: "layers", label: "Dyn: 500kg / Statique: 5000kg" },
      { icon: "shield", label: "Qualite Alimentaire / 6 Pieds Anti-usure" },
      { icon: "thermometer", label: "-20C / +50C" },
    ],
    colors: ["#808080"],
    visible: true,
  },
  {
    id: "palox-parois-ajourees-jaune",
    image: paloxJaune,
    title: "Palox - Parois ajourees (Jaune)",
    categoryKey: "stockage",
    desc: {
      fr: "Solution optimisee pour le transport de fruits. Version ventilee en HDPE avec UV Additive. Facile a nettoyer et recyclable. Compatible avec robinet en option.",
      en: "Optimized solution for fruit transport. Ventilated version in HDPE with UV Additive. Easy to clean and recyclable. Tap compatible (optional).",
      ar: "حل مثالي لنقل الفاكهة. نسخة مهواة من HDPE مع اضافات للاشعة فوق البنفسجية. سهلة التنظيف وقابلة لاعادة التدوير. متوافقة مع صنبور اختياري.",
    },
    highlights: [
      { icon: "package", label: "690 L" },
      { icon: "ruler", label: "Ext: 1200x1000x772 mm" },
      { icon: "maximize", label: "Int: 1130x930x630 mm" },
      { icon: "weight", label: "Poids: 37 kg" },
      { icon: "thermometer", label: "-20C / +50C" },
      { icon: "shield", label: "Hot Alimentaire / Recyclable" },
    ],
    colors: ["#F4D03F"],
    visible: true,
  },
  {
    id: "palox-parois-ajourees",
    image: paloxAjoure,
    title: "Palox - Parois ajourees",
    categoryKey: "agriculture",
    desc: {
      fr: "Version ventilee pour produits agricoles. Parois ajourees pour une meilleure circulation d'air.",
      en: "Ventilated version for agricultural products. Perforated walls for better air circulation.",
      ar: "نسخة مهواة للمنتجات الزراعية. جدران مثقبة لتهوية افضل.",
    },
    highlights: [
      { icon: "package", label: "690 L" },
      { icon: "ruler", label: "1200 x 1000 x 772 mm" },
      { icon: "weight", label: "45 kg" },
      { icon: "layers", label: "5000 kg" },
      { icon: "thermometer", label: "-20C / +50C" },
    ],
    colors: ["#27AE60"],
    visible: true,
  },
  {
    id: "palox-sur-roulettes",
    image: paloxAjoureRoulettes,
    title: "Palox - Sur roulettes",
    categoryKey: "manutention",
    desc: {
      fr: "Palox ajoure equipe de roulettes pour une manutention facile. Ideal pour les entrepots.",
      en: "Perforated palox equipped with wheels for easy handling. Ideal for warehouses.",
      ar: "بالوكس مثقب مجهز بعجلات لسهولة المناولة. مثالي للمستودعات.",
    },
    highlights: [
      { icon: "package", label: "690 L" },
      { icon: "ruler", label: "1200 x 1000 x 772 mm" },
      { icon: "weight", label: "37 kg" },
      { icon: "layers", label: "500 kg" },
    ],
    colors: ["#27AE60"],
    visible: true,
  },
  {
    id: "caisse-plastique",
    image: caissePlastique,
    title: "Caisse plastique",
    categoryKey: "manutention",
    desc: {
      fr: "Caisse robuste pour la manutention professionnelle. Grande contenance et solidite.",
      en: "Robust crate for professional handling. Large capacity and solidity.",
      ar: "صندوق متين للمناولة المهنية. سعة كبيرة ومتانة.",
    },
    highlights: [
      { icon: "ruler", label: "54 x 35 x 28,5 cm" },
      { icon: "weight", label: "1,8 kg" },
    ],
    colors: ["#2980B9", "#F4D03F", "#27AE60", "#E74C3C"],
    visible: true,
  },
  {
    id: "caisse-4-carreaux",
    image: caisse4Carreaux,
    title: "Caisse 4 Carreaux",
    categoryKey: "agriculture",
    desc: {
      fr: "Caisse basse ajouree, parfaite pour le transport de fruits et legumes frais.",
      en: "Low perforated crate, perfect for transporting fresh fruits and vegetables.",
      ar: "صندوق منخفض ومثقب، مثالي لنقل الفواكه والخضروات الطازجة.",
    },
    highlights: [
      { icon: "ruler", label: "50 x 30 x 12 cm" },
      { icon: "weight", label: "0,8 kg" },
    ],
    colors: ["#2980B9", "#2C3E50", "#27AE60", "#E74C3C", "#F4D03F"],
    visible: true,
  },
  {
    id: "caisse-pour-dattes",
    image: caisseDattes,
    title: "Caisse pour dattes",
    categoryKey: "agroalimentaire",
    desc: {
      fr: "Caisse speciale pour le conditionnement et le transport des dattes.",
      en: "Special crate for packaging and transporting dates.",
      ar: "صندوق خاص لتعبئة ونقل التمور.",
    },
    highlights: [
      { icon: "ruler", label: "50 x 30 x 22 cm" },
      { icon: "weight", label: "0,6 kg" },
    ],
    colors: ["#2980B9", "#27AE60", "#F4D03F"],
    visible: true,
  },
  {
    id: "mini-2kg",
    image: mini2kg,
    title: "Mini 2 kg",
    categoryKey: "conditionnement",
    desc: {
      fr: "Caissette compacte pour la vente directe de fruits, dattes et produits frais.",
      en: "Compact crate for direct sale of fruits, dates and fresh products.",
      ar: "صندوق صغير للبيع المباشر للفواكه والتمور والمنتجات الطازجة.",
    },
    highlights: [
      { icon: "ruler", label: "28 x 17 x 7 cm" },
      { icon: "weight", label: "0,125 kg" },
    ],
    colors: ["#2980B9", "#F4D03F", "#27AE60", "#E74C3C", "#E67E22"],
    visible: true,
  },
  {
    id: "mini-1kg",
    image: mini1kg,
    title: "Mini 1 kg",
    categoryKey: "conditionnement",
    desc: {
      fr: "Plus petite caissette pour portions individuelles et vente au detail.",
      en: "Smallest crate for individual portions and retail sale.",
      ar: "اصغر صندوق للحصص الفردية والبيع بالتجزئة.",
    },
    highlights: [
      { icon: "ruler", label: "28 x 17 x 7 cm" },
      { icon: "weight", label: "0,1 kg" },
    ],
    colors: ["#F4D03F"],
    visible: true,
  },
  {
    id: "mini-5kg",
    image: mini5kg,
    title: "Mini 5 kg",
    categoryKey: "conditionnement",
    desc: {
      fr: "Caissette moyenne pour le conditionnement en gros de fruits et produits frais.",
      en: "Medium crate for bulk packaging of fruits and fresh products.",
      ar: "صندوق متوسط لتعبئة الفواكه والمنتجات الطازجة بالجملة.",
    },
    highlights: [
      { icon: "ruler", label: "39 x 27,5 x 11 cm" },
      { icon: "weight", label: "0,29 kg" },
    ],
    colors: ["#27AE60", "#F4D03F"],
    visible: true,
  },
  {
    id: "poubelle-770l",
    image: poubelle770,
    title: "Poubelle 770 L",
    categoryKey: "collectivites",
    desc: {
      fr: "Bac roulant HDPE haute resistance. Structure nervuree anti-deformation, fond et zones de levage renforces. Concue pour municipalites et zones industrielles.",
      en: "High-resistance HDPE rolling bin. Anti-deformation ribbed structure, reinforced bottom and lifting zones. Designed for municipalities and industrial areas.",
      ar: "حاوية نفايات HDPE عالية المقاومة. هيكل مضلع مضاد للتشوه، قاعدة ومناطق رفع معززة. مصممة للبلديات والمناطق الصناعية.",
    },
    highlights: [
      { icon: "package", label: "770 L" },
      { icon: "ruler", label: "Totale: 1330x1366x814 mm" },
      { icon: "maximize", label: "Cuve: 1130x1366x814 mm" },
      { icon: "weight", label: "35 kg (Structure renforcee)" },
      { icon: "layers", label: "EN 840 / 4 Roues 200mm" },
      { icon: "shield", label: "2 Roues avec frein / Option Logo" },
    ],
    colors: ["#27AE60"],
    visible: true,
  },
];

const isBrowser = () => typeof window !== "undefined";

const normalizeProduct = (product: Product): Product => ({
  ...product,
  id: product.id || createProductId(),
  visible: product.visible !== false,
  colors: product.colors?.length ? product.colors : ["#0B3D91"],
  highlights: product.highlights?.length ? product.highlights : [],
});

export const readProducts = (): Product[] => {
  if (!isBrowser()) {
    return defaultProducts;
  }

  const raw = window.localStorage.getItem(PRODUCT_STORAGE_KEY);
  if (!raw) {
    return defaultProducts;
  }

  try {
    const parsed = JSON.parse(raw) as Product[];
    return Array.isArray(parsed) ? parsed.map(normalizeProduct) : defaultProducts;
  } catch {
    return defaultProducts;
  }
};

export const writeProducts = (products: Product[]) => {
  if (!isBrowser()) {
    return;
  }

  window.localStorage.setItem(PRODUCT_STORAGE_KEY, JSON.stringify(products.map(normalizeProduct)));
  window.dispatchEvent(new Event(PRODUCT_CHANGE_EVENT));
};

export const resetProducts = () => {
  writeProducts(defaultProducts);
};

const productFromRow = (row: ProductRow): Product => ({
  id: row.id,
  title: row.title,
  categoryKey: row.category_key,
  desc: {
    fr: row.description_fr,
    en: row.description_en || row.description_fr,
    ar: row.description_ar || row.description_fr,
  },
  image: row.image_url,
  highlights: row.highlights || [],
  colors: row.colors?.length ? row.colors : ["#0B3D91"],
  visible: row.visible,
});

const isUuid = (value: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);

const rowFromProduct = (product: Product, sortOrder = 0) => ({
  // Seed and older local products used slug ids; Postgres requires UUIDs.
  id: isUuid(product.id) ? product.id : createProductId(),
  title: product.title,
  category_key: product.categoryKey,
  description_fr: product.desc.fr,
  description_en: product.desc.en,
  description_ar: product.desc.ar,
  image_url: product.image,
  highlights: product.highlights,
  colors: product.colors,
  visible: product.visible,
  sort_order: sortOrder,
});

export const fetchRemoteProducts = async (): Promise<Product[]> => {
  if (!isSupabaseConfigured || !supabase) {
    return readProducts();
  }

  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    throw error;
  }

  return (data as ProductRow[]).map(productFromRow);
};

export const saveRemoteProducts = async (products: Product[]): Promise<Product[]> => {
  if (!isSupabaseConfigured || !supabase) {
    writeProducts(products);
    return products;
  }

  const rows = products.map((product, index) => rowFromProduct(normalizeProduct(product), index));

  if (rows.length) {
    const { error } = await supabase.from("products").upsert(rows);
    if (error) throw error;
    const ids = rows.map((row) => row.id);
    const { error: deleteError } = await supabase.from("products").delete().not("id", "in", `(${ids.join(",")})`);
    if (deleteError) throw deleteError;
  } else {
    const { error } = await supabase.from("products").delete().gte("created_at", "1970-01-01T00:00:00Z");
    if (error) throw error;
  }
  return rows.map((row, index) => ({ ...products[index], id: row.id }));
};

export const saveRemoteProduct = async (product: Product, sortOrder = 0) => {
  if (!isSupabaseConfigured || !supabase) {
    return;
  }

  const { error } = await supabase
    .from("products")
    .upsert(rowFromProduct(normalizeProduct(product), sortOrder));

  if (error) {
    throw error;
  }
};

export const deleteRemoteProduct = async (productId: string) => {
  if (!isSupabaseConfigured || !supabase) {
    return;
  }

  const { error } = await supabase.from("products").delete().eq("id", productId);

  if (error) {
    throw error;
  }
};
