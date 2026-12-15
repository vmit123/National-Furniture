import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, AlertCircle, Loader2, ArrowRight, MessageCircle } from 'lucide-react';
import { api } from '../services/api';

const consultationSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name (at least 2 characters).'),
  phone: z
    .string()
    .trim()
    .min(7, 'Please enter a valid contact number.')
    .regex(/^[+\d\s()-]{7,25}$/, 'Please enter a valid phone number.'),
  email: z
    .union([z.string().trim().email('Please enter a valid email address.'), z.literal('')])
    .optional(),
  interest: z.string().min(1, 'Please select what you are interested in.'),
  projectType: z.string().optional(),
  budget: z.string().optional(),
  timeline: z.string().optional(),
  preferredStudio: z.string().optional(),
  preferredDate: z.string().optional(),
  message: z.string().max(1500, 'Notes should stay under 1500 characters.').optional(),
  consent: z.literal(true, {
    errorMap: () => ({ message: 'Please confirm WhatsApp, SMS, and email update consent.' }),
  }),
});

export default function ConsultationForm({
  sourcePage = '/',
  defaultInterest = '',
  defaultStudio = '',
  compact = false,
}) {
  const [submitState, setSubmitState] = useState({
    status: 'idle',
    message: '',
    phone: '',
    whatsappUrl: '',
    smsUrl: '',
  });

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(consultationSchema),
    defaultValues: {
      fullName: '',
      phone: '',
      email: '',
      interest: defaultInterest || '',
      projectType: '',
      budget: '',
      timeline: '',
      preferredStudio: defaultStudio || '',
      preferredDate: '',
      message: '',
      consent: false,
    },
  });

  useEffect(() => {
    if (defaultStudio) {
      setValue('preferredStudio', defaultStudio);
    }
  }, [defaultStudio, setValue]);

  useEffect(() => {
    if (defaultInterest) {
      setValue('interest', defaultInterest);
    }
  }, [defaultInterest, setValue]);

  const onSubmit = async (values) => {
    setSubmitState({ status: 'idle', message: '', phone: '', whatsappUrl: '', smsUrl: '' });
    try {
      const res = await api.submitEnquiry({
        ...values,
        sourcePage,
      });
      const digits = values.phone.replace(/\D/g, '');
      const waPhone = digits.length === 10 ? `91${digits}` : digits;
      const confirmText = `Hello ${values.fullName}, thank you for booking your complimentary 3D Design Consultation with National Furniture & Interiors (${values.preferredStudio || 'HSR Layout Studio'}). Focus: ${values.interest}${values.preferredDate ? ` · Date: ${values.preferredDate}` : ''}. Our studio team will connect with you shortly.`;
      setSubmitState({
        status: 'success',
        message:
          res.message ||
          'Thank you. Your consultation enquiry has been recorded for our studio team.',
        phone: values.phone,
        whatsappUrl: `https://wa.me/${waPhone}?text=${encodeURIComponent(confirmText)}`,
        smsUrl: `sms:${values.phone}?body=${encodeURIComponent(confirmText)}`,
      });
      reset({
        fullName: '',
        phone: '',
        email: '',
        interest: defaultInterest || '',
        projectType: '',
        budget: '',
        timeline: '',
        preferredStudio: defaultStudio || '',
        preferredDate: '',
        message: '',
        consent: false,
      });
    } catch (err) {
      setSubmitState({
        status: 'error',
        message: err.message || 'Could not submit your enquiry right now. Please try again.',
      });
    }
  };

  const inputClass =
    'w-full rounded-lg bg-ivory/70 border border-hairline px-3.5 py-2.5 text-sm text-charcoal placeholder:text-muted/70 focus:outline-none focus:bg-alabaster focus:border-teak transition-colors';
  const labelClass = 'block text-xs uppercase tracking-[0.14em] text-stone font-medium mb-1.5';

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {submitState.status === 'success' && (
        <div
          role="status"
          className="p-4 rounded-xl border border-sage/40 bg-sage/10 text-charcoal space-y-3 text-sm"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-sage shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-semibold">
                Enquiry Received {submitState.phone ? `· Confirmation for ${submitState.phone}` : ''}
              </p>
              <p className="text-stone mt-0.5">{submitState.message}</p>
            </div>
          </div>
          {submitState.whatsappUrl && (
            <div className="flex flex-wrap gap-2 pl-8">
              <a
                href={submitState.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-charcoal text-ivory text-xs uppercase tracking-wider hover:bg-teak transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5 text-brass" />
                <span>Send Confirmation to {submitState.phone} (WhatsApp)</span>
              </a>
              <a
                href={submitState.smsUrl}
                className="inline-flex items-center gap-1.5 px-4 py-2 border border-charcoal/40 text-charcoal text-xs uppercase tracking-wider hover:bg-ivory transition-colors"
              >
                <span>Send SMS</span>
              </a>
            </div>
          )}
        </div>
      )}

      {submitState.status === 'error' && (
        <div
          role="alert"
          className="p-4 border border-red-700/30 bg-red-50 text-red-900 flex items-start gap-3 text-sm"
        >
          <AlertCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
          <p>{submitState.message}</p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor={`fullName-${sourcePage}`} className={labelClass}>
            Full Name <span className="text-teak">*</span>
          </label>
          <input
            id={`fullName-${sourcePage}`}
            type="text"
            placeholder="Your full name"
            className={inputClass}
            {...register('fullName')}
          />
          {errors.fullName && (
            <p className="mt-1 text-xs text-red-700">{errors.fullName.message}</p>
          )}
        </div>

        <div>
          <label htmlFor={`phone-${sourcePage}`} className={labelClass}>
            Phone Number <span className="text-teak">*</span>
          </label>
          <input
            id={`phone-${sourcePage}`}
            type="tel"
            placeholder="Your phone number"
            className={inputClass}
            {...register('phone')}
          />
          {errors.phone && (
            <p className="mt-1 text-xs text-red-700">{errors.phone.message}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor={`email-${sourcePage}`} className={labelClass}>
            Email Address <span className="text-muted lowercase tracking-normal">(optional)</span>
          </label>
          <input
            id={`email-${sourcePage}`}
            type="email"
            placeholder="you@example.com"
            className={inputClass}
            {...register('email')}
          />
          {errors.email && (
            <p className="mt-1 text-xs text-red-700">{errors.email.message}</p>
          )}
        </div>

        <div>
          <label htmlFor={`interest-${sourcePage}`} className={labelClass}>
            Interested In <span className="text-teak">*</span>
          </label>
          <select id={`interest-${sourcePage}`} className={inputClass} {...register('interest')}>
            <option value="">Select a focus area</option>
            <option value="Turnkey Full-Home Interiors">Turnkey Full-Home Interiors</option>
            <option value="Bespoke Living & Sofas">Bespoke Living &amp; Sofas</option>
            <option value="Solid Teak Dining Suite">Solid Teak Dining Suite</option>
            <option value="Bedroom & Wardrobe Joinery">Bedroom &amp; Wardrobe Joinery</option>
            <option value="Executive Study & Office">Executive Study &amp; Office</option>
            <option value="Custom Dimension Piece">Custom Dimension Piece</option>
          </select>
          {errors.interest && (
            <p className="mt-1 text-xs text-red-700">{errors.interest.message}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label htmlFor={`projectType-${sourcePage}`} className={labelClass}>
            Project Type
          </label>
          <select id={`projectType-${sourcePage}`} className={inputClass} {...register('projectType')}>
            <option value="">Select property type</option>
            <option value="Independent Villa">Independent Villa</option>
            <option value="Luxury Apartment / Penthouse">Luxury Apartment / Penthouse</option>
            <option value="Single Room / Signature Pieces">Single Room / Signature Pieces</option>
            <option value="Commercial / Executive Studio">Commercial / Executive Studio</option>
          </select>
        </div>

        <div>
          <label htmlFor={`budget-${sourcePage}`} className={labelClass}>
            Approximate Budget
          </label>
          <select id={`budget-${sourcePage}`} className={inputClass} {...register('budget')}>
            <option value="">Select indicative range</option>
            <option value="₹1.5L – ₹4L">₹1.5L – ₹4L</option>
            <option value="₹4L – ₹10L">₹4L – ₹10L</option>
            <option value="₹10L – ₹25L">₹10L – ₹25L</option>
            <option value="₹25L+ Turnkey Architecture">₹25L+ Turnkey Architecture</option>
          </select>
        </div>

        <div>
          <label htmlFor={`timeline-${sourcePage}`} className={labelClass}>
            Timeline
          </label>
          <select id={`timeline-${sourcePage}`} className={inputClass} {...register('timeline')}>
            <option value="">Select timeline</option>
            <option value="Immediate (Within 30 Days)">Immediate (Within 30 Days)</option>
            <option value="1 – 3 Months">1 – 3 Months</option>
            <option value="3 – 6 Months">3 – 6 Months</option>
            <option value="Exploring & Planning">Exploring &amp; Planning</option>
          </select>
        </div>
      </div>

      {!compact && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor={`studio-${sourcePage}`} className={labelClass}>
              Preferred Experience Studio
            </label>
            <select id={`studio-${sourcePage}`} className={inputClass} {...register('preferredStudio')}>
              <option value="">Any Bengaluru / Hyderabad Studio</option>
              <option value="Indiranagar">Indiranagar Flagship</option>
              <option value="Whitefield">Whitefield Studio</option>
              <option value="HSR Layout">HSR Layout Atelier</option>
              <option value="Hyderabad Jubilee Hills">Hyderabad Jubilee Hills</option>
              <option value="Virtual 3D Video Walkthrough">Virtual 3D Video Walkthrough</option>
            </select>
          </div>

          <div>
            <label htmlFor={`date-${sourcePage}`} className={labelClass}>
              Preferred Date &amp; Slot
            </label>
            <input
              id={`date-${sourcePage}`}
              type="date"
              className={inputClass}
              {...register('preferredDate')}
            />
          </div>
        </div>
      )}

      <div>
        <label htmlFor={`message-${sourcePage}`} className={labelClass}>
          Dimensions, Floorplan or Notes <span className="text-muted lowercase tracking-normal">(optional)</span>
        </label>
        <textarea
          id={`message-${sourcePage}`}
          rows={compact ? 2 : 3}
          placeholder="Share room dimensions, preferred timber finish, or specific pieces..."
          className={inputClass}
          {...register('message')}
        />
      </div>

      <div className="pt-1">
        <label className="flex items-start gap-2.5 text-xs text-stone cursor-pointer select-none">
          <input
            type="checkbox"
            className="mt-0.5 h-4 w-4 accent-teak border-hairline"
            {...register('consent')}
          />
          <span>
            I consent to receive consultation scheduling and project updates via WhatsApp, SMS, and
            email from National Furniture &amp; Interiors in accordance with the{' '}
            <a href="/privacy" className="underline underline-offset-2 text-charcoal hover:text-teak">
              Privacy &amp; DPDP Policy
            </a>
            .
          </span>
        </label>
        {errors.consent && (
          <p className="mt-1 text-xs text-red-700">{errors.consent.message}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-full bg-charcoal text-ivory text-[11px] uppercase tracking-[0.18em] font-medium hover:bg-teak-dark disabled:opacity-60 shadow-sm transition-all"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            <span>Submitting Request...</span>
          </>
        ) : (
          <>
            <span>Book Complimentary 3D Design Consultation</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </>
        )}
      </button>
    </form>
  );
}
