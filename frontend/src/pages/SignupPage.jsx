import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ArchivalImage from '../components/ArchivalImage';
import InputField from '../components/InputField';
import LoadingIndicator from '../components/LoadingIndicator';
import PasswordField from '../components/PasswordField';
import PrimaryButton from '../components/PrimaryButton';
import { useAuth } from '../context/useAuth';
import { extractAuthErrors } from '../services/authService';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_STRENGTH_REGEX = /^(?=.*[A-Z])(?=.*\d).{8,}$/;

function validateField(name, value, allValues) {
  if (name === 'fullName') {
    return value.trim() ? '' : 'ENTER YOUR FULL NAME.';
  }
  if (name === 'email') {
    const trimmed = value.trim();
    if (!trimmed) return 'ENTER YOUR EMAIL ADDRESS.';
    return EMAIL_REGEX.test(trimmed) ? '' : 'ENTER A VALID EMAIL ADDRESS.';
  }
  if (name === 'password') {
    if (!value) return 'CREATE A PASSWORD.';
    return PASSWORD_STRENGTH_REGEX.test(value)
      ? ''
      : 'USE AT LEAST 8 CHARACTERS, 1 UPPERCASE LETTER, AND 1 NUMBER.';
  }
  if (name === 'confirmPassword') {
    if (!value) return 'CONFIRM YOUR PASSWORD.';
    return value === allValues.password ? '' : 'PASSWORDS DO NOT MATCH.';
  }
  if (name === 'agreed') {
    return value ? '' : 'PLEASE ACCEPT THE TERMS TO CONTINUE.';
  }
  return '';
}

export default function SignupPage() {
  const [values, setValues] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    agreed: false,
  });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [status, setStatus] = useState('idle'); // 'idle' | 'loading' | 'success' | 'error'
  const [formError, setFormError] = useState('');

  const fullNameRef = useRef(null);
  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const confirmPasswordRef = useRef(null);
  const agreedRef = useRef(null);

  const { signup } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, type, value, checked } = e.target;
    const nextValue = type === 'checkbox' ? checked : value;
    const nextValues = { ...values, [name]: nextValue };
    setValues(nextValues);

    if (status === 'error') {
      setStatus('idle');
      setFormError('');
    }

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: validateField(name, nextValue, nextValues),
      }));
    }

    if (name === 'password' && touched.confirmPassword) {
      setErrors((prev) => ({
        ...prev,
        confirmPassword: validateField(
          'confirmPassword',
          nextValues.confirmPassword,
          nextValues
        ),
      }));
    }
  };

  const handleBlur = (e) => {
    const { name, type, value, checked } = e.target;
    const fieldVal = type === 'checkbox' ? checked : value;
    setTouched((prev) => ({ ...prev, [name]: true }));
    setErrors((prev) => ({
      ...prev,
      [name]: validateField(name, fieldVal, values),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status === 'loading' || status === 'success') return;

    const nextErrors = {
      fullName: validateField('fullName', values.fullName, values),
      email: validateField('email', values.email, values),
      password: validateField('password', values.password, values),
      confirmPassword: validateField('confirmPassword', values.confirmPassword, values),
      agreed: validateField('agreed', values.agreed, values),
    };

    setErrors(nextErrors);
    setTouched({
      fullName: true,
      email: true,
      password: true,
      confirmPassword: true,
      agreed: true,
    });
    setFormError('');

    const fieldRefs = {
      fullName: fullNameRef,
      email: emailRef,
      password: passwordRef,
      confirmPassword: confirmPasswordRef,
      agreed: agreedRef,
    };
    const firstInvalid = [
      'fullName',
      'email',
      'password',
      'confirmPassword',
      'agreed',
    ].find((key) => nextErrors[key]);

    if (firstInvalid) {
      fieldRefs[firstInvalid]?.current?.focus();
      return;
    }

    setStatus('loading');
    try {
      await signup({
        fullName: values.fullName.trim(),
        email: values.email.trim(),
        password: values.password,
        confirmPassword: values.confirmPassword,
      });
      setStatus('success');
      navigate('/chat', { replace: true });
    } catch (err) {
      const { fieldErrors, formError: serverError } = extractAuthErrors(
        err,
        'UNABLE TO CREATE ACCOUNT. PLEASE TRY AGAIN.'
      );
      if (Object.keys(fieldErrors).length > 0) {
        setErrors((prev) => ({ ...prev, ...fieldErrors }));
        setTouched((prev) => ({
          ...prev,
          ...Object.fromEntries(Object.keys(fieldErrors).map((k) => [k, true])),
        }));
        const firstServerError = [
          'fullName',
          'email',
          'password',
          'confirmPassword',
        ].find((key) => fieldErrors[key]);
        if (firstServerError) {
          fieldRefs[firstServerError]?.current?.focus();
        }
      }
      setStatus('error');
      setFormError(serverError);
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
      <main className="relative z-10 flex-1 flex items-center justify-center px-5 sm:px-6 py-8 sm:py-10">
        <div className="w-full max-w-[440px] bg-surface border border-primary/15 rounded-sm p-6 sm:p-10 flex flex-col gap-5 sm:gap-6">
          <div className="flex flex-col gap-1 sm:gap-2">
            <span className="font-label text-label-sm uppercase text-secondary">
              CREATE YOUR ACCOUNT
            </span>
            <h1 className="font-display italic uppercase text-display-md-mobile sm:text-display-md text-primary">
              CREATE ACCOUNT
            </h1>
          </div>

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            <InputField
              label="Full name"
              name="fullName"
              value={values.fullName}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="Rohan Kulkarni"
              autoComplete="name"
              enterKeyHint="next"
              required
              inputRef={fullNameRef}
              error={touched.fullName ? errors.fullName : ''}
            />

            <InputField
              label="Email"
              name="email"
              type="email"
              value={values.email}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="you@domain.in"
              autoComplete="email"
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
              placeholder="Create password"
              autoComplete="new-password"
              enterKeyHint="next"
              hint="MIN 8 CHARACTERS · 1 UPPERCASE · 1 NUMBER"
              required
              inputRef={passwordRef}
              error={touched.password ? errors.password : ''}
            />

            <PasswordField
              label="Confirm password"
              name="confirmPassword"
              value={values.confirmPassword}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="Repeat password"
              autoComplete="new-password"
              enterKeyHint="done"
              required
              inputRef={confirmPasswordRef}
              error={touched.confirmPassword ? errors.confirmPassword : ''}
            />

            <div className="flex flex-col gap-1.5 pt-1">
              <label className="inline-flex items-start gap-2.5 cursor-pointer">
                <input
                  ref={agreedRef}
                  type="checkbox"
                  name="agreed"
                  checked={values.agreed}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  aria-invalid={touched.agreed && errors.agreed ? 'true' : 'false'}
                  className="mt-0.5 w-4 h-4 bg-background border border-primary/30 rounded-sm accent-primary focus:ring-0 shrink-0"
                />
                <span className="font-body text-body-sm text-secondary">
                  I agree to the Terms of Use and understand Chatvocate is an educational
                  assistant, not a lawyer.
                </span>
              </label>
              {touched.agreed && errors.agreed && (
                <span role="alert" className="font-label text-label-sm uppercase text-error">
                  {errors.agreed}
                </span>
              )}
            </div>

            {status === 'error' && formError && (
              <div role="alert" className="font-label text-label-sm uppercase text-error">
                {formError}
              </div>
            )}

            {status === 'success' && (
              <div role="status" className="font-label text-label-sm uppercase text-success">
                ACCOUNT CREATED. OPENING LEGAL ASSISTANT...
              </div>
            )}

            <PrimaryButton
              type="submit"
              fullWidth
              disabled={status === 'loading' || status === 'success'}
              className="mt-1 sm:mt-2"
            >
              {status === 'loading' ? 'Creating Account...' : 'Create Account'}
            </PrimaryButton>

            {status === 'loading' && (
              <div className="flex justify-center">
                <LoadingIndicator label="CREATING ACCOUNT" />
              </div>
            )}
          </form>

          <div className="border-t border-primary/15 pt-4 sm:pt-5 flex items-center justify-between gap-4">
            <span className="font-body text-body-sm text-secondary">
              Already have an account?
            </span>
            <Link
              to="/login"
              className="font-label text-label-sm uppercase text-primary border-b border-primary/40 hover:border-primary transition-colors duration-state-change"
            >
              LOG IN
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
