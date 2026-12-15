import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingBag,
  Heart,
  Package,
  IndianRupee,
  LogOut,
  ArrowRight,
  User as UserIcon,
  Calendar,
} from 'lucide-react';
import { api } from '../services/api';
import { useUserAuth } from '../context/UserAuthContext';
import { useCart } from '../context/CartContext';
import { formatDate, formatINR } from '../utils/formatters';

const ORDER_STEPS = [
  'Order Confirmed',
  'Timber & Craftsmanship',
  'Quality Inspection',
  'Out for Delivery',
  'Delivered',
];

const APPOINTMENT_STEPS = [
  { key: 'new', label: 'Request Received' },
  { key: 'contacted', label: 'Studio Contacted' },
  { key: 'qualified', label: 'Design Qualified' },
  { key: 'closed', label: 'Completed' },
];

export default function UserDashboard() {
  const { user, loading, openAuthModal, logout } = useUserAuth();
  const { totalCount, wishlist } = useCart();
  const [appointments, setAppointments] = useState([]);

  useEffect(() => {
    if (!user?.email) {
      setAppointments([]);
      return;
    }
    api
      .getMyEnquiries(user.email)
      .then((res) => setAppointments(res.data || []))
      .catch(() => setAppointments([]));
  }, [user?.email]);

  const orders = useMemo(() => {
    if (!user) return [];
    try {
      const all = JSON.parse(localStorage.getItem('nfi_orders_history') || '[]');
      const userEmail = (user.email || '').toLowerCase();
      const matched = all.filter(
        (o) => !o.customer?.email || o.customer.email.toLowerCase() === userEmail
      );
      return matched;
    } catch {
      return [];
    }
  }, [user]);

  const totalSpent = useMemo(
    () => orders.reduce((sum, o) => sum + (Number(o.total) || 0), 0),
    [orders]
  );

  if (loading) {
    return (
      <div className="bg-ivory min-h-[70vh] py-16">
        <div className="wrap space-y-6">
          <div className="h-28 skeleton-shimmer border border-line" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-28 skeleton-shimmer border border-line" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="bg-ivory min-h-[70vh] flex items-center justify-center py-16 px-4">
        <div className="max-w-md w-full bg-paper border border-line p-8 sm:p-10 text-center space-y-5">
          <div className="w-12 h-12 mx-auto bg-ivory border border-line flex items-center justify-center">
            <UserIcon className="w-5 h-5 text-teak" aria-hidden="true" />
          </div>
          <h1 className="font-display text-3xl text-ink">Patron Account</h1>
          <p className="text-sm text-mute leading-relaxed">
            Sign in or create an account to view your orders, saved wishlist, and active bag.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={() => openAuthModal('login')}
              className="flex-1 btn-dark py-3 text-xs uppercase tracking-[0.14em]"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => openAuthModal('register')}
              className="flex-1 btn-line py-3 text-xs uppercase tracking-[0.14em]"
            >
              Create Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-ivory min-h-[75vh]">
      <section className="relative overflow-hidden border-b border-line bg-gradient-to-br from-ink via-espresso to-ink text-paper">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(201,161,92,0.18),transparent_60%)]"
          aria-hidden="true"
        />
        <div className="relative wrap py-12 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            {user.picture ? (
              <img
                src={user.picture}
                alt={user.name}
                referrerPolicy="no-referrer"
                className="w-16 h-16 object-cover border border-brass/50"
              />
            ) : (
              <div className="w-16 h-16 bg-ivory/10 border border-brass/50 flex items-center justify-center font-display text-2xl text-brass">
                {(user.name || 'P').charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <p className="eyebrow text-brass mb-1">
                {user.provider === 'google' ? 'Google Verified Patron' : 'Patron Account'}
              </p>
              <h1 className="font-display text-3xl sm:text-4xl text-paper">{user.name}</h1>
              <p className="text-sm text-paper/75">{user.email}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-2 px-5 py-2.5 border border-paper/30 text-xs uppercase tracking-[0.14em] text-paper hover:bg-paper hover:text-ink transition-colors self-start sm:self-auto"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </section>

      <section className="wrap py-12 space-y-10">
        {/* KPI Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="p-5 bg-paper border border-line space-y-2">
            <div className="flex items-center justify-between text-xs uppercase tracking-[0.14em] text-mute">
              <span>Orders Placed</span>
              <Package className="w-4 h-4 text-teak" />
            </div>
            <p className="font-display text-3xl text-ink tabular-price">{orders.length}</p>
          </div>

          <div className="p-5 bg-paper border border-line space-y-2">
            <div className="flex items-center justify-between text-xs uppercase tracking-[0.14em] text-mute">
              <span>Total Spent</span>
              <IndianRupee className="w-4 h-4 text-teak" />
            </div>
            <p className="font-display text-3xl text-ink tabular-price">{formatINR(totalSpent)}</p>
          </div>

          <Link
            to="/wishlist"
            className="p-5 bg-paper border border-line hover:border-teak transition-colors space-y-2 block"
          >
            <div className="flex items-center justify-between text-xs uppercase tracking-[0.14em] text-mute">
              <span>Saved Wishlist</span>
              <Heart className="w-4 h-4 text-teak" />
            </div>
            <p className="font-display text-3xl text-ink tabular-price">{wishlist.length}</p>
          </Link>

          <Link
            to="/cart"
            className="p-5 bg-paper border border-line hover:border-teak transition-colors space-y-2 block"
          >
            <div className="flex items-center justify-between text-xs uppercase tracking-[0.14em] text-mute">
              <span>Items in Bag</span>
              <ShoppingBag className="w-4 h-4 text-teak" />
            </div>
            <p className="font-display text-3xl text-ink tabular-price">{totalCount}</p>
          </Link>
        </div>

        {/* Orders History */}
        <div className="bg-paper border border-line">
          <div className="p-6 border-b border-line flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="eyebrow text-teak">Order History</p>
              <h2 className="font-display text-2xl text-ink">Your Recent Commissions &amp; Orders</h2>
            </div>
            <Link
              to="/track-order"
              className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] font-semibold text-teak hover:text-ink"
            >
              <span>Track an Order</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {orders.length === 0 ? (
            <div className="p-10 text-center space-y-4">
              <p className="text-sm text-mute">You haven&apos;t placed any orders yet.</p>
              <Link to="/furniture" className="btn-dark text-xs uppercase tracking-[0.14em]">
                Explore Furniture Catalogue
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-line">
              {orders.map((ord) => {
                const currentStep = Math.min(5, Math.max(1, Number(ord.trackingStep) || (ord.paymentStatus === 'delivered' ? 5 : 1)));
                return (
                  <div key={ord.orderId} className="p-6 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-3">
                          <span className="font-semibold text-sm text-ink">{ord.orderId}</span>
                          <span className="px-2.5 py-0.5 bg-ivory border border-line text-[10px] uppercase tracking-wider text-teak">
                            {ord.paymentStatus || 'paid'}
                          </span>
                        </div>
                        <p className="text-xs text-mute">
                          {ord.items?.map((i) => `${i.name} × ${i.quantity}`).join(', ')}
                        </p>
                        {ord.createdAt && (
                          <p className="text-[11px] text-mute">{formatDate(ord.createdAt)}</p>
                        )}
                      </div>
                      <div className="text-left sm:text-right">
                        <p className="text-base font-semibold text-ink tabular-price">
                          {formatINR(ord.total)}
                        </p>
                        <p className="text-[11px] uppercase tracking-wider text-mute">
                          {ord.paymentMethod || 'Razorpay'}
                        </p>
                      </div>
                    </div>

                    {/* Live 5-Step Product Tracking */}
                    <div className="pt-3 border-t border-line/70 space-y-2.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-ink">
                          Production &amp; Delivery Progress
                        </span>
                        <span className="font-semibold text-teak">
                          {currentStep} of {ORDER_STEPS.length} steps completed
                        </span>
                      </div>
                      <div className="grid grid-cols-5 gap-1.5">
                        {ORDER_STEPS.map((label, idx) => {
                          const stepNum = idx + 1;
                          const done = stepNum <= currentStep;
                          return (
                            <div key={label} className="space-y-1.5">
                              <div
                                className={`h-1.5 w-full transition-colors ${
                                  done ? 'bg-teak' : 'bg-linen'
                                }`}
                              />
                              <p
                                className={`text-[10px] leading-tight ${
                                  done ? 'text-ink font-medium' : 'text-mute'
                                }`}
                              >
                                {stepNum}. {label}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
        {/* Booked Consultations & Appointments */}
        <div className="bg-paper border border-line">
          <div className="p-6 border-b border-line flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="eyebrow text-teak">Design Consultations</p>
              <h2 className="font-display text-2xl text-ink">Booked Appointments &amp; Progress</h2>
            </div>
            <Link
              to="/contact#enquiry"
              className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] font-semibold text-teak hover:text-ink"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Book New Consultation</span>
            </Link>
          </div>

          {appointments.length === 0 ? (
            <div className="p-10 text-center space-y-4">
              <p className="text-sm text-mute">
                No consultation appointments found for <strong>{user.email}</strong>.
              </p>
              <Link to="/contact#enquiry" className="btn-line text-xs uppercase tracking-[0.14em]">
                Book a Studio Consultation
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-line">
              {appointments.map((enq) => {
                const idx = APPOINTMENT_STEPS.findIndex((s) => s.key === enq.status);
                const currentStep = idx >= 0 ? idx + 1 : 1;
                return (
                  <div key={enq._id} className="p-6 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-3">
                          <span className="font-semibold text-sm text-ink">
                            {enq.interest || 'Design Consultation'}
                          </span>
                          <span className="px-2.5 py-0.5 bg-ivory border border-line text-[10px] uppercase tracking-wider text-teak">
                            {enq.status || 'new'}
                          </span>
                        </div>
                        <p className="text-xs text-mute">
                          Studio: {enq.preferredStudio || 'Bengaluru Flagship'}
                          {enq.preferredDate ? ` · Preferred Date: ${enq.preferredDate}` : ''}
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-teak">
                        {currentStep} of {APPOINTMENT_STEPS.length} steps completed
                      </span>
                    </div>

                    <div className="grid grid-cols-4 gap-1.5">
                      {APPOINTMENT_STEPS.map((st, sIdx) => {
                        const done = sIdx + 1 <= currentStep;
                        return (
                          <div key={st.key} className="space-y-1.5">
                            <div
                              className={`h-1.5 w-full transition-colors ${
                                done ? 'bg-teak' : 'bg-linen'
                              }`}
                            />
                            <p
                              className={`text-[10px] leading-tight ${
                                done ? 'text-ink font-medium' : 'text-mute'
                              }`}
                            >
                              {sIdx + 1}. {st.label}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
