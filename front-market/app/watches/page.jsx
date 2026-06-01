"use client";

import CategoryPage from "@/app/components/CategoryPage";
import { useProducts } from "@/app/lib/ProductsContext";

export default function WatchPage() {
  const { watches } = useProducts();
  const heroImage = watches.find((product) => product.img)?.img;

  return (
    <CategoryPage
      title="УМНЫЕ ЧАСЫ"
      subtitle="Apple Watch, Pixel Watch и Garmin для спорта, здоровья и повседневного использования."
      kicker="Часы"
      image={heroImage}
      gradient="linear-gradient(135deg, #2A5C4A 0%, #1F9D55 100%)"
      trail={["Часы"]}
      products={watches}
    />
  );
}
