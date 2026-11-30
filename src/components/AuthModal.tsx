import {
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  Phone,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import {
  formatFirebaseAuthError,
  sendResetPasswordEmail,
  signInWithEmailPassword,
  signInWithGoogle,
  signUpWithEmailPassword,
  syncAuthenticatedUserProfile,
} from '../lib/firebase';
import type { SupportConfig } from '../types/platform';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  support: SupportConfig;
  title?: string;
  onSignedIn?: () => void;
}

type AuthMode = 'signin' | 'signup' | 'forgot';

function GoogleLogoIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

export function AuthModal({
  open,
  onClose,
  support,
  title,
  onSignedIn,
}: AuthModalProps) {
  const [mode, setMode] = useState<AuthMode>('signin');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Sign-In fields
  const [identifier, setIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Sign-Up fields
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showSignupPassword, setShowSignupPassword] = useState(false);

  // Forgot Password field
  const [resetEmail, setResetEmail] = useState('');

  if (!open) return null;

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setError(null);
    setNotice(null);
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError(null);
    setNotice(null);
    try {
      await signInWithGoogle();
      onSignedIn?.();
      onClose();
    } catch (err) {
      setError(formatFirebaseAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSignInSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanId = identifier.trim();
    if (!cleanId || !loginPassword) {
      setError('Please enter both your username or email and your password.');
      return;
    }

    setLoading(true);
    setError(null);
    setNotice(null);
    try {
      let emailToUse = cleanId;
      if (!cleanId.includes('@')) {
        const res = await fetch('/api/auth/username-sign-in', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: cleanId, password: loginPassword }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          email?: string;
          error?: string;
        };
        if (!res.ok || !data.email) {
          throw new Error(data.error || 'Invalid username or password.');
        }
        emailToUse = data.email;
      }

      await signInWithEmailPassword(emailToUse, loginPassword);
      onSignedIn?.();
      onClose();
    } catch (err) {
      setError(formatFirebaseAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSignUpSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanUsername = username.trim().toLowerCase();
    const cleanName = fullName.trim() || cleanUsername;
    const cleanEmail = signupEmail.trim();

    if (!/^[a-zA-Z0-9_.-]{3,30}$/.test(cleanUsername)) {
      setError(
        'Username must be 3-30 characters using letters, numbers, underscores (_), dots (.), or hyphens (-).'
      );
      return;
    }
    if (!cleanEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (signupPassword.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (signupPassword !== confirmPassword) {
      setError('Password and Confirm Password do not match.');
      return;
    }

    setLoading(true);
    setError(null);
    setNotice(null);

    try {
      const checkRes = await fetch('/api/auth/check-username', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: cleanUsername }),
      });
      const checkData = (await checkRes.json().catch(() => ({}))) as {
        available?: boolean;
        error?: string;
      };
      if (!checkRes.ok || checkData.available === false) {
        throw new Error(
          checkData.error || 'That username is already taken. Please choose another.'
        );
      }

      const cred = await signUpWithEmailPassword({
        email: cleanEmail,
        password: signupPassword,
        displayName: cleanName,
      });

      const idToken = await cred.user.getIdToken();
      const regRes = await fetch('/api/auth/register-profile', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          username: cleanUsername,
          displayName: cleanName,
        }),
      });
      if (!regRes.ok) {
        const regData = (await regRes.json().catch(() => ({}))) as { error?: string };
        throw new Error(regData.error || 'Account created, but username registration failed.');
      }

      await syncAuthenticatedUserProfile(cred.user, cleanUsername);
      onSignedIn?.();
      onClose();
    } catch (err) {
      setError(formatFirebaseAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleResetSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const clean = resetEmail.trim();
    if (!clean || !clean.includes('@')) {
      setError('Please enter the email address registered with your account.');
      return;
    }
    setLoading(true);
    setError(null);
    setNotice(null);
    try {
      await sendResetPasswordEmail(clean);
      setNotice(
        `Password reset link sent to ${clean}. Check your inbox and spam folder.`
      );
    } catch (err) {
      setError(formatFirebaseAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0F172A]/45 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 shadow-xl my-auto">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-lg font-semibold text-[#0F172A]">
              {title || 'Sustain & Save Account Access'}
            </h3>
            <p className="text-xs text-slate-600 mt-1">
              Sign in or create an account with Username &amp; Password or Google.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign in dialog"
            className="p-1.5 text-slate-500 hover:text-slate-800 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Switch Tabs */}
        {mode !== 'forgot' && (
          <div className="mt-4 grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => switchMode('signin')}
              className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer select-none ${
                mode === 'signin'
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => switchMode('signup')}
              className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer select-none ${
                mode === 'signup'
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              Create Account
            </button>
          </div>
        )}

        {error && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 leading-relaxed">
            {error}
          </div>
        )}

        {notice && (
          <div className="mt-4 p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#3C9A35]" />
            <span>{notice}</span>
          </div>
        )}

        {/* SIGN IN FORM */}
        {mode === 'signin' && (
          <div className="mt-4 space-y-4">
            <form onSubmit={handleSignInSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Username or Email
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    autoComplete="username"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="e.g. rahul_patil or name@company.com"
                    className="w-full pl-9 pr-3 py-2 text-sm text-[#0F172A] bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:border-[#1557B0]"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-medium text-slate-700">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => switchMode('forgot')}
                    className="text-xs text-[#1557B0] hover:underline font-medium cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showLoginPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-9 pr-10 py-2 text-sm text-[#0F172A] bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:border-[#1557B0]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword((prev) => !prev)}
                    aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
                  >
                    {showLoginPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 bg-[#1557B0] hover:bg-[#114690] disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer select-none"
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            <div className="relative flex items-center py-0.5">
              <div className="flex-grow border-t border-slate-200" />
              <span className="shrink mx-3 text-[11px] uppercase tracking-wider text-slate-400 font-medium">
                or
              </span>
              <div className="flex-grow border-t border-slate-200" />
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={handleGoogleLogin}
              className="w-full py-2.5 px-4 bg-white hover:bg-slate-50 disabled:opacity-60 text-[#0F172A] border border-slate-300 text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2.5 cursor-pointer select-none"
            >
              <GoogleLogoIcon />
              <span>{loading ? 'Connecting to Google...' : 'Continue with Google'}</span>
            </button>

            <p className="text-[11px] text-slate-500 text-center pt-1">
              New here?{' '}
              <button
                type="button"
                onClick={() => switchMode('signup')}
                className="text-[#1557B0] font-semibold hover:underline cursor-pointer"
              >
                Create an account
              </button>
            </p>
          </div>
        )}

        {/* CREATE ACCOUNT FORM */}
        {mode === 'signup' && (
          <div className="mt-4 space-y-4">
            <form onSubmit={handleSignUpSubmit} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Username
                  </label>
                  <input
                    type="text"
                    required
                    autoComplete="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="rahul_patil"
                    className="w-full px-3 py-2 text-sm text-[#0F172A] bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:border-[#3C9A35]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Rahul Patil"
                    className="w-full px-3 py-2 text-sm text-[#0F172A] bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:border-[#3C9A35]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={signupEmail}
                    onChange={(e) => setSignupEmail(e.target.value)}
                    placeholder="rahul@company.com"
                    className="w-full pl-9 pr-3 py-2 text-sm text-[#0F172A] bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:border-[#3C9A35]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showSignupPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      autoComplete="new-password"
                      value={signupPassword}
                      onChange={(e) => setSignupPassword(e.target.value)}
                      placeholder="Min 6 chars"
                      className="w-full pl-3 pr-9 py-2 text-sm text-[#0F172A] bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:border-[#3C9A35]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSignupPassword((prev) => !prev)}
                      aria-label={showSignupPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
                    >
                      {showSignupPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Confirm Password
                  </label>
                  <input
                    type={showSignupPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full px-3 py-2 text-sm text-[#0F172A] bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:border-[#3C9A35]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 bg-[#3C9A35] hover:bg-[#32832c] disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer select-none"
              >
                <UserPlus className="w-4 h-4" />
                <span>{loading ? 'Creating Account...' : 'Create Account'}</span>
              </button>
            </form>

            <div className="relative flex items-center py-0.5">
              <div className="flex-grow border-t border-slate-200" />
              <span className="shrink mx-3 text-[11px] uppercase tracking-wider text-slate-400 font-medium">
                or
              </span>
              <div className="flex-grow border-t border-slate-200" />
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={handleGoogleLogin}
              className="w-full py-2.5 px-4 bg-white hover:bg-slate-50 disabled:opacity-60 text-[#0F172A] border border-slate-300 text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2.5 cursor-pointer select-none"
            >
              <GoogleLogoIcon />
              <span>{loading ? 'Connecting to Google...' : 'Continue with Google'}</span>
            </button>

            <p className="text-[11px] text-slate-500 text-center">
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => switchMode('signin')}
                className="text-[#1557B0] font-semibold hover:underline cursor-pointer"
              >
                Sign in
              </button>
            </p>
          </div>
        )}

        {/* FORGOT PASSWORD & ACCESS HELP */}
        {mode === 'forgot' && (
          <div className="mt-5 space-y-4">
            <form onSubmit={handleResetSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Registered Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full pl-9 pr-3 py-2 text-sm text-[#0F172A] bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:border-[#1557B0]"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 bg-[#1557B0] hover:bg-[#114690] disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer select-none"
              >
                {loading ? 'Sending Reset Link...' : 'Send Password Reset Email'}
              </button>
            </form>

            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 space-y-2">
              <div className="flex items-center gap-2 font-semibold text-[#0F172A]">
                <KeyRound className="w-4 h-4 text-[#1557B0]" />
                CRM Role &amp; Access Support
              </div>
              <p>
                New accounts start with standard visitor access. To request CRM Employee or
                CRM Admin permissions, contact NMD Pvt Ltd or your Super Admin:
              </p>
              <div className="pt-1 space-y-1 text-slate-600">
                <a
                  href={`tel:${support.supportPhone.replace(/\s+/g, '')}`}
                  className="flex items-center gap-1.5 text-[#1557B0] hover:underline"
                >
                  <Phone className="w-3.5 h-3.5" />
                  {support.supportPhone}
                </a>
                <a
                  href={`mailto:${support.supportEmail}`}
                  className="flex items-center gap-1.5 text-[#1557B0] hover:underline"
                >
                  <Mail className="w-3.5 h-3.5" />
                  {support.supportEmail}
                </a>
              </div>
            </div>

            <button
              type="button"
              onClick={() => switchMode('signin')}
              className="w-full py-2 px-4 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Back to Sign In
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
