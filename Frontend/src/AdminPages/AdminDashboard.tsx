import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  HiOutlineBanknotes,
  HiOutlineShoppingBag,
  HiOutlineCube,
  HiOutlineUsers,
  HiOutlineArrowTrendingUp,
  HiOutlineArrowUpRight,
} from "react-icons/hi2";
import AdminNavbar from "../AdminComponents/AdminNavbar";
import productsData from "../Json/Product.json";
import { resolveProductImage } from "../utils/resolveProductImage";

type TimeRange = "7d" | "30d" | "6m";

interface ChartPoint {
  label: string;
  revenue: number;
  orders: number;
}

interface ProductItem {
  id: string;
  name: string;
  category: string;
  animal: string;
  brand: string;
  price: number;
  rating: number;
  stock: number;
  image: string;
}

const CHART_DATASETS: Record<
  TimeRange,
  {
    totalRevenue: number;
    revenueDelta: string;
    totalOrders: number;
    ordersDelta: string;
    points: ChartPoint[];
  }
> = {
  "7d": {
    totalRevenue: 148600,
    revenueDelta: "+12.4%",
    totalOrders: 42,
    ordersDelta: "+8.1%",
    points: [
      { label: "Mon", revenue: 16200, orders: 5 },
      { label: "Tue", revenue: 19800, orders: 6 },
      { label: "Wed", revenue: 15400, orders: 4 },
      { label: "Thu", revenue: 24500, orders: 7 },
      { label: "Fri", revenue: 28900, orders: 8 },
      { label: "Sat", revenue: 25200, orders: 7 },
      { label: "Sun", revenue: 18600, orders: 5 },
    ],
  },
  "30d": {
    totalRevenue: 612400,
    revenueDelta: "+16.8%",
    totalOrders: 168,
    ordersDelta: "+11.2%",
    points: [
      { label: "W1", revenue: 128000, orders: 34 },
      { label: "W2", revenue: 146500, orders: 41 },
      { label: "W3", revenue: 159200, orders: 44 },
      { label: "W4", revenue: 178700, orders: 49 },
    ],
  },
  "6m": {
    totalRevenue: 3185000,
    revenueDelta: "+24.2%",
    totalOrders: 894,
    ordersDelta: "+19.5%",
    points: [
      { label: "Jul", revenue: 410000, orders: 112 },
      { label: "Aug", revenue: 465000, orders: 129 },
      { label: "Sep", revenue: 512000, orders: 145 },
      { label: "Oct", revenue: 548000, orders: 156 },
      { label: "Nov", revenue: 592000, orders: 168 },
      { label: "Dec", revenue: 658000, orders: 184 },
    ],
  },
};

const CATEGORY_SHARE = [
  { name: "Dog Feed", percent: 34, amount: "Rs. 2,08,200", color: "#2563a8" },
  { name: "Cattle & Dairy", percent: 24, amount: "Rs. 1,46,900", color: "#10b981" },
  { name: "Poultry Feed", percent: 18, amount: "Rs. 1,10,200", color: "#f59e0b" },
  { name: "Cat Nutrition", percent: 14, amount: "Rs. 85,700", color: "#6366f1" },
  { name: "Horse & Others", percent: 10, amount: "Rs. 61,400", color: "#94a3b8" },
];

type OrderStatus = "Delivered" | "Shipped" | "Processing" | "Pending";

const RECENT_ORDERS: {
  id: string;
  customer: string;
  item: string;
  amount: number;
  status: OrderStatus;
  date: string;
}[] = [
  {
    id: "#ORD-2048",
    customer: "Ramesh Khatri",
    item: "Royal Canin Maxi Adult Dry Dog Food",
    amount: 3850,
    status: "Delivered",
    date: "Today, 10:15 AM",
  },
  {
    id: "#ORD-2047",
    customer: "Anjali Thapa",
    item: "Nutrena Dairy Cow Concentrate (x2)",
    amount: 9600,
    status: "Shipped",
    date: "Today, 08:40 AM",
  },
  {
    id: "#ORD-2046",
    customer: "Sunil Chaudhary",
    item: "Manna Pro Organic Layer Pellets (x3)",
    amount: 7800,
    status: "Processing",
    date: "Yesterday",
  },
  {
    id: "#ORD-2045",
    customer: "Bibek Adhikari",
    item: "Royal Canin Indoor Adult Cat Food",
    amount: 3200,
    status: "Delivered",
    date: "Yesterday",
  },
  {
    id: "#ORD-2044",
    customer: "Dikshya Gurung",
    item: "Triple Crown Senior Equine Feed",
    amount: 3950,
    status: "Pending",
    date: "2 days ago",
  },
];

const orderStatusBadge: Record<OrderStatus, string> = {
  Delivered: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Shipped: "bg-blue-50 text-[#2563a8] border-blue-200",
  Processing: "bg-amber-50 text-amber-700 border-amber-200",
  Pending: "bg-gray-100 text-gray-600 border-gray-200",
};

const TOP_PRODUCT_IDS = ["1", "18", "19", "22"];

const AdminDashboard = () => {
  const [range, setRange] = useState<TimeRange>("6m");
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const dataset = CHART_DATASETS[range];
  const products = productsData as ProductItem[];

  const lowStockCount = useMemo(
    () => products.filter((p) => p.stock <= 25).length,
    [products]
  );

  const featuredInventory = useMemo(
    () =>
      TOP_PRODUCT_IDS.map((id) => products.find((p) => p.id === id)).filter(
        Boolean
      ) as ProductItem[],
    [products]
  );

  // SVG chart geometry
  const svgWidth = 640;
  const svgHeight = 230;
  const padLeft = 52;
  const padRight = 20;
  const padTop = 20;
  const padBottom = 28;
  const innerWidth = svgWidth - padLeft - padRight;
  const innerHeight = svgHeight - padTop - padBottom;

  const maxRevenue = useMemo(() => {
    const rawMax = Math.max(...dataset.points.map((p) => p.revenue), 1);
    return Math.ceil((rawMax * 1.15) / 10000) * 10000;
  }, [dataset]);

  const coords = useMemo(() => {
    const count = dataset.points.length;
    return dataset.points.map((pt, idx) => {
      const x =
        count === 1
          ? padLeft + innerWidth / 2
          : padLeft + (idx / (count - 1)) * innerWidth;
      const y = padTop + innerHeight - (pt.revenue / maxRevenue) * innerHeight;
      return { ...pt, x, y };
    });
  }, [dataset, maxRevenue, innerWidth, innerHeight]);

  const linePath = useMemo(() => {
    if (coords.length === 0) return "";
    return coords
      .map((pt, i) => `${i === 0 ? "M" : "L"} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
      .join(" ");
  }, [coords]);

  const areaPath = useMemo(() => {
    if (coords.length === 0) return "";
    const bottomY = padTop + innerHeight;
    return `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${bottomY} L ${coords[0].x.toFixed(1)} ${bottomY} Z`;
  }, [coords, linePath, innerHeight]);

  const activePoint =
    hoveredIndex !== null && coords[hoveredIndex] ? coords[hoveredIndex] : null;

  // Donut chart segments
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const donutSegments = useMemo(() => {
    let accumulatedPercent = 0;
    return CATEGORY_SHARE.map((cat) => {
      const length = (cat.percent / 100) * circumference;
      const offset = -((accumulatedPercent / 100) * circumference);
      accumulatedPercent += cat.percent;
      return { ...cat, length, offset };
    });
  }, [circumference]);

  return (
    <div className="min-h-screen bg-gray-50/50 flex flex-col lg:flex-row">
      <AdminNavbar />

      <main className="flex-1 min-w-0 p-5 sm:p-8">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Top Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight">
                Dashboard Overview
              </h1>
              <p className="text-xs sm:text-sm text-gray-500 mt-1">
                Monitor revenue, orders, category share, and feed stock performance.
              </p>
            </div>

            {/* Period Switcher */}
            <div className="inline-flex items-center p-1 rounded-xl bg-white border border-gray-200/80 self-start sm:self-auto">
              {(
                [
                  { id: "7d", label: "7 Days" },
                  { id: "30d", label: "30 Days" },
                  { id: "6m", label: "6 Months" },
                ] as { id: TimeRange; label: string }[]
              ).map((item) => {
                const active = range === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setRange(item.id);
                      setHoveredIndex(null);
                    }}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? "bg-[#2563a8] text-white"
                        : "text-gray-600 hover:text-gray-900"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Total Revenue */}
            <div className="bg-white rounded-2xl border border-gray-200/80 p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-gray-500">Total Revenue</span>
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#2563a8] flex items-center justify-center">
                  <HiOutlineBanknotes className="w-4 h-4" />
                </div>
              </div>
              <p className="text-2xl font-bold text-gray-900 tracking-tight mt-2.5">
                Rs. {dataset.totalRevenue.toLocaleString()}
              </p>
              <div className="flex items-center gap-1.5 mt-2 text-[11px]">
                <span className="inline-flex items-center gap-0.5 font-semibold text-emerald-600">
                  <HiOutlineArrowTrendingUp className="w-3.5 h-3.5" />
                  {dataset.revenueDelta}
                </span>
                <span className="text-gray-400">vs previous period</span>
              </div>
            </div>

            {/* Total Orders */}
            <div className="bg-white rounded-2xl border border-gray-200/80 p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-gray-500">Total Orders</span>
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <HiOutlineShoppingBag className="w-4 h-4" />
                </div>
              </div>
              <p className="text-2xl font-bold text-gray-900 tracking-tight mt-2.5">
                {dataset.totalOrders}
              </p>
              <div className="flex items-center gap-1.5 mt-2 text-[11px]">
                <span className="inline-flex items-center gap-0.5 font-semibold text-emerald-600">
                  <HiOutlineArrowTrendingUp className="w-3.5 h-3.5" />
                  {dataset.ordersDelta}
                </span>
                <span className="text-gray-400">vs previous period</span>
              </div>
            </div>

            {/* Active Products */}
            <div className="bg-white rounded-2xl border border-gray-200/80 p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-gray-500">Catalog Products</span>
                <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                  <HiOutlineCube className="w-4 h-4" />
                </div>
              </div>
              <p className="text-2xl font-bold text-gray-900 tracking-tight mt-2.5">
                {products.length}
              </p>
              <div className="flex items-center gap-1.5 mt-2 text-[11px]">
                <span className="font-semibold text-amber-600">
                  {lowStockCount} low stock
                </span>
                <span className="text-gray-400">across 8 categories</span>
              </div>
            </div>

            {/* Customers */}
            <div className="bg-white rounded-2xl border border-gray-200/80 p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-gray-500">Customers</span>
                <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <HiOutlineUsers className="w-4 h-4" />
                </div>
              </div>
              <p className="text-2xl font-bold text-gray-900 tracking-tight mt-2.5">
                10
              </p>
              <div className="flex items-center gap-1.5 mt-2 text-[11px]">
                <span className="font-semibold text-emerald-600">+3 new</span>
                <span className="text-gray-400">registered this month</span>
              </div>
            </div>
          </div>

          {/* Analytics Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Revenue & Orders Area Chart */}
            <section className="lg:col-span-8 bg-white rounded-2xl border border-gray-200/80 p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-gray-900">
                    Revenue Performance
                  </h2>
                  <p className="text-[11px] sm:text-xs text-gray-400 mt-0.5">
                    Hover over any point to inspect period revenue and orders
                  </p>
                </div>

                {activePoint ? (
                  <div className="px-3 py-1.5 rounded-xl bg-blue-50/70 border border-blue-100 text-xs flex items-center gap-3">
                    <span className="font-semibold text-gray-700">{activePoint.label}:</span>
                    <span className="font-bold text-[#2563a8]">
                      Rs. {activePoint.revenue.toLocaleString()}
                    </span>
                    <span className="text-gray-500">{activePoint.orders} orders</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-4 text-[11px] text-gray-500">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#2563a8]" />
                      Revenue (Rs.)
                    </span>
                  </div>
                )}
              </div>

              <div className="w-full overflow-hidden">
                <svg
                  viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                  className="w-full h-56 sm:h-64 select-none"
                  role="img"
                  aria-label="Revenue trend chart"
                >
                  <defs>
                    <linearGradient id="revenueAreaFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#2563a8" stopOpacity="0.18" />
                      <stop offset="100%" stopColor="#2563a8" stopOpacity="0.01" />
                    </linearGradient>
                  </defs>

                  {/* Horizontal Gridlines & Y-Axis Labels */}
                  {[0, 0.25, 0.5, 0.75, 1].map((step) => {
                    const y = padTop + innerHeight - step * innerHeight;
                    const value = Math.round((maxRevenue * step) / 1000);
                    return (
                      <g key={step}>
                        <line
                          x1={padLeft}
                          y1={y}
                          x2={svgWidth - padRight}
                          y2={y}
                          stroke="#f1f5f9"
                          strokeWidth="1"
                          strokeDasharray={step === 0 ? undefined : "4 4"}
                        />
                        <text
                          x={padLeft - 10}
                          y={y + 4}
                          textAnchor="end"
                          className="fill-gray-400 text-[10px] font-medium"
                        >
                          {value === 0 ? "0" : `${value}k`}
                        </text>
                      </g>
                    );
                  })}

                  {/* Gradient Area */}
                  <path d={areaPath} fill="url(#revenueAreaFill)" />

                  {/* Line */}
                  <path
                    d={linePath}
                    fill="none"
                    stroke="#2563a8"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Hover Guide Line */}
                  {activePoint && (
                    <line
                      x1={activePoint.x}
                      y1={padTop}
                      x2={activePoint.x}
                      y2={padTop + innerHeight}
                      stroke="#cbd5e1"
                      strokeWidth="1"
                      strokeDasharray="3 3"
                    />
                  )}

                  {/* Data Points & X-Axis Labels */}
                  {coords.map((pt, idx) => {
                    const isHovered = hoveredIndex === idx;
                    return (
                      <g key={pt.label}>
                        <text
                          x={pt.x}
                          y={svgHeight - 6}
                          textAnchor="middle"
                          className={`text-[11px] font-medium ${
                            isHovered ? "fill-[#2563a8] font-semibold" : "fill-gray-400"
                          }`}
                        >
                          {pt.label}
                        </text>

                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={isHovered ? 6 : 4}
                          fill={isHovered ? "#2563a8" : "#ffffff"}
                          stroke="#2563a8"
                          strokeWidth="2.5"
                        />

                        {/* Invisible wider hover hit area */}
                        <rect
                          x={pt.x - 24}
                          y={padTop}
                          width={48}
                          height={innerHeight + 20}
                          fill="transparent"
                          className="cursor-pointer"
                          onMouseEnter={() => setHoveredIndex(idx)}
                          onMouseLeave={() => setHoveredIndex(null)}
                        />
                      </g>
                    );
                  })}
                </svg>
              </div>
            </section>

            {/* Sales by Category Donut Chart */}
            <section className="lg:col-span-4 bg-white rounded-2xl border border-gray-200/80 p-5 sm:p-6 flex flex-col justify-between">
              <div>
                <h2 className="text-sm sm:text-base font-bold text-gray-900">
                  Sales by Category
                </h2>
                <p className="text-[11px] sm:text-xs text-gray-400 mt-0.5">
                  Revenue share across feed types
                </p>
              </div>

              {/* Donut */}
              <div className="my-5 flex items-center justify-center">
                <div className="relative w-36 h-36">
                  <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
                    <circle
                      cx="70"
                      cy="70"
                      r={radius}
                      fill="none"
                      stroke="#f1f5f9"
                      strokeWidth="16"
                    />
                    {donutSegments.map((seg) => (
                      <circle
                        key={seg.name}
                        cx="70"
                        cy="70"
                        r={radius}
                        fill="none"
                        stroke={seg.color}
                        strokeWidth="16"
                        strokeDasharray={`${seg.length} ${circumference}`}
                        strokeDashoffset={seg.offset}
                      />
                    ))}
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-[10px] font-medium text-gray-400 uppercase tracking-wider">
                      Categories
                    </span>
                    <span className="text-lg font-bold text-gray-900">8 Active</span>
                  </div>
                </div>
              </div>

              {/* Legend */}
              <div className="space-y-2.5">
                {CATEGORY_SHARE.map((cat) => (
                  <div
                    key={cat.name}
                    className="flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: cat.color }}
                      />
                      <span className="font-medium text-gray-700 truncate">
                        {cat.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-gray-400">{cat.amount}</span>
                      <span className="font-semibold text-gray-900 w-8 text-right">
                        {cat.percent}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Bottom Row: Recent Orders & Top Feed Inventory */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Recent Orders */}
            <section className="lg:col-span-7 bg-white rounded-2xl border border-gray-200/80 overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-gray-900">
                    Recent Orders
                  </h2>
                  <p className="text-[11px] text-gray-400">Latest customer purchases</p>
                </div>

                <Link
                  to="/AdminOrders"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563a8] hover:underline"
                >
                  <span>View all</span>
                  <HiOutlineArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50/70 border-b border-gray-100 text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                      <th className="py-2.5 px-5">Order</th>
                      <th className="py-2.5 px-3">Customer</th>
                      <th className="py-2.5 px-3">Amount</th>
                      <th className="py-2.5 px-5 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-xs">
                    {RECENT_ORDERS.map((order) => (
                      <tr key={order.id} className="hover:bg-gray-50/60 transition-colors">
                        <td className="py-3 px-5">
                          <p className="font-semibold text-gray-900">{order.id}</p>
                          <p className="text-[11px] text-gray-400">{order.date}</p>
                        </td>
                        <td className="py-3 px-3 max-w-[200px]">
                          <p className="font-medium text-gray-800 truncate">{order.customer}</p>
                          <p className="text-[11px] text-gray-400 truncate">{order.item}</p>
                        </td>
                        <td className="py-3 px-3 font-semibold text-gray-900 whitespace-nowrap">
                          Rs. {order.amount.toLocaleString()}
                        </td>
                        <td className="py-3 px-5 text-right whitespace-nowrap">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                              orderStatusBadge[order.status]
                            }`}
                          >
                            {order.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Top Products & Stock */}
            <section className="lg:col-span-5 bg-white rounded-2xl border border-gray-200/80 overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-gray-900">
                    Top Feed Products
                  </h2>
                  <p className="text-[11px] text-gray-400">Stock &amp; unit pricing</p>
                </div>

                <Link
                  to="/AdminProduct"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563a8] hover:underline"
                >
                  <span>Inventory</span>
                  <HiOutlineArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="divide-y divide-gray-100">
                {featuredInventory.map((product) => {
                  const stockPercent = Math.min(100, Math.round((product.stock / 60) * 100));
                  const isLow = product.stock <= 25;
                  return (
                    <div
                      key={product.id}
                      className="px-5 py-3.5 flex items-center gap-3.5 hover:bg-gray-50/50 transition-colors"
                    >
                      <div className="w-11 h-11 rounded-xl bg-white border border-gray-100 p-1 flex items-center justify-center shrink-0">
                        <img
                          src={resolveProductImage(product.image)}
                          alt={product.name}
                          className="w-full h-full object-contain"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-gray-900 truncate">
                          {product.name}
                        </p>
                        <div className="flex items-center gap-2 mt-1.5">
                          <div className="flex-1 h-1.5 rounded-full bg-gray-100 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                isLow ? "bg-amber-500" : "bg-emerald-500"
                              }`}
                              style={{ width: `${stockPercent}%` }}
                            />
                          </div>
                          <span
                            className={`text-[10px] font-semibold shrink-0 ${
                              isLow ? "text-amber-600" : "text-gray-500"
                            }`}
                          >
                            {product.stock} in stock
                          </span>
                        </div>
                      </div>

                      <span className="text-xs font-bold text-gray-900 shrink-0">
                        Rs. {product.price.toLocaleString()}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
