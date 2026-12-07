import { useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import ArchivalImage from '../components/ArchivalImage';
import InputField from '../components/InputField';
import LoadingIndicator from '../components/LoadingIndicator';
import PasswordField from '../components/PasswordField';
import PrimaryButton from '../components/PrimaryButton';
import { useAuth } from '../context/useAuth';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateField(name, value) {
  if (name === 'email') {
    const trimmed = value.trim();
    if (!trimmed) return 'ENTER YOUR EMAIL ADDRESS.';
    return EMAIL_REGEX.test(trimmed) ? '' : 'ENTER A VALID EMAIL ADDRESS.';
  }
  if (name === 'password') {
    return value ? '' : 'ENTER YOUR PASSWORD.';
  }
  return '';
}

export default function LoginPage() {
  const [values, setValues] = useState({
    email: '',
    password: '',
    remember: false,
  });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [status, setStatus] = useState('idle'); // 'idle' | 'loading' | 'success' | 'error'
  const [formError, setFormError] = useState('');
  const [showForgotInfo, setShowForgotInfo] = useState(false);

  const emailRef = useRef(null);
  const passwordRef = useRef(null);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTarget = location.state?.from?.pathname || '/chat';

  const handleChange = (e) => {
    const { name, type, value, checked } = e.target;
    const nextValue = type === 'checkbox' ? checked : value;
    setValues((prev) => ({ ...prev, [name]: nextValue }));
    if (status === 'error') {
      setStatus('idle');
      setFormError('');
    }
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: validateField(name, nextValue) }));
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status === 'loading' || status === 'success') return;

    const nextErrors = {
      email: validateField('email', values.email),
      password: validateField('password', values.password),
    };
    setErrors(nextErrors);
    setTouched({ email: true, password: true });
    setFormError('');

    if (nextErrors.email) {
      emailRef.current?.focus();
      return;
    }
    if (nextErrors.password) {
      passwordRef.current?.focus();
      return;
    }

    setStatus('loading');
    try {
      await login({ email: values.email.trim(), remember: values.remember });
      setStatus('success');
      window.setTimeout(() => {
        navigate(redirectTarget, { replace: true });
      }, 300);
    } catch {
      setStatus('error');
      setFormError('UNABLE TO LOG IN. PLEASE CHECK YOUR CREDENTIALS.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between relative overflow-hidden film-grain">
      {/* Faded Dithered Lady Justice Background Layer */}
      <div className="fixed inset-0 lg:inset-y-0 lg:left-auto lg:right-0 lg:w-[360px] z-0 pointer-events-none opacity-15 lg:opacity-25">
        <ArchivalImage
          filename="lady-justice-auth.png"
          decorative
          className="w-full h-full object-cover object-top grayscale contrast-125"
        />
      </div>

      {/* Minimal Top Link */}
      <header className="relative z-10 px-5 md:px-page-margin h-14 md:h-16 border-b border-primary/15 lg:border-b-0 flex items-center justify-between">
        <Link to="/" className="font-headline italic text-headline-sm text-primary">
          CHATVOCATE
        </Link>
        <Link
          to="/"
          className="font-label text-label-sm uppercase text-secondary hover:text-primary transition-colors duration-state-change"
        >
          BACK TO HOME
        </Link>
      </header>

      {/* Centered Narrow Card */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-5 sm:px-6 py-8 sm:py-12">
        <div className="w-full max-w-[440px] bg-surface border border-primary/15 rounded-sm p-6 sm:p-10 flex flex-col gap-5 sm:gap-6">
          <div className="flex flex-col gap-1 sm:gap-2">
            <span className="font-label text-label-sm uppercase text-secondary">
              SIGN IN TO YOUR ACCOUNT
            </span>
            <h1 className="font-display italic uppercase text-display-md-mobile sm:text-display-md text-primary">
              WELCOME BACK
            </h1>
          </div>

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4 sm:gap-5">
            <InputField
              label="Email"
              name="email"
              type="email"
              value={values.email}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="you@domain.in"
              autoComplete="username"
              enterKeyHint="next"
              required
              inputRef={emailRef}
              error={touched.email ? errors.email : ''}
            />

            <PasswordField
              label="Password"
              name="password"
              value={values.password}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="Enter password"
              autoComplete="current-password"
              enterKeyHint="done"
              required
              inputRef={passwordRef}
              error={touched.password ? errors.password : ''}
            />

            <div className="flex items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="remember"
                  checked={values.remember}
                  onChange={handleChange}
                  className="w-4 h-4 bg-background border border-primary/30 rounded-sm accent-primary focus:ring-0"
                />
                <span className="font-label text-label-sm uppercase text-secondary">
                  Remember me
                </span>
              </label>

              <button
                type="button"
                onClick={() => setShowForgotInfo((prev) => !prev)}
                className="font-label text-label-sm uppercase text-secondary hover:text-primary transition-colors duration-state-change"
              >
                FORGOT PASSWORD?
              </button>
            </div>

            {showForgotInfo && (
              <div className="border border-primary/15 bg-background px-3.5 py-2.5 rounded-sm">
                <p className="font-body text-body-sm text-secondary">
                  Need help accessing your account? Reach out via our{' '}
                  <Link to="/contact" className="text-primary underline underline-offset-4">
                    Contact page
                  </Link>
                  .
                </p>
              </div>
            )}

            {status === 'error' && formError && (
              <div role="alert" className="font-label text-label-sm uppercase text-error">
                {formError}
              </div>
            )}

            {status === 'success' && (
              <div role="status" className="font-label text-label-sm uppercase text-success">
                SIGNED IN. OPENING LEGAL ASSISTANT...
              </div>
            )}

            <PrimaryButton
              type="submit"
              fullWidth
              disabled={status === 'loading' || status === 'success'}
              className="mt-1 sm:mt-2"
            >
              {status === 'loading' ? 'Signing In...' : 'Log In'}
            </PrimaryButton>

            {status === 'loading' && (
              <div className="flex justify-center">
                <LoadingIndicator label="AUTHENTICATING" />
              </div>
            )}
          </form>

          <div className="border-t border-primary/15 pt-4 sm:pt-5 flex items-center justify-between gap-4">
            <span className="font-body text-body-sm text-secondary">
              Don&apos;t have an account?
            </span>
            <Link
              to="/signup"
              className="font-label text-label-sm uppercase text-primary border-b border-primary/40 hover:border-primary transition-colors duration-state-change"
            >
              CREATE ACCOUNT
            </Link>
          </div>
        </div>
      </main>

      <footer className="relative z-10 px-5 md:px-page-margin py-5 md:py-6 text-center bg-background md:bg-transparent">
        <p className="font-body text-body-sm text-secondary">
          Chatvocate is an educational legal information assistant, not a lawyer.
        </p>
      </footer>
    </div>
  );
}
