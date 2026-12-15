import { useState } from 'react';
import { X, Lock, UserPlus, LogIn } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';
import { useUserAuth } from '../context/UserAuthContext';

export default function UserAuthModal() {
  const {
    authModalOpen,
    authModalMode,
    setAuthModalMode,
    closeAuthModal,
    login,
    register,
    loginWithGoogle,
  } = useUserAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!authModalOpen) return null;

  const isRegister = authModalMode === 'register';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (isRegister) {
        await register(name, email, password);
      } else {
        await login(email, password);
      }
      setName('');
      setEmail('');
      setPassword('');
    } catch (err) {
      setError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={isRegister ? 'Create Account' : 'Sign In'}
    >
      <div className="w-full max-w-md bg-paper border border-line shadow-2xl overflow-hidden">
        <div className="px-6 py-5 bg-ivory border-b border-line flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Lock className="w-4 h-4 text-teak" aria-hidden="true" />
            <h2 className="font-display text-xl text-ink">
              {isRegister ? 'Create Patron Account' : 'Sign In to Continue'}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeAuthModal}
            aria-label="Close"
            className="p-1 text-mute hover:text-ink transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <p className="text-xs text-mute leading-relaxed">
            {isRegister
              ? 'Create an account to add pieces to your bag and complete your purchase.'
              : 'Sign in with your account to add this piece to your bag and continue your purchase.'}
          </p>

          {error && (
            <div className="p-3 bg-red-50 border border-red-700/30 text-xs text-red-900">
              {error}
            </div>
          )}

          {isRegister && (
            <div>
              <label className="block text-[11px] uppercase tracking-[0.14em] text-mute mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Your Name"
                className="w-full bg-ivory border border-line px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-teak"
              />
            </div>
          )}

          <div>
            <label className="block text-[11px] uppercase tracking-[0.14em] text-mute mb-1">
              Email Address *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full bg-ivory border border-line px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-teak"
            />
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-[0.14em] text-mute mb-1">
              Password * {isRegister && <span className="normal-case text-mute">(min 6 chars)</span>}
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-ivory border border-line px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-teak"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full btn-dark py-3 text-xs uppercase tracking-[0.16em] disabled:opacity-60"
          >
            {isRegister ? <UserPlus className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
            <span>
              {submitting
                ? 'Please wait...'
                : isRegister
                  ? 'Create Account & Continue'
                  : 'Sign In & Continue'}
            </span>
          </button>

          <div className="pt-3 space-y-3">
            <div className="relative flex items-center justify-center">
              <span className="h-px flex-1 bg-line" />
              <span className="px-3 text-[10px] uppercase tracking-[0.16em] text-mute">or</span>
              <span className="h-px flex-1 bg-line" />
            </div>
            <div className="flex justify-center">
              <GoogleLogin
                onSuccess={async (credRes) => {
                  setError('');
                  setSubmitting(true);
                  try {
                    await loginWithGoogle(credRes.credential);
                  } catch (err) {
                    setError(err.message || 'Google sign-in failed.');
                  } finally {
                    setSubmitting(false);
                  }
                }}
                onError={() => setError('Google sign-in was cancelled or failed.')}
                text={isRegister ? 'signup_with' : 'signin_with'}
                shape="rectangular"
                width="360"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-line text-center text-xs text-mute">
            {isRegister ? (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setAuthModalMode('login');
                  }}
                  className="font-semibold text-teak hover:underline"
                >
                  Sign In
                </button>
              </>
            ) : (
              <>
                New to National Furniture?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setAuthModalMode('register');
                  }}
                  className="font-semibold text-teak hover:underline"
                >
                  Create Account
                </button>
              </>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
