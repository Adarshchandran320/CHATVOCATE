import { useRef, useState } from 'react';
import ArchivalImage from '../components/ArchivalImage';
import InputField from '../components/InputField';
import LoadingIndicator from '../components/LoadingIndicator';
import PrimaryButton from '../components/PrimaryButton';
import PublicLayout from '../components/PublicLayout';
import { applySubtleParallax, gsap, useGSAP } from '../lib/gsap';
import {
  extractContactErrors,
  submitContactMessage,
} from '../services/contactService';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const INITIAL_VALUES = {
  fullName: '',
  email: '',
  subject: '',
  message: '',
  website: '',
};

function validateField(name, value) {
  const trimmed = value.trim();
  if (name === 'fullName') {
    return trimmed ? '' : 'ENTER YOUR FULL NAME.';
  }
  if (name === 'email') {
    if (!trimmed) return 'ENTER YOUR EMAIL ADDRESS.';
    return EMAIL_REGEX.test(trimmed) ? '' : 'ENTER A VALID EMAIL ADDRESS.';
  }
  if (name === 'subject') {
    return trimmed ? '' : 'ENTER A SUBJECT.';
  }
  if (name === 'message') {
    return trimmed ? '' : 'ENTER YOUR MESSAGE.';
  }
  return '';
}

export default function ContactPage() {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [status, setStatus] = useState('idle'); // 'idle' | 'loading' | 'success' | 'error'
  const [submitError, setSubmitError] = useState('');

  const pageRef = useRef(null);
  const fullNameRef = useRef(null);
  const emailRef = useRef(null);
  const subjectRef = useRef(null);
  const messageRef = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        '(prefers-reduced-motion: no-preference)',
        () => {
          const targets = pageRef.current?.querySelectorAll('[data-contact-reveal]');
          if (targets?.length) {
            gsap.from(targets, {
              y: 18,
              autoAlpha: 0,
              duration: 0.75,
              stagger: 0.1,
              ease: 'power2.out',
              clearProps: 'transform,visibility',
            });
          }
          applySubtleParallax(pageRef.current);
        },
        pageRef
      );

      return () => mm.revert();
    },
    { scope: pageRef }
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (status === 'success' || status === 'error') {
      setStatus('idle');
      setSubmitError('');
    }
    if (errors[name]) {
      const nextError = validateField(name, value);
      setErrors((prev) => ({ ...prev, [name]: nextError }));
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status === 'loading') return;

    const nextErrors = {
      fullName: validateField('fullName', values.fullName),
      email: validateField('email', values.email),
      subject: validateField('subject', values.subject),
      message: validateField('message', values.message),
    };

    setErrors(nextErrors);
    setTouched({ fullName: true, email: true, subject: true, message: true });
    setSubmitError('');

    const fieldRefs = {
      fullName: fullNameRef,
      email: emailRef,
      subject: subjectRef,
      message: messageRef,
    };
    const firstInvalid = ['fullName', 'email', 'subject', 'message'].find(
      (key) => nextErrors[key]
    );

    if (firstInvalid) {
      fieldRefs[firstInvalid]?.current?.focus();
      return;
    }

    setStatus('loading');
    try {
      await submitContactMessage({
        name: values.fullName.trim(),
        email: values.email.trim(),
        subject: values.subject.trim(),
        message: values.message.trim(),
        website: values.website,
      });
      setStatus('success');
      setValues(INITIAL_VALUES);
      setTouched({});
      setErrors({});
    } catch (err) {
      const { fieldErrors, formError } = extractContactErrors(err);
      if (Object.keys(fieldErrors).length > 0) {
        setErrors((prev) => ({ ...prev, ...fieldErrors }));
        setTouched((prev) => ({
          ...prev,
          ...Object.fromEntries(Object.keys(fieldErrors).map((k) => [k, true])),
        }));
        const firstServerError = ['fullName', 'email', 'subject', 'message'].find(
          (key) => fieldErrors[key]
        );
        if (firstServerError) {
          fieldRefs[firstServerError]?.current?.focus();
        }
      }
      setStatus('error');
      setSubmitError(formError);
    }
  };

  return (
    <PublicLayout>
      <div
        ref={pageRef}
        className="max-w-[1280px] mx-auto px-5 md:px-page-margin py-10 md:py-section grid grid-cols-12 gap-8 md:gap-12 items-start"
      >
        {/* Left Column */}
        <div
          data-contact-reveal="true"
          className="col-span-12 lg:col-span-5 flex flex-col gap-3 md:gap-6"
        >
          <span className="font-label text-label-sm md:text-label-md uppercase text-secondary">
            CORRESPONDENCE
          </span>
          <h1 className="font-display italic uppercase text-display-lg-mobile md:text-display-lg text-primary">
            GET IN TOUCH
          </h1>
          <p className="font-body text-body-md md:text-body-lg text-secondary leading-relaxed max-w-md text-pretty">
            Questions about Indian Penal Code sections, source citations, or academic access? Send
            a note to our team.
          </p>
          <div className="hidden lg:block border border-primary/15 bg-background p-3 w-full max-w-xs mt-2">
            <ArchivalImage
              filename="halftone-eye.png"
              alt="Dithered monochrome eye"
              parallax
              wrapperClassName="w-full aspect-square"
              className="w-full h-full object-cover grayscale contrast-125"
              fallbackClassName="w-full aspect-square"
            />
          </div>
        </div>

        {/* Right Column: Contact Form */}
        <div data-contact-reveal="true" className="col-span-12 lg:col-span-7 flex flex-col gap-8">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="relative overflow-hidden bg-surface border border-primary/15 rounded-sm p-5 md:p-8 flex flex-col gap-5 md:gap-6"
          >
            {/* Hidden honeypot input for automated spam filtering */}
            <div
              aria-hidden="true"
              className="absolute -left-[9999px] top-auto w-px h-px overflow-hidden"
            >
              <label htmlFor="contact-website">Website</label>
              <input
                id="contact-website"
                type="text"
                name="website"
                value={values.website}
                onChange={handleChange}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 md:gap-6">
              <InputField
                label="Full name"
                name="fullName"
                value={values.fullName}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="Kavya Deshmukh"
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
                placeholder="kavya@lawarchive.in"
                autoComplete="email"
                enterKeyHint="next"
                required
                inputRef={emailRef}
                error={touched.email ? errors.email : ''}
              />
            </div>

            <InputField
              label="Subject"
              name="subject"
              value={values.subject}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="Corpus citation inquiry"
              enterKeyHint="next"
              required
              inputRef={subjectRef}
              error={touched.subject ? errors.subject : ''}
            />

            <InputField
              label="Message"
              name="message"
              multiline
              rows={5}
              value={values.message}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="Write your message..."
              required
              inputRef={messageRef}
              error={touched.message ? errors.message : ''}
            />

            <div className="flex flex-wrap items-center justify-between gap-4 pt-1 md:pt-2">
              <PrimaryButton
                type="submit"
                disabled={status === 'loading'}
                className="w-full sm:w-auto"
              >
                Send Message
              </PrimaryButton>

              {status === 'loading' && <LoadingIndicator label="SENDING" />}
            </div>

            {status === 'error' && submitError && (
              <div
                role="alert"
                className="border-t border-primary/15 pt-4 flex items-center justify-between"
              >
                <span className="font-label text-label-sm uppercase text-error">
                  {submitError}
                </span>
              </div>
            )}

            {status === 'success' && (
              <div
                role="status"
                aria-live="polite"
                className="border-t border-primary/15 pt-4 flex items-center justify-between"
              >
                <span className="font-label text-label-sm uppercase text-success">
                  MESSAGE RECEIVED. WE WILL RESPOND WITHIN TWO WORKING DAYS.
                </span>
              </div>
            )}
          </form>
        </div>
      </div>
    </PublicLayout>
  );
}
