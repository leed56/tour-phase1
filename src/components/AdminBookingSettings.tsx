import { useEffect, useState } from 'react';
import { MessageCircle, RotateCcw, Save } from 'lucide-react';
import { defaultBookingSettings, getBookingSettings, getLocalBookingSettings, saveBookingSettings, type BookingSettings } from '../services/bookingSettingsService';

export default function AdminBookingSettings() {
  const [settings, setSettings] = useState<BookingSettings>(() => getLocalBookingSettings());
  const [status, setStatus] = useState('');

  useEffect(() => {
    let mounted = true;
    getBookingSettings()
      .then((loadedSettings) => {
        if (mounted) setSettings(loadedSettings);
      })
      .catch((error) => {
        console.warn('Booking settings load failed', error);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const updateField = <K extends keyof BookingSettings>(key: K, value: BookingSettings[K]) => {
    setSettings((current) => ({ ...current, [key]: value }));
  };

  const saveSettings = async () => {
    try {
      const mode = await saveBookingSettings(settings);
      setStatus(mode === 'firebase' ? 'Booking settings saved locally and to Firebase.' : 'Booking settings saved locally.');
    } catch (error) {
      console.error('Booking settings save failed', error);
      setStatus('Local save worked, but Firebase save failed. Check rules/auth.');
    }
  };

  const restoreDefaults = async () => {
    if (!window.confirm('Restore default booking settings? Current local edits will be replaced.')) return;
    setSettings(defaultBookingSettings);
    try {
      const mode = await saveBookingSettings(defaultBookingSettings);
      setStatus(mode === 'firebase' ? 'Default booking settings restored and synced to Firebase.' : 'Default booking settings restored locally.');
    } catch (error) {
      console.error('Default booking settings save failed', error);
      setStatus('Defaults restored locally, but Firebase sync failed.');
    }
  };

  return (
    <div className="luxury-card rounded-[2rem] p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-gold/15 text-gold">
            <MessageCircle size={18} />
          </div>
          <h2 className="serif-heading text-2xl font-bold text-white">Booking Settings</h2>
          <p className="mt-2 text-sm leading-6 text-white/50">Set WhatsApp routing, support email, inquiry form copy, deposits, and customer auto-reply text.</p>
        </div>
        <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-white/10 px-4 py-2 font-sans text-xs font-semibold text-white/70">
          <input
            type="checkbox"
            checked={settings.whatsappEnabled}
            onChange={(e) => updateField('whatsappEnabled', e.target.checked)}
            className="h-4 w-4 accent-[#f4b744]"
          />
          WhatsApp enabled
        </label>
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-2">
        <label className="font-sans text-xs font-semibold uppercase tracking-widest text-white/45">
          WhatsApp Number
          <input value={settings.whatsappNumber} onChange={(e) => updateField('whatsappNumber', e.target.value)} placeholder="94770000000" className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 font-sans text-sm normal-case tracking-normal text-white placeholder-white/30 focus:border-gold focus:outline-none" />
        </label>
        <label className="font-sans text-xs font-semibold uppercase tracking-widest text-white/45">
          Contact Email
          <input value={settings.contactEmail} onChange={(e) => updateField('contactEmail', e.target.value)} placeholder="concierge@example.com" className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 font-sans text-sm normal-case tracking-normal text-white placeholder-white/30 focus:border-gold focus:outline-none" />
        </label>
      </div>

      <div className="mt-4 grid gap-3">
        <label className="font-sans text-xs font-semibold uppercase tracking-widest text-white/45">
          Inquiry Form Intro
          <textarea value={settings.inquiryIntro} onChange={(e) => updateField('inquiryIntro', e.target.value)} rows={3} className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 font-sans text-sm normal-case leading-6 tracking-normal text-white placeholder-white/30 focus:border-gold focus:outline-none" />
        </label>
        <label className="font-sans text-xs font-semibold uppercase tracking-widest text-white/45">
          Deposit Rules
          <textarea value={settings.depositRules} onChange={(e) => updateField('depositRules', e.target.value)} rows={3} className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 font-sans text-sm normal-case leading-6 tracking-normal text-white placeholder-white/30 focus:border-gold focus:outline-none" />
        </label>
        <label className="font-sans text-xs font-semibold uppercase tracking-widest text-white/45">
          Auto Reply
          <textarea value={settings.autoReply} onChange={(e) => updateField('autoReply', e.target.value)} rows={3} className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 font-sans text-sm normal-case leading-6 tracking-normal text-white placeholder-white/30 focus:border-gold focus:outline-none" />
        </label>
        <label className="font-sans text-xs font-semibold uppercase tracking-widest text-white/45">
          Terms Notice
          <textarea value={settings.termsNotice} onChange={(e) => updateField('termsNotice', e.target.value)} rows={3} className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 font-sans text-sm normal-case leading-6 tracking-normal text-white placeholder-white/30 focus:border-gold focus:outline-none" />
        </label>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button onClick={saveSettings} className="gold-shimmer flex items-center gap-2 rounded-2xl px-5 py-3 font-sans font-bold text-black">
          <Save size={16} /> Save Settings
        </button>
        <button onClick={restoreDefaults} className="flex items-center gap-2 rounded-2xl border border-white/10 px-5 py-3 font-sans text-sm font-semibold text-white/70 hover:border-gold/30 hover:text-gold">
          <RotateCcw size={15} /> Restore Defaults
        </button>
        {status && <p className="text-xs font-semibold text-gold">{status}</p>}
      </div>
    </div>
  );
}
