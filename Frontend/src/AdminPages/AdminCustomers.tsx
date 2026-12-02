import { useState, useMemo } from "react";
import {
  HiOutlineMagnifyingGlass,
  HiOutlineEye,
  HiOutlineTrash,
  HiOutlineEnvelope,
  HiOutlinePhone,
  HiOutlineCalendar,
  HiOutlineShieldCheck,
  HiXMark,
} from "react-icons/hi2";
import AdminNavbar from "../AdminComponents/AdminNavbar";

interface Customer {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  joinedDate: string;
  ordersCount: number;
  totalSpent: number;
}

const INITIAL_CUSTOMERS: Customer[] = [
  {
    id: "USR-001",
    fullName: "Ramesh Khatri",
    email: "ramesh.khatri@gmail.com",
    phone: "9841234501",
    joinedDate: "2026-08-14",
    ordersCount: 6,
    totalSpent: 19450,
  },
  {
    id: "USR-002",
    fullName: "Anjali Thapa",
    email: "anjali.thapa@gmail.com",
    phone: "9856011234",
    joinedDate: "2026-08-22",
    ordersCount: 9,
    totalSpent: 43200,
  },
  {
    id: "USR-003",
    fullName: "Bibek Adhikari",
    email: "bibek.adhikari@gmail.com",
    phone: "9803456789",
    joinedDate: "2026-09-03",
    ordersCount: 4,
    totalSpent: 8750,
  },
  {
    id: "USR-004",
    fullName: "Sunil Chaudhary",
    email: "sunil.chaudhary@gmail.com",
    phone: "9845123890",
    joinedDate: "2026-09-11",
    ordersCount: 12,
    totalSpent: 56800,
  },
  {
    id: "USR-005",
    fullName: "Prashant Shrestha",
    email: "prashant.shrestha@gmail.com",
    phone: "9812349876",
    joinedDate: "2026-09-19",
    ordersCount: 3,
    totalSpent: 4120,
  },
  {
    id: "USR-006",
    fullName: "Dikshya Gurung",
    email: "dikshya.gurung@gmail.com",
    phone: "9846098712",
    joinedDate: "2026-09-28",
    ordersCount: 5,
    totalSpent: 21800,
  },
  {
    id: "USR-007",
    fullName: "Pooja Shrestha",
    email: "pooja.shrestha@gmail.com",
    phone: "9860112233",
    joinedDate: "2026-10-05",
    ordersCount: 2,
    totalSpent: 5300,
  },
  {
    id: "USR-008",
    fullName: "Sita Sharma",
    email: "sita.sharma@gmail.com",
    phone: "9849876543",
    joinedDate: "2026-10-18",
    ordersCount: 1,
    totalSpent: 1450,
  },
  {
    id: "USR-009",
    fullName: "Nabin Maharjan",
    email: "nabin.maharjan@gmail.com",
    phone: "9808123456",
    joinedDate: "2026-11-02",
    ordersCount: 4,
    totalSpent: 11600,
  },
  {
    id: "USR-010",
    fullName: "Kritika Basnet",
    email: "kritika.basnet@gmail.com",
    phone: "9843556677",
    joinedDate: "2026-11-16",
    ordersCount: 0,
    totalSpent: 0,
  },
];

const getInitials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");

const AdminCustomers = () => {
  const [customers, setCustomers] = useState<Customer[]>(INITIAL_CUSTOMERS);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);

  const selectedCustomer = useMemo(
    () => customers.find((c) => c.id === selectedCustomerId) || null,
    [customers, selectedCustomerId]
  );

  const filteredCustomers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return customers.filter(
      (customer) =>
        !q ||
        customer.fullName.toLowerCase().includes(q) ||
        customer.email.toLowerCase().includes(q) ||
        customer.phone.includes(q) ||
        customer.id.toLowerCase().includes(q)
    );
  }, [customers, searchQuery]);

  const handleDelete = (id: string) => {
    setCustomers((prev) => prev.filter((c) => c.id !== id));
    if (selectedCustomerId === id) setSelectedCustomerId(null);
  };

  return (
    <div className="min-h-screen bg-gray-50/50 flex flex-col lg:flex-row">
      <AdminNavbar />

      <main className="flex-1 min-w-0 p-5 sm:p-8">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Header */}
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight">
              Customers
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              Registered customers and the account information submitted during signup.
            </p>
          </div>

          {/* Search */}
          <div className="bg-white rounded-2xl border border-gray-200/80 p-4">
            <div className="relative max-w-md">
              <HiOutlineMagnifyingGlass className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by full name, email, or 10-digit phone..."
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 bg-gray-50/70 focus:bg-white text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#2563a8] focus:ring-1 focus:ring-[#2563a8] transition-colors"
              />
            </div>
          </div>

          {/* Customers Table */}
          <div className="bg-white rounded-2xl border border-gray-200/80 overflow-hidden">
            {filteredCustomers.length === 0 ? (
              <div className="p-10 text-center">
                <p className="text-sm font-semibold text-gray-800">No customers found</p>
                <p className="text-xs text-gray-500 mt-1">
                  Try adjusting your search query.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50/80 border-b border-gray-100 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                      <th className="py-3.5 px-5">Full Name</th>
                      <th className="py-3.5 px-4">Email</th>
                      <th className="py-3.5 px-4">Phone Number</th>
                      <th className="py-3.5 px-4">Joined</th>
                      <th className="py-3.5 px-4 text-center">Orders</th>
                      <th className="py-3.5 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-xs sm:text-sm">
                    {filteredCustomers.map((customer) => (
                      <tr
                        key={customer.id}
                        className="hover:bg-gray-50/60 transition-colors"
                      >
                        <td className="py-3.5 px-5">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-blue-50 text-[#2563a8] border border-blue-100 text-xs font-bold flex items-center justify-center shrink-0">
                              {getInitials(customer.fullName)}
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-gray-900 truncate">
                                {customer.fullName}
                              </p>
                              <p className="text-[11px] text-gray-400">{customer.id}</p>
                            </div>
                          </div>
                        </td>

                        <td className="py-3.5 px-4 text-gray-600 whitespace-nowrap">
                          {customer.email}
                        </td>

                        <td className="py-3.5 px-4 font-medium text-gray-800 whitespace-nowrap">
                          {customer.phone}
                        </td>

                        <td className="py-3.5 px-4 text-gray-500 whitespace-nowrap">
                          {customer.joinedDate}
                        </td>

                        <td className="py-3.5 px-4 text-center font-semibold text-gray-800">
                          {customer.ordersCount}
                        </td>

                        <td className="py-3.5 px-5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setSelectedCustomerId(customer.id)}
                              title="View signup details"
                              className="p-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 hover:text-[#2563a8] transition-colors cursor-pointer"
                              aria-label={`View ${customer.fullName}`}
                            >
                              <HiOutlineEye className="w-4 h-4" />
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDelete(customer.id)}
                              title="Delete customer"
                              className="p-1.5 rounded-lg border border-gray-200 bg-white hover:bg-red-50 text-gray-500 hover:text-red-600 transition-colors cursor-pointer"
                              aria-label={`Delete ${customer.fullName}`}
                            >
                              <HiOutlineTrash className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Customer Signup Details Modal */}
      {selectedCustomer && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          onClick={() => setSelectedCustomerId(null)}
        >
          <div
            className="bg-white rounded-2xl border border-gray-200 shadow-xl w-full max-w-md overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-50 text-[#2563a8] border border-blue-100 text-xs font-bold flex items-center justify-center">
                  {getInitials(selectedCustomer.fullName)}
                </div>
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-gray-900">
                    {selectedCustomer.fullName}
                  </h2>
                  <p className="text-[11px] text-gray-400">{selectedCustomer.id}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCustomerId(null)}
                className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700 cursor-pointer"
                aria-label="Close modal"
              >
                <HiXMark className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-3.5 text-xs sm:text-sm">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 border border-gray-100">
                <HiOutlineEnvelope className="w-4 h-4 text-[#2563a8] shrink-0" />
                <div className="min-w-0">
                  <p className="text-[11px] text-gray-400 font-medium">Email</p>
                  <p className="font-semibold text-gray-900 truncate">
                    {selectedCustomer.email}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 border border-gray-100">
                <HiOutlinePhone className="w-4 h-4 text-[#2563a8] shrink-0" />
                <div>
                  <p className="text-[11px] text-gray-400 font-medium">Phone Number</p>
                  <p className="font-semibold text-gray-900">{selectedCustomer.phone}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 border border-gray-100">
                <HiOutlineShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <div>
                  <p className="text-[11px] text-gray-400 font-medium">Password</p>
                  <p className="font-semibold text-gray-900">•••••••• (Encrypted)</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5 pt-1">
                <div className="p-3 rounded-xl bg-gray-50 border border-gray-100">
                  <div className="flex items-center gap-1 text-[10px] text-gray-400 font-medium">
                    <HiOutlineCalendar className="w-3.5 h-3.5" />
                    <span>Joined</span>
                  </div>
                  <p className="text-xs font-bold text-gray-900 mt-1">
                    {selectedCustomer.joinedDate}
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-gray-50 border border-gray-100">
                  <p className="text-[10px] text-gray-400 font-medium">Orders</p>
                  <p className="text-xs font-bold text-gray-900 mt-1">
                    {selectedCustomer.ordersCount}
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-gray-50 border border-gray-100">
                  <p className="text-[10px] text-gray-400 font-medium">Total Spent</p>
                  <p className="text-xs font-bold text-emerald-600 mt-1">
                    Rs. {selectedCustomer.totalSpent.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>

            <div className="px-5 py-3.5 bg-gray-50 border-t border-gray-100 flex items-center justify-end">
              <button
                type="button"
                onClick={() => setSelectedCustomerId(null)}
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

export default AdminCustomers;
