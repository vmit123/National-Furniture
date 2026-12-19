import { useEffect } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { X, ArrowUpRight, Phone, MapPin } from 'lucide-react';

export default function MobileMenu({ open, onClose, items }) {
  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Mobile navigation">
      <div className="fixed inset-0 bg-charcoal/50 backdrop-blur-sm" onClick={onClose} />

      <div className="fixed inset-y-0 right-0 w-full max-w-sm bg-ivory border-l border-hairline flex flex-col justify-between p-6 overflow-y-auto">
        <div>
          <div className="flex items-center justify-between pb-5 border-b border-hairline">
            <div>
              <p className="font-editorial text-xl font-semibold text-charcoal">NFI Store</p>
              <p className="text-[10px] uppercase tracking-[0.2em] text-muted">
                Bengaluru &amp; Hyderabad
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg border border-hairline text-charcoal hover:border-charcoal"
              aria-label="Close navigation menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="mt-6 flex flex-col divide-y divide-hairline" aria-label="Mobile Navigation">
            {items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) =>
                  `py-4 flex items-center justify-between text-base tracking-wide ${
                    isActive ? 'text-teak font-semibold' : 'text-charcoal'
                  }`
                }
              >
                <span>{item.label}</span>
                <ArrowUpRight className="w-4 h-4 text-muted" aria-hidden="true" />
              </NavLink>
            ))}
          </nav>

          <div className="mt-6">
            <Link
              to="/design-services#consultation"
              onClick={onClose}
              className="block w-full text-center px-5 py-3.5 rounded-full bg-charcoal text-ivory text-xs uppercase tracking-[0.16em] font-medium hover:bg-teak-dark transition-colors"
            >
              Book Design Consultation
            </Link>
          </div>
        </div>

        <div className="pt-8 mt-8 border-t border-hairline space-y-3 text-xs text-stone">
          <div className="flex items-start gap-2.5">
            <MapPin className="w-4 h-4 text-teak shrink-0 mt-0.5" aria-hidden="true" />
            <span>#1315, 24th Main Road, Opposite to Purva Fairmont Apartment, Sector-2, HSR Layout, Bangalore-560102</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Phone className="w-4 h-4 text-teak shrink-0" aria-hidden="true" />
            <a href="tel:+919663628302" className="hover:text-charcoal">
              +91 96636 28302 (Mon–Sun 10:00 AM – 8:30 PM)
            </a>
          </div>
          <div className="pt-2">
            <Link
              to="/admin/login"
              onClick={onClose}
              className="text-muted underline underline-offset-4 hover:text-charcoal"
            >
              Atelier Admin Portal
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
