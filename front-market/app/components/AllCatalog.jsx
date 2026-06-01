"use client";

import { useState, useMemo } from "react";
import CatalogApp from "./CatalogApp";
import { productsApi } from "@/app/lib/api";

const tabs = ["Все", "Телефоны", "Дроны", "Айпады", "Часы"];

export default function AllCatalog({ products }) {
  const [activeTab, setActiveTab] = useState(0);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [remoteProducts, setRemoteProducts] = useState(null);
  const [filtering, setFiltering] = useState(false);
  const [error, setError] = useState("");

  const sourceProducts = remoteProducts || products;
  const phoneItems = useMemo(() => sourceProducts.filter((item) => item.category === "phones" || (!item.category && item.id <= 5)), [sourceProducts]);
  const dronesItems = useMemo(() => sourceProducts.filter((item) => item.category === "drones" || (!item.category && item.id > 5 && item.id < 10)), [sourceProducts]);
  const ipadsItems = useMemo(() => sourceProducts.filter((item) => item.category === "ipads" || (!item.category && item.id > 9 && item.id < 13)), [sourceProducts]);
  const watchesItems = useMemo(() => sourceProducts.filter((item) => item.category === "watches" || (!item.category && item.id > 12)), [sourceProducts]);
  const shuffled = useMemo(() => [...sourceProducts], [sourceProducts]);

  const applyFilters = async (e) => {
    e.preventDefault();
    setFiltering(true);
    setError("");

    try {
      const response = await productsApi.getAll({
        limit: 50,
        search,
        category,
        minPrice,
        maxPrice,
        sortBy,
      });
      setRemoteProducts(response.data || []);
      setActiveTab(0);
    } catch (err) {
      setError(err.message || "Не удалось применить фильтр");
    } finally {
      setFiltering(false);
    }
  };

  const resetFilters = () => {
    setSearch("");
    setCategory("");
    setMinPrice("");
    setMaxPrice("");
    setSortBy("createdAt");
    setRemoteProducts(null);
    setError("");
  };

  const listItems = () => {
    switch (activeTab) {
      case 1:
        return phoneItems;
      case 2:
        return dronesItems;
      case 3:
        return ipadsItems;
      case 4:
        return watchesItems;
      default:
        return shuffled;
    }
  };

  return (
    <div id="catalog" className="products">
      <div className="container">
        <div className="products_info">
          <div className="products_title">Каталог товаров</div>
          <div className="products_tabs">
            {tabs.map((tab, index) => (
              <a
                key={index}
                className={activeTab === index ? "products_acitve" : ""}
                onClick={() => setActiveTab(index)}
              >
                {tab}
              </a>
            ))}
          </div>
        </div>

        <form className="products_filter" onSubmit={applyFilters}>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск по товарам"
          />
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">Все категории</option>
            <option value="phones">Телефоны</option>
            <option value="drones">Дроны</option>
            <option value="ipads">Планшеты</option>
            <option value="watches">Часы</option>
          </select>
          <input
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="Мин. цена"
            type="number"
          />
          <input
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="Макс. цена"
            type="number"
          />
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="createdAt">Новые</option>
            <option value="price">Цена</option>
            <option value="averageRating">Рейтинг</option>
            <option value="name">Название</option>
          </select>
          <button type="submit" disabled={filtering}>
            {filtering ? "Ищем..." : "Найти"}
          </button>
          <button type="button" onClick={resetFilters}>
            Сбросить
          </button>
        </form>
        {error && <div className="products_filter_error">{error}</div>}

        <CatalogApp product={listItems()} />
      </div>
    </div>
  );
}
