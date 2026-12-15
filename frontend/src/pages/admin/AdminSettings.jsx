import { useState } from 'react';
import { ShieldCheck, CheckCircle2, AlertCircle, Eye, EyeOff, Megaphone } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { ANNOUNCEMENT_KEY, DEFAULT_ANNOUNCEMENT } from '../../components/AnnouncementBar';

export default function AdminSettings() {
  const { admin } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newName, setNewName] = useState(admin?.name || '');
  const [newEmail, setNewEmail] = useState(admin?.email || '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: 'idle', message: '' });
  const [headline, setHeadline] = useState(() => {
    try {
      return localStorage.getItem(ANNOUNCEMENT_KEY) || DEFAULT_ANNOUNCEMENT;
    } catch {
      return DEFAULT_ANNOUNCEMENT;
    }
  });
  const [headlineSaved, setHeadlineSaved] = useState('');

  const handleSaveHeadline = (e) => {
    e.preventDefault();
    const trimmed = headline.trim() || DEFAULT_ANNOUNCEMENT;
    try {
      localStorage.setItem(ANNOUNCEMENT_KEY, trimmed);
      window.dispatchEvent(new Event('nfi-announcement-updated'));
      setHeadline(trimmed);
      setHeadlineSaved('Top announcement headline updated.');
      setTimeout(() => setHeadlineSaved(''), 2500);
    } catch {}
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: 'idle', message: '' });

    if (newPassword && newPassword !== confirmPassword) {
      setStatus({ type: 'error', message: 'New passwords do not match.' });
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.updateAdminCredentials({
        currentPassword,
        newName: newName.trim() || undefined,
        newEmail: newEmail.trim() || undefined,
        newPassword: newPassword || undefined,
      });
      if (res?.data?.token) {
        localStorage.setItem('nfi_admin_token', res.data.token);
      }
      setStatus({ type: 'success', message: res.message || 'Credentials updated successfully.' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setStatus({ type: 'error', message: err.message || 'Failed to update credentials.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="pb-5 border-b border-hairline">
        <p className="eyebrow text-teak">Account Security</p>
        <h2 className="font-editorial text-3xl sm:text-4xl text-charcoal">
          Admin Credentials &amp; Security
        </h2>
        <p className="text-sm text-mute mt-1">
          Update your admin display name, sign-in email (username), or password anytime.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="rounded-2xl bg-paper border border-line p-6 space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-ink">
          <ShieldCheck className="w-4 h-4 text-teak" />
          <span>Update Sign-In Credentials</span>
        </div>

        <div>
          <label className="block text-xs uppercase tracking-wider text-mute mb-1">
            Current Password *
          </label>
          <div className="relative">
            <input
              type={showCurrent ? 'text' : 'password'}
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Enter current password"
              className="w-full rounded-lg bg-ivory border border-line px-3 py-2 pr-10 text-sm text-ink focus:outline-none focus:border-teak"
            />
            <button
              type="button"
              onClick={() => setShowCurrent((v) => !v)}
              aria-label={showCurrent ? 'Hide current password' : 'Show current password'}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-mute hover:text-ink"
            >
              {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs uppercase tracking-wider text-mute mb-1">
              Admin Display Name
            </label>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="NFI Atelier Admin"
              className="w-full rounded-lg bg-ivory border border-line px-3 py-2 text-sm text-ink focus:outline-none focus:border-teak"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-wider text-mute mb-1">
              Admin Email (Login Username)
            </label>
            <input
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="owner@nationalfurniture.in"
              className="w-full rounded-lg bg-ivory border border-line px-3 py-2 text-sm text-ink focus:outline-none focus:border-teak"
            />
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs uppercase tracking-wider text-mute mb-1">
              New Password (optional, min 8 chars)
            </label>
            <div className="relative">
              <input
                type={showNew ? 'text' : 'password'}
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Leave blank to keep current"
                className="w-full rounded-lg bg-ivory border border-line px-3 py-2 pr-10 text-sm text-ink focus:outline-none focus:border-teak"
              />
              <button
                type="button"
                onClick={() => setShowNew((v) => !v)}
                aria-label={showNew ? 'Hide new password' : 'Show new password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-mute hover:text-ink"
              >
                {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <div>
            <label className="block text-xs uppercase tracking-wider text-mute mb-1">
              Confirm New Password
            </label>
            <div className="relative">
              <input
                type={showConfirm ? 'text' : 'password'}
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat new password"
                className="w-full rounded-lg bg-ivory border border-line px-3 py-2 pr-10 text-sm text-ink focus:outline-none focus:border-teak"
              />
              <button
                type="button"
                onClick={() => setShowConfirm((v) => !v)}
                aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-mute hover:text-ink"
              >
                {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        {status.type === 'success' && (
          <p className="text-xs text-sage flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{status.message}</span>
          </p>
        )}
        {status.type === 'error' && (
          <p className="text-xs text-red-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{status.message}</span>
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="px-6 py-2.5 rounded-full bg-charcoal text-ivory text-xs uppercase tracking-[0.14em] hover:bg-teak-dark disabled:opacity-60"
        >
          {submitting ? 'Saving...' : 'Save Credentials'}
        </button>
      </form>

      {/* Top Announcement / Advertisement Headline Editor */}
      <form
        onSubmit={handleSaveHeadline}
        className="bg-alabaster border border-hairline p-6 sm:p-8 space-y-5"
      >
        <div className="flex items-center gap-2.5 text-sm font-medium text-charcoal">
          <Megaphone className="w-4 h-4 text-teak" />
          <span>Top Advertisement Headline (Looping Banner)</span>
        </div>

        <div>
          <label className="block text-xs uppercase tracking-[0.14em] text-muted mb-1">
            Headline Text
          </label>
          <input
            type="text"
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            placeholder={DEFAULT_ANNOUNCEMENT}
            className="w-full bg-ivory border border-hairline px-3.5 py-2.5 text-sm"
          />
        </div>

        {headlineSaved && (
          <p className="text-xs text-sage flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{headlineSaved}</span>
          </p>
        )}

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            className="px-6 py-2.5 bg-charcoal text-ivory text-xs uppercase tracking-[0.14em] hover:bg-teak-dark"
          >
            Save Headline
          </button>
          <button
            type="button"
            onClick={() => {
              setHeadline(DEFAULT_ANNOUNCEMENT);
              localStorage.setItem(ANNOUNCEMENT_KEY, DEFAULT_ANNOUNCEMENT);
              window.dispatchEvent(new Event('nfi-announcement-updated'));
              setHeadlineSaved('Reset to default headline.');
              setTimeout(() => setHeadlineSaved(''), 2500);
            }}
            className="px-5 py-2.5 border border-hairline bg-ivory text-xs uppercase tracking-[0.14em] text-charcoal hover:border-charcoal"
          >
            Reset Default
          </button>
        </div>
      </form>
    </div>
  );
}
