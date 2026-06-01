"use client";

import CategoryPage from "@/app/components/CategoryPage";
import { useProducts } from "@/app/lib/ProductsContext";

export default function IpadPage() {
  const { ipads } = useProducts();
  const heroImage = ipads.find((product) => product.img)?.img;

  return (
    <CategoryPage
      title="IPAD"
      subtitle="Актуальные iPad для учёбы, творчества и профессиональной работы — от mini до Pro."
      kicker="Apple · Планшеты"
      image={heroImage}
      gradient="linear-gradient(135deg, #1B4F9E 0%, #3370D3 100%)"
      trail={["Планшеты"]}
      products={ipads}
    />
  );
}
