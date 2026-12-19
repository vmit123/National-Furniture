import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api } from '../services/api';
import {
  CreditCard,
  Smartphone,
  Building2,
  Banknote,
  ShieldCheck,
  CheckCircle2,
  Lock,
  ArrowLeft,
  Download,
  X,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatINR } from '../utils/formatters';

const PAYMENT_METHODS = [
  { id: 'upi', label: 'UPI / QR (GPay, PhonePe, Paytm)', icon: Smartphone },
  { id: 'card', label: 'Credit / Debit Card (0% EMI Available)', icon: CreditCard },
  { id: 'netbanking', label: 'NetBanking (All Major Indian Banks)', icon: Building2 },
  { id: 'cod', label: 'Pay on White-Glove Delivery / Studio', icon: Banknote },
];

function downloadPdfReceipt(order) {
  const rows = order.items
    .map(
      (i) => `
      <tr>
        <td style="padding:10px 8px;border-bottom:1px solid #e5dfd3;">${i.name}<br><small style="color:#6b645a;">Finish: ${i.finish}</small></td>
        <td style="padding:10px 8px;border-bottom:1px solid #e5dfd3;text-align:center;">${i.quantity}</td>
        <td style="padding:10px 8px;border-bottom:1px solid #e5dfd3;text-align:right;">₹${Number(i.price * i.quantity).toLocaleString('en-IN')}</td>
      </tr>`
    )
    .join('');

  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Receipt ${order.orderId} - National Furniture & Interiors</title>
  <style>
    body { font-family: 'Segoe UI', Arial, sans-serif; color: #26231F; padding: 40px; max-width: 760px; margin: 0 auto; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #8B5E3C; padding-bottom: 18px; margin-bottom: 24px; }
    .brand { font-size: 22px; font-weight: 700; color: #26231F; }
    .sub { font-size: 12px; color: #6B645A; margin-top: 4px; }
    .meta { background: #F7F3EA; padding: 16px; border: 1px solid #DDD4C3; margin-bottom: 24px; font-size: 13px; line-height: 1.7; }
    table { width: 100%; border-collapse: collapse; font-size: 14px; }
    th { text-align: left; padding: 10px 8px; border-bottom: 2px solid #26231F; font-size: 12px; text-transform: uppercase; letter-spacing: 0.08em; }
    .totals { margin-top: 20px; text-align: right; font-size: 14px; line-height: 1.8; }
    .grand { font-size: 18px; font-weight: 700; border-top: 1px solid #26231F; padding-top: 8px; margin-top: 8px; }
    .footer { margin-top: 36px; padding-top: 16px; border-top: 1px solid #DDD4C3; font-size: 11px; color: #6B645A; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">National Furniture &amp; Interiors</div>
      <div class="sub">HSR Layout Experience Studio · #1315, 24th Main Road, Opposite to Purva Fairmont Apartment, Sector-2, HSR Layout, Bangalore-560102 · +91 96636 28302</div>
    </div>
    <div style="text-align:right;">
      <div style="font-size:12px;text-transform:uppercase;letter-spacing:0.12em;color:#8B5E3C;font-weight:700;">Payment Receipt</div>
      <div style="font-size:13px;margin-top:4px;">${new Date(order.createdAt).toLocaleString('en-IN')}</div>
    </div>
  </div>

  <div class="meta">
    <div><strong>Order Reference:</strong> ${order.orderId}</div>
    <div><strong>Razorpay Payment ID:</strong> ${order.paymentId}</div>
    <div><strong>Payment Mode:</strong> ${order.paymentMethod.toUpperCase()} (Demo Gateway)</div>
    <div><strong>Patron:</strong> ${order.customer.fullName} · ${order.customer.phone}${order.customer.email ? ` · ${order.customer.email}` : ''}</div>
    <div><strong>Delivery Address:</strong> ${order.customer.address}, ${order.customer.city} – ${order.customer.pincode}</div>
  </div>

  <table>
    <thead>
      <tr>
        <th>Item</th>
        <th style="text-align:center;">Qty</th>
        <th style="text-align:right;">Amount</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>

  <div class="totals">
    <div>Subtotal: ₹${Number(order.subtotal).toLocaleString('en-IN')}</div>
    ${order.discount > 0 ? `<div>Privilege Discount: -₹${Number(order.discount).toLocaleString('en-IN')}</div>` : ''}
    <div>White-Glove Delivery: Complimentary</div>
    <div class="grand">Total Paid: ₹${Number(order.total).toLocaleString('en-IN')}</div>
  </div>

  <div class="footer">
    10-Year Structural Teak Warranty · This is a computer-generated demo payment receipt from National Furniture &amp; Interiors.
  </div>
  <script>window.onload = function() { window.print(); };</script>
</body>
</html>`;

  const win = window.open('', '_blank', 'width=840,height=900');
  if (win) {
    win.document.open();
    win.document.write(html);
    win.document.close();
  }
}

export default function Checkout() {
  const { items, subtotal, clearCart } = useCart();
  const { state } = useLocation();
  const discount = state?.discount || 0;
  const total = Math.max(0, subtotal - discount);

  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    address: '',
    city: 'Bengaluru',
    pincode: '',
    upiId: '',
  });
  const [razorpayOpen, setRazorpayOpen] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');

  const finalizeOrder = async () => {
    setProcessing(true);
    await new Promise((r) => setTimeout(r, 800));
    const orderId = `NFI-${Date.now().toString().slice(-6)}`;
    const paymentId =
      paymentMethod === 'cod'
        ? `COD-${Date.now().toString().slice(-6)}`
        : `rzp_demo_${Math.random().toString(36).slice(2, 10)}`;

    const snapshot = {
      orderId,
      paymentId,
      customer: { ...form },
      paymentMethod,
      paymentStatus: paymentMethod === 'cod' ? 'pending' : 'paid',
      items: [...items],
      subtotal,
      discount,
      total,
      createdAt: new Date().toISOString(),
    };
    try {
      await api.createOrder(snapshot);
    } catch {
      // Fallback to localStorage below if offline
    }
    try {
      const prevOrders = JSON.parse(localStorage.getItem('nfi_orders_history') || '[]');
      localStorage.setItem('nfi_orders_history', JSON.stringify([snapshot, ...prevOrders]));
    } catch { }
    setOrder(snapshot);
    clearCart();
    setRazorpayOpen(false);
    setProcessing(false);
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.phone.trim() || !form.address.trim() || !form.pincode.trim()) {
      setError('Please fill in all required delivery fields.');
      return;
    }
    setError('');
    if (paymentMethod === 'cod') {
      await finalizeOrder();
      return;
    }

    if (typeof window !== 'undefined' && window.Razorpay) {
      try {
        const rzpOrder = await api.createRazorpayOrder({ items });
        if (rzpOrder?.id && rzpOrder?.key_id) {
          const snapshot = {
            orderId: rzpOrder.id,
            customer: { ...form },
            paymentMethod,
            items: [...items],
            subtotal: rzpOrder.subtotal ?? subtotal,
            discount: rzpOrder.discount ?? discount,
            total: rzpOrder.total ?? total,
            createdAt: new Date().toISOString(),
          };
          const options = {
            key: rzpOrder.key_id,
            amount: rzpOrder.amount,
            currency: rzpOrder.currency || 'INR',
            name: 'National Furniture & Interiors',
            description: 'Bespoke Furniture Order',
            order_id: rzpOrder.id,
            prefill: {
              name: form.fullName,
              email: form.email || '',
              contact: form.phone,
            },
            theme: { color: '#7c5c3e' },
            handler: async (response) => {
              try {
                const verify = await api.verifyRazorpayPayment({
                  ...response,
                  orderSnapshot: snapshot,
                });
                if (verify?.success) {
                  const paidOrder = {
                    ...snapshot,
                    paymentId: response.razorpay_payment_id,
                    paymentStatus: 'paid',
                  };
                  setOrder(paidOrder);
                  clearCart();
                } else {
                  setError('Payment verification failed. Please contact support.');
                }
              } catch (err) {
                setError(err.message || 'Payment verification failed.');
              }
            },
          };
          const rzp = new window.Razorpay(options);
          rzp.on('payment.failed', (resp) => {
            setError(`Payment failed: ${resp?.error?.description || 'Please try again.'}`);
          });
          rzp.open();
          return;
        }
      } catch {
        // If Razorpay keys are not yet configured on server, fall back to demo modal
      }
    }

    setRazorpayOpen(true);
  };

  if (order) {
    return (
      <div className="wrap py-16 lg:py-20">
        <div className="max-w-2xl mx-auto bg-paper border border-line p-8 sm:p-10 space-y-6">
          <div className="flex items-center gap-3 text-sage">
            <CheckCircle2 className="w-8 h-8 shrink-0" />
            <div>
              <p className="eyebrow text-teak">Order Confirmed</p>
              <h1 className="font-display text-3xl text-ink">Thank You, {order.customer.fullName}</h1>
            </div>
          </div>

          <div className="p-4 bg-ivory border border-line text-sm space-y-1">
            <p>
              <span className="text-mute">Order Reference:</span>{' '}
              <strong className="text-ink">{order.orderId}</strong>
            </p>
            <p>
              <span className="text-mute">Razorpay Payment ID:</span>{' '}
              <strong className="text-ink">{order.paymentId}</strong>
            </p>
            <p>
              <span className="text-mute">Payment Mode:</span>{' '}
              <strong className="text-ink uppercase">{order.paymentMethod}</strong> (Payment is successfull)
            </p>
            <p>
              <span className="text-mute">Delivery Address:</span> {order.customer.address},{' '}
              {order.customer.city} – {order.customer.pincode}
            </p>
          </div>

          <div className="space-y-2 border-t border-line pt-4 text-sm">
            {order.items.map((i) => (
              <div key={i.key} className="flex justify-between">
                <span>
                  {i.name} × {i.quantity}
                </span>
                <span className="font-medium tabular-price">{formatINR(i.price * i.quantity)}</span>
              </div>
            ))}
            <div className="flex justify-between pt-3 border-t border-line text-base font-semibold">
              <span>Total</span>
              <span className="tabular-price">{formatINR(order.total)}</span>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => downloadPdfReceipt(order)}
              className="btn-dark"
            >
              <Download className="w-4 h-4" />
              <span>Download PDF Receipt</span>
            </button>
            <Link to="/furniture" className="btn-line">
              Continue Exploring
            </Link>
            <Link to="/" className="btn-line">
              Return Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="wrap py-20 text-center space-y-4">
        <h1 className="font-display text-3xl text-ink">No items in bag for checkout</h1>
        <Link to="/furniture" className="btn-dark">
          Browse Furniture
        </Link>
      </div>
    );
  }

  const inputClass =
    'w-full bg-ivory border border-line px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-teak';

  return (
    <div className="bg-ivory py-12 lg:py-16">
      <div className="wrap">
        <Link
          to="/cart"
          className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-mute hover:text-ink mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Bag</span>
        </Link>

        <h1 className="font-display heading-section text-ink mb-8">
          Secure Checkout &amp; Razorpay Demo Gateway
        </h1>

        <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 space-y-8">
            <section className="bg-paper border border-line p-6 sm:p-8 space-y-4">
              <h2 className="font-display text-2xl text-ink pb-3 border-b border-line">
                1. Delivery &amp; Contact Details
              </h2>

              {error && (
                <p className="p-3 bg-red-50 border border-red-200 text-xs text-red-800">{error}</p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-mute mb-1">
                    Full Name *
                  </label>
                  <input
                    required
                    className={inputClass}
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-mute mb-1">
                    Phone Number *
                  </label>
                  <input
                    required
                    type="tel"
                    className={inputClass}
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-mute mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  className={inputClass}
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-mute mb-1">
                  Street Address / Apartment *
                </label>
                <textarea
                  required
                  rows={2}
                  className={inputClass}
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-mute mb-1">
                    City *
                  </label>
                  <input
                    required
                    className={inputClass}
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-mute mb-1">
                    PIN Code *
                  </label>
                  <input
                    required
                    className={inputClass}
                    value={form.pincode}
                    onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                  />
                </div>
              </div>
            </section>

            <section className="bg-paper border border-line p-6 sm:p-8 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-line">
                <h2 className="font-display text-2xl text-ink">2. Payment Method</h2>
                <span className="inline-flex items-center gap-1 text-xs text-sage">
                  <Lock className="w-3.5 h-3.5" />
                  <span>Razorpay Demo Mode</span>
                </span>
              </div>

              <div className="space-y-2.5">
                {PAYMENT_METHODS.map((m) => {
                  const Icon = m.icon;
                  const active = paymentMethod === m.id;
                  return (
                    <label
                      key={m.id}
                      className={`flex items-center gap-3 p-4 border cursor-pointer transition-colors ${active ? 'border-teak bg-ivory' : 'border-line hover:border-ink/40'
                        }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={active}
                        onChange={() => setPaymentMethod(m.id)}
                        className="accent-teak"
                      />
                      <Icon className="w-4 h-4 text-teak shrink-0" />
                      <span className="text-sm font-medium text-ink">{m.label}</span>
                    </label>
                  );
                })}
              </div>

              {paymentMethod === 'upi' && (
                <div className="pt-2">
                  <label className="block text-xs uppercase tracking-wider text-mute mb-1">
                    UPI ID (Optional for Demo)
                  </label>
                  <input
                    placeholder="yourname@okaxis"
                    className={inputClass}
                    value={form.upiId}
                    onChange={(e) => setForm({ ...form, upiId: e.target.value })}
                  />
                </div>
              )}
            </section>
          </div>

          <aside className="lg:col-span-5 bg-paper border border-line p-6 sm:p-8 space-y-5">
            <h2 className="font-display text-2xl text-ink pb-3 border-b border-line">
              Order Summary ({items.length})
            </h2>

            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.key} className="flex justify-between gap-3 text-sm">
                  <div>
                    <p className="font-medium text-ink">{item.name}</p>
                    <p className="text-xs text-mute">
                      {item.finish} · Qty {item.quantity}
                    </p>
                  </div>
                  <span className="font-medium tabular-price shrink-0">
                    {formatINR(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-line space-y-2 text-sm">
              <div className="flex justify-between text-stone">
                <span>Subtotal</span>
                <span className="tabular-price">{formatINR(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-sage">
                  <span>Discount</span>
                  <span className="tabular-price">-{formatINR(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-stone">
                <span>White-Glove Installation</span>
                <span className="text-sage">Free</span>
              </div>
              <div className="flex justify-between pt-3 border-t border-line text-lg font-semibold text-ink">
                <span>Total Payable</span>
                <span className="tabular-price">{formatINR(total)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={processing}
              className="w-full btn-dark py-4 text-sm"
            >
              {processing ? 'Processing...' : `Pay ${formatINR(total)} with Razorpay`}
            </button>

            <p className="text-[11px] text-mute flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-teak shrink-0 mt-0.5" />
              <span>
                Demo Razorpay gateway UI. Connect live Razorpay keys in production to process real
                payments.
              </span>
            </p>
          </aside>
        </form>
      </div>

      {/* Demo Razorpay Modal */}
      {razorpayOpen && (
        <div
          className="fixed inset-0 z-50 bg-ink/70 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Razorpay Demo Payment Gateway"
        >
          <div className="bg-paper border border-line max-w-md w-full overflow-hidden shadow-2xl">
            <div className="bg-[#0B1F3A] text-white p-5 flex items-center justify-between">
              <div>
                <p className="text-[11px] uppercase tracking-[0.16em] text-blue-200">
                  Razorpay Trusted Business · Demo
                </p>
                <p className="font-semibold text-base mt-0.5">National Furniture &amp; Interiors</p>
              </div>
              <button
                type="button"
                onClick={() => setRazorpayOpen(false)}
                aria-label="Close Razorpay modal"
                className="p-1.5 text-white/80 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div className="flex items-baseline justify-between pb-4 border-b border-line">
                <span className="text-xs uppercase tracking-wider text-mute">Amount Payable</span>
                <span className="text-2xl font-bold text-ink tabular-price">{formatINR(total)}</span>
              </div>

              <div className="p-3.5 bg-ivory border border-line text-xs space-y-1">
                <p>
                  <span className="text-mute">Selected Method:</span>{' '}
                  <strong className="uppercase text-ink">{paymentMethod}</strong>
                </p>
                <p>
                  <span className="text-mute">Customer:</span> {form.fullName} ({form.phone})
                </p>
              </div>

              <button
                type="button"
                disabled={processing}
                onClick={finalizeOrder}
                className="w-full py-3.5 bg-[#0B1F3A] text-white text-sm font-semibold hover:bg-[#14335D] disabled:opacity-60 transition-colors"
              >
                {processing ? 'Authorizing Demo Payment...' : `Authorize & Pay ${formatINR(total)}`}
              </button>

              <button
                type="button"
                onClick={() => setRazorpayOpen(false)}
                className="w-full py-2 text-xs text-mute hover:text-ink"
              >
                Cancel Payment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
