import { useMemo, useState } from 'react';
import { ExternalLink, Link, Pencil, RotateCcw, Trash2 } from 'lucide-react';
import { affiliateLinks, type AffiliateLink } from '../data/travelBusinessData';
import { getLocalAffiliateLinks, saveLocalAffiliateLinks } from '../services/affiliateLinksService';

const affiliateTypes: AffiliateLink['type'][] = ['hotel', 'tour', 'vehicle', 'insurance'];

function emptyAffiliate(): AffiliateLink {
  return {
    id: `affiliate-${Date.now()}`,
    partner: '',
    label: '',
    url: '',
    type: 'hotel',
  };
}

export default function AdminAffiliateManager() {
  const [items, setItems] = useState<AffiliateLink[]>(() => getLocalAffiliateLinks());
  const [draft, setDraft] = useState<AffiliateLink>(() => emptyAffiliate());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return items;
    return items.filter((item) =>
      item.partner.toLowerCase().includes(query) ||
      item.label.toLowerCase().includes(query) ||
      item.type.toLowerCase().includes(query) ||
      item.url.toLowerCase().includes(query)
    );
  }, [items, searchQuery]);

  const saveItems = (nextItems: AffiliateLink[]) => {
    setItems(nextItems);
    saveLocalAffiliateLinks(nextItems);
  };

  const resetDraft = () => {
    setDraft(emptyAffiliate());
    setEditingId(null);
  };

  const submitAffiliate = () => {
    const partner = draft.partner.trim();
    const label = draft.label.trim();
    const url = draft.url.trim();
    if (!partner || !label || !url) return;

    const nextAffiliate: AffiliateLink = {
      ...draft,
      id: editingId || draft.id || `affiliate-${Date.now()}`,
      partner,
      label,
      url,
    };

    if (editingId) {
      saveItems(items.map((item) => (item.id === editingId ? nextAffiliate : item)));
    } else {
      saveItems([nextAffiliate, ...items]);
    }
    resetDraft();
  };

  const beginEdit = (item: AffiliateLink) => {
    setEditingId(item.id);
    setDraft(item);
  };

  const deleteAffiliate = (id: string) => {
    const item = items.find((entry) => entry.id === id);
    if (!window.confirm(`Delete affiliate link "${item?.label || id}"?`)) return;
    saveItems(items.filter((entry) => entry.id !== id));
    if (editingId === id) resetDraft();
  };

  const restoreDefaults = () => {
    if (!window.confirm('Restore default affiliate links? Current local edits will be replaced.')) return;
    saveItems(affiliateLinks);
    resetDraft();
  };

  return (
    <div className="luxury-card rounded-[2rem] p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-gold/15 text-gold">
            <Link size={18} />
          </div>
          <h2 className="serif-heading text-2xl font-bold text-white">Affiliate Link Manager</h2>
          <p className="mt-2 text-sm leading-6 text-white/50">Manage Booking.com, partner hotel, vehicle, tour, and insurance URLs used by public booking flows.</p>
        </div>
        <button onClick={restoreDefaults} className="flex items-center gap-2 rounded-2xl border border-white/10 px-4 py-2 text-xs font-semibold text-white/60 hover:border-gold/30 hover:text-gold">
          <RotateCcw size={14} /> Defaults
        </button>
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-2">
        <input value={draft.partner} onChange={(e) => setDraft({ ...draft, partner: e.target.value })} placeholder="Partner name" className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 font-sans text-sm text-white placeholder-white/30 focus:border-gold focus:outline-none" />
        <select value={draft.type} onChange={(e) => setDraft({ ...draft, type: e.target.value as AffiliateLink['type'] })} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 font-sans text-sm text-white focus:border-gold focus:outline-none">
          {affiliateTypes.map((type) => <option key={type} value={type} className="bg-bg-deep">{type}</option>)}
        </select>
        <input value={draft.label} onChange={(e) => setDraft({ ...draft, label: e.target.value })} placeholder="Button label" className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 font-sans text-sm text-white placeholder-white/30 focus:border-gold focus:outline-none md:col-span-2" />
        <input value={draft.url} onChange={(e) => setDraft({ ...draft, url: e.target.value })} placeholder="https://partner.example/booking?aid=..." className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 font-sans text-sm text-white placeholder-white/30 focus:border-gold focus:outline-none md:col-span-2" />
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        <button onClick={submitAffiliate} className="gold-shimmer rounded-2xl px-5 py-3 font-sans font-bold text-black">{editingId ? 'Update Link' : 'Add Link'}</button>
        {editingId && <button onClick={resetDraft} className="rounded-2xl border border-white/10 px-5 py-3 font-sans text-sm font-semibold text-white/70">Cancel</button>}
      </div>

      <div className="mt-6 border-t border-white/10 pt-5">
        <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search affiliate links..." className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 font-sans text-sm text-white placeholder-white/30 focus:border-gold focus:outline-none" />
      </div>

      <div className="mt-4 space-y-3 font-sans">
        {filteredItems.length === 0 ? (
          <p className="py-8 text-center text-sm text-white/40">No affiliate links found.</p>
        ) : (
          filteredItems.map((item) => {
            const needsAffiliateId = item.url.includes('YOUR_AFFILIATE_ID');
            return (
              <div key={item.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-white">{item.label}</p>
                      <span className="rounded-full border border-gold/25 bg-gold/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-gold">{item.type}</span>
                      {needsAffiliateId && <span className="rounded-full border border-red-400/30 bg-red-500/10 px-2 py-0.5 text-[10px] font-semibold text-red-200">Needs ID</span>}
                    </div>
                    <p className="mt-1 text-xs text-white/50">{item.partner}</p>
                    <p className="mt-2 break-all text-xs leading-5 text-white/40">{item.url}</p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <a href={item.url} target="_blank" rel="noreferrer" className="rounded-xl border border-white/10 px-3 py-2 text-xs text-white/60 hover:border-gold/30 hover:text-gold">
                      <ExternalLink size={14} />
                    </a>
                    <button onClick={() => beginEdit(item)} className="rounded-xl border border-gold/30 px-3 py-2 text-xs text-gold"><Pencil size={14} /></button>
                    <button onClick={() => deleteAffiliate(item.id)} className="rounded-xl border border-red-400/30 px-3 py-2 text-xs text-red-300"><Trash2 size={14} /></button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
