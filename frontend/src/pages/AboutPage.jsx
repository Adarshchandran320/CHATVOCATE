import { useRef } from 'react';
import ArchivalImage from '../components/ArchivalImage';
import PublicLayout from '../components/PublicLayout';
import SectionHeading from '../components/SectionHeading';
import { applySubtleParallax, gsap, revealOnScroll, useGSAP } from '../lib/gsap';

const MAIN_FEATURES = [
  {
    title: 'Source-Cited Answers',
    description: 'Every response shows the exact section and page reference.',
  },
  {
    title: 'Plain-Language Questions',
    description: 'Ask by situation, legal term, or exact IPC section number.',
  },
  {
    title: 'Saved Conversations',
    description: 'Keep and revisit your past questions when signed in.',
  },
  {
    title: 'Quick & Full-Screen Views',
    description: 'Use the quick floating panel or open a full-page reading view.',
  },
];

const ANSWER_STEPS = [
  {
    number: '01',
    title: 'Ask a question',
    description:
      'Type any question about an IPC section, offence, or legal term in plain English.',
    highlightMobile: false,
  },
  {
    number: '02',
    title: 'We find the relevant IPC sections',
    description:
      'Chatvocate locates the matching chapters and provisions in the Indian Penal Code.',
    highlightMobile: false,
  },
  {
    number: '03',
    title: 'We write a clear summary',
    description:
      'The statutory wording is explained in calm, readable language without jargon.',
    highlightMobile: false,
  },
  {
    number: '04',
    title: 'You get an answer with sources',
    description:
      'Read the explanation alongside the exact section and page references.',
    highlightMobile: true,
  },
];

export default function AboutPage() {
  const pageRef = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        '(prefers-reduced-motion: no-preference)',
        () => {
          const hero = pageRef.current?.querySelector('[data-about-hero]');
          if (hero) {
            gsap.from(hero, {
              y: 18,
              autoAlpha: 0,
              duration: 0.75,
              ease: 'power2.out',
              clearProps: 'transform,visibility',
            });
          }

          const sections = pageRef.current?.querySelectorAll('[data-about-section]');
          sections?.forEach((sec) => {
            const inner = sec.firstElementChild;
            if (inner) {
              revealOnScroll(inner, sec);
            }
          });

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
        {/* Page Header */}
        <section className="border-b border-primary/15">
          <div
            data-about-hero="true"
            className="max-w-[1280px] mx-auto px-5 md:px-page-margin py-10 md:py-section"
          >
          <span className="font-label text-label-sm md:text-label-md uppercase text-secondary block mb-3 md:mb-4">
            ABOUT CHATVOCATE · INDIAN PENAL CODE ASSISTANT
          </span>
          <h1 className="font-display italic uppercase text-display-lg-mobile md:text-display-lg text-primary max-w-4xl text-balance">
            MAKING STATUTORY LAW LEGIBLE FOR EVERYONE.
          </h1>
        </div>
      </section>

      {/* 01 Mission */}
      <section data-about-section="true" className="border-b border-primary/15">
        <div className="max-w-[1280px] mx-auto px-5 md:px-page-margin py-8 md:py-16 grid grid-cols-12 gap-4 md:gap-8">
          <div className="col-span-12 md:col-span-4">
            <SectionHeading number="01" title="MISSION" />
          </div>
          <div className="col-span-12 md:col-span-8">
            <p className="font-body text-body-md md:text-body-lg text-secondary leading-relaxed max-w-prose">
              Chatvocate exists to lower the barrier to reading and understanding the Indian Penal
              Code. It gives students, researchers, and citizens a calm, transparent place to read
              legal provisions alongside their exact section and page references.
            </p>
          </div>
        </div>
      </section>

      {/* 02 Problem Statement */}
      <section data-about-section="true" className="border-b border-primary/15">
        <div className="max-w-[1280px] mx-auto px-5 md:px-page-margin py-8 md:py-16 grid grid-cols-12 gap-4 md:gap-8">
          <div className="col-span-12 md:col-span-4">
            <SectionHeading number="02" title="PROBLEM STATEMENT" />
          </div>
          <div className="col-span-12 md:col-span-8">
            <p className="font-body text-body-md md:text-body-lg text-secondary leading-relaxed max-w-prose">
              Legal codes are dense, cross-referenced, and written in formal prose. General-purpose
              chatbots often invent section numbers or mix up laws from different countries, making
              them unreliable for studying Indian criminal law.
            </p>
          </div>
        </div>
      </section>

      {/* 03 Proposed Solution */}
      <section data-about-section="true" className="border-b border-primary/15">
        <div className="max-w-[1280px] mx-auto px-5 md:px-page-margin py-8 md:py-16 grid grid-cols-12 gap-4 md:gap-8 items-center">
          <div className="col-span-12 md:col-span-4">
            <SectionHeading number="03" title="PROPOSED SOLUTION" />
          </div>
          <div className="col-span-12 md:col-span-5">
            <p className="font-body text-body-md md:text-body-lg text-secondary leading-relaxed">
              Chatvocate searches the official Indian Penal Code directly and bases every answer on
              the exact sections it finds, showing section and page citations alongside every
              explanation.
            </p>
          </div>
          <div className="hidden md:block md:col-span-3">
            <div className="border border-primary/15 p-2 bg-background">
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
        </div>
      </section>

      {/* 04 Main Features */}
      <section data-about-section="true" className="border-b border-primary/15">
        <div className="max-w-[1280px] mx-auto px-5 md:px-page-margin py-8 md:py-16 grid grid-cols-12 gap-4 md:gap-8">
          <div className="col-span-12 md:col-span-4">
            <SectionHeading number="04" title="MAIN FEATURES" />
          </div>
          <div className="col-span-12 md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
            {MAIN_FEATURES.map((feature) => (
              <div
                key={feature.title}
                className="border-t border-primary/15 pt-4 flex flex-col gap-1"
              >
                <span className="font-label text-label-md uppercase text-primary">
                  {feature.title}
                </span>
                <p className="font-body text-body-md text-secondary">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 05 How Chatvocate Answers You */}
      <section data-about-section="true" className="border-b border-primary/15">
        <div className="max-w-[1280px] mx-auto px-5 md:px-page-margin py-8 md:py-16 flex flex-col gap-5 md:gap-10">
          <SectionHeading number="05" title="HOW CHATVOCATE ANSWERS YOU" />

          {/* Mobile step stack matching AboutMobile */}
          <div className="flex flex-col gap-2 sm:hidden">
            {ANSWER_STEPS.map((step) => (
              <div
                key={step.number}
                className={`px-3 py-2 font-label text-label-sm uppercase ${
                  step.highlightMobile
                    ? 'border border-primary bg-primary text-on-primary'
                    : 'border border-primary/20 bg-surface text-primary'
                }`}
              >
                {step.number} {step.title}
              </div>
            ))}
          </div>

          {/* Tablet/Desktop step grid matching AboutDesktop */}
          <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {ANSWER_STEPS.map((step) => (
              <div
                key={step.number}
                className="border-t border-primary/15 pt-5 flex flex-col gap-2"
              >
                <span className="font-label text-label-md text-secondary">{step.number}</span>
                <h3 className="font-label text-label-md uppercase text-primary">{step.title}</h3>
                <p className="font-body text-body-sm text-secondary">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 06 Limitations */}
      <section data-about-section="true" className="border-b border-primary/15">
        <div className="max-w-[1280px] mx-auto px-5 md:px-page-margin py-8 md:py-16 grid grid-cols-12 gap-4 md:gap-8">
          <div className="col-span-12 md:col-span-4">
            <SectionHeading number="06" title="LIMITATIONS" />
          </div>
          <div className="col-span-12 md:col-span-8">
            <p className="font-body text-body-md md:text-body-lg text-secondary leading-relaxed max-w-prose">
              Chatvocate draws only from the Indian Penal Code text included in this assistant. It
              does not track live Supreme Court or High Court case law updates, state-specific
              amendments, or procedural rules outside the Indian Penal Code.
            </p>
          </div>
        </div>
      </section>

      {/* 07 Legal Disclaimer */}
      <section id="legal-disclaimer" data-about-section="true" className="border-b border-primary/15">
        <div className="max-w-[1280px] mx-auto px-5 md:px-page-margin py-8 md:py-16">
          <div className="border border-primary/30 bg-surface p-5 md:p-8 rounded-sm flex flex-col gap-3 md:gap-4">
            <div className="flex items-center justify-between gap-4">
              <span className="font-label text-label-sm md:text-label-md uppercase text-secondary">
                07 · LEGAL DISCLAIMER
              </span>
              <span className="hidden sm:inline font-label text-label-sm uppercase text-secondary">
                EDUCATIONAL USE ONLY
              </span>
            </div>
            <p className="font-body text-body-md md:text-body-lg text-primary leading-relaxed">
              Chatvocate is an educational legal information assistant and does not provide legal
              advice, representation, or an attorney-client relationship. Note that the Indian
              Penal Code (IPC) was replaced by the Bharatiya Nyaya Sanhita (BNS) effective 1 July
              2024; always consult a qualified advocate for current legal matters.
            </p>
          </div>
        </div>
      </section>
      </div>
    </PublicLayout>
  );
}
