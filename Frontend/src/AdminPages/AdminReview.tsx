import { useState, useMemo, type FormEvent } from "react";
import {
  HiStar,
  HiOutlineMagnifyingGlass,
  HiOutlineChatBubbleLeftEllipsis,
  HiOutlineEye,
  HiOutlineCheckCircle,
  HiOutlineEyeSlash,
  HiOutlineTrash,
  HiXMark,
  HiOutlinePaperAirplane,
  HiOutlinePencilSquare,
} from "react-icons/hi2";
import AdminNavbar from "../AdminComponents/AdminNavbar";
import { resolveProductImage } from "../utils/resolveProductImage";
import reviewer1 from "../assets/reviewer-1.jpg";
import reviewer2 from "../assets/reviewer-2.jpg";
import reviewer3 from "../assets/reviewer-3.jpg";
import reviewer4 from "../assets/reviewer-4.jpg";
import reviewer5 from "../assets/reviewer-5.jpg";
import reviewer6 from "../assets/reviewer-6.jpg";

type ReviewStatus = "published" | "pending" | "hidden";

interface AdminReviewItem {
  id: string;
  author: string;
  email: string;
  location: string;
  avatar: string;
  productName: string;
  productImage: string;
  category: string;
  rating: number;
  title: string;
  content: string;
  date: string;
  status: ReviewStatus;
  adminReply?: {
    text: string;
    repliedAt: string;
  };
}

const INITIAL_REVIEWS: AdminReviewItem[] = [
  {
    id: "REV-101",
    author: "Ramesh Khatri",
    email: "ramesh.khatri@gmail.com",
    location: "Kathmandu",
    avatar: reviewer1,
    productName: "Royal Canin Maxi Adult Dry Dog Food",
    productImage: "/src/ProductImage/product-1.jpg",
    category: "Dog",
    rating: 5,
    title: "Noticeable boost in energy & coat shine",
    content:
      "I've been feeding my Golden Retriever Royal Canin Maxi Adult for over 4 months now. His coat is shinier, digestion is smooth, and he finishes his bowl with excitement every time.",
    date: "2 days ago",
    status: "published",
    adminReply: {
      text: "Thank you so much, Ramesh! We're thrilled to hear your Golden Retriever is thriving on Royal Canin Maxi Adult.",
      repliedAt: "1 day ago",
    },
  },
  {
    id: "REV-102",
    author: "Anjali Thapa",
    email: "anjali.dairy@gmail.com",
    location: "Pokhara",
    avatar: reviewer2,
    productName: "Nutrena Dairy Cow High Protein Concentrate",
    productImage: "/src/ProductImage/product-18.jpg",
    category: "Cattle",
    rating: 5,
    title: "15% increase in daily milk production",
    content:
      "Switching our cattle to high-protein dairy concentrate made an immediate difference. Feed intake is consistent, somatic cell count dropped, and milk yield increased by 15%.",
    date: "5 days ago",
    status: "published",
  },
  {
    id: "REV-103",
    author: "Bibek Adhikari",
    email: "bibek.a@gmail.com",
    location: "Lalitpur",
    avatar: reviewer3,
    productName: "Whiskas Salmon in Jelly Wet Cat Food",
    productImage: "/src/ProductImage/product-5.jpg",
    category: "Cat",
    rating: 4,
    title: "Cats love the salmon pouches",
    content:
      "My Persian cats are notoriously picky eaters, but they love the salmon wet pouches. Always authentic factory-sealed packs with fresh expiry dates. Delivery took one extra day due to rain.",
    date: "1 week ago",
    status: "pending",
  },
  {
    id: "REV-104",
    author: "Sunil Chaudhary",
    email: "sunil.poultry@gmail.com",
    location: "Chitwan",
    avatar: reviewer4,
    productName: "Manna Pro Organic Layer Pellets for Chickens",
    productImage: "/src/ProductImage/product-19.jpg",
    category: "Poultry",
    rating: 5,
    title: "Remarkable egg shell strength",
    content:
      "We order layer pellets and calcium boosters in bulk every month. Egg breakage decreased noticeably and laying percentage has held strong above 92%. Outstanding reliability.",
    date: "2 weeks ago",
    status: "published",
    adminReply: {
      text: "We truly appreciate your continued bulk orders, Sunil! Reach out anytime for scheduled farm deliveries.",
      repliedAt: "1 week ago",
    },
  },
  {
    id: "REV-105",
    author: "Prashant Shrestha",
    email: "prashant.koi@gmail.com",
    location: "Bhaktapur",
    avatar: reviewer5,
    productName: "API Tropical Greens Spirulina Sinking Pellets",
    productImage: "/src/ProductImage/product-14.jpg",
    category: "Fish",
    rating: 5,
    title: "Crystal clear water & vibrant colors",
    content:
      "Top quality spirulina staple flakes and sinking pellets. Unlike cheap supermarket brands, this doesn't cloud the tank water, and the natural reds and golds on my fish are striking.",
    date: "3 weeks ago",
    status: "published",
  },
  {
    id: "REV-106",
    author: "Dikshya Gurung",
    email: "dikshya.stable@gmail.com",
    location: "Kaski",
    avatar: reviewer6,
    productName: "Buckeye Nutrition Safe 'N Easy Performance",
    productImage: "/src/ProductImage/product-21.jpg",
    category: "Horse",
    rating: 3,
    title: "Good ration, outer sack had minor scuffing",
    content:
      "The low-starch equine performance ration gives our thoroughbred horses great stamina without digestive colic. Feed inside was completely sealed and fresh, though the outer courier bag had a small tear.",
    date: "1 month ago",
    status: "pending",
  },
];

const QUICK_REPLIES = [
  "Thank you for your wonderful feedback!",
  "We appreciate your order and support.",
  "Thank you for letting us know—our delivery team has noted this.",
];

const statusBadgeStyles: Record<ReviewStatus, string> = {
  published: "bg-emerald-50 text-emerald-700 border-emerald-200",
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  hidden: "bg-gray-100 text-gray-600 border-gray-200",
};

const statusLabels: Record<ReviewStatus, string> = {
  published: "Published",
  pending: "Pending",
  hidden: "Hidden",
};

const renderStars = (rating: number) => (
  <div className="flex items-center gap-0.5">
    {[...Array(5)].map((_, i) => (
      <HiStar
        key={i}
        className={`w-4 h-4 ${
          i < rating ? "text-amber-400 fill-amber-400" : "text-gray-200"
        }`}
      />
    ))}
  </div>
);

const AdminReview = () => {
  const [reviews, setReviews] = useState<AdminReviewItem[]>(INITIAL_REVIEWS);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | ReviewStatus>("all");
  const [ratingFilter, setRatingFilter] = useState<string>("all");

  // Inline reply state
  const [activeReplyId, setActiveReplyId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState("");

  // Modal view state
  const [selectedReviewId, setSelectedReviewId] = useState<string | null>(null);

  const selectedReview = useMemo(
    () => reviews.find((r) => r.id === selectedReviewId) || null,
    [reviews, selectedReviewId]
  );

  const stats = useMemo(() => {
    const total = reviews.length;
    const avg =
      total > 0
        ? (reviews.reduce((sum, r) => sum + r.rating, 0) / total).toFixed(1)
        : "0.0";
    const pendingCount = reviews.filter((r) => r.status === "pending").length;
    const repliedCount = reviews.filter((r) => Boolean(r.adminReply)).length;
    return { total, avg, pendingCount, repliedCount };
  }, [reviews]);

  const filteredReviews = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reviews.filter((review) => {
      const matchSearch =
        !q ||
        review.author.toLowerCase().includes(q) ||
        review.productName.toLowerCase().includes(q) ||
        review.title.toLowerCase().includes(q) ||
        review.content.toLowerCase().includes(q) ||
        review.category.toLowerCase().includes(q);

      const matchStatus =
        statusFilter === "all" || review.status === statusFilter;

      const matchRating =
        ratingFilter === "all" ||
        (ratingFilter === "5" && review.rating === 5) ||
        (ratingFilter === "4" && review.rating === 4) ||
        (ratingFilter === "3-below" && review.rating <= 3);

      return matchSearch && matchStatus && matchRating;
    });
  }, [reviews, searchQuery, statusFilter, ratingFilter]);

  const openInlineReply = (review: AdminReviewItem) => {
    if (activeReplyId === review.id) {
      setActiveReplyId(null);
      setReplyDraft("");
      return;
    }
    setActiveReplyId(review.id);
    setReplyDraft(review.adminReply?.text || "");
  };

  const handleSaveReply = (e: FormEvent, reviewId: string) => {
    e.preventDefault();
    const trimmed = replyDraft.trim();
    if (!trimmed) return;

    setReviews((prev) =>
      prev.map((r) =>
        r.id === reviewId
          ? {
              ...r,
              status: r.status === "pending" ? "published" : r.status,
              adminReply: {
                text: trimmed,
                repliedAt: "Just now",
              },
            }
          : r
      )
    );
    setActiveReplyId(null);
    setReplyDraft("");
  };

  const handleDeleteReply = (reviewId: string) => {
    setReviews((prev) =>
      prev.map((r) => {
        if (r.id !== reviewId) return r;
        const { adminReply: _, ...rest } = r;
        return rest;
      })
    );
  };

  const handleStatusChange = (reviewId: string, nextStatus: ReviewStatus) => {
    setReviews((prev) =>
      prev.map((r) => (r.id === reviewId ? { ...r, status: nextStatus } : r))
    );
  };

  const handleDeleteReview = (reviewId: string) => {
    setReviews((prev) => prev.filter((r) => r.id !== reviewId));
    if (selectedReviewId === reviewId) setSelectedReviewId(null);
    if (activeReplyId === reviewId) {
      setActiveReplyId(null);
      setReplyDraft("");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50/50 flex flex-col lg:flex-row">
      <AdminNavbar />

      <main className="flex-1 min-w-0 p-5 sm:p-8">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Header */}
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight">
              Customer Reviews
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              View customer product feedback, reply directly, and moderate review visibility.
            </p>
          </div>

          {/* Summary Stat Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl border border-gray-200/80 p-4 sm:p-5">
              <p className="text-xs font-medium text-gray-500">Total Reviews</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{stats.total}</p>
            </div>

            <div className="bg-white rounded-2xl border border-gray-200/80 p-4 sm:p-5">
              <p className="text-xs font-medium text-gray-500">Average Rating</p>
              <div className="flex items-center gap-2 mt-1">
                <p className="text-2xl font-bold text-gray-900">{stats.avg}</p>
                <HiStar className="w-5 h-5 text-amber-400 fill-amber-400" />
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-200/80 p-4 sm:p-5">
              <p className="text-xs font-medium text-gray-500">Pending Approval</p>
              <p className="text-2xl font-bold text-amber-600 mt-1">{stats.pendingCount}</p>
            </div>

            <div className="bg-white rounded-2xl border border-gray-200/80 p-4 sm:p-5">
              <p className="text-xs font-medium text-gray-500">Admin Replied</p>
              <p className="text-2xl font-bold text-[#2563a8] mt-1">
                {stats.repliedCount}/{stats.total}
              </p>
            </div>
          </div>

          {/* Search & Filter Bar */}
          <div className="bg-white rounded-2xl border border-gray-200/80 p-4 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-md">
              <HiOutlineMagnifyingGlass className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by customer, product, or review..."
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 bg-gray-50/70 focus:bg-white text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#2563a8] focus:ring-1 focus:ring-[#2563a8] transition-colors"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as "all" | ReviewStatus)}
                className="px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-medium text-gray-700 focus:outline-none focus:border-[#2563a8] cursor-pointer"
                aria-label="Filter by status"
              >
                <option value="all">All Status</option>
                <option value="published">Published</option>
                <option value="pending">Pending</option>
                <option value="hidden">Hidden</option>
              </select>

              <select
                value={ratingFilter}
                onChange={(e) => setRatingFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-medium text-gray-700 focus:outline-none focus:border-[#2563a8] cursor-pointer"
                aria-label="Filter by rating"
              >
                <option value="all">All Ratings</option>
                <option value="5">5 Stars</option>
                <option value="4">4 Stars</option>
                <option value="3-below">3 Stars &amp; Below</option>
              </select>
            </div>
          </div>

          {/* Reviews List */}
          {filteredReviews.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-200/80 p-10 text-center">
              <p className="text-sm font-semibold text-gray-800">No matching reviews found</p>
              <p className="text-xs text-gray-500 mt-1">
                Try clearing your search or changing the status/rating filter.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredReviews.map((review) => {
                const isReplying = activeReplyId === review.id;
                return (
                  <div
                    key={review.id}
                    className="bg-white rounded-2xl border border-gray-200/80 p-5 sm:p-6 transition-colors hover:border-gray-300"
                  >
                    {/* Top Row: Reviewer + Product + Status */}
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 pb-4 border-b border-gray-100">
                      <div className="flex items-start gap-3.5">
                        <img
                          src={review.avatar}
                          alt={review.author}
                          className="w-11 h-11 rounded-full object-cover border border-gray-200 shrink-0"
                        />
                        <div>
                          <div className="flex items-center flex-wrap gap-2">
                            <h2 className="text-sm font-bold text-gray-900">{review.author}</h2>
                            <span className="text-[11px] text-gray-400">
                              • {review.location} • {review.date}
                            </span>
                          </div>
                          <div className="flex items-center gap-2.5 mt-1">
                            {renderStars(review.rating)}
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                                statusBadgeStyles[review.status]
                              }`}
                            >
                              {statusLabels[review.status]}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Linked Product Chip */}
                      <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-gray-50/80 border border-gray-100 max-w-xs">
                        <img
                          src={resolveProductImage(review.productImage)}
                          alt={review.productName}
                          className="w-9 h-9 rounded-lg object-contain bg-white border border-gray-100 p-0.5 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-gray-800 truncate">
                            {review.productName}
                          </p>
                          <p className="text-[10px] text-gray-400 uppercase tracking-wider">
                            {review.category}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Review Body */}
                    <div className="py-4">
                      <h3 className="text-xs sm:text-sm font-bold text-gray-900 mb-1">
                        {review.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                        &ldquo;{review.content}&rdquo;
                      </p>
                    </div>

                    {/* Existing Admin Reply */}
                    {review.adminReply && !isReplying && (
                      <div className="mb-4 p-3.5 sm:p-4 rounded-xl bg-blue-50/50 border border-blue-100">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-[11px] font-bold text-[#2563a8] uppercase tracking-wider">
                            PetFeed Admin Reply • {review.adminReply.repliedAt}
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openInlineReply(review)}
                              className="text-[11px] font-semibold text-gray-500 hover:text-[#2563a8] cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteReply(review.id)}
                              className="text-[11px] font-semibold text-gray-400 hover:text-red-600 cursor-pointer"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                        <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">
                          {review.adminReply.text}
                        </p>
                      </div>
                    )}

                    {/* Inline Reply Form */}
                    {isReplying && (
                      <form
                        onSubmit={(e) => handleSaveReply(e, review.id)}
                        className="mb-4 p-4 rounded-xl bg-gray-50 border border-gray-200/80 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-gray-800">
                            {review.adminReply ? "Edit Reply" : `Reply to ${review.author}`}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setActiveReplyId(null);
                              setReplyDraft("");
                            }}
                            className="text-gray-400 hover:text-gray-600 cursor-pointer"
                            aria-label="Close reply box"
                          >
                            <HiXMark className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Quick Reply Templates */}
                        <div className="flex flex-wrap gap-1.5">
                          {QUICK_REPLIES.map((template) => (
                            <button
                              key={template}
                              type="button"
                              onClick={() => setReplyDraft(template)}
                              className="px-2.5 py-1 rounded-full bg-white border border-gray-200 hover:border-[#2563a8] hover:text-[#2563a8] text-[11px] text-gray-600 transition-colors cursor-pointer"
                            >
                              {template}
                            </button>
                          ))}
                        </div>

                        <textarea
                          rows={3}
                          required
                          value={replyDraft}
                          onChange={(e) => setReplyDraft(e.target.value)}
                          placeholder="Write your reply to the customer..."
                          className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#2563a8] focus:ring-1 focus:ring-[#2563a8]"
                        />

                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setActiveReplyId(null);
                              setReplyDraft("");
                            }}
                            className="px-3.5 py-1.5 rounded-lg border border-gray-200 bg-white text-xs font-semibold text-gray-600 hover:bg-gray-50 cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#2563a8] hover:bg-[#1d4e8f] text-white text-xs font-semibold transition-colors cursor-pointer"
                          >
                            <HiOutlinePaperAirplane className="w-3.5 h-3.5" />
                            <span>{review.adminReply ? "Update Reply" : "Send Reply"}</span>
                          </button>
                        </div>
                      </form>
                    )}

                    {/* Action Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-gray-100">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedReviewId(review.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-xs font-semibold text-gray-700 transition-colors cursor-pointer"
                        >
                          <HiOutlineEye className="w-3.5 h-3.5" />
                          <span>View</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => openInlineReply(review)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#2563a8]/30 bg-blue-50/60 hover:bg-blue-50 text-xs font-semibold text-[#2563a8] transition-colors cursor-pointer"
                        >
                          {review.adminReply ? (
                            <>
                              <HiOutlinePencilSquare className="w-3.5 h-3.5" />
                              <span>Edit Reply</span>
                            </>
                          ) : (
                            <>
                              <HiOutlineChatBubbleLeftEllipsis className="w-3.5 h-3.5" />
                              <span>Reply</span>
                            </>
                          )}
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {review.status !== "published" && (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(review.id, "published")}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold transition-colors cursor-pointer"
                          >
                            <HiOutlineCheckCircle className="w-3.5 h-3.5" />
                            <span>Approve</span>
                          </button>
                        )}

                        {review.status !== "hidden" && (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(review.id, "hidden")}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold transition-colors cursor-pointer"
                          >
                            <HiOutlineEyeSlash className="w-3.5 h-3.5" />
                            <span>Hide</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleDeleteReview(review.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <HiOutlineTrash className="w-3.5 h-3.5" />
                          <span>Delete</span>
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

      {/* Review Detail View Modal */}
      {selectedReview && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          onClick={() => setSelectedReviewId(null)}
        >
          <div
            className="bg-white rounded-2xl border border-gray-200 shadow-xl w-full max-w-lg overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h2 className="text-sm sm:text-base font-bold text-gray-900">
                  Review Details ({selectedReview.id})
                </h2>
                <p className="text-[11px] text-gray-400">{selectedReview.date}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedReviewId(null)}
                className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700 cursor-pointer"
                aria-label="Close modal"
              >
                <HiXMark className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
              {/* Customer Info */}
              <div className="flex items-center gap-3">
                <img
                  src={selectedReview.avatar}
                  alt={selectedReview.author}
                  className="w-12 h-12 rounded-full object-cover border border-gray-200"
                />
                <div>
                  <p className="text-sm font-bold text-gray-900">{selectedReview.author}</p>
                  <p className="text-xs text-gray-500">
                    {selectedReview.email} • {selectedReview.location}
                  </p>
                </div>
              </div>

              {/* Product Info */}
              <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 border border-gray-100">
                <img
                  src={resolveProductImage(selectedReview.productImage)}
                  alt={selectedReview.productName}
                  className="w-12 h-12 rounded-lg object-contain bg-white border border-gray-100 p-1 shrink-0"
                />
                <div>
                  <p className="text-xs font-bold text-gray-900">
                    {selectedReview.productName}
                  </p>
                  <p className="text-[11px] text-gray-500">
                    Category: {selectedReview.category}
                  </p>
                </div>
              </div>

              {/* Rating + Content */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  {renderStars(selectedReview.rating)}
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                      statusBadgeStyles[selectedReview.status]
                    }`}
                  >
                    {statusLabels[selectedReview.status]}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-gray-900 mb-1">
                  {selectedReview.title}
                </h3>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                  &ldquo;{selectedReview.content}&rdquo;
                </p>
              </div>

              {/* Admin Reply Display */}
              {selectedReview.adminReply && (
                <div className="p-3.5 rounded-xl bg-blue-50/60 border border-blue-100">
                  <p className="text-[11px] font-bold text-[#2563a8] uppercase tracking-wider mb-1">
                    Admin Reply • {selectedReview.adminReply.repliedAt}
                  </p>
                  <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">
                    {selectedReview.adminReply.text}
                  </p>
                </div>
              )}
            </div>

            <div className="px-5 py-3.5 bg-gray-50 border-t border-gray-100 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  const target = selectedReview;
                  setSelectedReviewId(null);
                  setActiveReplyId(target.id);
                  setReplyDraft(target.adminReply?.text || "");
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2563a8] hover:bg-[#1d4e8f] text-white text-xs font-semibold cursor-pointer"
              >
                <HiOutlineChatBubbleLeftEllipsis className="w-4 h-4" />
                <span>{selectedReview.adminReply ? "Edit Reply" : "Write Reply"}</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedReviewId(null)}
                className="px-4 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-100 text-xs font-semibold text-gray-700 cursor-pointer"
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

export default AdminReview;

