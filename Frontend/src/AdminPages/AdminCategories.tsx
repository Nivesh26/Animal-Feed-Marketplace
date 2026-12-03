import { useState, useMemo, useEffect, type FormEvent, type ChangeEvent } from "react";
import {
  HiOutlinePlus,
  HiOutlineMagnifyingGlass,
  HiOutlinePencilSquare,
  HiOutlineTrash,
  HiOutlinePhoto,
  HiOutlineCheckCircle,
  HiXMark,
} from "react-icons/hi2";
import AdminNavbar from "../AdminComponents/AdminNavbar";
import productsJson from "../Json/Product.json";
import dogImg from "../assets/dog.jpg";
import catImg from "../assets/cat.jpg";
import birdImg from "../assets/bird.jpg";
import fishImg from "../assets/fish.jpg";
import rabbitImg from "../assets/rabbit.jpg";
import cattleImg from "../assets/cattle.jpg";
import poultryImg from "../assets/poultry.jpg";
import horseImg from "../assets/horse.jpg";

type CategoryGroup = "pets" | "farm" | "other";

interface AdminCategory {
  id: string;
  name: string;
  title: string;
  group: CategoryGroup;
  description: string;
  image: string;
}

interface CategoryFormState {
  name: string;
  title: string;
  group: CategoryGroup;
  description: string;
  image: string;
}

const INITIAL_CATEGORIES: AdminCategory[] = [
  {
    id: "dog",
    name: "Dog",
    title: "Dog Food & Nutrition",
    group: "pets",
    description:
      "Tailored kibble, high-protein puppy diets, vet-recommended formulas, and rewarding treats.",
    image: dogImg,
  },
  {
    id: "cat",
    name: "Cat",
    title: "Cat Food & Treats",
    group: "pets",
    description:
      "Nutritious dry kibbles, salmon wet food pouches, urinary tract care, and savory crunch treats.",
    image: catImg,
  },
  {
    id: "bird",
    name: "Bird",
    title: "Bird Seeds & Pellets",
    group: "other",
    description:
      "Vitamin-enriched seed mixes, omega-3 grains, and fruit-blend pellets for parrots & songbirds.",
    image: birdImg,
  },
  {
    id: "fish",
    name: "Fish",
    title: "Aquarium & Fish Food",
    group: "other",
    description:
      "BioActive staple flakes, color-enhancing spirulina pellets, and freeze-dried blood worms.",
    image: fishImg,
  },
  {
    id: "rabbit",
    name: "Rabbit",
    title: "Rabbit & Small Pet Food",
    group: "pets",
    description:
      "High-fiber Timothy grass pellets, aromatic green hay forage, and natural botanical treats.",
    image: rabbitImg,
  },
  {
    id: "cattle",
    name: "Cattle",
    title: "Cattle & Livestock Feed",
    group: "farm",
    description:
      "High-energy finisher rations, dairy cow concentrates, and rumen-bypass mineral balances.",
    image: cattleImg,
  },
  {
    id: "poultry",
    name: "Poultry",
    title: "Poultry & Chicken Feed",
    group: "farm",
    description:
      "USDA organic layer pellets, non-GMO grower mash, cracked corn, and calcium egg boosters.",
    image: poultryImg,
  },
  {
    id: "horse",
    name: "Horse",
    title: "Equine & Horse Feed",
    group: "farm",
    description:
      "Low-starch controlled-carb performance rations, beet pulp feeds, and senior equine nutrition.",
    image: horseImg,
  },
];

const GROUP_LABELS: Record<CategoryGroup, string> = {
  pets: "Companion Pets",
  farm: "Farm & Livestock",
  other: "Birds & Aquatics",
};

const EMPTY_FORM: CategoryFormState = {
  name: "",
  title: "",
  group: "pets",
  description: "",
  image: "",
};

const inputClass =
  "w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#2563a8] focus:ring-1 focus:ring-[#2563a8] transition-colors";

const labelClass = "block text-xs font-semibold text-gray-700 mb-1.5";

const AdminCategories = () => {
  const [categories, setCategories] = useState<AdminCategory[]>(INITIAL_CATEGORIES);
  const [searchQuery, setSearchQuery] = useState("");
  const [groupFilter, setGroupFilter] = useState<"all" | CategoryGroup>("all");

  // Modal state
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<CategoryFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<AdminCategory | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const anyModalOpen = formOpen || Boolean(deletingCategory);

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

  const productCountByAnimal = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of productsJson) {
      const key = p.animal.toLowerCase();
      counts[key] = (counts[key] || 0) + 1;
    }
    return counts;
  }, []);

  const filteredCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return categories.filter((cat) => {
      const matchSearch =
        !q ||
        cat.name.toLowerCase().includes(q) ||
        cat.title.toLowerCase().includes(q) ||
        cat.description.toLowerCase().includes(q);
      const matchGroup = groupFilter === "all" || cat.group === groupFilter;
      return matchSearch && matchGroup;
    });
  }, [categories, searchQuery, groupFilter]);

  const openAddModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setFormOpen(true);
  };

  const openEditModal = (category: AdminCategory) => {
    setEditingId(category.id);
    setForm({
      name: category.name,
      title: category.title,
      group: category.group,
      description: category.description,
      image: category.image,
    });
    setFormError(null);
    setFormOpen(true);
  };

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setForm((prev) => ({ ...prev, image: reader.result as string }));
        setFormError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveCategory = (e: FormEvent) => {
    e.preventDefault();

    if (!form.image.trim()) {
      setFormError("Please upload or provide a category image.");
      return;
    }
    if (!form.name.trim()) {
      setFormError("Category name is required.");
      return;
    }
    if (!form.title.trim()) {
      setFormError("Display title is required.");
      return;
    }
    if (!form.description.trim()) {
      setFormError("Category description is required.");
      return;
    }

    const duplicate = categories.some(
      (c) =>
        c.id !== editingId &&
        c.name.trim().toLowerCase() === form.name.trim().toLowerCase()
    );
    if (duplicate) {
      setFormError(`Category "${form.name.trim()}" already exists.`);
      return;
    }

    if (editingId) {
      setCategories((prev) =>
        prev.map((c) =>
          c.id === editingId
            ? {
                ...c,
                name: form.name.trim(),
                title: form.title.trim(),
                group: form.group,
                description: form.description.trim(),
                image: form.image.trim(),
              }
            : c
        )
      );
      setFeedback(`Updated "${form.name.trim()}" category.`);
    } else {
      const slug = form.name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      const newCategory: AdminCategory = {
        id: `${slug || "category"}-${Date.now()}`,
        name: form.name.trim(),
        title: form.title.trim(),
        group: form.group,
        description: form.description.trim(),
        image: form.image.trim(),
      };
      setCategories((prev) => [newCategory, ...prev]);
      setFeedback(`Added "${newCategory.name}" category.`);
    }

    setFormOpen(false);
    setEditingId(null);
  };

  const confirmDelete = () => {
    if (!deletingCategory) return;
    const removedName = deletingCategory.name;
    setCategories((prev) => prev.filter((c) => c.id !== deletingCategory.id));
    setDeletingCategory(null);
    setFeedback(`Removed "${removedName}" category.`);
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
                Categories Management
              </h1>
              <p className="text-xs sm:text-sm text-gray-500 mt-1">
                Manage all {categories.length} animal feed categories, upload category images, or remove categories.
              </p>
            </div>

            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2563a8] hover:bg-[#1d4e8f] text-white text-xs sm:text-sm font-semibold transition-colors shadow-xs self-start sm:self-auto cursor-pointer"
            >
              <HiOutlinePlus className="w-4 h-4" />
              <span>Add Category</span>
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

          {/* Search & Group Filter */}
          <div className="bg-white rounded-2xl border border-gray-200/80 p-4 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-md">
              <HiOutlineMagnifyingGlass className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search categories by name or description..."
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 bg-gray-50/70 focus:bg-white text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#2563a8] focus:ring-1 focus:ring-[#2563a8] transition-colors"
              />
            </div>

            <select
              value={groupFilter}
              onChange={(e) => setGroupFilter(e.target.value as "all" | CategoryGroup)}
              className="px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-medium text-gray-700 focus:outline-none focus:border-[#2563a8] cursor-pointer self-start sm:self-auto"
              aria-label="Filter by group"
            >
              <option value="all">All Groups</option>
              <option value="pets">Companion Pets</option>
              <option value="farm">Farm &amp; Livestock</option>
              <option value="other">Birds &amp; Aquatics</option>
            </select>
          </div>

          {/* Categories Grid */}
          {filteredCategories.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-200/80 p-10 text-center">
              <p className="text-sm font-semibold text-gray-800">No categories found</p>
              <p className="text-xs text-gray-500 mt-1">
                Try adjusting your search or add a new animal feed category.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredCategories.map((category) => {
                const count = productCountByAnimal[category.name.toLowerCase()] || 0;
                return (
                  <div
                    key={category.id}
                    className="bg-white rounded-2xl border border-gray-200/80 p-5 flex flex-col justify-between hover:border-gray-300 transition-colors"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-4">
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div className="w-16 h-16 rounded-2xl bg-white border border-gray-100 overflow-hidden shrink-0">
                            <img
                              src={category.image}
                              alt={category.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold bg-gray-100 text-gray-600 mb-1">
                              {GROUP_LABELS[category.group]}
                            </span>
                            <h2 className="text-sm sm:text-base font-bold text-gray-900 truncate">
                              {category.name}
                            </h2>
                            <p className="text-[11px] text-gray-400 truncate">
                              {category.title}
                            </p>
                          </div>
                        </div>
                      </div>

                      <p className="text-xs text-gray-600 leading-relaxed line-clamp-2 mb-4">
                        {category.description}
                      </p>
                    </div>

                    <div className="pt-3.5 border-t border-gray-100 flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-gray-500">
                        {count} {count === 1 ? "Product" : "Products"}
                      </span>

                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(category)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-blue-50 text-xs font-semibold text-gray-700 hover:text-[#2563a8] transition-colors cursor-pointer"
                        >
                          <HiOutlinePencilSquare className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setDeletingCategory(category)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-red-50 text-xs font-semibold text-gray-600 hover:text-red-600 transition-colors cursor-pointer"
                        >
                          <HiOutlineTrash className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* Add / Edit Category Modal */}
      {formOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4 overscroll-none"
          onClick={() => setFormOpen(false)}
        >
          <div
            className="bg-white rounded-2xl border border-gray-200 shadow-xl w-full max-w-lg overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-base font-bold text-gray-900">
                {editingId ? "Edit Category" : "Add New Category"}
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

            <form onSubmit={handleSaveCategory}>
              <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto overscroll-contain">
                {formError && (
                  <div className="px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                    {formError}
                  </div>
                )}

                {/* Category Image Upload & URL */}
                <div className="p-4 rounded-xl bg-gray-50 border border-gray-100 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-gray-800">
                      Category Image <span className="text-red-500">*</span>
                    </span>
                    {form.image && (
                      <button
                        type="button"
                        onClick={() => setForm((p) => ({ ...p, image: "" }))}
                        className="text-[11px] font-semibold text-red-600 hover:underline cursor-pointer"
                      >
                        Remove image
                      </button>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <div className="w-24 h-24 rounded-2xl bg-white border border-gray-200 flex items-center justify-center shrink-0 overflow-hidden">
                      {form.image ? (
                        <img
                          src={form.image}
                          alt="Category preview"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <HiOutlinePhoto className="w-8 h-8 text-gray-300" />
                      )}
                    </div>

                    <div className="flex-1 space-y-2">
                      <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-xs font-semibold text-gray-700 cursor-pointer">
                        <HiOutlinePhoto className="w-4 h-4 text-[#2563a8]" />
                        <span>Upload Category Photo</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          className="hidden"
                        />
                      </label>
                      <input
                        type="text"
                        value={form.image}
                        onChange={(e) => {
                          setForm((p) => ({ ...p, image: e.target.value }));
                          if (formError) setFormError(null);
                        }}
                        placeholder="Or paste image URL (https://...)"
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="cat-name" className={labelClass}>
                      Category Name
                    </label>
                    <input
                      id="cat-name"
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                      placeholder="e.g. Goat"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="cat-group" className={labelClass}>
                      Group
                    </label>
                    <select
                      id="cat-group"
                      value={form.group}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, group: e.target.value as CategoryGroup }))
                      }
                      className={`${inputClass} cursor-pointer`}
                    >
                      <option value="pets">Companion Pets</option>
                      <option value="farm">Farm &amp; Livestock</option>
                      <option value="other">Birds &amp; Aquatics</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="cat-title" className={labelClass}>
                    Display Title
                  </label>
                  <input
                    id="cat-title"
                    type="text"
                    value={form.title}
                    onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                    placeholder="e.g. Goat & Sheep Feed"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="cat-description" className={labelClass}>
                    Description
                  </label>
                  <textarea
                    id="cat-description"
                    rows={3}
                    value={form.description}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, description: e.target.value }))
                    }
                    placeholder="Short summary of feed types and nutritional focus..."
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
                  {editingId ? "Save Changes" : "Add Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingCategory && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4 overscroll-none"
          onClick={() => setDeletingCategory(null)}
        >
          <div
            className="bg-white rounded-2xl border border-gray-200 shadow-xl w-full max-w-sm p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl border border-gray-100 overflow-hidden shrink-0">
                <img
                  src={deletingCategory.image}
                  alt={deletingCategory.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <h2 className="text-base font-bold text-gray-900">Remove Category</h2>
                <p className="text-xs text-gray-600 mt-0.5">
                  Remove <span className="font-semibold text-gray-900">{deletingCategory.name}</span>{" "}
                  from marketplace categories?
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeletingCategory(null)}
                className="px-4 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-100 text-xs font-semibold text-gray-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer"
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCategories;
