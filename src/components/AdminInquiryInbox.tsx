import { useEffect, useMemo, useState } from 'react';
import { Mail, MessageCircle, Phone, Plus, RefreshCw, Users } from 'lucide-react';
import { BookingInquiry, BookingInquiryStatus, listBookingInquiries, seedDemoBookingInquiry, updateBookingInquiryStatus } from '../services/bookingInquiryService';
import { ADMIN_STORE_CHANGED_EVENT } from '../services/adminStore';

const statusLabels: BookingInquiryStatus[] = ['new', 'contacted', 'quoted', 'confirmed', 'cancelled'];

function statusClass(status: BookingInquiryStatus) {
  if (status === 'new') return 'border-gold/30 bg-gold/15 text-gold';
  if (status === 'confirmed') return 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200';
  if (status === 'cancelled') return 'border-red-400/30 bg-red-500/10 text-red-200';
  return 'border-white/10 bg-white/5 text-white/60';
}

export default function AdminInquiryInbox() {
  const [items, setItems] = useState<BookingInquiry[]>([]);
  const [activeStatus, setActiveStatus] = useState<BookingInquiryStatus | 'all'>('all');
  const [searchRef, setSearchRef] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadInquiries = async () => {
    setIsLoading(true);
    try {
      const inquiries = await listBookingInquiries();
      setItems(inquiries);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadInquiries();
    const refresh = () => { void loadInquiries(); };
    window.addEventListener(ADMIN_STORE_CHANGED_EVENT, refresh);
    return () => window.removeEventListener(ADMIN_STORE_CHANGED_EVENT, refresh);
  }, []);

  const filteredItems = useMemo(() => {
    const q = searchRef.trim().toLowerCase();
    return items.filter((item) => {
      if (activeStatus !== 'all' && item.status !== activeStatus) return false;
      if (!q) return true;
      return (
        (item.referenceNumber || '').toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.customerName.toLowerCase().includes(q) ||
        (item.itemTitle || '').toLowerCase().includes(q)
      );
    });
  }, [activeStatus, items, searchRef]);

  const counts = useMemo(() => {
    return statusLabels.reduce<Record<BookingInquiryStatus, number>>((acc, status) => {
      acc[status] = items.filter((item) => item.status === status).length;
      return acc;
    }, { new: 0, contacted: 0, quoted: 0, confirmed: 0, cancelled: 0 });
  }, [items]);

  const changeStatus = async (id: string, status: BookingInquiryStatus) => {
    setUpdatingId(id);
    try {
      await updateBookingInquiryStatus(id, status);
      await loadInquiries();
    } finally {
      setUpdatingId(null);
    }
  };

  const addDemoInquiry = async () => {
    setIsLoading(true);
    try {
      await seedDemoBookingInquiry();
      await loadInquiries();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="luxury-card mt-6 rounded-[2rem] p-5 xl:col-span-2">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="cinzel text-[10px] uppercase tracking-[0.3em] text-gold">CRM Inbox</p>
          <h2 className="serif-heading mt-2 text-2xl font-bold text-white">Booking Inquiries</h2>
          <p className="mt-2 text-sm text-white/50">View customer leads from WhatsApp, AI concierge, packages, hotels, and vehicle rental forms.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={addDemoInquiry} className="flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-4 py-2 text-xs font-semibold text-gold hover:bg-gold/20">
            <Plus size={14} /> Demo Inquiry
          </button>
          <button onClick={() => { void loadInquiries(); }} className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-white/70 hover:border-gold/30">
            <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} /> Refresh
          </button>
        </div>
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-6">
        <button onClick={() => setActiveStatus('all')} className={`rounded-2xl border px-3 py-3 text-left text-xs ${activeStatus === 'all' ? 'border-gold/30 bg-gold/15 text-gold' : 'border-white/10 bg-white/5 text-white/55'}`}>
          <span className="block text-lg font-bold text-white">{items.length}</span>
          All
        </button>
        {statusLabels.map((status) => (
          <button key={status} onClick={() => setActiveStatus(status)} className={`rounded-2xl border px-3 py-3 text-left text-xs capitalize ${activeStatus === status ? 'border-gold/30 bg-gold/15 text-gold' : 'border-white/10 bg-white/5 text-white/55'}`}>
            <span className="block text-lg font-bold text-white">{counts[status]}</span>
            {status}
          </button>
        ))}
      </div>

      <div className="mt-4">
        <input
          value={searchRef}
          onChange={(e) => setSearchRef(e.target.value)}
          placeholder="Search by reference (CRT-...), guest, or item..."
          className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder:text-white/40 focus:border-gold/40 focus:outline-none"
        />
      </div>

      <div className="mt-5 space-y-3">
        {!isLoading && filteredItems.length === 0 && (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-5 text-sm text-white/50">
            No inquiries yet. Use Demo Inquiry to test the CRM inbox, or connect booking forms later.
          </div>
        )}

        {filteredItems.map((item) => (
          <div key={item.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold text-white">{item.customerName || 'Guest Inquiry'}</h3>
                  {item.referenceNumber && <span className="rounded-full border border-gold/40 bg-black/30 px-2 py-1 font-mono text-[10px] tracking-wide text-gold">{item.referenceNumber}</span>}
                  <span className={`rounded-full border px-2 py-1 text-[10px] uppercase tracking-widest ${statusClass(item.status)}`}>{item.status}</span>
                  <span className="rounded-full border border-white/10 bg-black/20 px-2 py-1 text-[10px] uppercase tracking-widest text-white/40">{item.source}</span>
                </div>
                <p className="mt-2 text-xs text-white/45">{item.itemTitle || 'General tourism inquiry'} · {new Date(item.updatedAt).toLocaleString()}</p>
              </div>
              {item.guestCount && (
                <span className="flex items-center gap-1 rounded-full bg-white/5 px-3 py-1 text-xs text-white/50"><Users size={13} /> {item.guestCount} guests</span>
              )}
            </div>

            <p className="mt-3 text-sm leading-6 text-white/70">{item.message}</p>

            <div className="mt-4 flex flex-wrap gap-2 text-xs text-white/55">
              {item.phone && <a href={`tel:${item.phone}`} className="flex items-center gap-2 rounded-full border border-white/10 px-3 py-2 hover:border-gold/30"><Phone size={13} /> {item.phone}</a>}
              {item.phone && <a href={`https://wa.me/${item.phone.replace(/\D/g, '')}`} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-full border border-white/10 px-3 py-2 hover:border-gold/30"><MessageCircle size={13} /> WhatsApp</a>}
              {item.email && <a href={`mailto:${item.email}`} className="flex items-center gap-2 rounded-full border border-white/10 px-3 py-2 hover:border-gold/30"><Mail size={13} /> {item.email}</a>}
              {item.preferredDate && <span className="rounded-full border border-white/10 px-3 py-2">Travel date: {item.preferredDate}</span>}
              {item.budget && <span className="rounded-full border border-white/10 px-3 py-2">Budget: {item.budget}</span>}
            </div>

            <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-4">
              {statusLabels.map((status) => (
                <button
                  key={status}
                  disabled={item.status === status || updatingId === item.id}
                  onClick={() => { void changeStatus(item.id, status); }}
                  className={`rounded-full border px-3 py-2 text-[10px] font-semibold uppercase tracking-widest disabled:cursor-not-allowed disabled:opacity-40 ${item.status === status ? statusClass(status) : 'border-white/10 bg-black/20 text-white/45 hover:border-gold/30 hover:text-gold'}`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
