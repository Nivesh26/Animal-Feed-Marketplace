import { useState, useMemo, useEffect, type FormEvent, type ChangeEvent } from "react";
import {
  HiOutlinePlus,
  HiOutlineMagnifyingGlass,
  HiOutlineEye,
  HiOutlinePencilSquare,
  HiOutlineTrash,
  HiOutlinePhoto,
  HiOutlineCheckCircle,
  HiStar,
  HiXMark,
} from "react-icons/hi2";
import AdminNavbar from "../AdminComponents/AdminNavbar";
import productsJson from "../Json/Product.json";
import { resolveProductImage } from "../utils/resolveProductImage";

interface Product {
  id: string;
  name: string;
  category: string;
  animal: string;
  brand: string;
  price: number;
  rating: number;
  stock: number;
  description: string;
  image: string;
  images?: string[];
  features?: string[];
}

interface ProductFormState {
  name: string;
  brand: string;
  animal: string;
  category: string;
  price: string;
  stock: string;
  rating: string;
  description: string;
  featuresText: string;
  images: string[];
}

const ANIMAL_OPTIONS = [
  "Dog",
  "Cat",
  "Bird",
  "Fish",
  "Rabbit",
  "Cattle",
  "Poultry",
  "Horse",
];

const CATEGORY_OPTIONS = [
  "Dry Food",
  "Wet Food",
  "Treats",
  "Seeds & Grains",
  "Pellets",
  "Flakes & Micro-Pellets",
  "Hay & Forage",
  "Concentrates",
];

const MIN_PHOTOS = 1;
const MAX_PHOTOS = 4;

const EMPTY_FORM: ProductFormState = {
  name: "",
  brand: "",
  animal: "Dog",
  category: "Dry Food",
  price: "",
  stock: "",
  rating: "4.8",
  description: "",
  featuresText: "",
  images: [],
};

const getProductImages = (product: Product): string[] =>
  product.images && product.images.length > 0 ? product.images : [product.image];

const inputClass =
  "w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#2563a8] focus:ring-1 focus:ring-[#2563a8] transition-colors";

const labelClass = "block text-xs font-semibold text-gray-700 mb-1.5";

const getStockBadge = (stock: number) => {
  if (stock <= 0) {
    return {
      label: "Out of Stock",
      classes: "bg-red-50 text-red-700 border-red-200",
    };
  }
  if (stock <= 25) {
    return {
      label: "Low Stock",
      classes: "bg-amber-50 text-amber-700 border-amber-200",
    };
  }
  return {
    label: "In Stock",
    classes: "bg-emerald-50 text-emerald-700 border-emerald-200",
  };
};

const AdminProduct = () => {
  const [products, setProducts] = useState<Product[]>(productsJson as Product[]);
  const [searchQuery, setSearchQuery] = useState("");
  const [animalFilter, setAnimalFilter] = useState("All");
  const [stockFilter, setStockFilter] = useState("all");

  // Modal states
  const [formOpen, setFormOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const [viewingProduct, setViewingProduct] = useState<Product | null>(null);
  const [viewPhotoIndex, setViewPhotoIndex] = useState(0);
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const anyModalOpen = formOpen || Boolean(viewingProduct) || Boolean(deletingProduct);

  // Lock background page scroll while any modal is open
  useEffect(() => {
    if (!anyModalOpen) return;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [anyModalOpen]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.animal.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q);

      const matchAnimal = animalFilter === "All" || p.animal === animalFilter;

      const matchStock =
        stockFilter === "all" ||
        (stockFilter === "in" && p.stock > 25) ||
        (stockFilter === "low" && p.stock > 0 && p.stock <= 25) ||
        (stockFilter === "out" && p.stock <= 0);

      return matchSearch && matchAnimal && matchStock;
    });
  }, [products, searchQuery, animalFilter, stockFilter]);

  const openAddModal = () => {
    setEditingProductId(null);
    setForm(EMPTY_FORM);
    setImageUrlInput("");
    setFormError(null);
    setFormOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProductId(product.id);
    setForm({
      name: product.name,
      brand: product.brand,
      animal: product.animal,
      category: product.category,
      price: String(product.price),
      stock: String(product.stock),
      rating: String(product.rating),
      description: product.description,
      featuresText: (product.features || []).join(", "),
      images: getProductImages(product).slice(0, MAX_PHOTOS),
    });
    setImageUrlInput("");
    setFormError(null);
    setFormOpen(true);
  };

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (files.length === 0) return;

    const remainingSlots = MAX_PHOTOS - form.images.length;
    if (remainingSlots <= 0) {
      setFormError(`Maximum ${MAX_PHOTOS} photos allowed per product.`);
      return;
    }

    const filesToRead = files.slice(0, remainingSlots);
    if (files.length > remainingSlots) {
      setFormError(`Only ${MAX_PHOTOS} photos allowed; added the first ${remainingSlots}.`);
    } else {
      setFormError(null);
    }

    filesToRead.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          setForm((prev) =>
            prev.images.length >= MAX_PHOTOS
              ? prev
              : { ...prev, images: [...prev.images, reader.result as string] }
          );
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleAddImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    if (form.images.length >= MAX_PHOTOS) {
      setFormError(`Maximum ${MAX_PHOTOS} photos allowed per product.`);
      return;
    }
    setForm((prev) => ({ ...prev, images: [...prev.images, trimmed] }));
    setImageUrlInput("");
    setFormError(null);
  };

  const handleRemovePhoto = (indexToRemove: number) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, idx) => idx !== indexToRemove),
    }));
    setFormError(null);
  };

  const handleSaveProduct = (e: FormEvent) => {
    e.preventDefault();

    const parsedPrice = Number(form.price);
    const parsedStock = Number(form.stock);
    const parsedRating = Number(form.rating);

    if (form.images.length < MIN_PHOTOS || form.images.length > MAX_PHOTOS) {
      setFormError(`Please add between ${MIN_PHOTOS} and ${MAX_PHOTOS} product photos.`);
      return;
    }
    if (!form.name.trim() || !form.brand.trim() || !form.description.trim()) {
      setFormError("Product name, brand, and description are required.");
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setFormError("Please enter a valid price greater than 0.");
      return;
    }
    if (!Number.isFinite(parsedStock) || parsedStock < 0) {
      setFormError("Stock quantity must be 0 or greater.");
      return;
    }

    const features = form.featuresText
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    const safeRating =
      Number.isFinite(parsedRating) && parsedRating >= 1 && parsedRating <= 5
        ? Number(parsedRating.toFixed(1))
        : 4.8;

    const cleanImages = form.images.slice(0, MAX_PHOTOS);
    const primaryImage = cleanImages[0];

    if (editingProductId) {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === editingProductId
            ? {
                ...p,
                name: form.name.trim(),
                brand: form.brand.trim(),
                animal: form.animal,
                category: form.category,
                price: Math.round(parsedPrice),
                stock: Math.round(parsedStock),
                rating: safeRating,
                description: form.description.trim(),
                features,
                image: primaryImage,
                images: cleanImages,
              }
            : p
        )
      );
      setFeedback(`Updated "${form.name.trim()}".`);
    } else {
      const nextId = String(
        products.reduce((max, p) => Math.max(max, Number(p.id) || 0), 0) + 1
      );
      const newProduct: Product = {
        id: nextId,
        name: form.name.trim(),
        brand: form.brand.trim(),
        animal: form.animal,
        category: form.category,
        price: Math.round(parsedPrice),
        stock: Math.round(parsedStock),
        rating: safeRating,
        description: form.description.trim(),
        features,
        image: primaryImage,
        images: cleanImages,
      };
      setProducts((prev) => [newProduct, ...prev]);
      setFeedback(`Added "${newProduct.name}" to catalog.`);
    }

    setFormOpen(false);
    setEditingProductId(null);
  };

  const confirmDelete = () => {
    if (!deletingProduct) return;
    const deletedName = deletingProduct.name;
    setProducts((prev) => prev.filter((p) => p.id !== deletingProduct.id));
    if (viewingProduct?.id === deletingProduct.id) setViewingProduct(null);
    setDeletingProduct(null);
    setFeedback(`Deleted "${deletedName}".`);
  };

  return (
    <div className="min-h-screen bg-gray-50/50 flex flex-col lg:flex-row">
      <AdminNavbar />

      <main className="flex-1 min-w-0 p-5 sm:p-8">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight">
                Products Management
              </h1>
              <p className="text-xs sm:text-sm text-gray-500 mt-1">
                View all {products.length} marketplace products, add new items, edit details, or remove products.
              </p>
            </div>

            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2563a8] hover:bg-[#1d4e8f] text-white text-xs sm:text-sm font-semibold transition-colors shadow-xs self-start sm:self-auto cursor-pointer"
            >
              <HiOutlinePlus className="w-4 h-4" />
              <span>Add Product</span>
            </button>
          </div>

          {/* Feedback Banner */}
          {feedback && (
            <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm font-medium">
              <div className="flex items-center gap-2">
                <HiOutlineCheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>{feedback}</span>
              </div>
              <button
                type="button"
                onClick={() => setFeedback(null)}
                className="text-emerald-700 hover:text-emerald-900 cursor-pointer"
                aria-label="Dismiss notification"
              >
                <HiXMark className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Search & Filters */}
          <div className="bg-white rounded-2xl border border-gray-200/80 p-4 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-md">
              <HiOutlineMagnifyingGlass className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by product name, brand, or ID..."
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 bg-gray-50/70 focus:bg-white text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#2563a8] focus:ring-1 focus:ring-[#2563a8] transition-colors"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={animalFilter}
                onChange={(e) => setAnimalFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-medium text-gray-700 focus:outline-none focus:border-[#2563a8] cursor-pointer"
                aria-label="Filter by animal category"
              >
                <option value="All">All Animals</option>
                {ANIMAL_OPTIONS.map((animal) => (
                  <option key={animal} value={animal}>
                    {animal}
                  </option>
                ))}
              </select>

              <select
                value={stockFilter}
                onChange={(e) => setStockFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-medium text-gray-700 focus:outline-none focus:border-[#2563a8] cursor-pointer"
                aria-label="Filter by stock status"
              >
                <option value="all">All Stock</option>
                <option value="in">In Stock (&gt;25)</option>
                <option value="low">Low Stock (1–25)</option>
                <option value="out">Out of Stock</option>
              </select>
            </div>
          </div>

          {/* Products Table */}
          <div className="bg-white rounded-2xl border border-gray-200/80 overflow-hidden">
            {filteredProducts.length === 0 ? (
              <div className="p-10 text-center">
                <p className="text-sm font-semibold text-gray-800">No products found</p>
                <p className="text-xs text-gray-500 mt-1">
                  Try adjusting your search or filter selections, or add a new product.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50/80 border-b border-gray-100 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                      <th className="py-3.5 px-5">Product</th>
                      <th className="py-3.5 px-4">Animal / Category</th>
                      <th className="py-3.5 px-4">Price</th>
                      <th className="py-3.5 px-4 text-center">Stock</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-4">Rating</th>
                      <th className="py-3.5 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-xs sm:text-sm">
                    {filteredProducts.map((product) => {
                      const stockInfo = getStockBadge(product.stock);
                      return (
                        <tr
                          key={product.id}
                          className="hover:bg-gray-50/60 transition-colors"
                        >
                          <td className="py-3.5 px-5">
                            <div className="flex items-center gap-3.5">
                              <div className="w-11 h-11 rounded-xl bg-white border border-gray-100 p-1 flex items-center justify-center shrink-0 overflow-hidden">
                                <img
                                  src={resolveProductImage(product.image)}
                                  alt={product.name}
                                  className="w-full h-full object-contain"
                                />
                              </div>
                              <div className="min-w-0 max-w-xs">
                                <p className="font-semibold text-gray-900 truncate">
                                  {product.name}
                                </p>
                                <p className="text-[11px] text-gray-400 truncate">
                                  #{product.id} • {product.brand}
                                  {getProductImages(product).length > 1 &&
                                    ` • ${getProductImages(product).length} photos`}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <p className="font-medium text-gray-800">{product.animal}</p>
                            <p className="text-[11px] text-gray-400">{product.category}</p>
                          </td>

                          <td className="py-3.5 px-4 font-bold text-gray-900 whitespace-nowrap">
                            Rs. {product.price.toLocaleString()}
                          </td>

                          <td className="py-3.5 px-4 text-center font-semibold text-gray-900 whitespace-nowrap">
                            {product.stock}
                          </td>

                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span
                              className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${stockInfo.classes}`}
                            >
                              {stockInfo.label}
                            </span>
                          </td>

                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span className="inline-flex items-center gap-1 font-semibold text-gray-800">
                              <HiStar className="w-4 h-4 text-amber-400 fill-amber-400" />
                              {product.rating}
                            </span>
                          </td>

                          <td className="py-3.5 px-5 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setViewingProduct(product);
                                  setViewPhotoIndex(0);
                                }}
                                title="View product"
                                className="p-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 hover:text-[#2563a8] transition-colors cursor-pointer"
                                aria-label={`View ${product.name}`}
                              >
                                <HiOutlineEye className="w-4 h-4" />
                              </button>

                              <button
                                type="button"
                                onClick={() => openEditModal(product)}
                                title="Edit product"
                                className="p-1.5 rounded-lg border border-gray-200 bg-white hover:bg-blue-50 text-gray-600 hover:text-[#2563a8] transition-colors cursor-pointer"
                                aria-label={`Edit ${product.name}`}
                              >
                                <HiOutlinePencilSquare className="w-4 h-4" />
                              </button>

                              <button
                                type="button"
                                onClick={() => setDeletingProduct(product)}
                                title="Delete product"
                                className="p-1.5 rounded-lg border border-gray-200 bg-white hover:bg-red-50 text-gray-500 hover:text-red-600 transition-colors cursor-pointer"
                                aria-label={`Delete ${product.name}`}
                              >
                                <HiOutlineTrash className="w-4 h-4" />
                              </button>
                            </div>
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

      {/* Add / Edit Product Modal */}
      {formOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4 overscroll-none"
          onClick={() => setFormOpen(false)}
        >
          <div
            className="bg-white rounded-2xl border border-gray-200 shadow-xl w-full max-w-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-base font-bold text-gray-900">
                {editingProductId ? "Edit Product" : "Add New Product"}
              </h2>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700 cursor-pointer"
                aria-label="Close modal"
              >
                <HiXMark className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct}>
              <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto overscroll-contain">
                {formError && (
                  <div className="px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                    {formError}
                  </div>
                )}

                {/* Product Photos (Min 1, Max 4) */}
                <div className="p-4 rounded-xl bg-gray-50 border border-gray-100 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-gray-800">
                        Product Photos ({form.images.length}/{MAX_PHOTOS})
                      </p>
                      <p className="text-[11px] text-gray-400">
                        Add minimum {MIN_PHOTOS} and maximum {MAX_PHOTOS} photos. First photo is the cover image.
                      </p>
                    </div>
                  </div>

                  {/* 4-Slot Photo Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {form.images.map((imgSrc, idx) => (
                      <div
                        key={`${idx}-${imgSrc.slice(0, 24)}`}
                        className="relative aspect-square rounded-xl bg-white border border-gray-200 p-2 flex items-center justify-center overflow-hidden group"
                      >
                        <img
                          src={resolveProductImage(imgSrc)}
                          alt={`Product photo ${idx + 1}`}
                          className="w-full h-full object-contain"
                        />
                        {idx === 0 && (
                          <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded bg-[#2563a8] text-white text-[9px] font-semibold">
                            Cover
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemovePhoto(idx)}
                          aria-label={`Remove photo ${idx + 1}`}
                          className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-white/95 border border-gray-200 text-gray-600 hover:text-red-600 hover:border-red-200 flex items-center justify-center shadow-xs cursor-pointer"
                        >
                          <HiXMark className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}

                    {form.images.length < MAX_PHOTOS && (
                      <label className="aspect-square rounded-xl border-2 border-dashed border-gray-300 hover:border-[#2563a8] bg-white hover:bg-blue-50/30 flex flex-col items-center justify-center gap-1.5 text-center p-2 cursor-pointer transition-colors">
                        <HiOutlinePhoto className="w-6 h-6 text-[#2563a8]" />
                        <span className="text-[11px] font-semibold text-gray-700">
                          Upload Photo
                        </span>
                        <span className="text-[10px] text-gray-400">
                          {MAX_PHOTOS - form.images.length} left
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={handleImageUpload}
                          className="hidden"
                        />
                      </label>
                    )}
                  </div>

                  {/* Or Add Photo by Path / URL */}
                  {form.images.length < MAX_PHOTOS && (
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={imageUrlInput}
                        onChange={(e) => setImageUrlInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleAddImageUrl();
                          }
                        }}
                        placeholder="Or paste image URL / path (e.g. /src/ProductImage/product-2.jpg)"
                        className={inputClass}
                      />
                      <button
                        type="button"
                        onClick={handleAddImageUrl}
                        className="px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-100 text-xs font-semibold text-gray-700 shrink-0 cursor-pointer"
                      >
                        Add
                      </button>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="product-name" className={labelClass}>
                      Product Name
                    </label>
                    <input
                      id="product-name"
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                      placeholder="e.g. Royal Canin Maxi Adult"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="product-brand" className={labelClass}>
                      Brand
                    </label>
                    <input
                      id="product-brand"
                      type="text"
                      value={form.brand}
                      onChange={(e) => setForm((p) => ({ ...p, brand: e.target.value }))}
                      placeholder="e.g. Royal Canin"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="product-animal" className={labelClass}>
                      Animal
                    </label>
                    <select
                      id="product-animal"
                      value={form.animal}
                      onChange={(e) => setForm((p) => ({ ...p, animal: e.target.value }))}
                      className={`${inputClass} cursor-pointer`}
                    >
                      {ANIMAL_OPTIONS.map((animal) => (
                        <option key={animal} value={animal}>
                          {animal}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="product-category" className={labelClass}>
                      Category
                    </label>
                    <select
                      id="product-category"
                      value={form.category}
                      onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                      className={`${inputClass} cursor-pointer`}
                    >
                      {CATEGORY_OPTIONS.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="product-price" className={labelClass}>
                      Price (Rs.)
                    </label>
                    <input
                      id="product-price"
                      type="number"
                      min={1}
                      value={form.price}
                      onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                      placeholder="3850"
                      className={inputClass}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="product-stock" className={labelClass}>
                        Stock Qty
                      </label>
                      <input
                        id="product-stock"
                        type="number"
                        min={0}
                        value={form.stock}
                        onChange={(e) => setForm((p) => ({ ...p, stock: e.target.value }))}
                        placeholder="42"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label htmlFor="product-rating" className={labelClass}>
                        Rating (1–5)
                      </label>
                      <input
                        id="product-rating"
                        type="number"
                        step="0.1"
                        min={1}
                        max={5}
                        value={form.rating}
                        onChange={(e) => setForm((p) => ({ ...p, rating: e.target.value }))}
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="product-features" className={labelClass}>
                    Key Features (comma-separated)
                  </label>
                  <input
                    id="product-features"
                    type="text"
                    value={form.featuresText}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, featuresText: e.target.value }))
                    }
                    placeholder="Digestive Health, High Protein, Vet Recommended"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="product-description" className={labelClass}>
                    Description
                  </label>
                  <textarea
                    id="product-description"
                    rows={3}
                    value={form.description}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, description: e.target.value }))
                    }
                    placeholder="Nutritional benefits and feeding summary..."
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="px-5 py-3.5 bg-gray-50 border-t border-gray-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="px-4 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-100 text-xs font-semibold text-gray-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#2563a8] hover:bg-[#1d4e8f] text-white text-xs font-semibold cursor-pointer"
                >
                  {editingProductId ? "Save Changes" : "Add Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Product Details Modal */}
      {viewingProduct && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4 overscroll-none"
          onClick={() => setViewingProduct(null)}
        >
          <div
            className="bg-white rounded-2xl border border-gray-200 shadow-xl w-full max-w-lg overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-sm sm:text-base font-bold text-gray-900">
                Product #{viewingProduct.id}
              </h2>
              <button
                type="button"
                onClick={() => setViewingProduct(null)}
                className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700 cursor-pointer"
                aria-label="Close modal"
              >
                <HiXMark className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto overscroll-contain">
              {(() => {
                const photos = getProductImages(viewingProduct);
                const activePhoto = photos[viewPhotoIndex] || photos[0];
                return (
                  <div className="space-y-3">
                    <div className="flex items-center gap-4">
                      <div className="w-24 h-24 rounded-2xl bg-white border border-gray-100 p-2 flex items-center justify-center shrink-0">
                        <img
                          src={resolveProductImage(activePhoto)}
                          alt={viewingProduct.name}
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                          {viewingProduct.brand} • {viewingProduct.animal} • {viewingProduct.category}
                        </p>
                        <h3 className="text-base font-bold text-gray-900 mt-1">
                          {viewingProduct.name}
                        </h3>
                        <div className="flex flex-wrap items-center gap-3 mt-2">
                          <span className="text-base font-bold text-gray-900">
                            Rs. {viewingProduct.price.toLocaleString()}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-gray-700">
                            <HiStar className="w-4 h-4 text-amber-400 fill-amber-400" />
                            {viewingProduct.rating}
                          </span>
                          <span className="text-xs font-semibold text-gray-700">
                            {viewingProduct.stock} units
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                              getStockBadge(viewingProduct.stock).classes
                            }`}
                          >
                            {getStockBadge(viewingProduct.stock).label}
                          </span>
                        </div>
                      </div>
                    </div>

                    {photos.length > 1 && (
                      <div className="flex items-center gap-2">
                        {photos.map((photo, idx) => (
                          <button
                            key={`${idx}-${photo.slice(0, 20)}`}
                            type="button"
                            onClick={() => setViewPhotoIndex(idx)}
                            className={`w-14 h-14 rounded-xl bg-white border-2 p-1 flex items-center justify-center overflow-hidden cursor-pointer transition-colors ${
                              idx === viewPhotoIndex
                                ? "border-[#2563a8]"
                                : "border-gray-100 hover:border-gray-300"
                            }`}
                          >
                            <img
                              src={resolveProductImage(photo)}
                              alt={`${viewingProduct.name} photo ${idx + 1}`}
                              className="w-full h-full object-contain"
                            />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })()}

              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                {viewingProduct.description}
              </p>

              {viewingProduct.features && viewingProduct.features.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {viewingProduct.features.map((feat) => (
                    <span
                      key={feat}
                      className="px-2.5 py-1 rounded-full bg-gray-100 text-gray-700 text-[11px] font-medium"
                    >
                      {feat}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="px-5 py-3.5 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  const target = viewingProduct;
                  setViewingProduct(null);
                  openEditModal(target);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2563a8] hover:bg-[#1d4e8f] text-white text-xs font-semibold cursor-pointer"
              >
                <HiOutlinePencilSquare className="w-4 h-4" />
                <span>Edit Product</span>
              </button>

              <button
                type="button"
                onClick={() => setViewingProduct(null)}
                className="px-4 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-100 text-xs font-semibold text-gray-700 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingProduct && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4 overscroll-none"
          onClick={() => setDeletingProduct(null)}
        >
          <div
            className="bg-white rounded-2xl border border-gray-200 shadow-xl w-full max-w-sm p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <h2 className="text-base font-bold text-gray-900">Delete Product</h2>
              <p className="text-xs sm:text-sm text-gray-600 mt-1">
                Are you sure you want to remove{" "}
                <span className="font-semibold text-gray-900">{deletingProduct.name}</span>{" "}
                from the catalog?
              </p>
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeletingProduct(null)}
                className="px-4 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-100 text-xs font-semibold text-gray-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProduct;
