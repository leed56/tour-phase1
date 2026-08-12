import { useEffect, useState } from 'react';
import { submitBookingInquiry, BookingInquirySource } from '../services/bookingInquiryService';
import {
  buildWhatsAppUrl,
  defaultBookingSettings,
  getBookingSettings,
  type BookingSettings,
} from '../services/bookingSettingsService';

interface Props {
  itemId?: string;
  itemTitle?: string;
  source?: BookingInquirySource;
  onClose: () => void;
  onSubmitted?: (message: string) => void;
}

export default function BookingInquiryForm({ itemId, itemTitle, source = 'general', onClose, onSubmitted }: Props) {
  const [settings, setSettings] = useState<BookingSettings>(defaultBookingSettings);
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [guestCount, setGuestCount] = useState('2');
  const [budget, setBudget] = useState('');
  const [message, setMessage] = useState(itemTitle ? `I am interested in ${itemTitle}. Please send details.` : 'I am interested in a premium Sri Lanka trip.');
  const [status, setStatus] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let mounted = true;
    getBookingSettings().then((loadedSettings) => {
      if (mounted) setSettings(loadedSettings);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const submit = async () => {
    if (!customerName.trim() || !phone.trim()) {
      setStatus('Name and phone are required.');
      return;
    }

    setIsSubmitting(true);
    setStatus('Sending inquiry...');
    try {
      await submitBookingInquiry({
        customerName,
        phone,
        email: email || undefined,
        preferredDate: preferredDate || undefined,
        guestCount: Number(guestCount) || undefined,
        budget: budget || undefined,
        message,
        source,
        itemId,
        itemTitle,
      });
      const success = settings.autoReply;
      setStatus(success);
      onSubmitted?.(success);
      setTimeout(onClose, 900);
    } catch (error) {
      console.error('Booking inquiry failed', error);
      setStatus(error instanceof Error ? error.message : 'Failed to send inquiry.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const openWhatsApp = () => {
    const details = [
      `Name: ${customerName || 'Guest'}`,
      `Phone: ${phone || 'Not added'}`,
      email ? `Email: ${email}` : '',
      preferredDate ? `Preferred date: ${preferredDate}` : '',
      guestCount ? `Guests: ${guestCount}` : '',
      budget ? `Budget: ${budget}` : '',
      itemTitle ? `Item: ${itemTitle}` : '',
      `Message: ${message}`,
    ].filter(Boolean).join('\n');
    window.open(buildWhatsAppUrl(settings.whatsappNumber, details), '_blank');
  };

  return (
    <div className="absolute inset-0 z-[80] flex items-end bg-black/70 backdrop-blur-sm">
      <div className="max-h-[88%] w-full overflow-y-auto rounded-t-[2rem] border border-gold/20 bg-bg-deep p-6 shadow-2xl">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <p className="cinzel text-[10px] uppercase tracking-[0.3em] text-gold">Booking Inquiry</p>
            <h2 className="serif-heading mt-2 text-3xl font-bold text-white">Request a quote</h2>
            {itemTitle && <p className="mt-2 text-sm text-white/50">{itemTitle}</p>}
            <p className="mt-3 text-sm leading-6 text-white/55">{settings.inquiryIntro}</p>
          </div>
          <button onClick={onClose} className="rounded-full border border-white/10 px-4 py-2 text-sm text-white/70">Close</button>
        </div>

        <div className="grid gap-3">
          <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Your name" className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none" />
          <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="WhatsApp / phone" className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none" />
          <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email optional" className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none" />
          <div className="grid grid-cols-2 gap-3">
            <input value={preferredDate} onChange={(e) => setPreferredDate(e.target.value)} type="date" className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none" />
            <input value={guestCount} onChange={(e) => setGuestCount(e.target.value)} placeholder="Guests" inputMode="numeric" className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none" />
          </div>
          <input value={budget} onChange={(e) => setBudget(e.target.value)} placeholder="Budget optional" className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none" />
          <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={4} placeholder="Tell us what you need" className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none" />
        </div>

        {status && <p className="mt-4 rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-xs text-gold">{status}</p>}
        <div className="mt-4 space-y-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-xs leading-5 text-white/55">
          <p>{settings.depositRules}</p>
          <p>{settings.termsNotice}</p>
        </div>

        <button disabled={isSubmitting} onClick={submit} className="gold-shimmer mt-5 w-full rounded-2xl py-4 font-bold text-black disabled:opacity-50">
          {isSubmitting ? 'Sending...' : 'Send inquiry'}
        </button>
        {settings.whatsappEnabled && (
          <button onClick={openWhatsApp} className="mt-3 w-full rounded-2xl border border-green-400/30 bg-green-500/10 py-4 font-bold text-green-200">
            Continue on WhatsApp
          </button>
        )}
      </div>
    </div>
  );
}
