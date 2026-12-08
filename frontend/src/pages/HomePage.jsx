import { useRef } from 'react';
import { Link } from 'react-router-dom';
import ArchivalImage from '../components/ArchivalImage';
import FeatureCard from '../components/FeatureCard';
import PrimaryButton from '../components/PrimaryButton';
import PublicLayout from '../components/PublicLayout';
import SecondaryButton from '../components/SecondaryButton';
import {
  SplitText,
  applySubtleParallax,
  gsap,
  revealOnScroll,
  useGSAP,
} from '../lib/gsap';

const CAPABILITIES = [
  {
    number: '01',
    title: 'AI-Powered Legal Assistance',
    description:
      'Ask questions in plain language and receive structured explanations grounded in statutory text.',
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25">
        <path d="M12 3v18M3 12h18" />
      </svg>
    ),
  },
  {
    number: '02',
    title: 'IPC Section Search',
    description:
      'Locate specific sections, punishments, and statutory definitions across the Indian Penal Code.',
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25">
        <circle cx="11" cy="11" r="7" />
        <path d="M20 20l-4-4" />
      </svg>
    ),
  },
  {
    number: '03',
    title: 'Context-Aware Answers',
    description:
      'Follow-up questions preserve prior section context for nuanced comparisons such as theft versus robbery.',
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25">
        <rect x="4" y="4" width="16" height="16" />
        <path d="M8 9h8M8 13h5" />
      </svg>
    ),
  },
  {
    number: '04',
    title: 'Source-Based Responses',
    description:
      'Every response cites the exact IPC section, page number, and archival document used to compose it.',
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25">
        <path d="M14 3H6v18h12V7l-4-4z" />
        <path d="M14 3v4h4" />
      </svg>
    ),
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    number: '01',
    title: 'Ask a question',
    description: 'Enter a legal query or section number in natural language.',
  },
  {
    number: '02',
    title: 'Retrieve IPC sections',
    description: 'We find the relevant IPC sections for your question.',
  },
  {
    number: '03',
    title: 'Generate AI answer',
    description: 'You get a clear, plain-language explanation from the text.',
  },
  {
    number: '04',
    title: 'Display references',
    description: 'Read the answer alongside verifiable section and page citations.',
  },
];

export default function HomePage() {
  const pageRef = useRef(null);
  const heroHeadlineRef = useRef(null);
  const heroParagraphRef = useRef(null);
  const heroActionsRef = useRef(null);

  const introSectionRef = useRef(null);
  const introTextRef = useRef(null);

  const capabilitiesSectionRef = useRef(null);
  const capabilitiesHeaderRef = useRef(null);
  const capabilitiesGridRef = useRef(null);

  const howItWorksSectionRef = useRef(null);
  const howItWorksHeaderRef = useRef(null);
  const howItWorksGridRef = useRef(null);

  const aboutTeaserSectionRef = useRef(null);
  const aboutTeaserCopyRef = useRef(null);

  const ctaSectionRef = useRef(null);
  const ctaInnerRef = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        '(prefers-reduced-motion: no-preference)',
        () => {
          if (heroHeadlineRef.current) {
            SplitText.create(heroHeadlineRef.current, {
              type: 'lines',
              mask: 'lines',
              autoSplit: true,
              onSplit(self) {
                return gsap.from(self.lines, {
                  yPercent: 100,
                  autoAlpha: 0,
                  duration: 0.85,
                  ease: 'power3.out',
                  stagger: 0.1,
                  clearProps: 'transform,visibility',
                });
              },
            });
          }

          const heroFollowTargets = [heroParagraphRef.current, heroActionsRef.current].filter(
            Boolean
          );
          if (heroFollowTargets.length) {
            gsap.from(heroFollowTargets, {
              y: 18,
              autoAlpha: 0,
              duration: 0.7,
              delay: 0.35,
              ease: 'power2.out',
              stagger: 0.12,
              clearProps: 'transform,visibility',
            });
          }

          if (introTextRef.current && introSectionRef.current) {
            revealOnScroll(introTextRef.current, introSectionRef.current);
          }

          if (capabilitiesSectionRef.current && capabilitiesHeaderRef.current) {
            revealOnScroll(capabilitiesHeaderRef.current, capabilitiesSectionRef.current);
          }
          if (capabilitiesGridRef.current) {
            const cards = capabilitiesGridRef.current.querySelectorAll('[data-feature-card]');
            if (cards.length) {
              revealOnScroll(cards, capabilitiesGridRef.current, { stagger: 0.1 });
            }
          }

          if (howItWorksSectionRef.current && howItWorksHeaderRef.current) {
            revealOnScroll(howItWorksHeaderRef.current, howItWorksSectionRef.current);
          }
          if (howItWorksGridRef.current) {
            const steps = howItWorksGridRef.current.querySelectorAll('[data-step-item]');
            if (steps.length) {
              revealOnScroll(steps, howItWorksGridRef.current, { stagger: 0.1 });
            }
          }

          if (aboutTeaserCopyRef.current && aboutTeaserSectionRef.current) {
            revealOnScroll(aboutTeaserCopyRef.current, aboutTeaserSectionRef.current);
          }

          if (ctaInnerRef.current && ctaSectionRef.current) {
            revealOnScroll(Array.from(ctaInnerRef.current.children), ctaSectionRef.current, {
              stagger: 0.12,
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

  return (
    <PublicLayout>
      <div ref={pageRef}>
        {/* HERO SECTION */}
        <section className="relative border-b border-primary/15 overflow-hidden">
          <div className="max-w-[1280px] mx-auto px-5 md:px-page-margin pt-8 pb-12 md:pt-12 md:pb-20 grid grid-cols-12 gap-6 md:gap-8 items-center relative">
            <div className="col-span-12 lg:col-span-7 lg:col-start-1 lg:row-start-1 z-10 flex flex-col gap-6">
              <p className="font-label text-label-sm md:text-label-md uppercase text-secondary tracking-widest">
                AN AI ASSISTANT FOR THE INDIAN PENAL CODE
              </p>
              <h1
                ref={heroHeadlineRef}
                className="font-display italic uppercase text-display-lg-mobile md:text-display-lg text-primary"
              >
                UNDERSTAND THE LAW. ASK WITH CONFIDENCE.
              </h1>
            </div>

            <div className="col-span-12 lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:row-span-2 flex justify-center lg:justify-end relative">
              <div className="w-full lg:max-w-md border border-primary/15 bg-background p-2">
                <ArchivalImage
                  filename="lady-justice.png"
                  alt="Dithered monochrome statue of Lady Justice holding scales"
                  parallax
                  wrapperClassName="w-full h-64 md:h-[460px]"
                  className="w-full h-full object-cover object-top grayscale contrast-125"
                  fallbackClassName="w-full h-64 md:h-[460px]"
                />
              </div>
            </div>

            <div className="col-span-12 lg:col-span-7 lg:col-start-1 lg:row-start-2 z-10 flex flex-col gap-6">
              <p
                ref={heroParagraphRef}
                className="font-body text-body-md md:text-body-lg text-secondary max-w-xl text-pretty leading-relaxed"
              >
                Explore the Indian Penal Code with an AI-powered legal assistant that helps you
                understand legal sections, terminology, and provisions through intelligent
                document-based retrieval.
              </p>
              <div
                ref={heroActionsRef}
                className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 md:gap-4 pt-1 md:pt-2"
              >
                <PrimaryButton to="/chat" className="w-full sm:w-auto">
                  Start Exploring
                </PrimaryButton>
                <SecondaryButton to="/about" className="w-full sm:w-auto">
                  Learn More
                </SecondaryButton>
              </div>
            </div>

            <div className="col-span-12 flex justify-end pt-2 md:pt-4">
              <span className="font-label text-label-sm uppercase text-secondary tracking-widest">
                INDIAN PENAL CODE · SOURCE-BASED
              </span>
            </div>
          </div>
        </section>

        {/* INTRO STATEMENT */}
        <section ref={introSectionRef} className="border-b border-primary/15">
          <div className="max-w-[1280px] mx-auto px-5 md:px-page-margin py-10 md:py-section">
            <p
              ref={introTextRef}
              className="font-label text-label-lg md:text-headline-md uppercase text-primary leading-relaxed indent-8 md:indent-20 max-w-5xl text-pretty"
            >
              STATUTORY LANGUAGE WAS WRITTEN FOR COURTS, NOT CITIZENS. CHATVOCATE READS THE
              INDIAN PENAL CODE DIRECTLY AND RETURNS CLEAR, SOURCE-CITED ANSWERS WITHOUT LEGAL
              JARGON OR GUESSWORK.
            </p>
          </div>
          <div className="w-full border-t border-primary/15">
            <ArchivalImage
              filename="particle-divider.png"
              alt="Dithered monochrome dust and particle divider"
              parallax
              wrapperClassName="w-full h-24 md:h-36"
              className="w-full h-full object-cover grayscale contrast-125 opacity-80"
              fallbackClassName="w-full h-24 md:h-36 opacity-80"
            />
          </div>
        </section>

        {/* CAPABILITIES */}
        <section ref={capabilitiesSectionRef} className="border-b border-primary/15">
          <div className="max-w-[1280px] mx-auto px-5 md:px-page-margin py-12 md:py-section-lg flex flex-col gap-8 md:gap-12">
            <div ref={capabilitiesHeaderRef} className="flex items-baseline justify-between">
              <h2 className="font-display italic uppercase text-display-md-mobile md:text-display-md text-primary">
                CAPABILITIES
              </h2>
              <span className="hidden md:inline font-label text-label-sm uppercase text-secondary">
                01 — 04
              </span>
            </div>

            <div
              ref={capabilitiesGridRef}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8 items-stretch"
            >
              {CAPABILITIES.map((item) => (
                <FeatureCard
                  key={item.number}
                  number={item.number}
                  title={item.title}
                  description={item.description}
                  icon={item.icon}
                />
              ))}
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section ref={howItWorksSectionRef} className="border-b border-primary/15">
          <div className="max-w-[1280px] mx-auto px-5 md:px-page-margin py-12 md:py-section-lg grid grid-cols-12 gap-6 md:gap-10 items-center">
            <div
              ref={howItWorksHeaderRef}
              className="col-span-12 lg:col-span-9 lg:col-start-1 lg:row-start-1"
            >
              <h2 className="font-display italic uppercase text-display-md-mobile md:text-display-md text-primary">
                HOW IT WORKS
              </h2>
            </div>

            <div className="col-span-12 lg:col-span-3 lg:col-start-10 lg:row-start-1 lg:row-span-2 flex justify-start lg:justify-center">
              <div className="border border-primary/15 bg-background p-2 md:p-3 w-48 md:w-full md:max-w-xs">
                <ArchivalImage
                  filename="halftone-eye.png"
                  alt="Dithered monochrome halftone eye"
                  parallax
                  wrapperClassName="w-full aspect-square"
                  className="w-full h-full object-cover grayscale contrast-125"
                  fallbackClassName="w-full aspect-square"
                />
              </div>
            </div>

            <div
              ref={howItWorksGridRef}
              className="col-span-12 lg:col-span-9 lg:col-start-1 lg:row-start-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6"
            >
              {HOW_IT_WORKS_STEPS.map((step) => (
                <div
                  key={step.number}
                  data-step-item="true"
                  className="border-t border-primary/15 pt-3 md:pt-5 flex flex-col gap-2"
                >
                  <div className="flex items-center gap-3 lg:flex-col lg:items-start lg:gap-2">
                    <span className="font-label text-label-sm md:text-label-md text-secondary">
                      {step.number}
                    </span>
                    <h3 className="font-label text-label-md uppercase text-primary md:whitespace-nowrap">
                      {step.title}
                    </h3>
                  </div>
                  <p className="hidden md:block font-body text-body-sm text-secondary">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ABOUT TEASER */}
        <section ref={aboutTeaserSectionRef} className="border-b border-primary/15">
          <div className="max-w-[1280px] mx-auto px-5 md:px-page-margin py-12 md:py-section-lg grid grid-cols-12 gap-5 md:gap-12 items-center">
            <div className="col-span-12 md:col-span-6">
              <div className="border border-primary/15 bg-background p-2">
                <ArchivalImage
                  filename="glowing-hands.png"
                  alt="Grainy monochrome glowing hands"
                  parallax
                  wrapperClassName="w-full h-48 md:h-80"
                  className="w-full h-full object-cover grayscale contrast-125"
                  fallbackClassName="w-full h-48 md:h-80"
                />
              </div>
            </div>

            <div
              ref={aboutTeaserCopyRef}
              className="col-span-12 md:col-span-6 flex flex-col gap-4 md:gap-6"
            >
              <span className="hidden md:inline font-label text-label-md uppercase text-secondary">
                ABOUT CHATVOCATE
              </span>
              <h2 className="font-headline italic uppercase text-headline-lg-mobile md:text-headline-lg text-primary">
                BUILT FOR CLARITY, VERIFIABILITY, AND PUBLIC ACCESS.
              </h2>
              <p className="font-body text-body-md md:text-body-lg text-secondary leading-relaxed text-pretty">
                Chatvocate reads directly from the Indian Penal Code so students, researchers,
                and citizens can understand legal provisions with clear, verifiable sources.
              </p>
              <div>
                <Link
                  to="/about"
                  className="font-label text-label-md uppercase text-primary border-b border-primary/40 pb-1 hover:border-primary transition-colors duration-state-change"
                >
                  READ MORE -&gt;
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* FINAL CTA */}
        <section ref={ctaSectionRef} className="border-b border-primary/15">
          <div
            ref={ctaInnerRef}
            className="max-w-[1280px] mx-auto px-5 md:px-page-margin py-12 md:py-section-lg flex flex-col items-center text-center gap-6 md:gap-8"
          >
            <h2 className="font-display italic uppercase text-display-md-mobile md:text-display-md text-primary max-w-3xl text-balance">
              START EXPLORING THE INDIAN PENAL CODE.
            </h2>
            <PrimaryButton to="/chat" className="w-full sm:w-auto">
              Try Chatvocate
            </PrimaryButton>
          </div>
        </section>
      </div>
    </PublicLayout>
  );
}
