'use client';

import { FormEvent, useMemo, useState } from "react";
import styles from "./page.module.css";

type ProductStatus = "healthy" | "low" | "overstock";

type Product = {
  id: string;
  name: string;
  sku: string;
  category: string;
  supplier: string;
  cost: number;
  price: number;
  stock: number;
  sold: number;
  reorderPoint: number;
  storeId: string;
  lastRestock: string;
  incomingShipment?: string;
};

type Store = {
  id: string;
  name: string;
  manager: string;
  revenueTarget: number;
  region: string;
};

type NewProductState = {
  name: string;
  sku: string;
  category: string;
  supplier: string;
  cost: string;
  price: string;
  stock: string;
  reorderPoint: string;
};

const STORES: Store[] = [
  {
    id: "sfo",
    name: "San Francisco Flagship",
    manager: "Ava Chen",
    revenueTarget: 125_000,
    region: "West Coast",
  },
  {
    id: "nyc",
    name: "New York SoHo",
    manager: "Jordan Miles",
    revenueTarget: 142_000,
    region: "Northeast",
  },
  {
    id: "atx",
    name: "Austin Domain",
    manager: "Priya Kapoor",
    revenueTarget: 96_000,
    region: "Southwest",
  },
];

const INITIAL_PRODUCTS: Product[] = [
  {
    id: "aurora-hoodie",
    name: "Aurora Tech Hoodie",
    sku: "ATH-019",
    category: "Apparel",
    supplier: "North Loop Textiles",
    cost: 42,
    price: 92,
    stock: 38,
    sold: 128,
    reorderPoint: 30,
    storeId: "sfo",
    lastRestock: "2024-03-18",
    incomingShipment: "220 units arriving Apr 08",
  },
  {
    id: "lumen-backpack",
    name: "Lumen Minimal Backpack",
    sku: "LMB-302",
    category: "Accessories",
    supplier: "Nomad Softgoods",
    cost: 58,
    price: 138,
    stock: 22,
    sold: 94,
    reorderPoint: 28,
    storeId: "sfo",
    lastRestock: "2024-03-11",
  },
  {
    id: "skyline-bottle",
    name: "Skyline Insulated Bottle",
    sku: "SKB-118",
    category: "Lifestyle",
    supplier: "Evergreen Labs",
    cost: 12,
    price: 34,
    stock: 146,
    sold: 68,
    reorderPoint: 80,
    storeId: "sfo",
    lastRestock: "2024-03-25",
  },
  {
    id: "pulse-band",
    name: "Pulse Fitness Band",
    sku: "PFB-440",
    category: "Wearables",
    supplier: "Nova Electronics",
    cost: 66,
    price: 164,
    stock: 54,
    sold: 172,
    reorderPoint: 45,
    storeId: "sfo",
    lastRestock: "2024-03-07",
    incomingShipment: "120 units arriving Apr 12",
  },
  {
    id: "zen-lamp",
    name: "Zen Ambient Lamp",
    sku: "ZAL-221",
    category: "Home",
    supplier: "Lightwell Co-op",
    cost: 34,
    price: 82,
    stock: 88,
    sold: 42,
    reorderPoint: 36,
    storeId: "sfo",
    lastRestock: "2024-03-27",
  },
  {
    id: "nyc-hoodie",
    name: "Aurora Tech Hoodie",
    sku: "ATH-019",
    category: "Apparel",
    supplier: "North Loop Textiles",
    cost: 42,
    price: 94,
    stock: 58,
    sold: 184,
    reorderPoint: 48,
    storeId: "nyc",
    lastRestock: "2024-03-12",
  },
  {
    id: "nyc-lumen",
    name: "Lumen Minimal Backpack",
    sku: "LMB-302",
    category: "Accessories",
    supplier: "Nomad Softgoods",
    cost: 58,
    price: 142,
    stock: 16,
    sold: 132,
    reorderPoint: 32,
    storeId: "nyc",
    lastRestock: "2024-02-28",
    incomingShipment: "260 units arriving Apr 14",
  },
  {
    id: "nyc-airbuds",
    name: "Nimbus Airbuds Pro",
    sku: "NAP-803",
    category: "Electronics",
    supplier: "Nova Electronics",
    cost: 96,
    price: 218,
    stock: 34,
    sold: 204,
    reorderPoint: 40,
    storeId: "nyc",
    lastRestock: "2024-03-15",
  },
  {
    id: "atx-bottle",
    name: "Skyline Insulated Bottle",
    sku: "SKB-118",
    category: "Lifestyle",
    supplier: "Evergreen Labs",
    cost: 12,
    price: 32,
    stock: 98,
    sold: 48,
    reorderPoint: 52,
    storeId: "atx",
    lastRestock: "2024-03-20",
  },
  {
    id: "atx-yoga",
    name: "Flow Yoga Mat",
    sku: "FYM-662",
    category: "Wellness",
    supplier: "Balance Studios",
    cost: 22,
    price: 58,
    stock: 74,
    sold: 92,
    reorderPoint: 40,
    storeId: "atx",
    lastRestock: "2024-03-17",
  },
  {
    id: "atx-sneaker",
    name: "Gravity Runner Sneaker",
    sku: "GRS-501",
    category: "Footwear",
    supplier: "Stride Athletics",
    cost: 86,
    price: 176,
    stock: 28,
    sold: 134,
    reorderPoint: 32,
    storeId: "atx",
    lastRestock: "2024-03-06",
  },
];

const STOCK_STATUS_LABEL: Record<ProductStatus, string> = {
  healthy: "Healthy",
  low: "Low stock",
  overstock: "Overstock",
};

const createId = () => {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `prod-${Math.random().toString(36).slice(2, 10)}`;
};

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: value >= 1000 ? 0 : 2,
  }).format(value);

const formatPercent = (value: number) =>
  `${Number.isFinite(value) ? (value * 100).toFixed(1) : "0.0"}%`;

const getStatus = (product: Product): ProductStatus => {
  if (product.stock <= product.reorderPoint) {
    return "low";
  }
  if (product.stock >= product.reorderPoint * 3) {
    return "overstock";
  }
  return "healthy";
};

export default function Home() {
  const [selectedStoreId, setSelectedStoreId] = useState<string>(STORES[0].id);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<ProductStatus | "all">("all");
  const [sortKey, setSortKey] =
    useState<"margin" | "revenue" | "stock" | "velocity">("margin");
  const [newProduct, setNewProduct] = useState<NewProductState>({
    name: "",
    sku: "",
    category: "",
    supplier: "",
    cost: "",
    price: "",
    stock: "",
    reorderPoint: "",
  });

  const selectedStore = useMemo(
    () => STORES.find((store) => store.id === selectedStoreId) ?? STORES[0],
    [selectedStoreId]
  );

  const storeProducts = useMemo(
    () => products.filter((product) => product.storeId === selectedStore.id),
    [products, selectedStore.id]
  );

  const categories = useMemo(() => {
    const unique = new Set<string>();
    storeProducts.forEach((product) => unique.add(product.category));
    return Array.from(unique).sort();
  }, [storeProducts]);

  const totals = useMemo(() => {
    const revenue = storeProducts.reduce(
      (sum, product) => sum + product.price * product.sold,
      0
    );
    const cogs = storeProducts.reduce(
      (sum, product) => sum + product.cost * product.sold,
      0
    );
    const profit = revenue - cogs;
    const inventoryValue = storeProducts.reduce(
      (sum, product) => sum + product.cost * product.stock,
      0
    );
    const totalSold = storeProducts.reduce(
      (sum, product) => sum + product.sold,
      0
    );
    const totalUnits = storeProducts.reduce(
      (sum, product) => sum + product.sold + product.stock,
      0
    );
    const sellThrough = totalUnits === 0 ? 0 : totalSold / totalUnits;
    const averageMargin =
      revenue === 0
        ? 0
        : profit / revenue;
    const progressToTarget =
      selectedStore.revenueTarget === 0
        ? 0
        : Math.min(1, revenue / selectedStore.revenueTarget);
    const forecastRevenue = revenue * 1.08;
    const bestSeller = [...storeProducts].sort((a, b) => b.sold - a.sold)[0];
    const lowStock = storeProducts.filter(
      (product) => product.stock <= product.reorderPoint
    );
    const overstock = storeProducts.filter(
      (product) => product.stock >= product.reorderPoint * 3
    );

    const categoryPerformance = storeProducts.reduce<Record<string, number>>(
      (acc, product) => {
        const revenueShare = product.price * product.sold;
        acc[product.category] = (acc[product.category] ?? 0) + revenueShare;
        return acc;
      },
      {}
    );

    return {
      revenue,
      cogs,
      profit,
      inventoryValue,
      sellThrough,
      averageMargin,
      progressToTarget,
      forecastRevenue,
      bestSeller,
      lowStock,
      overstock,
      categoryPerformance,
    };
  }, [selectedStore, storeProducts]);

  const filteredProducts = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    const result = storeProducts.filter((product) => {
      const matchesSearch =
        term.length === 0 ||
        product.name.toLowerCase().includes(term) ||
        product.sku.toLowerCase().includes(term) ||
        product.supplier.toLowerCase().includes(term);
      const matchesCategory =
        categoryFilter === "all" || product.category === categoryFilter;
      const status = getStatus(product);
      const matchesStatus = statusFilter === "all" || status === statusFilter;
      return matchesSearch && matchesCategory && matchesStatus;
    });

    const valueFor = (product: Product) => {
      switch (sortKey) {
        case "revenue":
          return product.price * product.sold;
        case "stock":
          return product.stock;
        case "velocity":
          return product.sold / 4;
        case "margin":
        default:
          return product.price === 0
            ? 0
            : (product.price - product.cost) / product.price;
      }
    };

    return result.sort((a, b) => valueFor(b) - valueFor(a));
  }, [categoryFilter, searchTerm, sortKey, statusFilter, storeProducts]);

  const topCategories = useMemo(() => {
    const ranked = Object.entries(totals.categoryPerformance)
      .map(([category, revenue]) => ({ category, revenue }))
      .sort((a, b) => b.revenue - a.revenue);
    return ranked.slice(0, 3);
  }, [totals.categoryPerformance]);

  const inboundShipments = useMemo(
    () => storeProducts.filter((product) => Boolean(product.incomingShipment)),
    [storeProducts]
  );

  const slowMovers = useMemo(
    () =>
      storeProducts
        .filter((product) => {
          const weeklyVelocity = product.sold / 4;
          return weeklyVelocity < 6 && product.stock > product.reorderPoint;
        })
        .slice(0, 4),
    [storeProducts]
  );

  const handleAdjustStock = (id: string, adjustment: number) => {
    setProducts((previous) =>
      previous.map((product) =>
        product.id !== id
          ? product
          : {
              ...product,
              stock: Math.max(0, product.stock + adjustment),
              lastRestock:
                adjustment > 0
                  ? new Date().toISOString().split("T")[0]
                  : product.lastRestock,
            }
      )
    );
  };

  const handleRecordSale = (id: string, quantity: number) => {
    setProducts((previous) =>
      previous.map((product) => {
        if (product.id !== id) {
          return product;
        }
        const actualQuantity = Math.min(quantity, product.stock);
        if (actualQuantity <= 0) {
          return product;
        }
        return {
          ...product,
          stock: product.stock - actualQuantity,
          sold: product.sold + actualQuantity,
        };
      })
    );
  };

  const handleSubmitNewProduct = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!newProduct.name.trim()) {
      return;
    }

    const cost = Number(newProduct.cost) || 0;
    const price = Number(newProduct.price) || Math.round(cost * 1.35);
    const stock = Math.max(0, Math.floor(Number(newProduct.stock) || 0));
    const reorderPoint =
      Number(newProduct.reorderPoint) ||
      Math.max(12, Math.floor(stock * 0.4));

    const payload: Product = {
      id: createId(),
      name: newProduct.name.trim(),
      sku:
        newProduct.sku.trim() ||
        `SKU-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
      category: newProduct.category.trim() || "General",
      supplier: newProduct.supplier.trim() || "Independent Supplier",
      cost,
      price,
      stock,
      sold: 0,
      reorderPoint,
      storeId: selectedStore.id,
      lastRestock: new Date().toISOString().split("T")[0],
    };

    setProducts((previous) => [payload, ...previous]);
    setNewProduct({
      name: "",
      sku: "",
      category: "",
      supplier: "",
      cost: "",
      price: "",
      stock: "",
      reorderPoint: "",
    });
  };

  return (
    <div className={styles.page}>
      <div className={styles.content}>
        <header className={styles.topBar}>
          <div className={styles.brand}>
            <span className={styles.brandTitle}>Aurora Ops Dashboard</span>
            <span className={styles.brandSubtitle}>
              Personalized control tower for merchandising, profit and stock
              health
            </span>
          </div>
          <div className={styles.storeSwitch}>
            <label className={styles.cardSubtitle} htmlFor="store-select">
              Active store
            </label>
            <select
              id="store-select"
              className={styles.select}
              value={selectedStore.id}
              onChange={(event) => setSelectedStoreId(event.target.value)}
            >
              {STORES.map((store) => (
                <option key={store.id} value={store.id}>
                  {store.name} • {store.region}
                </option>
              ))}
            </select>
          </div>
        </header>

        <section className={styles.controls}>
          <div className={styles.controlGroup}>
            <input
              className={styles.input}
              placeholder="Search products, SKUs or suppliers"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
            <select
              className={styles.input}
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
            >
              <option value="all">All categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
            <select
              className={styles.input}
              value={sortKey}
              onChange={(event) =>
                setSortKey(event.target.value as typeof sortKey)
              }
            >
              <option value="margin">Sort by margin</option>
              <option value="revenue">Sort by revenue</option>
              <option value="stock">Sort by stock</option>
              <option value="velocity">Sort by velocity</option>
            </select>
          </div>
          <div className={styles.filtersRow}>
            {(["all", "healthy", "low", "overstock"] as const).map((status) => (
              <button
                key={status}
                type="button"
                className={`${styles.filterPill} ${
                  status === statusFilter ? styles.filterPillActive : ""
                }`}
                onClick={() => setStatusFilter(status)}
              >
                {status === "all"
                  ? "All stock states"
                  : STOCK_STATUS_LABEL[status]}
              </button>
            ))}
          </div>
        </section>

        <section className={styles.metricsGrid}>
          <div className={styles.metricCard}>
            <div className={styles.metricHeader}>
              <span>Revenue (30d)</span>
              <span className={styles.metricTrend}>
                ▲ {(totals.progressToTarget * 100).toFixed(0)}% target
              </span>
            </div>
            <span className={styles.metricValue}>
              {formatCurrency(totals.revenue)}
            </span>
            <span className={styles.cardSubtitle}>
              Forecast next cycle {formatCurrency(totals.forecastRevenue)}
            </span>
          </div>
          <div className={styles.metricCard}>
            <div className={styles.metricHeader}>
              <span>Gross profit</span>
              <span className={styles.metricTrend}>
                ▲ {formatPercent(totals.averageMargin)}
              </span>
            </div>
            <span className={styles.metricValue}>
              {formatCurrency(totals.profit)}
            </span>
            <span className={styles.cardSubtitle}>
              COGS {formatCurrency(totals.cogs)}
            </span>
          </div>
          <div className={styles.metricCard}>
            <div className={styles.metricHeader}>
              <span>Inventory on hand</span>
              <span
                className={`${styles.metricTrend} ${
                  totals.overstock.length > 0 ? styles.metricTrendNegative : ""
                }`}
              >
                {totals.overstock.length > 0
                  ? `${totals.overstock.length} overstock`
                  : "Optimized"}
              </span>
            </div>
            <span className={styles.metricValue}>
              {formatCurrency(totals.inventoryValue)}
            </span>
            <span className={styles.cardSubtitle}>
              {totals.lowStock.length} items near reorder levels
            </span>
          </div>
          <div className={styles.metricCard}>
            <div className={styles.metricHeader}>
              <span>Sell-through rate</span>
              <span className={styles.metricTrend}>
                ▲ {(totals.sellThrough * 100).toFixed(1)}%
              </span>
            </div>
            <span className={styles.metricValue}>
              {(totals.sellThrough * 100).toFixed(1)}%
            </span>
            <span className={styles.cardSubtitle}>
              Best seller{" "}
              {totals.bestSeller?.name ?? "Awaiting performance data"}
            </span>
          </div>
        </section>

        <section className={styles.split}>
          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <div>
                <h2 className={styles.cardTitle}>Store pulse</h2>
                <p className={styles.cardSubtitle}>
                  Managed by {selectedStore.manager} — {selectedStore.region}
                </p>
              </div>
              <span className={styles.tag}>Target {formatCurrency(selectedStore.revenueTarget)}</span>
            </div>
            <div className={styles.progress}>
              <div className={styles.progressLabel}>
                <span>Progress to target</span>
                <span>{(totals.progressToTarget * 100).toFixed(1)}%</span>
              </div>
              <div className={styles.progressTrack}>
                <div
                  className={styles.progressBar}
                  style={{ width: `${totals.progressToTarget * 100}%` }}
                />
              </div>
            </div>
            <div className={styles.list}>
              <div className={styles.listItem}>
                <div>
                  <p className={styles.listItemTitle}>Weekly sales velocity</p>
                  <p className={styles.listItemMeta}>
                    {formatCurrency(totals.revenue / 4)} per week on average
                  </p>
                </div>
                <span className={styles.tag}>
                  {(totals.sellThrough * 100).toFixed(1)}% sell-through
                </span>
              </div>
              <div className={styles.listItem}>
                <div>
                  <p className={styles.listItemTitle}>Inventory runway</p>
                  <p className={styles.listItemMeta}>
                    {totals.inventoryValue > 0
                      ? `${Math.max(
                          2,
                          Math.round(totals.inventoryValue / (totals.cogs / 4 || 1))
                        )} weeks of coverage`
                      : "Awaiting inventory"}
                  </p>
                </div>
                <span className={styles.tag}>
                  {totals.bestSeller
                    ? `${totals.bestSeller.sold} units sold`
                    : "No sales yet"}
                </span>
              </div>
            </div>
          </div>

          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <div>
                <h2 className={styles.cardTitle}>Stock alerts</h2>
                <p className={styles.cardSubtitle}>
                  Monitor low stock, replenishments and supply risks
                </p>
              </div>
              <span className={styles.tag}>
                {totals.lowStock.length} critical
              </span>
            </div>
            <div className={styles.alertList}>
              {totals.lowStock.length === 0 && (
                <div className={styles.emptyState}>
                  All items are comfortably above their reorder targets.
                </div>
              )}
              {totals.lowStock.slice(0, 4).map((product) => (
                <div key={product.id} className={styles.alertItem}>
                  <div className={styles.alertContent}>
                    <span className={styles.alertTitle}>
                      {product.name} ({product.sku})
                    </span>
                    <span className={styles.alertMeta}>
                      {product.stock} in stock · reorder at {product.reorderPoint}
                    </span>
                  </div>
                  <div className={styles.actions}>
                    <button
                      type="button"
                      className={styles.miniButton}
                      onClick={() => handleAdjustStock(product.id, 20)}
                    >
                      Buffer +20
                    </button>
                    <button
                      type="button"
                      className={`${styles.button} ${styles.buttonGhost}`}
                      onClick={() => handleRecordSale(product.id, 1)}
                    >
                      Sell 1
                    </button>
                  </div>
                </div>
              ))}
            </div>
            {inboundShipments.length > 0 && (
              <div className={styles.alertList}>
                <h3 className={styles.cardSubtitle}>Incoming replenishments</h3>
                {inboundShipments.map((product) => (
                  <div key={product.id} className={styles.listItem}>
                    <div>
                      <p className={styles.listItemTitle}>{product.name}</p>
                      <p className={styles.listItemMeta}>
                        {product.incomingShipment}
                      </p>
                    </div>
                    <span className={styles.tag}>
                      {product.stock} on hand
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <div>
                <h2 className={styles.cardTitle}>Growth insights</h2>
                <p className={styles.cardSubtitle}>
                  Surface opportunities and products needing campaigns
                </p>
              </div>
              <span className={styles.tag}>
                {topCategories.reduce((sum, item) => sum + item.revenue, 0) ===
                0
                  ? "Tracking"
                  : "Top 3 categories"}
              </span>
            </div>
            <div className={styles.list}>
              {topCategories.length === 0 && (
                <div className={styles.emptyState}>
                  Add products to unlock granular category analytics.
                </div>
              )}
              {topCategories.map((item) => (
                <div key={item.category} className={styles.listItem}>
                  <div>
                    <p className={styles.listItemTitle}>{item.category}</p>
                    <p className={styles.listItemMeta}>
                      {formatCurrency(item.revenue)} last 30 days
                    </p>
                  </div>
                  <span className={styles.tag}>
                    {((item.revenue / (totals.revenue || 1)) * 100).toFixed(1)}%
                  </span>
                </div>
              ))}
            </div>
            {slowMovers.length > 0 && (
              <div className={styles.alertList}>
                <h3 className={styles.cardSubtitle}>Campaign candidates</h3>
                {slowMovers.map((product) => (
                  <div key={product.id} className={styles.listItem}>
                    <div>
                      <p className={styles.listItemTitle}>{product.name}</p>
                      <p className={styles.listItemMeta}>
                        Weekly velocity {(product.sold / 4).toFixed(1)} units
                      </p>
                    </div>
                    <button
                      type="button"
                      className={`${styles.button} ${styles.buttonGhost}`}
                      onClick={() => handleRecordSale(product.id, 1)}
                    >
                      Log promo sale
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className={styles.tableCard}>
          <div className={styles.cardHeader}>
            <div>
              <h2 className={styles.sectionTitle}>Product performance</h2>
              <p className={styles.cardSubtitle}>
                Detailed catalogue overview with live profitability and stock
                health
              </p>
            </div>
            <span className={styles.tag}>
              {filteredProducts.length} products
            </span>
          </div>
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Supplier</th>
                  <th>Stock</th>
                  <th>Price</th>
                  <th>Margin</th>
                  <th>Revenue</th>
                  <th>Velocity</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => {
                  const status = getStatus(product);
                  const statusLabel = STOCK_STATUS_LABEL[status];
                  const margin =
                    product.price === 0
                      ? 0
                      : (product.price - product.cost) / product.price;
                  const revenue = product.price * product.sold;
                  const weeklyVelocity = product.sold / 4;
                  return (
                    <tr key={`${product.id}-${product.storeId}`}>
                      <td>
                        <div>
                          <strong>{product.name}</strong>
                          <div className={styles.cardSubtitle}>
                            SKU {product.sku}
                          </div>
                        </div>
                      </td>
                      <td>{product.category}</td>
                      <td>{product.supplier}</td>
                      <td>
                        <div>
                          <strong>{product.stock}</strong>
                          <div className={styles.cardSubtitle}>
                            Reorder at {product.reorderPoint}
                          </div>
                        </div>
                      </td>
                      <td>{formatCurrency(product.price)}</td>
                      <td>{formatPercent(margin)}</td>
                      <td>{formatCurrency(revenue)}</td>
                      <td>{weeklyVelocity.toFixed(1)} / wk</td>
                      <td>
                        <span
                          className={`${styles.status} ${
                            status === "healthy"
                              ? styles.statusHealthy
                              : status === "low"
                              ? styles.statusLow
                              : styles.statusOver
                          }`}
                        >
                          <span className={styles.statusDot} />
                          {statusLabel}
                        </span>
                      </td>
                      <td>
                        <div className={styles.actions}>
                          <button
                            type="button"
                            className={`${styles.button} ${styles.buttonGhost}`}
                            onClick={() => handleRecordSale(product.id, 5)}
                          >
                            Sell 5
                          </button>
                          <button
                            type="button"
                            className={`${styles.button} ${styles.buttonPrimary}`}
                            onClick={() => handleAdjustStock(product.id, 25)}
                          >
                            Restock +25
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filteredProducts.length === 0 && (
                  <tr>
                    <td colSpan={10}>
                      <div className={styles.emptyState}>
                        No products match the current filters. Try adjusting the
                        search, category or stock status filters.
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className={styles.formCard}>
          <div className={styles.cardHeader}>
            <div>
              <h2 className={styles.sectionTitle}>Add a product</h2>
              <p className={styles.sectionIntro}>
                Launch new catalogue items with default profitability guardrails
              </p>
            </div>
          </div>
          <form onSubmit={handleSubmitNewProduct}>
            <div className={styles.formGrid}>
              <label className={styles.label}>
                Product name
                <input
                  required
                  value={newProduct.name}
                  onChange={(event) =>
                    setNewProduct((previous) => ({
                      ...previous,
                      name: event.target.value,
                    }))
                  }
                />
              </label>
              <label className={styles.label}>
                SKU
                <input
                  value={newProduct.sku}
                  onChange={(event) =>
                    setNewProduct((previous) => ({
                      ...previous,
                      sku: event.target.value,
                    }))
                  }
                />
              </label>
              <label className={styles.label}>
                Category
                <input
                  value={newProduct.category}
                  onChange={(event) =>
                    setNewProduct((previous) => ({
                      ...previous,
                      category: event.target.value,
                    }))
                  }
                />
              </label>
              <label className={styles.label}>
                Supplier
                <input
                  value={newProduct.supplier}
                  onChange={(event) =>
                    setNewProduct((previous) => ({
                      ...previous,
                      supplier: event.target.value,
                    }))
                  }
                />
              </label>
              <label className={styles.label}>
                Cost of goods
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={newProduct.cost}
                  onChange={(event) =>
                    setNewProduct((previous) => ({
                      ...previous,
                      cost: event.target.value,
                    }))
                  }
                />
              </label>
              <label className={styles.label}>
                Retail price
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={newProduct.price}
                  onChange={(event) =>
                    setNewProduct((previous) => ({
                      ...previous,
                      price: event.target.value,
                    }))
                  }
                />
              </label>
              <label className={styles.label}>
                Starting stock
                <input
                  type="number"
                  min={0}
                  step="1"
                  value={newProduct.stock}
                  onChange={(event) =>
                    setNewProduct((previous) => ({
                      ...previous,
                      stock: event.target.value,
                    }))
                  }
                />
              </label>
              <label className={styles.label}>
                Reorder point
                <input
                  type="number"
                  min={0}
                  step="1"
                  value={newProduct.reorderPoint}
                  onChange={(event) =>
                    setNewProduct((previous) => ({
                      ...previous,
                      reorderPoint: event.target.value,
                    }))
                  }
                />
              </label>
            </div>
            <div
              className={styles.actions}
              style={{ justifyContent: "flex-end", marginTop: "20px" }}
            >
              <button
                type="reset"
                className={`${styles.button} ${styles.buttonGhost}`}
                onClick={() =>
                  setNewProduct({
                    name: "",
                    sku: "",
                    category: "",
                    supplier: "",
                    cost: "",
                    price: "",
                    stock: "",
                    reorderPoint: "",
                  })
                }
              >
                Clear
              </button>
              <button
                type="submit"
                className={`${styles.button} ${styles.buttonPrimary}`}
              >
                Create product
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
