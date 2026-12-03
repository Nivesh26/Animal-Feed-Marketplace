import { useState, useMemo, useEffect } from "react";
import {
  HiOutlineMagnifyingGlass,
  HiOutlineEye,
  HiOutlineMapPin,
  HiOutlinePhone,
  HiOutlineCreditCard,
  HiOutlineBanknotes,
  HiXMark,
} from "react-icons/hi2";
import AdminNavbar from "../AdminComponents/AdminNavbar";
import productsJson from "../Json/Product.json";
import { resolveProductImage } from "../utils/resolveProductImage";

type PaymentMethod = "eSewa" | "Khalti" | "Cash";
type OrderStatus = "Pending" | "Processing" | "Shipped" | "Delivered" | "Cancelled";

interface OrderItem {
  productId: string;
  quantity: number;
}

interface OrderRecord {
  id: string;
  customerName: string;
  phone: string;
  address: string;
  date: string;
  paymentMethod: PaymentMethod;
  transactionId?: string;
  status: OrderStatus;
  shippingFee: number;
  items: OrderItem[];
}

interface CatalogProduct {
  id: string;
  name: string;
  brand: string;
  animal: string;
  category: string;
  price: number;
  image: string;
}

const INITIAL_ORDERS: OrderRecord[] = [
  {
    id: "#ORD-2048",
    customerName: "Ramesh Khatri",
    phone: "9841234501",
    address: "Baneshwor, Kathmandu",
    date: "2026-12-03 • 10:15 AM",
    paymentMethod: "eSewa",
    transactionId: "ESW-98412048",
    status: "Delivered",
    shippingFee: 150,
    items: [
      { productId: "1", quantity: 1 },
      { productId: "4", quantity: 1 },
    ],
  },
  {
    id: "#ORD-2047",
    customerName: "Anjali Thapa",
    phone: "9856011234",
    address: "Lakeside, Pokhara",
    date: "2026-12-03 • 08:40 AM",
    paymentMethod: "Khalti",
    transactionId: "KHL-77212047",
    status: "Shipped",
    shippingFee: 0,
    items: [{ productId: "18", quantity: 2 }],
  },
  {
    id: "#ORD-2046",
    customerName: "Sunil Chaudhary",
    phone: "9845123890",
    address: "Bharatpur, Chitwan",
    date: "2026-12-02 • 04:20 PM",
    paymentMethod: "eSewa",
    transactionId: "ESW-65102046",
    status: "Processing",
    shippingFee: 0,
    items: [
      { productId: "19", quantity: 2 },
      { productId: "20", quantity: 1 },
    ],
  },
  {
    id: "#ORD-2045",
    customerName: "Bibek Adhikari",
    phone: "9803456789",
    address: "Patan Dhoka, Lalitpur",
    date: "2026-12-02 • 11:05 AM",
    paymentMethod: "Cash",
    status: "Delivered",
    shippingFee: 150,
    items: [
      { productId: "6", quantity: 1 },
      { productId: "5", quantity: 2 },
    ],
  },
  {
    id: "#ORD-2044",
    customerName: "Dikshya Gurung",
    phone: "9846098712",
    address: "Hemja, Kaski",
    date: "2026-12-01 • 03:50 PM",
    paymentMethod: "Khalti",
    transactionId: "KHL-51902044",
    status: "Pending",
    shippingFee: 0,
    items: [
      { productId: "22", quantity: 1 },
      { productId: "21", quantity: 1 },
    ],
  },
  {
    id: "#ORD-2043",
    customerName: "Prashant Shrestha",
    phone: "9812349876",
    address: "Suryabinayak, Bhaktapur",
    date: "2026-11-30 • 01:15 PM",
    paymentMethod: "Cash",
    status: "Processing",
    shippingFee: 150,
    items: [
      { productId: "12", quantity: 2 },
      { productId: "14", quantity: 1 },
    ],
  },
  {
    id: "#ORD-2042",
    customerName: "Pooja Shrestha",
    phone: "9860112233",
    address: "Maharajgunj, Kathmandu",
    date: "2026-11-29 • 09:30 AM",
    paymentMethod: "eSewa",
    transactionId: "ESW-44182042",
    status: "Delivered",
    shippingFee: 150,
    items: [{ productId: "3", quantity: 1 }],
  },
  {
    id: "#ORD-2041",
    customerName: "Nabin Maharjan",
    phone: "9808123456",
    address: "Kirtipur, Kathmandu",
    date: "2026-11-28 • 05:10 PM",
    paymentMethod: "Cash",
    status: "Cancelled",
    shippingFee: 150,
    items: [{ productId: "15", quantity: 2 }],
  },
];

const PAYMENT_BADGE: Record<PaymentMethod, string> = {
  eSewa: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Khalti: "bg-purple-50 text-purple-700 border-purple-200",
  Cash: "bg-amber-50 text-amber-800 border-amber-200",
};

const STATUS_BADGE: Record<OrderStatus, string> = {
  Pending: "bg-gray-100 text-gray-700 border-gray-200",
  Processing: "bg-amber-50 text-amber-700 border-amber-200",
  Shipped: "bg-blue-50 text-[#2563a8] border-blue-200",
  Delivered: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Cancelled: "bg-red-50 text-red-600 border-red-200",
};

const ALL_STATUSES: OrderStatus[] = [
  "Pending",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

const AdminOrders = () => {
  const [orders, setOrders] = useState<OrderRecord[]>(INITIAL_ORDERS);
  const [searchQuery, setSearchQuery] = useState("");
  const [paymentFilter, setPaymentFilter] = useState<"all" | PaymentMethod>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | OrderStatus>("all");
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const productMap = useMemo(() => {
    const map = new Map<string, CatalogProduct>();
    for (const p of productsJson as CatalogProduct[]) {
      map.set(p.id, p);
    }
    return map;
  }, []);

  const enrichedOrders = useMemo(() => {
    return orders.map((order) => {
      const resolvedItems = order.items
        .map((item) => {
          const product = productMap.get(item.productId);
          if (!product) return null;
          return {
            ...item,
            product,
            subtotal: product.price * item.quantity,
          };
        })
        .filter(Boolean) as {
        productId: string;
        quantity: number;
        product: CatalogProduct;
        subtotal: number;
      }[];

      const itemsTotal = resolvedItems.reduce((sum, i) => sum + i.subtotal, 0);
      const grandTotal = itemsTotal + order.shippingFee;

      return {
        ...order,
        resolvedItems,
        itemsTotal,
        grandTotal,
      };
    });
  }, [orders, productMap]);

  const selectedOrder = useMemo(
    () => enrichedOrders.find((o) => o.id === selectedOrderId) || null,
    [enrichedOrders, selectedOrderId]
  );

  // Lock background scroll while detail modal is open
  useEffect(() => {
    if (!selectedOrder) return;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [selectedOrder]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enrichedOrders.filter((order) => {
      const matchSearch =
        !q ||
        order.id.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        order.phone.includes(q) ||
        order.resolvedItems.some((i) =>
          i.product.name.toLowerCase().includes(q)
        );

      const matchPayment =
        paymentFilter === "all" || order.paymentMethod === paymentFilter;

      const matchStatus =
        statusFilter === "all" || order.status === statusFilter;

      return matchSearch && matchPayment && matchStatus;
    });
  }, [enrichedOrders, searchQuery, paymentFilter, statusFilter]);

  const handleStatusChange = (orderId: string, nextStatus: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
    );
  };

  return (
    <div className="min-h-screen bg-gray-50/50 flex flex-col lg:flex-row">
      <AdminNavbar />

      <main className="flex-1 min-w-0 p-5 sm:p-8">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Header */}
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight">
              Orders
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              View ordered products, customer delivery details, and payments via eSewa, Khalti, or Cash.
            </p>
          </div>

          {/* Search & Filters */}
          <div className="bg-white rounded-2xl border border-gray-200/80 p-4 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-md">
              <HiOutlineMagnifyingGlass className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by order ID, customer, or product..."
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 bg-gray-50/70 focus:bg-white text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#2563a8] focus:ring-1 focus:ring-[#2563a8] transition-colors"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={paymentFilter}
                onChange={(e) =>
                  setPaymentFilter(e.target.value as "all" | PaymentMethod)
                }
                className="px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-medium text-gray-700 focus:outline-none focus:border-[#2563a8] cursor-pointer"
                aria-label="Filter by payment method"
              >
                <option value="all">All Payments</option>
                <option value="eSewa">eSewa</option>
                <option value="Khalti">Khalti</option>
                <option value="Cash">Cash</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as "all" | OrderStatus)
                }
                className="px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-medium text-gray-700 focus:outline-none focus:border-[#2563a8] cursor-pointer"
                aria-label="Filter by order status"
              >
                <option value="all">All Status</option>
                {ALL_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Orders Table */}
          <div className="bg-white rounded-2xl border border-gray-200/80 overflow-hidden">
            {filteredOrders.length === 0 ? (
              <div className="p-10 text-center">
                <p className="text-sm font-semibold text-gray-800">No orders found</p>
                <p className="text-xs text-gray-500 mt-1">
                  Try adjusting your search or filter selections.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50/80 border-b border-gray-100 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                      <th className="py-3.5 px-5">Order</th>
                      <th className="py-3.5 px-4">Customer</th>
                      <th className="py-3.5 px-4">Products</th>
                      <th className="py-3.5 px-4">Payment</th>
                      <th className="py-3.5 px-4">Total</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-5 text-right">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-xs sm:text-sm">
                    {filteredOrders.map((order) => {
                      const firstItem = order.resolvedItems[0];
                      const extraCount = order.resolvedItems.length - 1;
                      const totalUnits = order.resolvedItems.reduce(
                        (sum, item) => sum + item.quantity,
                        0
                      );

                      return (
                        <tr
                          key={order.id}
                          className="hover:bg-gray-50/60 transition-colors"
                        >
                          <td className="py-3.5 px-5 whitespace-nowrap">
                            <p className="font-semibold text-gray-900">{order.id}</p>
                            <p className="text-[11px] text-gray-400">{order.date}</p>
                          </td>

                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <p className="font-medium text-gray-900">{order.customerName}</p>
                            <p className="text-[11px] text-gray-400">{order.phone}</p>
                          </td>

                          <td className="py-3.5 px-4">
                            {firstItem && (
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-white border border-gray-100 p-1 flex items-center justify-center shrink-0">
                                  <img
                                    src={resolveProductImage(firstItem.product.image)}
                                    alt={firstItem.product.name}
                                    className="w-full h-full object-contain"
                                  />
                                </div>
                                <div className="min-w-0 max-w-[210px]">
                                  <p className="font-medium text-gray-900 truncate">
                                    {firstItem.product.name}
                                  </p>
                                  <p className="text-[11px] text-gray-400">
                                    {totalUnits} {totalUnits === 1 ? "item" : "items"}
                                    {extraCount > 0 ? ` (+${extraCount} more)` : ""}
                                  </p>
                                </div>
                              </div>
                            )}
                          </td>

                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span
                              className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                                PAYMENT_BADGE[order.paymentMethod]
                              }`}
                            >
                              {order.paymentMethod}
                            </span>
                          </td>

                          <td className="py-3.5 px-4 font-bold text-gray-900 whitespace-nowrap">
                            Rs. {order.grandTotal.toLocaleString()}
                          </td>

                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <select
                              value={order.status}
                              onChange={(e) =>
                                handleStatusChange(
                                  order.id,
                                  e.target.value as OrderStatus
                                )
                              }
                              aria-label={`Order status for ${order.id}`}
                              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border cursor-pointer focus:outline-none ${
                                STATUS_BADGE[order.status]
                              }`}
                            >
                              {ALL_STATUSES.map((status) => (
                                <option key={status} value={status}>
                                  {status}
                                </option>
                              ))}
                            </select>
                          </td>

                          <td className="py-3.5 px-5 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => setSelectedOrderId(order.id)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-xs font-semibold text-gray-700 hover:text-[#2563a8] transition-colors cursor-pointer"
                            >
                              <HiOutlineEye className="w-4 h-4" />
                              <span>View</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4 overscroll-none"
          onClick={() => setSelectedOrderId(null)}
        >
          <div
            className="bg-white rounded-2xl border border-gray-200 shadow-xl w-full max-w-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-gray-900">
                  Order {selectedOrder.id}
                </h2>
                <p className="text-[11px] text-gray-400 mt-0.5">{selectedOrder.date}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrderId(null)}
                className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700 cursor-pointer"
                aria-label="Close modal"
              >
                <HiXMark className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 space-y-5 max-h-[75vh] overflow-y-auto overscroll-contain">
              {/* Customer & Payment Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-100 space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                    Customer
                  </p>
                  <p className="text-xs sm:text-sm font-bold text-gray-900">
                    {selectedOrder.customerName}
                  </p>
                  <p className="text-xs text-gray-600 flex items-center gap-1.5">
                    <HiOutlinePhone className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                    <span>{selectedOrder.phone}</span>
                  </p>
                  <p className="text-xs text-gray-600 flex items-center gap-1.5">
                    <HiOutlineMapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                    <span>{selectedOrder.address}</span>
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-100 space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                    Payment Made
                  </p>
                  <div className="flex items-center gap-2">
                    {selectedOrder.paymentMethod === "Cash" ? (
                      <HiOutlineBanknotes className="w-4 h-4 text-amber-600 shrink-0" />
                    ) : (
                      <HiOutlineCreditCard className="w-4 h-4 text-[#2563a8] shrink-0" />
                    )}
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                        PAYMENT_BADGE[selectedOrder.paymentMethod]
                      }`}
                    >
                      {selectedOrder.paymentMethod}
                    </span>
                  </div>
                  {selectedOrder.transactionId ? (
                    <p className="text-[11px] text-gray-500">
                      Ref ID:{" "}
                      <span className="font-mono font-semibold text-gray-800">
                        {selectedOrder.transactionId}
                      </span>
                    </p>
                  ) : (
                    <p className="text-[11px] text-gray-500">
                      Collect cash upon delivery
                    </p>
                  )}
                </div>
              </div>

              {/* Ordered Products */}
              <div>
                <p className="text-xs font-bold text-gray-800 mb-2.5">
                  Ordered Products ({selectedOrder.resolvedItems.length})
                </p>
                <div className="rounded-xl border border-gray-200/80 divide-y divide-gray-100 overflow-hidden">
                  {selectedOrder.resolvedItems.map((item) => (
                    <div
                      key={item.productId}
                      className="p-3.5 flex items-center gap-3.5 bg-white"
                    >
                      <div className="w-14 h-14 rounded-xl bg-white border border-gray-100 p-1.5 flex items-center justify-center shrink-0">
                        <img
                          src={resolveProductImage(item.product.image)}
                          alt={item.product.name}
                          className="w-full h-full object-contain"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-xs sm:text-sm font-semibold text-gray-900 truncate">
                          {item.product.name}
                        </p>
                        <p className="text-[11px] text-gray-400 mt-0.5">
                          {item.product.brand} • {item.product.animal} • Rs.{" "}
                          {item.product.price.toLocaleString()} × {item.quantity}
                        </p>
                      </div>

                      <span className="text-xs sm:text-sm font-bold text-gray-900 shrink-0">
                        Rs. {item.subtotal.toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Price Summary */}
              <div className="p-4 rounded-xl bg-gray-50 border border-gray-100 space-y-2 text-xs">
                <div className="flex items-center justify-between text-gray-600">
                  <span>Items Subtotal</span>
                  <span className="font-medium text-gray-900">
                    Rs. {selectedOrder.itemsTotal.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between text-gray-600">
                  <span>Shipping Fee</span>
                  <span className="font-medium text-gray-900">
                    {selectedOrder.shippingFee === 0
                      ? "Free"
                      : `Rs. ${selectedOrder.shippingFee.toLocaleString()}`}
                  </span>
                </div>
                <div className="pt-2 border-t border-gray-200/80 flex items-center justify-between text-sm font-bold text-gray-900">
                  <span>Total Amount</span>
                  <span>Rs. {selectedOrder.grandTotal.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-5 py-3.5 bg-gray-50 border-t border-gray-100 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-gray-500">Status:</span>
                <select
                  value={selectedOrder.status}
                  onChange={(e) =>
                    handleStatusChange(
                      selectedOrder.id,
                      e.target.value as OrderStatus
                    )
                  }
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer focus:outline-none ${
                    STATUS_BADGE[selectedOrder.status]
                  }`}
                >
                  {ALL_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={() => setSelectedOrderId(null)}
                className="px-4 py-2 rounded-xl bg-[#2563a8] hover:bg-[#1d4e8f] text-white text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOrders;
