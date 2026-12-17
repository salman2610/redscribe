'use client';

import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowLeft,
  Layers,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { CreativeButton } from './CreativeButton';
import { ScrambleText } from './ScrambleText';

interface HeroSectionProps {
  ready: boolean;
  onOpenSample: () => void;
  onScrollNext: () => void;
}

const WORKFLOW_STEPS = [
  {
    num: '01',
    title: 'Import Findings',
    desc: 'From tools, scans or manual assessments.',
    client: 'Acme Technologies',
    assessment: 'Web Application VAPT',
    badge: 'NMAP · BURP · NESSUS',
  },
  {
    num: '02',
    title: 'Enrich with AI',
    desc: 'Add context, evidence and clear explanations.',
    client: 'Acme Technologies',
    assessment: 'AI CVSS & CWE Mapping',
    badge: 'CVSS 9.8 · CWE-89',
  },
  {
    num: '03',
    title: 'Generate Reports',
    desc: 'A professional, client-ready report in minutes.',
    client: 'Acme Technologies',
    assessment: 'Signed Executive PDF',
    badge: 'PDF · DOCX · SHARE LINK',
  },
];

const scrapbookItem = (delay = 0, initialRotate = -2.5) => ({
  hidden: {
    opacity: 0,
    y: 18,
    scale: 0.86,
    rotate: initialRotate,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: [0.86, 1.04, 1],
    rotate: [initialRotate, -initialRotate * 0.35, 0],
    transition: {
      duration: 0.58,
      delay,
      times: [0, 0.65, 1],
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
});

export function HeroSection({
  ready,
  onOpenSample,
  onScrollNext,
}: HeroSectionProps) {
  const [activeStep, setActiveStep] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);

  const prevStep = () => {
    const next = activeStep === 0 ? WORKFLOW_STEPS.length - 1 : activeStep - 1;
    setActiveStep(next);
  };
  const nextStep = () => {
    const next = activeStep === WORKFLOW_STEPS.length - 1 ? 0 : activeStep + 1;
    setActiveStep(next);
  };

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative z-10 flex min-h-screen w-full flex-col justify-between overflow-hidden bg-[#f2ede4] pt-20 text-[#141413]"
    >
      {/* Studio floor plane */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[34%] bg-gradient-to-t from-[#dfdad0] via-[#eae4da]/85 to-transparent"
      />

      {/* Diagonal Crimson Architectural Ribbon behind the 3D Report */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[52%] top-0 z-0 h-[38vh] w-[115px] -translate-x-1/2 skew-x-[-18deg] bg-gradient-to-b from-[#981219] via-[#b81d24] to-[#7a0e13] lg:h-[84%] lg:w-[205px]"
      />

      {/* Creative Bright Crimson Aura + Bold Thick Mechanical Gear behind the Center 3D PDF */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[46%] z-0 hidden -translate-x-1/2 -translate-y-1/2 lg:block"
      >
        {/* Bright Crimson Radial Studio Glow */}
        <motion.div
          animate={{ scale: [1, 1.09, 1], opacity: [0.9, 1, 0.9] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
          className="h-[760px] w-[760px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(204,24,33,0.48) 0%, rgba(184,29,36,0.22) 44%, transparent 72%)',
          }}
        />

        {/* Bold Thick Rotating Mechanical Gear (Bigger) */}
        <motion.svg
          viewBox="0 0 400 400"
          animate={{ rotate: 360 }}
          transition={{ duration: 34, repeat: Infinity, ease: 'linear' }}
          className="absolute left-1/2 top-1/2 h-[690px] w-[690px] -translate-x-1/2 -translate-y-1/2"
        >
          {/* 16 thick bold gear teeth */}
          <g transform="translate(200,200)">
            {Array.from({ length: 16 }).map((_, i) => (
              <rect
                key={i}
                x="-18"
                y="-192"
                width="36"
                height="40"
                rx="3"
                fill="#8e1117"
                transform={`rotate(${i * 22.5})`}
              />
            ))}
            {/* Outer thick gear rim */}
            <circle
              r="158"
              fill="none"
              stroke="#9e141b"
              strokeWidth="28"
            />
            {/* Inner dark accent ring */}
            <circle
              r="130"
              fill="none"
              stroke="#141413"
              strokeOpacity="0.22"
              strokeWidth="6"
            />
            {/* 6 thick mechanical spokes */}
            {Array.from({ length: 6 }).map((_, i) => (
              <rect
                key={i}
                x="-10"
                y="-145"
                width="20"
                height="145"
                fill="#9e141b"
                fillOpacity="0.65"
                transform={`rotate(${i * 60})`}
              />
            ))}
            <circle r="52" fill="#8e1117" />
          </g>
        </motion.svg>
      </div>

      {/* Main 3-Column Full-Bleed Architectural Hero */}
      <div className="relative z-10 mx-auto my-auto grid w-full grid-cols-1 items-center gap-6 bg-gradient-to-b from-transparent via-[#f2ede4]/95 to-[#f2ede4] px-6 pb-8 pt-[40vh] md:px-12 lg:grid-cols-12 lg:gap-6 lg:bg-none lg:px-16 lg:py-8">
        {/* Left Column */}
        <div className="lg:col-span-4">
          <motion.div
            variants={scrapbookItem(0.02, -2)}
            initial="hidden"
            animate={ready ? 'visible' : 'hidden'}
            className="mb-4 flex items-center gap-4 lg:mb-5"
          >
            <span className="font-code text-[10.5px] font-medium tracking-[0.16em] text-[#4d4a44] uppercase lg:text-[11px]">
              <ScrambleText text="PENTEST REPORTING PLATFORM" trigger={ready} />
            </span>
            <motion.span
              initial={{ scaleX: 0 }}
              animate={ready ? { scaleX: 1 } : { scaleX: 0 }}
              transition={{ duration: 0.7, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
              style={{ transformOrigin: 'left' }}
              className="h-[1.5px] w-12 bg-[#b81d24]"
            />
          </motion.div>

          <h1 className="font-sans text-[clamp(2.75rem,10.5vw,3.8rem)] font-bold leading-[0.92] tracking-[-0.035em] text-[#121211] lg:text-[clamp(4.1rem,7.2vw,7.4rem)]">
            <motion.span
              className="inline-block origin-bottom-left"
              variants={scrapbookItem(0.1, -3)}
              initial="hidden"
              animate={ready ? 'visible' : 'hidden'}
            >
              From
            </motion.span>
            <br />
            <motion.span
              className="inline-block origin-bottom-left"
              variants={scrapbookItem(0.2, 2.5)}
              initial="hidden"
              animate={ready ? 'visible' : 'hidden'}
            >
              Findings
            </motion.span>
          </h1>

          <motion.p
            variants={scrapbookItem(0.3, -1.5)}
            initial="hidden"
            animate={ready ? 'visible' : 'hidden'}
            className="mt-7 max-w-[400px] font-code text-[14.5px] leading-[1.78] text-[#45423d]"
          >
            Turn raw pentest results into clear, professional reports — with the
            help of AI.
          </motion.p>

          <div className="mt-8 flex flex-wrap items-center gap-5">
            <motion.div
              variants={scrapbookItem(0.4, -3.5)}
              initial="hidden"
              animate={ready ? 'visible' : 'hidden'}
            >
              <CreativeButton
                href="/register"
                label="Start Free Trial"
                cursorLabel="START"
              />
            </motion.div>

            <motion.p
              variants={scrapbookItem(0.55, -1)}
              initial="hidden"
              animate={ready ? 'visible' : 'hidden'}
              className="mt-4 max-w-[360px] border-l-2 border-[#b81d24] pl-3 font-code text-[11px] leading-[1.6] text-[#57534b]"
            >
              Backend is not hosted publicly —{' '}
              <a
                href="https://github.com/salman2610/redscribe"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#141413] underline decoration-[#b81d24] underline-offset-2 transition-colors hover:text-[#b81d24]"
              >
                clone the GitHub repo ↗
              </a>{' '}
              and run locally for full AI &amp; report generation.
            </motion.p>
          </div>
        </div>

        {/* Center Column: Open stage for fixed Three.js 3D Report Book */}
        <div className="hidden h-[420px] lg:col-span-4 lg:block" />

        {/* Right Column */}
        <div className="flex flex-col items-start lg:col-span-4 lg:pl-8">
          <div
            className="text-[clamp(2.4rem,8.5vw,3.4rem)] font-bold italic leading-[0.94] tracking-[-0.02em] lg:text-[clamp(3.2rem,5.4vw,5.6rem)]"
            style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
          >
            <motion.span
              variants={scrapbookItem(0.24, 2.5)}
              initial="hidden"
              animate={ready ? 'visible' : 'hidden'}
              className="block origin-bottom-left text-[#141413]"
            >
              to
            </motion.span>
            <motion.span
              variants={scrapbookItem(0.34, -2.5)}
              initial="hidden"
              animate={ready ? 'visible' : 'hidden'}
              className="relative block origin-bottom-left text-[#b81d24]"
            >
              Client-Ready
              <br />
              <span className="relative inline-block">
                Reports.
                <motion.span
                  aria-hidden="true"
                  initial={{ scaleX: 0 }}
                  animate={ready ? { scaleX: 1 } : { scaleX: 0 }}
                  transition={{ duration: 0.75, delay: 0.58, ease: [0.16, 1, 0.3, 1] }}
                  style={{ transformOrigin: 'left' }}
                  className="absolute -bottom-1.5 left-0 h-[3.5px] w-full bg-[#b81d24]/85"
                />
              </span>
            </motion.span>
          </div>

          {/* 3 Feature Pillars with hover micro-animations */}
          <div className="mt-10 grid w-full max-w-[380px] grid-cols-3 gap-5 pt-2">
            <motion.div
              variants={scrapbookItem(0.45, -3)}
              initial="hidden"
              animate={ready ? 'visible' : 'hidden'}
              whileHover={{ y: -4 }}
              className="group flex flex-col items-center text-center"
            >
              <Layers className="h-5 w-5 stroke-[1.5] text-[#141413] transition-transform duration-300 group-hover:scale-110 group-hover:text-[#b81d24]" />
              <span className="mt-2.5 font-sans text-[12px] font-medium leading-snug text-[#252422]">
                Structure
                <br />
                with AI
              </span>
            </motion.div>
            <motion.div
              variants={scrapbookItem(0.53, 2.5)}
              initial="hidden"
              animate={ready ? 'visible' : 'hidden'}
              whileHover={{ y: -4 }}
              className="group flex flex-col items-center text-center"
            >
              <ShieldCheck className="h-5 w-5 stroke-[1.5] text-[#141413] transition-transform duration-300 group-hover:scale-110 group-hover:text-[#b81d24]" />
              <span className="mt-2.5 font-sans text-[12px] font-medium leading-snug text-[#252422]">
                Stay
                <br />
                consistent
              </span>
            </motion.div>
            <motion.div
              variants={scrapbookItem(0.61, -2)}
              initial="hidden"
              animate={ready ? 'visible' : 'hidden'}
              whileHover={{ y: -4 }}
              className="group flex flex-col items-center text-center"
            >
              <Zap className="h-5 w-5 stroke-[1.5] text-[#141413] transition-transform duration-300 group-hover:scale-110 group-hover:text-[#b81d24]" />
              <span className="mt-2.5 font-sans text-[12px] font-medium leading-snug text-[#252422]">
                Deliver
                <br />
                faster
              </span>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Bottom Full-Bleed THE WORKFLOW Stepper Bar */}
      <div className="relative z-10 w-full border-t border-[#141413]/12 bg-[#f2ede4]/90 px-6 py-5 backdrop-blur-sm md:px-12 lg:px-16">
        <div className="mb-3 font-code text-[10px] font-semibold tracking-[0.16em] text-[#5e5a52] uppercase">
          THE WORKFLOW
        </div>

        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 lg:col-span-10">
            {WORKFLOW_STEPS.map((step, idx) => {
              const isActive = idx === activeStep;
              return (
                <motion.button
                  key={step.num}
                  type="button"
                  variants={scrapbookItem(0.55 + idx * 0.08, idx % 2 === 0 ? -1.5 : 1.5)}
                  initial="hidden"
                  animate={ready ? 'visible' : 'hidden'}
                  onClick={() => {
                    setActiveStep(idx);
                    if (idx === 1) onScrollNext();
                  }}
                  className={`group flex items-start justify-between gap-3 text-left transition-opacity ${
                    isActive ? 'opacity-100' : 'opacity-90 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 font-code text-[11px] font-semibold text-[#b81d24]">
                      {step.num}
                    </span>
                    <div>
                      <div className="font-sans text-[14.5px] font-semibold text-[#141413]">
                        {step.title}
                      </div>
                      <div className="mt-0.5 font-code text-[11.5px] leading-[1.55] text-[#57534b]">
                        {step.desc}
                      </div>
                    </div>
                  </div>
                  {idx < 2 && (
                    <ArrowRight className="mt-1 hidden h-3.5 w-3.5 shrink-0 text-[#57534b] sm:block" />
                  )}
                </motion.button>
              );
            })}
          </div>

          {/* 01 / 03 + Prev/Next Controls */}
          <div className="flex items-center justify-end gap-3 lg:col-span-2">
            <span className="font-code text-[11px] tracking-[0.12em] text-[#57534b]">
              {String(activeStep + 1).padStart(2, '0')} / 03
            </span>
            <motion.button
              type="button"
              onClick={prevStep}
              whileHover={{ scale: 1.12, x: -2 }}
              whileTap={{ scale: 0.92 }}
              aria-label="Previous workflow step"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#141413]/20 text-[#141413] transition-colors hover:border-[#b81d24] hover:bg-[#b81d24] hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
            </motion.button>
            <motion.button
              type="button"
              onClick={nextStep}
              whileHover={{ scale: 1.12, x: 2 }}
              whileTap={{ scale: 0.92 }}
              aria-label="Next workflow step"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#141413]/20 text-[#141413] transition-colors hover:border-[#b81d24] hover:bg-[#b81d24] hover:text-white"
            >
              <ArrowRight className="h-3.5 w-3.5" />
            </motion.button>
          </div>
        </div>
      </div>
    </section>
  );
}
