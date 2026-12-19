import { MapPin, Phone, Clock, ExternalLink, Mail } from 'lucide-react';
import ConsultationForm from '../components/ConsultationForm';
import EditorialImage from '../components/EditorialImage';

const STUDIOS = [
  {
    name: 'HSR Layout Experience Studio',
    city: 'Bengaluru',
    address: '#1315, 24th Main Road, Opposite to Purva Fairmont Apartment, Sector-2, HSR Layout, Bangalore-560102',
    phone: '+91 96636 28302',
    hours: 'Mon–Sun 10:00 AM – 8:30 PM',
    mapUrl: 'https://maps.google.com/?q=1315+24th+Main+Road+Opposite+to+Purva+Fairmont+Apartment+Sector-2+HSR+Layout+Bangalore+560102',
  }
];

export default function Contact() {
  return (
    <div className="bg-ivory">
      <section className="relative overflow-hidden border-b border-hairline bg-ink text-paper">
        <div className="pointer-events-none absolute inset-0">
          <EditorialImage
            src="/studio-bg.jpg"
            alt="Experience Studio courtyard surroundings"
            eager
            fetchPriority="high"
            sizes="100vw"
          />
        </div>
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/75 via-black/55 to-black/35"
          aria-hidden="true"
        />
        <div className="relative max-w-editorial mx-auto px-4 sm:px-6 lg:px-10 py-14 lg:py-20">
          <p className="eyebrow text-brass mb-2">Experience Studios &amp; Atelier Desk</p>
          <h1 className="font-editorial heading-hero font-normal text-paper max-w-3xl drop-shadow-sm">
            Visit Our Studios or Request Custom Dimensions
          </h1>
          <p className="mt-4 text-base text-paper/85 max-w-2xl leading-relaxed drop-shadow-sm">
            Walk through room vignettes, inspect seasoned teak &amp; linen swatches in person, or
            share your architectural floorplan with our Bengaluru and Hyderabad teams.
          </p>
        </div>
      </section>

      <section className="max-w-editorial mx-auto px-4 sm:px-6 lg:px-10 py-14 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Studios list */}
          <div className="lg:col-span-5 space-y-5">
            {STUDIOS.map((studio) => (
              <div key={studio.name} className="p-6 rounded-2xl bg-alabaster border border-hairline shadow-[0_4px_20px_-8px_rgba(20,19,17,0.06)] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="eyebrow text-teak">{studio.city}</span>
                  <a
                    href={studio.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-stone hover:text-charcoal"
                  >
                    <span>Map</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                </div>
                <h2 className="font-editorial text-2xl text-charcoal">{studio.name}</h2>
                <div className="space-y-2 text-xs text-stone">
                  <p className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-teak shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{studio.address}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-teak shrink-0" aria-hidden="true" />
                    <span>{studio.phone}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-teak shrink-0" aria-hidden="true" />
                    <span>{studio.hours}</span>
                  </p>
                </div>
              </div>
            ))}

            <div className="p-5 rounded-2xl bg-linen/70 border border-hairline text-xs text-stone flex items-start gap-3">
              <Mail className="w-4 h-4 text-teak shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-semibold text-charcoal">Studio Desk Email</p>
                <p className="mt-0.5">nationalfurniture07@gmail.com · www.nationalfurnitureindia.co.in</p>
              </div>
            </div>
          </div>

          {/* Enquiry Form */}
          <div id="enquiry" className="lg:col-span-7 rounded-2xl bg-alabaster border border-hairline shadow-[0_8px_28px_-12px_rgba(20,19,17,0.08)] p-6 sm:p-10 scroll-mt-24">
            <div className="space-y-2 mb-6 pb-6 border-b border-hairline">
              <p className="eyebrow text-teak">Direct Studio Enquiry</p>
              <h2 className="font-editorial text-3xl sm:text-4xl text-charcoal">
                Share Your Requirements
              </h2>
              <p className="text-sm text-stone">
                Book a private studio appointment or request bespoke dimension pricing.
              </p>
            </div>

            <ConsultationForm sourcePage="/contact" />
          </div>
        </div>
      </section>
    </div>
  );
}
