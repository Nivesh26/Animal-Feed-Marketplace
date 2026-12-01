import { useState, useEffect, useRef, useMemo, type FormEvent, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Logo from "../assets/Logo.png";
import dogImg from "../assets/dog.jpg";
import catImg from "../assets/cat.jpg";
import birdImg from "../assets/bird.jpg";
import fishImg from "../assets/fish.jpg";
import rabbitImg from "../assets/rabbit.jpg";
import cattleImg from "../assets/cattle.jpg";
import poultryImg from "../assets/poultry.jpg";
import horseImg from "../assets/horse.jpg";
import productsData from "../Json/Product.json";
import { resolveProductImage } from "../utils/resolveProductImage";

interface SearchProduct {
  id: string;
  name: string;
  category: string;
  animal: string;
  brand: string;
  price: number;
  image: string;
  features?: string[];
}

const headerCategories = [
  { name: "Dog", image: dogImg, count: "4 Products" },
  { name: "Cat", image: catImg, count: "4 Products" },
  { name: "Bird", image: birdImg, count: "3 Products" },
  { name: "Fish", image: fishImg, count: "3 Products" },
  { name: "Rabbit", image: rabbitImg, count: "2 Products" },
  { name: "Cattle", image: cattleImg, count: "2 Products" },
  { name: "Poultry", image: poultryImg, count: "2 Products" },
  { name: "Horse", image: horseImg, count: "2 Products" },
];

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Products", href: "/products" },
  { label: "Categories", href: "/categories" },
  { label: "About Us", href: "/aboutus" },
  { label: "Contact", href: "/contact" },
];

const Header = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const location = useLocation();
  const navigate = useNavigate();
  const desktopSearchRef = useRef<HTMLDivElement>(null);
  const desktopInputRef = useRef<HTMLInputElement>(null);
  const mobileInputRef = useRef<HTMLInputElement>(null);
  const isHome = location.pathname === "/" || location.pathname === "";

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];

    return (productsData as SearchProduct[])
      .filter((product) => {
        const haystack = [
          product.name,
          product.brand,
          product.animal,
          product.category,
          ...(product.features || []),
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(q);
      })
      .sort((a, b) => {
        const aNameMatch = a.name.toLowerCase().includes(q) ? 1 : 0;
        const bNameMatch = b.name.toLowerCase().includes(q) ? 1 : 0;
        return bNameMatch - aNameMatch;
      });
  }, [searchQuery]);

  // Reset highlighted item whenever query changes
  useEffect(() => {
    setHighlightedIndex(-1);
  }, [searchQuery]);

  // Close dropdowns on route change
  useEffect(() => {
    setSearchOpen(false);
    setCategoriesOpen(false);
    setHighlightedIndex(-1);
  }, [location.pathname, location.search]);

  // Close desktop search dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (desktopSearchRef.current && !desktopSearchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen]);

  // Close drawer on Escape
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setMenuOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  const handleSelectProduct = () => {
    setSearchOpen(false);
    setSearchQuery("");
    setHighlightedIndex(-1);
    setMenuOpen(false);
    navigate("/productdetail");
  };

  const handleSearchSubmit = (e: FormEvent, isMobile = false) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      if (isMobile) {
        mobileInputRef.current?.focus();
      } else {
        desktopInputRef.current?.focus();
      }
      return;
    }

    if (searchResults.length > 0) {
      handleSelectProduct();
    } else if (!isMobile) {
      setSearchOpen(true);
    }
  };

  const handleSearchKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      setSearchOpen(false);
      desktopInputRef.current?.blur();
      return;
    }

    if (!searchOpen || searchResults.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev + 1) % searchResults.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev <= 0 ? searchResults.length - 1 : prev - 1));
    }
  };

  return (
    <>
      {/* ─── Main Header ─── */}
      <header className="sticky top-0 z-50 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center h-14 sm:h-16 lg:h-20 gap-2 sm:gap-4">

            {/* Left: Logo */}
            <Link to="/" className="flex-shrink-0" onClick={closeMenu}>
              <img
                src={Logo}
                alt="PetFeed"
                className="h-14 sm:h-16 lg:h-20 w-auto object-contain"
              />
            </Link>

            {/* Center: Desktop Nav */}
            <nav
              className="hidden lg:flex items-center gap-6 xl:gap-8 flex-1 justify-center"
              aria-label="Main navigation"
            >
              {navLinks.map(({ label, href }) => {
                const isActive = label === "Home" ? isHome : location.pathname === href;

                if (label === "Categories") {
                  return (
                    <div
                      key={label}
                      className="relative"
                      onMouseEnter={() => setCategoriesOpen(true)}
                      onMouseLeave={() => setCategoriesOpen(false)}
                    >
                      <Link
                        to={href}
                        onClick={() => setCategoriesOpen(false)}
                        className="relative group inline-flex items-center gap-1 text-sm font-medium transition-colors duration-200 py-1"
                        style={{ color: isActive || categoriesOpen ? '#2563a8' : undefined }}
                      >
                        <span className={isActive || categoriesOpen ? "text-[#2563a8] font-semibold" : "text-gray-600 group-hover:text-[#2563a8]"}>
                          {label}
                        </span>
                        <svg
                          className={`w-3.5 h-3.5 transition-transform duration-200 ${categoriesOpen ? "rotate-180 text-[#2563a8]" : "text-gray-400 group-hover:text-[#2563a8]"}`}
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M19 9l-7 7-7-7" />
                        </svg>
                        <span
                          className={`absolute bottom-0 left-0 h-[2px] rounded-full transition-all duration-300 ${isActive || categoriesOpen ? "w-full" : "w-0 group-hover:w-full"
                            }`}
                          style={{ backgroundColor: '#2563a8' }}
                        />
                      </Link>

                      {/* Categories Hover Dropdown */}
                      <div
                        className={`absolute left-1/2 -translate-x-1/2 top-full pt-3 z-50 transition-all duration-200 ease-out ${
                          categoriesOpen
                            ? "opacity-100 translate-y-0 pointer-events-auto"
                            : "opacity-0 -translate-y-1.5 pointer-events-none"
                        }`}
                      >
                        <div className="w-[22rem] bg-white rounded-2xl border border-gray-200/90 shadow-xl p-3">
                          <div className="grid grid-cols-2 gap-1.5">
                            {headerCategories.map((cat) => (
                              <Link
                                key={cat.name}
                                to={`/products?category=${encodeURIComponent(cat.name)}`}
                                onClick={() => setCategoriesOpen(false)}
                                className="group/item flex items-center gap-2.5 p-2 rounded-xl hover:bg-gray-50 transition-colors"
                              >
                                <div className="w-9 h-9 rounded-lg bg-white border border-gray-100 overflow-hidden shrink-0">
                                  <img
                                    src={cat.image}
                                    alt={cat.name}
                                    className="w-full h-full object-cover group-hover/item:scale-105 transition-transform duration-200"
                                  />
                                </div>
                                <div className="min-w-0">
                                  <p className="text-xs font-semibold text-gray-800 group-hover/item:text-[#2563a8] transition-colors truncate">
                                    {cat.name}
                                  </p>
                                  <p className="text-[10px] text-gray-400 truncate">
                                    {cat.count}
                                  </p>
                                </div>
                              </Link>
                            ))}
                          </div>

                          <div className="mt-2 pt-2 border-t border-gray-100 flex items-center justify-center px-1">
                            <Link
                              to="/categories"
                              onClick={() => setCategoriesOpen(false)}
                              className="text-xs font-semibold text-[#2563a8] hover:underline"
                            >
                              View all categories →
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                }

                return (
                  <Link
                    key={label}
                    to={href}
                    className="relative group text-sm font-medium transition-colors duration-200"
                    style={{ color: isActive ? '#2563a8' : undefined }}
                    onMouseEnter={e => {
                      (e.currentTarget as HTMLElement).style.color = '#2563a8';
                    }}
                    onMouseLeave={e => {
                      (e.currentTarget as HTMLElement).style.color = isActive ? '#2563a8' : '';
                    }}
                  >
                    <span className={isActive ? "text-[#2563a8] font-semibold" : "text-gray-600 group-hover:text-[#2563a8]"}>
                      {label}
                    </span>
                    <span
                      className={`absolute -bottom-0.5 left-0 h-[2px] rounded-full transition-all duration-300 ${isActive ? "w-full" : "w-0 group-hover:w-full"
                        }`}
                      style={{ backgroundColor: '#2563a8' }}
                    />
                  </Link>
                );
              })}
            </nav>

            {/* Right: Search + Login (desktop) + Hamburger (mobile) */}
            <div className="flex items-center gap-0.5 sm:gap-2 flex-shrink-0 ml-auto">

              {/* Search — visible from md */}
              <div
                ref={desktopSearchRef}
                className="hidden md:block relative w-[12rem] lg:w-[14.5rem] shrink-0 mx-1 lg:mx-2"
              >
                <form onSubmit={(e) => handleSearchSubmit(e, false)} className="relative">
                  <button
                    type="submit"
                    aria-label="Search products"
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#2563a8] transition-colors cursor-pointer"
                  >
                    <svg
                      className="w-3.5 h-3.5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
                    </svg>
                  </button>
                  <input
                    ref={desktopInputRef}
                    id="search-input"
                    type="text"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setSearchOpen(true);
                    }}
                    onFocus={() => {
                      if (searchQuery.trim()) setSearchOpen(true);
                    }}
                    onKeyDown={handleSearchKeyDown}
                    placeholder="Search products..."
                    autoComplete="off"
                    className="w-full pl-9 pr-8 py-2 sm:py-2.5 bg-gray-50 border border-gray-200 rounded-full text-xs text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-blue-400 focus:bg-white transition-all duration-200"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      aria-label="Clear search"
                      onClick={() => {
                        setSearchQuery("");
                        setSearchOpen(false);
                        desktopInputRef.current?.focus();
                      }}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-200/70 transition-colors cursor-pointer"
                    >
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  )}
                </form>

                {/* Desktop Search Results Dropdown */}
                {searchOpen && searchQuery.trim() !== "" && (
                  <div className="absolute right-0 mt-2 w-[21rem] lg:w-[24rem] bg-white rounded-2xl border border-gray-200/90 shadow-xl overflow-hidden z-50">
                    {searchResults.length > 0 ? (
                      <>
                        <div className="px-3.5 py-2 border-b border-gray-100 flex items-center justify-between text-[11px] text-gray-400 font-medium">
                          <span>
                            {searchResults.length} {searchResults.length === 1 ? "result" : "results"}
                          </span>
                          <span>Click to view product</span>
                        </div>
                        <ul className="max-h-80 overflow-y-auto divide-y divide-gray-100" role="listbox">
                          {searchResults.map((product, idx) => {
                            const isHighlighted = idx === highlightedIndex;
                            return (
                              <li key={product.id}>
                                <button
                                  type="button"
                                  onClick={handleSelectProduct}
                                  onMouseEnter={() => setHighlightedIndex(idx)}
                                  className={`w-full px-3.5 py-2.5 flex items-center gap-3 text-left transition-colors cursor-pointer ${
                                    isHighlighted ? "bg-blue-50/70" : "hover:bg-gray-50"
                                  }`}
                                >
                                  <div className="w-12 h-12 rounded-xl bg-white border border-gray-100 p-1 flex items-center justify-center shrink-0 overflow-hidden">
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
                                    <p className="text-[11px] text-gray-400 truncate mt-0.5">
                                      {product.brand} • {product.animal} • {product.category}
                                    </p>
                                  </div>
                                  <span className="text-xs font-bold text-emerald-600 shrink-0">
                                    Rs. {product.price.toLocaleString()}
                                  </span>
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      </>
                    ) : (
                      <div className="px-4 py-6 text-center">
                        <p className="text-xs font-semibold text-gray-700">
                          No products found for "{searchQuery.trim()}"
                        </p>
                        <p className="text-[11px] text-gray-400 mt-1">
                          Try searching by product name, brand, or animal (e.g. Dog, Cat, Poultry).
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Login — hidden on mobile, visible on sm+ */}
              <Link
                to="/login"
                id="login-btn"
                className="hidden sm:inline-flex flex-shrink-0 px-4 sm:px-6 py-2 sm:py-2.5 rounded-full text-white text-xs sm:text-sm font-medium transition-colors"
                style={{ backgroundColor: '#2563a8' }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.backgroundColor = '#1d4e8f'}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.backgroundColor = '#2563a8'}
              >
                Login
              </Link>

              {/* Hamburger — mobile only, on the right */}
              <button
                type="button"
                id="mobile-menu-btn"
                className="lg:hidden flex items-center justify-center w-10 h-10 rounded-lg text-gray-900 hover:bg-gray-100 transition-colors"
                aria-label={menuOpen ? "Close menu" : "Open menu"}
                aria-expanded={menuOpen}
                aria-controls="mobile-nav"
                onClick={() => setMenuOpen((o) => !o)}
              >
                {menuOpen ? (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                )}
              </button>
            </div>

          </div>
        </div>
      </header>

      {/* ─── Mobile Drawer Backdrop ─── */}
      {menuOpen && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-black/40 lg:hidden top-14 sm:top-16"
          aria-label="Close menu"
          onClick={closeMenu}
        />
      )}

      {/* ─── Mobile Drawer ─── */}
      <aside
        id="mobile-nav"
        aria-hidden={!menuOpen}
        className={`fixed top-14 sm:top-16 right-0 z-50 flex flex-col w-[min(280px,85vw)] h-[calc(100vh-3.5rem)] sm:h-[calc(100vh-4rem)] bg-white border-l border-gray-200 shadow-xl transition-transform duration-200 ease-out lg:hidden ${menuOpen ? "translate-x-0" : "translate-x-full"
          }`}
      >
        <div className="flex flex-col flex-1 overflow-y-auto">

          {/* Drawer Header with Close button */}
          <div className="flex items-center justify-between px-4 py-4 border-b border-gray-100">
            <span className="text-sm font-semibold text-gray-700">Menu</span>
            <button
              type="button"
              onClick={closeMenu}
              className="flex items-center justify-center w-8 h-8 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-900 transition-colors"
              aria-label="Close menu"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="px-4 py-5 flex flex-col flex-1">
            {/* Mobile Search */}
            <div className="mb-4 pb-4 border-b border-gray-100">
              <form onSubmit={(e) => handleSearchSubmit(e, true)} className="relative w-full">
                <button
                  type="submit"
                  aria-label="Search products"
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#2563a8] transition-colors cursor-pointer"
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
                  </svg>
                </button>
                <input
                  ref={mobileInputRef}
                  id="mobile-search-input"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products..."
                  autoComplete="off"
                  className="w-full pl-10 pr-9 py-2.5 bg-gray-50 border border-gray-200 rounded-full text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-blue-400 focus:bg-white transition-all duration-200"
                />
                {searchQuery && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => {
                      setSearchQuery("");
                      mobileInputRef.current?.focus();
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-200/70 transition-colors cursor-pointer"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </form>

              {searchQuery.trim() !== "" && (
                <div className="mt-3 rounded-xl border border-gray-200 bg-white overflow-hidden">
                  {searchResults.length > 0 ? (
                    <ul className="max-h-60 overflow-y-auto divide-y divide-gray-100">
                      {searchResults.map((product) => (
                        <li key={product.id}>
                          <button
                            type="button"
                            onClick={handleSelectProduct}
                            className="w-full px-3 py-2 flex items-center gap-2.5 text-left hover:bg-gray-50 transition-colors cursor-pointer"
                          >
                            <div className="w-10 h-10 rounded-lg bg-white border border-gray-100 p-1 flex items-center justify-center shrink-0 overflow-hidden">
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
                              <p className="text-[10px] text-gray-400 truncate">
                                Rs. {product.price.toLocaleString()} • {product.animal}
                              </p>
                            </div>
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="px-3 py-3 text-xs text-gray-500 text-center">
                      No products found for "{searchQuery.trim()}"
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Mobile Nav Links */}
            <nav className="flex flex-col gap-0.5" aria-label="Mobile navigation">
              {navLinks.map(({ label, href }) => {
                const isActive = label === "Home" ? isHome : location.pathname === href;
                return (
                  <Link
                    key={label}
                    to={href}
                    onClick={closeMenu}
                    className={`flex items-center justify-between px-3 py-2.5 mb-0.5 rounded-lg text-sm font-medium transition-colors ${isActive ? "bg-blue-50 text-[#2563a8] font-semibold" : "text-gray-700 hover:bg-blue-50"
                      }`}
                    style={{ color: isActive ? '#2563a8' : undefined }}
                    onMouseEnter={e => ((e.currentTarget as HTMLElement).style.color = '#2563a8')}
                    onMouseLeave={e => ((e.currentTarget as HTMLElement).style.color = isActive ? '#2563a8' : '')}
                  >
                    <span>{label}</span>
                    <svg
                      className={`w-4 h-4 ${isActive ? "text-[#2563a8]" : "text-gray-300"}`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </Link>
                );
              })}
            </nav>

            {/* Mobile Login */}
            <Link
              to="/login"
              id="mobile-login-btn"
              onClick={closeMenu}
              className="mt-auto pt-4 inline-block w-full text-center px-6 py-2.5 rounded-full text-white text-sm font-medium transition-colors"
              style={{ backgroundColor: '#2563a8' }}
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.backgroundColor = '#1d4e8f'}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.backgroundColor = '#2563a8'}
            >
              Login
            </Link>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Header;