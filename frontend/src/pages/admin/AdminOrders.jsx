import { useEffect, useMemo, useState } from 'react';
import { IndianRupee, Receipt, CheckCircle2, Clock } from 'lucide-react';
import { formatDate, formatINR } from '../../utils/formatters';
import { api } from '../../services/api';

const STATUS_OPTIONS = ['paid', 'pending', 'delivered', 'refunded'];
const TRACKING_STEPS = [
  { step: 1, label: '1. Order Confirmed' },
  { step: 2, label: '2. Timber & Craftsmanship' },
  { step: 3, label: '3. Quality Inspection' },
  { step: 4, label: '4. Out for Delivery' },
  { step: 5, label: '5. Delivered' },
];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    let active = true;
    api.adminGetOrders()
      .then((res) => {
        if (active && res?.data?.orders) {
          setOrders(res.data.orders);
        }
      })
      .catch(() => {
        try {
          if (active) {
            setOrders(JSON.parse(localStorage.getItem('nfi_orders_history') || '[]'));
          }
        } catch {
          if (active) setOrders([]);
        }
      });
    const handleTrackingStepChange = async (orderId, nextStep) => {
    const stepNum = Number(nextStep);
    const updated = orders.map((o) =>
      o.orderId === orderId ? { ...o, trackingStep: stepNum } : o
    );
    setOrders(updated);
    try {
      localStorage.setItem('nfi_orders_history', JSON.stringify(updated));
    } catch {}
    try {
      await api.adminUpdateOrderStatus(orderId, { trackingStep: stepNum });
    } catch {}
  };

  return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    const totalRevenue = orders
      .filter((o) => o.paymentStatus !== 'refunded')
      .reduce((sum, o) => sum + (Number(o.total) || 0), 0);
    const paidCount = orders.filter((o) => o.paymentStatus === 'paid' || o.paymentStatus === 'delivered').length;
    const pendingCount = orders.filter((o) => o.paymentStatus === 'pending').length;
    const avgOrder = orders.length ? Math.round(totalRevenue / orders.length) : 0;
    return { totalRevenue, paidCount, pendingCount, avgOrder };
  }, [orders]);

  const handleStatusChange = async (orderId, nextStatus) => {
    const updated = orders.map((o) =>
      o.orderId === orderId ? { ...o, paymentStatus: nextStatus } : o
    );
    setOrders(updated);
    try {
      await api.adminUpdateOrderStatus(orderId, { paymentStatus: nextStatus });
    } catch {}
    try {
      localStorage.setItem('nfi_orders_history', JSON.stringify(updated));
    } catch {}
  };

  const handleTrackingStepChange = async (orderId, nextStep) => {
    const stepNum = Number(nextStep);
    const updated = orders.map((o) =>
      o.orderId === orderId ? { ...o, trackingStep: stepNum } : o
    );
    setOrders(updated);
    try {
      localStorage.setItem('nfi_orders_history', JSON.stringify(updated));
    } catch {}
    try {
      await api.adminUpdateOrderStatus(orderId, { trackingStep: stepNum });
    } catch {}
  };

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="pb-5 border-b border-hairline">
        <p className="eyebrow text-teak">Financials &amp; Transactions</p>
        <h2 className="font-editorial text-3xl sm:text-4xl text-charcoal">
          Revenue &amp; Payment History
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="p-5 bg-alabaster border border-hairline space-y-2">
          <div className="flex items-center justify-between text-xs uppercase tracking-[0.14em] text-stone">
            <span>Total Revenue</span>
            <IndianRupee className="w-4 h-4 text-teak" />
          </div>
          <p className="font-editorial text-3xl text-charcoal tabular-price">
            {formatINR(stats.totalRevenue)}
          </p>
        </div>

        <div className="p-5 bg-alabaster border border-hairline space-y-2">
          <div className="flex items-center justify-between text-xs uppercase tracking-[0.14em] text-stone">
            <span>Total Orders</span>
            <Receipt className="w-4 h-4 text-teak" />
          </div>
          <p className="font-editorial text-3xl text-charcoal tabular-price">{orders.length}</p>
        </div>

        <div className="p-5 bg-alabaster border border-hairline space-y-2">
          <div className="flex items-center justify-between text-xs uppercase tracking-[0.14em] text-stone">
            <span>Paid / Delivered</span>
            <CheckCircle2 className="w-4 h-4 text-sage" />
          </div>
          <p className="font-editorial text-3xl text-charcoal tabular-price">{stats.paidCount}</p>
        </div>

        <div className="p-5 bg-alabaster border border-hairline space-y-2">
          <div className="flex items-center justify-between text-xs uppercase tracking-[0.14em] text-stone">
            <span>Avg. Order Value</span>
            <Clock className="w-4 h-4 text-teak" />
          </div>
          <p className="font-editorial text-3xl text-charcoal tabular-price">
            {formatINR(stats.avgOrder)}
          </p>
        </div>
      </div>

      <div className="bg-alabaster border border-hairline overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-hairline bg-linen/50 text-xs uppercase tracking-[0.12em] text-muted">
            <tr>
              <th className="p-4">Order &amp; Payment ID</th>
              <th className="p-4">Patron</th>
              <th className="p-4">Items</th>
              <th className="p-4">Method</th>
              <th className="p-4">Amount</th>
              <th className="p-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline">
            {orders.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-stone">
                  No payments recorded yet. Orders placed via Checkout will appear here.
                </td>
              </tr>
            ) : (
              orders.map((ord) => (
                <tr key={ord.orderId} className="align-top">
                  <td className="p-4">
                    <p className="font-semibold text-charcoal">{ord.orderId}</p>
                    <p className="text-xs text-muted">{ord.paymentId}</p>
                    <p className="text-[11px] text-muted mt-0.5">{formatDate(ord.createdAt)}</p>
                  </td>
                  <td className="p-4">
                    <p className="font-medium text-charcoal">{ord.customer?.fullName}</p>
                    <p className="text-xs text-stone">{ord.customer?.phone}</p>
                    <p className="text-xs text-muted">{ord.customer?.city}</p>
                  </td>
                  <td className="p-4 text-xs text-stone">
                    {(ord.items || []).map((i) => (
                      <p key={i.key}>
                        {i.name} × {i.quantity}
                      </p>
                    ))}
                  </td>
                  <td className="p-4 text-xs uppercase tracking-wider text-charcoal">
                    {ord.paymentMethod}
                  </td>
                  <td className="p-4 font-semibold text-charcoal tabular-price">
                    {formatINR(ord.total)}
                  </td>
                  <td className="p-4 space-y-2">
                    <select
                      aria-label={`Payment status for ${ord.orderId}`}
                      value={ord.paymentStatus || 'paid'}
                      onChange={(e) => handleStatusChange(ord.orderId, e.target.value)}
                      className="w-full bg-ivory border border-hairline px-2.5 py-1.5 text-xs uppercase tracking-wider"
                    >
                      {STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label={`Tracking stage for ${ord.orderId}`}
                      value={ord.trackingStep || 1}
                      onChange={(e) => handleTrackingStepChange(ord.orderId, e.target.value)}
                      className="w-full bg-ivory border border-hairline px-2.5 py-1.5 text-xs text-charcoal"
                    >
                      {TRACKING_STEPS.map((t) => (
                        <option key={t.step} value={t.step}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
