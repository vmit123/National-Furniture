import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

export const DEFAULT_ANNOUNCEMENT =
  'Additional up to ₹10,000 off. Use code EXTRA10K · Limited-time deal—';
export const ANNOUNCEMENT_KEY = 'nfi_announcement_headline';

function AnnouncementItem({ text }) {
  return (
    <Link
      to="/furniture"
      className="inline-flex items-center gap-2 px-8 text-xs text-paper/95 hover:text-ivory transition-colors shrink-0 whitespace-nowrap"
    >
      <span>{text}</span>
      <span className="inline-flex items-center gap-1 font-medium text-paper underline underline-offset-4">
        <span>Shop now</span>
        <ArrowRight className="w-3 h-3" aria-hidden="true" />
      </span>
    </Link>
  );
}

export default function AnnouncementBar() {
  const [headline, setHeadline] = useState(() => {
    try {
      return localStorage.getItem(ANNOUNCEMENT_KEY) || DEFAULT_ANNOUNCEMENT;
    } catch {
      return DEFAULT_ANNOUNCEMENT;
    }
  });

  useEffect(() => {
    const sync = () => {
      try {
        setHeadline(localStorage.getItem(ANNOUNCEMENT_KEY) || DEFAULT_ANNOUNCEMENT);
      } catch {
        setHeadline(DEFAULT_ANNOUNCEMENT);
      }
    };
    window.addEventListener('nfi-announcement-updated', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('nfi-announcement-updated', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  return (
    <div className="bg-teak text-paper border-b border-teak-dark/30 overflow-hidden">
      <div className="py-2 flex">
        <motion.div
          className="flex w-max whitespace-nowrap will-change-transform"
          animate={{ x: ['0%', '-50%'] }}
          transition={{ repeat: Infinity, duration: 28, ease: 'linear' }}
        >
          {[0, 1].map((half) => (
            <div key={half} className="flex shrink-0">
              <AnnouncementItem text={headline} />
              <AnnouncementItem text={headline} />
              <AnnouncementItem text={headline} />
              <AnnouncementItem text={headline} />
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
