import { Link } from 'react-router-dom';
import { MapPin, Phone, Clock, ExternalLink, ShieldCheck } from 'lucide-react';

const BESPOKE_LINKS = [
  { label: 'Living & Modular Sofas', to: '/furniture?category=sofas-seating' },
  { label: 'Sculptural Dining Tables', to: '/furniture?category=dining-tables' },
  { label: 'Teakwood Bedroom Suites', to: '/furniture?category=beds-bedroom' },
  { label: 'Executive Study & Desks', to: '/furniture?category=study-office' },
  { label: 'Curated Lookbooks', to: '/collections' },
  { label: 'Completed Projects', to: '/design-services' },
];

const PATRON_CARE_LINKS = [
  { label: 'Book 3D Design Audit', to: '/design-services#consultation' },
  { label: 'Our Heritage', to: '/our-story' },
  { label: 'Flagship Experience Studio', to: '/contact' },
  { label: 'Custom Dimension Enquiries', to: '/contact#enquiry' },
  { label: 'Track Your Order', to: '/track-order' },
  { label: 'Privacy & DPDP Compliance', to: '/privacy' },
  { label: 'Terms & Conditions', to: '/terms' },
  { label: 'Refund & Cancellation Policy', to: '/refund-policy' },
  { label: 'Shipping & Delivery', to: '/shipping-policy' },
  { label: 'Atelier Admin Login', to: '/admin/login' },
];

export default function Footer() {
  return (
    <footer className="bg-charcoal text-ivory border-t border-white/10">
      <div className="max-w-editorial mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <div className="flex items-center gap-3.5">
              <img
                src={`${import.meta.env.BASE_URL}logo.jpg`}
                alt="National Furniture & Interiors logo"
                className="w-12 h-12 rounded-xl object-cover border border-brass/40 shrink-0"
              />
              <div>
                <p className="eyebrow text-brass mb-1">Est. 1998 · Bengaluru &amp; Hyderabad</p>
                <h3 className="font-editorial text-2xl sm:text-3xl text-ivory font-normal">
                  National Furniture &amp; Interiors
                </h3>
              </div>
            </div>
            <p className="text-sm text-ivory/75 leading-relaxed max-w-sm">
              Where architectural heritage meets modern living. Bespoke kiln-dried teak furniture,
              curated European upholstery, and turnkey interior architecture crafted for enduring residences.
            </p>
            <div className="p-4 rounded-xl border border-white/15 bg-white/[0.03] flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-brass shrink-0 mt-0.5" aria-hidden="true" />
              <p className="text-xs text-ivory/80 leading-relaxed">
                10-Year Structural Warranty coverage on seasoned mortise-and-tenon teak joinery,
                subject to atelier commissioning terms.
              </p>
            </div>
          </div>

          {/* Bespoke Suites */}
          <div className="lg:col-span-3 space-y-4">
            <p className="eyebrow text-brass">Bespoke Suites</p>
            <ul className="space-y-2.5 text-sm">
              {BESPOKE_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    className="text-ivory/75 hover:text-ivory transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Patron Care */}
          <div className="lg:col-span-2 space-y-4">
            <p className="eyebrow text-brass">Patron Care</p>
            <ul className="space-y-2.5 text-sm">
              {PATRON_CARE_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    className="text-ivory/75 hover:text-ivory transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Flagship Studio Details */}
          <div className="lg:col-span-3 space-y-4">
            <p className="eyebrow text-brass">Experience Studio</p>
            <div className="space-y-3 text-sm text-ivory/80">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-brass shrink-0 mt-1" aria-hidden="true" />
                <p className="leading-relaxed">
                  #1315, 24th Main Road, Opposite to Purva Fairmont Apartment,
                  Sector-2, HSR Layout, Bangalore-560102
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-brass shrink-0" aria-hidden="true" />
                <a href="tel:+919663628302" className="hover:text-ivory transition-colors">
                  +91 96636 28302
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-brass shrink-0" aria-hidden="true" />
                <span>Mon–Sun 10:00 AM – 8:30 PM</span>
              </div>
              <a
                href="https://maps.google.com/?q=1315+24th+Main+Road+Opposite+to+Purva+Fairmont+Apartment+Sector-2+HSR+Layout+Bangalore+560102"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-brass hover:text-ivory transition-colors pt-1"
              >
                <span>Open Studio Map</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-14 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-ivory/60">
          <p>
            © {new Date().getFullYear()} National Furniture &amp; Interiors (Demo Showcase Build). All
            brand, studio, and catalogue entries are illustrative unless confirmed by the business.
          </p>
          <div className="flex items-center gap-5">
            <Link to="/privacy" className="hover:text-ivory transition-colors">
              Privacy &amp; DPDP
            </Link>
            <Link to="/contact" className="hover:text-ivory transition-colors">
              Enquiries
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
