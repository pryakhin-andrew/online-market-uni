"use client";

import CategoryPage from "@/app/components/CategoryPage";
import { useProducts } from "@/app/lib/ProductsContext";

export default function DronePage() {
  const { drones } = useProducts();
  const heroImage = drones.find((product) => product.img)?.img;

  return (
    <CategoryPage
      title="ДРОНЫ DJI"
      subtitle="Современные дроны для влогов, путешествий и профессиональной съёмки."
      kicker="DJI · Дроны"
      image={heroImage}
      gradient="linear-gradient(135deg, #5E2BC5 0%, #8B3DEF 100%)"
      trail={["Дроны"]}
      products={drones}
    />
  );
}
