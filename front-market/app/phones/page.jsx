"use client";

import CategoryPage from "@/app/components/CategoryPage";
import { useProducts } from "@/app/lib/ProductsContext";

export default function PhonePage() {
  const { phones } = useProducts();
  const heroImage = phones.find((product) => product.img)?.img;

  return (
    <CategoryPage
      title="СМАРТФОНЫ"
      subtitle="Актуальные модели Apple и Google — от доступных версий до флагманов с продвинутыми камерами."
      kicker="Телефоны"
      image={heroImage}
      gradient="linear-gradient(135deg, #1B3B7E 0%, #0A1E4D 60%, #211042 100%)"
      trail={["Телефоны"]}
      products={phones}
    />
  );
}
