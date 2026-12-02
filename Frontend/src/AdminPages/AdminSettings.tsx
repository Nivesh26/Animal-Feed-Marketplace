import { useState, type FormEvent } from "react";
import {
  HiOutlineBuildingStorefront,
  HiOutlineTruck,
  HiOutlineBell,
  HiOutlineShieldCheck,
  HiOutlineCheckCircle,
  HiOutlineExclamationCircle,
  HiOutlineEye,
  HiOutlineEyeSlash,
} from "react-icons/hi2";
import AdminNavbar from "../AdminComponents/AdminNavbar";

interface SettingsState {
  storeName: string;
  supportEmail: string;
  supportPhone: string;
  address: string;
  operatingHours: string;
  currency: string;
  freeShippingThreshold: string;
  standardShippingFee: string;
  deliveryWindow: string;
  enableCOD: boolean;
  enableExpressDelivery: boolean;
  enableBulkOrders: boolean;
  lowStockThreshold: string;
  notifyNewOrder: boolean;
  notifyLowStock: boolean;
  autoApproveReviews: boolean;
  adminName: string;
  adminEmail: string;
}

const DEFAULT_SETTINGS: SettingsState = {
  storeName: "PetFeed",
  supportEmail: "petfeed@gmail.com",
  supportPhone: "+977 9876543210",
  address: "Kathmandu, Nepal",
  operatingHours: "Monday – Friday: 7:00 AM – 4:00 PM",
  currency: "NPR (Rs.)",
  freeShippingThreshold: "5000",
  standardShippingFee: "150",
  deliveryWindow: "2–4 Business Days",
  enableCOD: true,
  enableExpressDelivery: true,
  enableBulkOrders: true,
  lowStockThreshold: "10",
  notifyNewOrder: true,
  notifyLowStock: true,
  autoApproveReviews: false,
  adminName: "Admin",
  adminEmail: "admin@petfeed.com",
};

interface ToggleRowProps {
  label: string;
  description: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}

const ToggleRow = ({ label, description, checked, onChange }: ToggleRowProps) => (
  <div className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
    <div className="min-w-0">
      <p className="text-xs sm:text-sm font-semibold text-gray-800">{label}</p>
      <p className="text-[11px] sm:text-xs text-gray-500 mt-0.5">{description}</p>
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#2563a8]/30 ${
        checked ? "bg-[#2563a8]" : "bg-gray-200"
      }`}
    >
      <span
        className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform duration-200 ${
          checked ? "translate-x-6" : "translate-x-1"
        }`}
      />
    </button>
  </div>
);

const inputClass =
  "w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#2563a8] focus:ring-1 focus:ring-[#2563a8] transition-colors";

const labelClass = "block text-xs font-semibold text-gray-700 mb-1.5";

const AdminSettings = () => {
  const [settings, setSettings] = useState<SettingsState>(DEFAULT_SETTINGS);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);

  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const updateField = <K extends keyof SettingsState>(key: K, value: SettingsState[K]) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
    if (statusMessage) setStatusMessage(null);
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();

    if (!settings.storeName.trim() || !settings.supportEmail.trim() || !settings.adminEmail.trim()) {
      setStatusMessage({
        type: "error",
        text: "Store name, support email, and admin email are required.",
      });
      return;
    }

    if (newPassword || confirmPassword || currentPassword) {
      if (!currentPassword) {
        setStatusMessage({
          type: "error",
          text: "Please enter your current password to set a new password.",
        });
        return;
      }
      if (newPassword.length < 6) {
        setStatusMessage({
          type: "error",
          text: "New password must be at least 6 characters long.",
        });
        return;
      }
      if (newPassword !== confirmPassword) {
        setStatusMessage({
          type: "error",
          text: "New password and confirmation password do not match.",
        });
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    }

    setStatusMessage({
      type: "success",
      text: "Admin settings saved successfully.",
    });
  };

  const handleReset = () => {
    setSettings(DEFAULT_SETTINGS);
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setStatusMessage({
      type: "success",
      text: "Settings restored to default values.",
    });
  };

  return (
    <div className="min-h-screen bg-gray-50/50 flex flex-col lg:flex-row">
      <AdminNavbar />

      <main className="flex-1 min-w-0 p-5 sm:p-8">
        <form onSubmit={handleSave} className="max-w-5xl mx-auto space-y-6">
          {/* Page Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight">
                Admin Settings
              </h1>
              <p className="text-xs sm:text-sm text-gray-500 mt-1">
                Manage store details, shipping thresholds, notifications, and admin security.
              </p>
            </div>

            <div className="flex items-center gap-2.5 self-start sm:self-auto">
              <button
                type="button"
                onClick={handleReset}
                className="px-4 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-xs font-semibold text-gray-700 transition-colors cursor-pointer"
              >
                Reset
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#2563a8] hover:bg-[#1d4e8f] text-white text-xs font-semibold transition-colors shadow-xs cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </div>

          {/* Feedback Banner */}
          {statusMessage && (
            <div
              className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border text-xs sm:text-sm font-medium ${
                statusMessage.type === "success"
                  ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                  : "bg-red-50 border-red-200 text-red-700"
              }`}
            >
              {statusMessage.type === "success" ? (
                <HiOutlineCheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
              ) : (
                <HiOutlineExclamationCircle className="w-5 h-5 text-red-600 shrink-0" />
              )}
              <span>{statusMessage.text}</span>
            </div>
          )}

          {/* 1. Store Information */}
          <section className="bg-white rounded-2xl border border-gray-200/80 p-5 sm:p-6">
            <div className="flex items-center gap-3 pb-4 mb-5 border-b border-gray-100">
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#2563a8] border border-blue-100 flex items-center justify-center shrink-0">
                <HiOutlineBuildingStorefront className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-bold text-gray-900">
                  General Store Information
                </h2>
                <p className="text-[11px] sm:text-xs text-gray-500">
                  Public business details shown across storefront pages and invoices.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="store-name" className={labelClass}>
                  Store Name
                </label>
                <input
                  id="store-name"
                  type="text"
                  value={settings.storeName}
                  onChange={(e) => updateField("storeName", e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="store-currency" className={labelClass}>
                  Default Currency
                </label>
                <select
                  id="store-currency"
                  value={settings.currency}
                  onChange={(e) => updateField("currency", e.target.value)}
                  className={`${inputClass} cursor-pointer`}
                >
                  <option value="NPR (Rs.)">NPR (Rs.)</option>
                  <option value="USD ($)">USD ($)</option>
                  <option value="INR (₹)">INR (₹)</option>
                </select>
              </div>

              <div>
                <label htmlFor="support-email" className={labelClass}>
                  Support Email
                </label>
                <input
                  id="support-email"
                  type="email"
                  value={settings.supportEmail}
                  onChange={(e) => updateField("supportEmail", e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="support-phone" className={labelClass}>
                  Support Phone
                </label>
                <input
                  id="support-phone"
                  type="text"
                  value={settings.supportPhone}
                  onChange={(e) => updateField("supportPhone", e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="store-address" className={labelClass}>
                  Warehouse & Office Location
                </label>
                <input
                  id="store-address"
                  type="text"
                  value={settings.address}
                  onChange={(e) => updateField("address", e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="operating-hours" className={labelClass}>
                  Operating Hours
                </label>
                <input
                  id="operating-hours"
                  type="text"
                  value={settings.operatingHours}
                  onChange={(e) => updateField("operatingHours", e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          {/* 2. Shipping & Order Rules */}
          <section className="bg-white rounded-2xl border border-gray-200/80 p-5 sm:p-6">
            <div className="flex items-center gap-3 pb-4 mb-5 border-b border-gray-100">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center shrink-0">
                <HiOutlineTruck className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-bold text-gray-900">
                  Shipping & Order Preferences
                </h2>
                <p className="text-[11px] sm:text-xs text-gray-500">
                  Configure delivery charges, thresholds, and payment options.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
              <div>
                <label htmlFor="free-shipping" className={labelClass}>
                  Free Delivery Above (Rs.)
                </label>
                <input
                  id="free-shipping"
                  type="number"
                  min={0}
                  value={settings.freeShippingThreshold}
                  onChange={(e) => updateField("freeShippingThreshold", e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="shipping-fee" className={labelClass}>
                  Standard Shipping Fee (Rs.)
                </label>
                <input
                  id="shipping-fee"
                  type="number"
                  min={0}
                  value={settings.standardShippingFee}
                  onChange={(e) => updateField("standardShippingFee", e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="delivery-window" className={labelClass}>
                  Delivery Timeframe
                </label>
                <input
                  id="delivery-window"
                  type="text"
                  value={settings.deliveryWindow}
                  onChange={(e) => updateField("deliveryWindow", e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="divide-y divide-gray-100 pt-2 border-t border-gray-100">
              <ToggleRow
                label="Cash on Delivery (COD)"
                description="Allow customers to pay in cash upon receiving feed deliveries."
                checked={settings.enableCOD}
                onChange={(val) => updateField("enableCOD", val)}
              />
              <ToggleRow
                label="Express Next-Day Delivery"
                description="Enable priority next-day shipping in supported major cities."
                checked={settings.enableExpressDelivery}
                onChange={(val) => updateField("enableExpressDelivery", val)}
              />
              <ToggleRow
                label="Wholesale & Farm Bulk Orders"
                description="Accept custom bulk quotation requests for farms and stables."
                checked={settings.enableBulkOrders}
                onChange={(val) => updateField("enableBulkOrders", val)}
              />
            </div>
          </section>

          {/* 3. Notifications & Moderation */}
          <section className="bg-white rounded-2xl border border-gray-200/80 p-5 sm:p-6">
            <div className="flex items-center gap-3 pb-4 mb-5 border-b border-gray-100">
              <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 border border-amber-100 flex items-center justify-center shrink-0">
                <HiOutlineBell className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-bold text-gray-900">
                  Alerts & Review Moderation
                </h2>
                <p className="text-[11px] sm:text-xs text-gray-500">
                  Control inventory alerts and customer review publishing behavior.
                </p>
              </div>
            </div>

            <div className="max-w-xs mb-5">
              <label htmlFor="low-stock" className={labelClass}>
                Low Stock Alert Threshold (Units)
              </label>
              <input
                id="low-stock"
                type="number"
                min={1}
                value={settings.lowStockThreshold}
                onChange={(e) => updateField("lowStockThreshold", e.target.value)}
                className={inputClass}
              />
            </div>

            <div className="divide-y divide-gray-100 pt-2 border-t border-gray-100">
              <ToggleRow
                label="New Order Email Alerts"
                description="Send an email notification whenever a customer places an order."
                checked={settings.notifyNewOrder}
                onChange={(val) => updateField("notifyNewOrder", val)}
              />
              <ToggleRow
                label="Low Stock Notifications"
                description="Highlight and alert when product inventory drops below threshold."
                checked={settings.notifyLowStock}
                onChange={(val) => updateField("notifyLowStock", val)}
              />
              <ToggleRow
                label="Auto-Approve Verified Reviews"
                description="Automatically publish reviews submitted by verified buyers."
                checked={settings.autoApproveReviews}
                onChange={(val) => updateField("autoApproveReviews", val)}
              />
            </div>
          </section>

          {/* 4. Admin Account & Security */}
          <section className="bg-white rounded-2xl border border-gray-200/80 p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3 pb-4 mb-5 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#2563a8] border border-blue-100 flex items-center justify-center shrink-0">
                  <HiOutlineShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-gray-900">
                    Admin Account & Security
                  </h2>
                  <p className="text-[11px] sm:text-xs text-gray-500">
                    Update administrator profile info or change your password.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowPasswords((s) => !s)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-500 hover:text-gray-800 cursor-pointer"
              >
                {showPasswords ? (
                  <>
                    <HiOutlineEyeSlash className="w-4 h-4" />
                    <span>Hide</span>
                  </>
                ) : (
                  <>
                    <HiOutlineEye className="w-4 h-4" />
                    <span>Show</span>
                  </>
                )}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label htmlFor="admin-name" className={labelClass}>
                  Admin Name
                </label>
                <input
                  id="admin-name"
                  type="text"
                  value={settings.adminName}
                  onChange={(e) => updateField("adminName", e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="admin-email" className={labelClass}>
                  Admin Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  value={settings.adminEmail}
                  onChange={(e) => updateField("adminEmail", e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-gray-100">
              <div>
                <label htmlFor="current-password" className={labelClass}>
                  Current Password
                </label>
                <input
                  id="current-password"
                  type={showPasswords ? "text" : "password"}
                  value={currentPassword}
                  onChange={(e) => {
                    setCurrentPassword(e.target.value);
                    if (statusMessage) setStatusMessage(null);
                  }}
                  placeholder="••••••••"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="new-password" className={labelClass}>
                  New Password
                </label>
                <input
                  id="new-password"
                  type={showPasswords ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value);
                    if (statusMessage) setStatusMessage(null);
                  }}
                  placeholder="Min. 6 characters"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="confirm-password" className={labelClass}>
                  Confirm New Password
                </label>
                <input
                  id="confirm-password"
                  type={showPasswords ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (statusMessage) setStatusMessage(null);
                  }}
                  placeholder="Re-enter password"
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          {/* Bottom Save Bar */}
          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={handleReset}
              className="px-4 py-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-xs font-semibold text-gray-700 transition-colors cursor-pointer"
            >
              Reset to Defaults
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-[#2563a8] hover:bg-[#1d4e8f] text-white text-xs font-semibold transition-colors shadow-xs cursor-pointer"
            >
              Save Settings
            </button>
          </div>
        </form>
      </main>
    </div>
  );
};

export default AdminSettings;
