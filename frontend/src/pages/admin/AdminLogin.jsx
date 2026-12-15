import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Lock, AlertCircle, Loader2, ArrowLeft, KeyRound, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';

export default function AdminLogin() {
  const { admin, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [recoveryMode, setRecoveryMode] = useState(false);
  const [recoveryKey, setRecoveryKey] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [recoverySuccess, setRecoverySuccess] = useState('');

  const handleRecover = async (e) => {
    e.preventDefault();
    setError('');
    setRecoverySuccess('');
    setSubmitting(true);
    try {
      const res = await api.recoverAdminCredentials({
        recoveryKey: recoveryKey.trim(),
        newEmail: newEmail.trim() || undefined,
        newPassword: newPassword || undefined,
      });
      setRecoverySuccess(res.message || 'Credentials updated. You can now sign in.');
      if (res?.data?.email) setEmail(res.data.email);
      setRecoveryKey('');
      setNewPassword('');
      setTimeout(() => {
        setRecoveryMode(false);
        setRecoverySuccess('');
      }, 1500);
    } catch (err) {
      setError(err.message || 'Recovery failed.');
    } finally {
      setSubmitting(false);
    }
  };

  if (admin) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message || 'Sign in failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-ivory flex flex-col justify-center px-4 py-12">
      <div className="max-w-md w-full mx-auto space-y-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-stone hover:text-charcoal"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Return to Storefront</span>
        </Link>

        <div className="bg-alabaster border border-hairline p-8 space-y-6">
          <div className="space-y-2">
            <div className="w-10 h-10 border border-charcoal flex items-center justify-center bg-ivory">
              <Lock className="w-4 h-4 text-teak" aria-hidden="true" />
            </div>
            <p className="eyebrow text-teak pt-2">Atelier Management</p>
            <h1 className="font-editorial text-3xl text-charcoal">Admin Portal Sign In</h1>
            <p className="text-xs text-stone leading-relaxed">
              Protected portal for managing bespoke products, room categories, consultation
              enquiries, and Patron Circle subscribers.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="p-3.5 border border-red-700/30 bg-red-50 text-red-900 text-xs flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs uppercase tracking-[0.14em] text-stone font-medium mb-1.5"
              >
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter admin email"
                className="w-full bg-ivory border border-hairline px-3.5 py-2.5 text-sm text-charcoal focus:outline-none focus:border-teak"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs uppercase tracking-[0.14em] text-stone font-medium mb-1.5"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-ivory border border-hairline px-3.5 py-2.5 text-sm text-charcoal focus:outline-none focus:border-teak"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 py-3 bg-charcoal text-ivory text-xs uppercase tracking-[0.16em] font-medium hover:bg-teak-dark disabled:opacity-60 transition-colors"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Verifying...</span>
                </>
              ) : (
                <span>Sign In to Dashboard</span>
              )}
            </button>
          </form>

          <div className="pt-4 border-t border-hairline flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={() => {
                setRecoveryMode((v) => !v);
                setError('');
                setRecoverySuccess('');
              }}
              className="inline-flex items-center gap-1.5 text-teak hover:underline"
            >
              <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{recoveryMode ? 'Back to Sign In' : 'Forgot Email or Password?'}</span>
            </button>
          </div>

          {recoveryMode && (
            <form onSubmit={handleRecover} className="pt-3 border-t border-hairline space-y-3">
              <p className="text-xs text-stone">
                Enter your Admin Recovery Key to reset your admin email or password.
              </p>
              {recoverySuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{recoverySuccess}</span>
                </div>
              )}
              <div>
                <label className="block text-[11px] uppercase tracking-[0.14em] text-stone font-medium mb-1">
                  Recovery Key *
                </label>
                <input
                  type="password"
                  required
                  value={recoveryKey}
                  onChange={(e) => setRecoveryKey(e.target.value)}
                  placeholder="Enter recovery key"
                  className="w-full bg-ivory border border-hairline px-3 py-2 text-sm text-charcoal focus:outline-none focus:border-teak"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.14em] text-stone font-medium mb-1">
                  New Admin Email (optional)
                </label>
                <input
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="new-admin@nationalfurniture.in"
                  className="w-full bg-ivory border border-hairline px-3 py-2 text-sm text-charcoal focus:outline-none focus:border-teak"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.14em] text-stone font-medium mb-1">
                  New Password (min 8 chars)
                </label>
                <input
                  type="password"
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-ivory border border-hairline px-3 py-2 text-sm text-charcoal focus:outline-none focus:border-teak"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 bg-teak-dark text-ivory text-xs uppercase tracking-[0.14em] font-medium hover:bg-charcoal disabled:opacity-60 transition-colors"
              >
                {submitting ? 'Recovering...' : 'Reset Admin Credentials'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
