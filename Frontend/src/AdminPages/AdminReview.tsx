import AdminNavbar from "../AdminComponents/AdminNavbar";

const AdminReview = () => {
  return (
    <div className="min-h-screen bg-gray-50/50 flex flex-col lg:flex-row">
      <AdminNavbar />

      <main className="flex-1 min-w-0 p-5 sm:p-8">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight">
            Customer Reviews
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Monitor and moderate verified customer product reviews.
          </p>
        </div>
      </main>
    </div>
  );
};

export default AdminReview;
