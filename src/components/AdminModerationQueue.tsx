import { useEffect, useState } from 'react';
import { collection, getDocs, limit, orderBy, query } from 'firebase/firestore';
import { AlertTriangle, CheckCircle2, EyeOff, RefreshCw, ShieldAlert, Trash2 } from 'lucide-react';
import { getFirebaseAuth, getFirebaseDb, hasFirebaseConfig } from '../services/firebase';
import { getAdminFunctionsEndpoint } from '../services/environment';

export type CrowdReportRow = {
  id: string;
  reporterUid: string;
  targetType: 'post' | 'comment' | 'user';
  targetId: string;
  reason: string;
  details: string;
  status: 'open' | 'reviewing' | 'resolved' | 'dismissed';
  createdAt?: unknown;
  moderationNote?: string;
};

const getModerateEndpoint = () => getAdminFunctionsEndpoint('moderateCrowdReport');

export default function AdminModerationQueue() {
  const [reports, setReports] = useState<CrowdReportRow[]>([]);
  const [filter, setFilter] = useState<'all' | 'open' | 'resolved' | 'dismissed'>('open');
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadReports = async () => {
    if (!hasFirebaseConfig()) {
      setStatusMessage('Firebase config missing — moderation queue requires a live admin session.');
      return;
    }
    const db = getFirebaseDb();
    if (!db) return;
    setLoading(true);
    setStatusMessage('');
    try {
      const q = query(collection(db, 'crowd_reports'), orderBy('createdAt', 'desc'), limit(50));
      const snap = await getDocs(q);
      const rows: CrowdReportRow[] = snap.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          id: d.id,
          reporterUid: String(data.reporterUid || ''),
          targetType: (data.targetType as CrowdReportRow['targetType']) || 'post',
          targetId: String(data.targetId || ''),
          reason: String(data.reason || 'other'),
          details: String(data.details || ''),
          status: (data.status as CrowdReportRow['status']) || 'open',
          createdAt: data.createdAt,
          moderationNote: typeof data.moderationNote === 'string' ? data.moderationNote : '',
        };
      });
      setReports(rows);
    } catch (error) {
      console.error('Moderation queue fetch failed', error);
      setStatusMessage('Could not load moderation reports. Ensure you are signed in with a verified admin claim.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadReports();
  }, []);

  const moderate = async (
    report: CrowdReportRow,
    reportStatus: 'resolved' | 'dismissed',
    postStatus?: 'hidden' | 'removed' | 'published',
  ) => {
    const auth = getFirebaseAuth();
    const token = await auth?.currentUser?.getIdToken().catch(() => null);
    if (!token) {
      setStatusMessage('Admin authentication token missing. Please sign in again.');
      return;
    }

    setBusyId(report.id);
    setStatusMessage('');
    try {
      const res = await fetch(getModerateEndpoint(), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          reportId: report.id,
          reportStatus,
          targetPostId: report.targetType === 'post' ? report.targetId : undefined,
          postStatus: report.targetType === 'post' ? postStatus : undefined,
          note: postStatus ? `Admin set post to ${postStatus}` : `Report ${reportStatus}`,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.ok) {
        setStatusMessage(json?.error || `Moderation failed (HTTP ${res.status})`);
        return;
      }
      setReports((prev) =>
        prev.map((row) => (row.id === report.id ? { ...row, status: reportStatus } : row)),
      );
      setStatusMessage(`Updated report ${report.id} → ${reportStatus}${postStatus ? ` (post: ${postStatus})` : ''}.`);
    } catch {
      setStatusMessage('Network error while contacting moderation endpoint.');
    } finally {
      setBusyId(null);
    }
  };

  const visible = reports.filter((r) => filter === 'all' || r.status === filter);

  return (
    <section className="luxury-card mt-6 rounded-[2rem] p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gold/15 text-gold">
            <ShieldAlert size={18} />
          </div>
          <div>
            <p className="cinzel text-[10px] uppercase tracking-[0.25em] text-gold">UGC Safety</p>
            <h2 className="serif-heading text-2xl font-bold text-white">Crowd moderation queue</h2>
          </div>
        </div>
        <button
          onClick={() => void loadReports()}
          disabled={loading}
          className="flex items-center gap-2 rounded-full border border-gold/30 bg-black/30 px-4 py-2 text-xs font-semibold text-gold hover:bg-gold/10 disabled:opacity-60"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {(['open', 'resolved', 'dismissed', 'all'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`rounded-full border px-3 py-1.5 text-xs font-semibold uppercase tracking-wider ${
              filter === tab
                ? 'border-gold bg-gold/15 text-gold'
                : 'border-white/10 bg-black/20 text-white/60 hover:border-white/30'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {statusMessage ? (
        <p className="mb-4 rounded-xl border border-gold/20 bg-black/30 px-3 py-2 text-xs text-white/80">
          {statusMessage}
        </p>
      ) : null}

      {visible.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-black/20 p-6 text-center text-sm text-white/55">
          {loading ? 'Loading reports...' : `No ${filter} moderation reports.`}
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((report) => (
            <div key={report.id} className="rounded-2xl border border-white/10 bg-black/25 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <AlertTriangle size={14} className="text-gold" />
                    <span className="text-xs font-bold uppercase tracking-wider text-gold">{report.reason}</span>
                    <span className="rounded-full border border-white/15 px-2 py-0.5 text-[10px] uppercase text-white/65">
                      {report.targetType}: {report.targetId}
                    </span>
                    <span className="rounded-full border border-gold/20 bg-gold/10 px-2 py-0.5 text-[10px] uppercase text-gold">
                      {report.status}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-white/80">{report.details || 'No extra details provided.'}</p>
                  {report.moderationNote ? (
                    <p className="mt-1 text-xs text-white/50">Audit: {report.moderationNote}</p>
                  ) : null}
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    disabled={busyId === report.id}
                    onClick={() => void moderate(report, 'resolved', 'hidden')}
                    className="flex items-center gap-1 rounded-xl border border-amber-400/30 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/20 disabled:opacity-50"
                  >
                    <EyeOff size={13} /> Hide post
                  </button>
                  <button
                    disabled={busyId === report.id}
                    onClick={() => void moderate(report, 'resolved', 'removed')}
                    className="flex items-center gap-1 rounded-xl border border-red-400/30 bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-200 hover:bg-red-500/20 disabled:opacity-50"
                  >
                    <Trash2 size={13} /> Remove post
                  </button>
                  <button
                    disabled={busyId === report.id}
                    onClick={() => void moderate(report, 'dismissed')}
                    className="flex items-center gap-1 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white/75 hover:bg-white/10 disabled:opacity-50"
                  >
                    <CheckCircle2 size={13} /> Dismiss
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
