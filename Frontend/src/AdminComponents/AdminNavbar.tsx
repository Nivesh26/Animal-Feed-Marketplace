import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  HiOutlineSquares2X2,
  HiOutlineCube,
  HiOutlineTag,
  HiOutlineShoppingBag,
  HiOutlineUsers,
  HiOutlineChatBubbleLeftRight,
  HiOutlineCog6Tooth,
  HiOutlineArrowTopRightOnSquare,
  HiOutlineArrowRightOnRectangle,
  HiBars3,
  HiXMark,
} from "react-icons/hi2";
import Logo from "../assets/Logo.png";

const adminNavItems = [
  { id: "dashboard", label: "Dashboard", to: "/AdminDashboard", icon: HiOutlineSquares2X2 },
  { id: "products", label: "Products", to: "/AdminProduct", icon: HiOutlineCube },
  { id: "categories", label: "Categories", to: "/AdminCategories", icon: HiOutlineTag },
  { id: "orders", label: "Orders", to: "/AdminOrders", icon: HiOutlineShoppingBag },
  { id: "customers", label: "Customers", to: "/AdminCustomers", icon: HiOutlineUsers },
  { id: "reviews", label: "Reviews", to: "/AdminReview", icon: HiOutlineChatBubbleLeftRight },
  { id: "settings", label: "Settings", to: "/AdminSettings", icon: HiOutlineCog6Tooth },
];

const AdminNavbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  // Close mobile sidebar on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  // Close mobile sidebar on Escape
  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white">
      {/* Brand Header */}
      <div className="relative px-5 py-5 flex flex-col items-center justify-center border-b border-gray-100 shrink-0">
        <Link to="/AdminDashboard" className="flex flex-col items-center text-center">
          <img src={Logo} alt="PetFeed" className="h-20 sm:h-24 w-auto object-contain" />
          <span className="mt-1.5 text-xs font-bold text-black tracking-wide uppercase">
            PetFeed Admin
          </span>
        </Link>

        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden absolute top-3.5 right-3.5 p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 cursor-pointer"
          aria-label="Close admin menu"
        >
          <HiXMark className="w-5 h-5" />
        </button>
      </div>

      {/* Sidebar Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Admin navigation">
        <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-gray-400">
          Menu
        </p>

        {adminNavItems.map(({ id, label, to, icon: Icon }) => {
          const isActive = location.pathname === to;
          return (
            <Link
              key={id}
              to={to}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-colors ${
                isActive
                  ? "bg-blue-50 text-[#2563a8] font-semibold"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              }`}
            >
              <Icon
                className={`w-4.5 h-4.5 shrink-0 ${
                  isActive ? "text-[#2563a8]" : "text-gray-400"
                }`}
              />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Bottom Section: Storefront Link, Admin Info & Logout */}
      <div className="p-3 border-t border-gray-100 space-y-1.5 shrink-0">
        <Link
          to="/"
          className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-gray-600 hover:bg-gray-50 hover:text-[#2563a8] transition-colors"
        >
          <span>View Storefront</span>
          <HiOutlineArrowTopRightOnSquare className="w-4 h-4 text-gray-400" />
        </Link>

        <div className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-gray-50/80 border border-gray-100">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-full bg-white border border-gray-200 flex items-center justify-center overflow-hidden shrink-0 p-1">
              <img src={Logo} alt="Admin" className="w-full h-full object-contain" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-gray-900 truncate">Admin</p>
              <p className="text-[10px] text-gray-400 truncate">admin@petfeed.com</p>
            </div>
          </div>

          <Link
            to="/login"
            title="Logout"
            aria-label="Logout"
            className="p-1.5 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-white transition-colors shrink-0"
          >
            <HiOutlineArrowRightOnRectangle className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="lg:hidden sticky top-0 z-40 h-16 bg-white border-b border-gray-200/80 px-4 flex items-center justify-between">
        <Link to="/AdminDashboard" className="flex items-center gap-2">
          <img src={Logo} alt="PetFeed Admin" className="h-12 w-auto object-contain" />
          <span className="text-xs font-bold text-black tracking-wide uppercase">
            PetFeed Admin
          </span>
        </Link>

        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="p-2 rounded-lg text-gray-700 hover:bg-gray-100 cursor-pointer"
          aria-label="Open admin menu"
        >
          <HiBars3 className="w-5 h-5" />
        </button>
      </div>

      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-gray-200/80 bg-white sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Slide-Over Left Sidebar */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 border-r border-gray-200 bg-white shadow-xl transition-transform duration-200 ease-out lg:hidden ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-hidden={!mobileOpen}
      >
        {sidebarContent}
      </aside>
    </>
  );
};

export default AdminNavbar;
