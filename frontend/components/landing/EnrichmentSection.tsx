'use client';

import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ChevronRight } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const PIPELINE_STEPS = [
  {
    id: 'upload',
    label: 'Upload XML',
    note: 'Ingest raw Nmap, Burp Suite, Nessus, or Nikto XML exports in seconds.',
  },
  {
    id: 'enrich',
    label: 'AI Enrich',
    note: 'Generate business impact, attack narrative, CWE mapping, and remediation.',
  },
  {
    id: 'dedup',
    label: 'Deduplicate',
    note: 'Merge overlapping scanner alerts into clean, unique findings.',
  },
  {
    id: 'evidence',
    label: 'Evidence',
    note: 'Attach HTTP requests, terminal output, and screenshots per finding.',
  },
  {
    id: 'pdf',
    label: 'PDF',
    note: 'Compile a multi-page branded PDF with cover, index, and risk heatmap.',
  },
  {
    id: 'docx',
    label: 'DOCX',
    note: 'Export editable Word documents ready for enterprise QA review.',
  },
  {
    id: 'share',
    label: 'Share link',
    note: 'Publish a read-only client portal link — no login required.',
  },
];

export function EnrichmentSection() {
  const [activeStep, setActiveStep] = useState('enrich');
  const sectionRef = useRef<HTMLElement>(null);
  const cvssRef = useRef<HTMLSpanElement>(null);

  const currentStep = PIPELINE_STEPS.find((s) => s.id === activeStep)!;

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.enrich-reveal', {
        y: 36,
        opacity: 0,
        duration: 0.85,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 68%',
          once: true,
        },
      });

      if (cvssRef.current) {
        const counter = { val: 0 };
        gsap.to(counter, {
          val: 9.8,
          duration: 1.2,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 65%',
            once: true,
          },
          onUpdate: () => {
            if (cvssRef.current) {
              cvssRef.current.textContent = counter.val.toFixed(1);
            }
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="enrichment"
      ref={sectionRef}
      className="relative z-10 flex min-h-screen w-full flex-col justify-between overflow-x-hidden border-t border-[#141413]/12 bg-[#f2ede4] text-[#141413]"
    >
      {/* Top Full-Bleed Eyebrow Bar */}
      <div className="flex w-full items-center gap-5 border-b border-[#141413]/12 px-6 py-5 md:px-12 lg:px-16">
        <span className="shrink-0 font-code text-[11px] font-medium tracking-[0.16em] text-[#57534b] uppercase">
          03 / ENRICHMENT
        </span>
        <div className="h-px w-full bg-[#141413]/12" />
      </div>

      {/* Right-aligned content; Left side open for the traveling 3D book */}
      <div className="grid w-full flex-1 grid-cols-1 items-center bg-gradient-to-b from-transparent via-[#f2ede4]/95 to-[#f2ede4] px-6 pb-12 pt-[40vh] md:px-12 lg:grid-cols-12 lg:bg-none lg:px-16 lg:py-12">
        <div className="lg:col-span-6 lg:col-start-7">
          <h2 className="enrich-reveal font-editorial text-[clamp(3.2rem,5.6vw,5.4rem)] leading-[0.92] tracking-[-0.025em] text-[#141413]">
            SQL Injection
            <br />
            in <em className="italic text-[#b81d24]">Login Form</em>
          </h2>

          {/* 4-Column Metadata Strip */}
          <div className="enrich-reveal mt-8 grid grid-cols-2 divide-y divide-[#141413]/15 border-y border-[#141413]/15 py-5 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
            <div className="pb-4 sm:pb-0 sm:pr-4">
              <div className="font-code text-[10px] tracking-[0.14em] text-[#6d6961] uppercase">
                APPLICATION
              </div>
              <div className="mt-2 font-code text-[12px] font-medium text-[#141413]">
                app.acme-corp.com
              </div>
            </div>
            <div className="py-4 sm:px-4 sm:py-0">
              <div className="font-code text-[10px] tracking-[0.14em] text-[#6d6961] uppercase">
                PARAMETER
              </div>
              <div className="mt-2 font-code text-[12px] font-medium text-[#141413]">
                username
              </div>
            </div>
            <div className="pt-4 sm:px-4 sm:pt-0">
              <div className="font-code text-[10px] tracking-[0.14em] text-[#6d6961] uppercase">
                CVSS
              </div>
              <div className="mt-1 flex items-baseline gap-2 sm:block">
                <span
                  ref={cvssRef}
                  className="font-editorial text-4xl leading-none text-[#b81d24]"
                >
                  9.8
                </span>
                <span className="block font-code text-[10px] font-semibold tracking-[0.12em] text-[#b81d24] uppercase">
                  CRITICAL
                </span>
              </div>
            </div>
            <div className="pt-4 sm:pl-4 sm:pt-0">
              <div className="font-code text-[10px] tracking-[0.14em] text-[#6d6961] uppercase">
                CWE
              </div>
              <div className="mt-2 font-code text-[13px] font-semibold text-[#141413]">
                CWE-89
              </div>
            </div>
          </div>

          {/* Impact + Remediation */}
          <div className="enrich-reveal mt-8 grid grid-cols-1 gap-7 sm:grid-cols-2 sm:divide-x sm:divide-[#141413]/12">
            <div className="sm:pr-5">
              <h3 className="font-code text-[11px] font-semibold tracking-[0.14em] text-[#141413] uppercase">
                IMPACT
              </h3>
              <p className="mt-3 font-code text-[12px] leading-[1.78] text-[#45423d]">
                A successful SQL injection allows an attacker to bypass
                authentication, access sensitive data, and gain control of the
                underlying database.
              </p>
            </div>
            <div className="sm:pl-6">
              <h3 className="font-code text-[11px] font-semibold tracking-[0.14em] text-[#141413] uppercase">
                REMEDIATION
              </h3>
              <ul className="mt-3 space-y-1.5 font-code text-[11.5px] leading-[1.68] text-[#45423d]">
                <li>• Use parameterized queries or prepared statements.</li>
                <li>• Validate and sanitize all user input.</li>
                <li>• Apply least privilege for database accounts.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Full-Bleed Interactive Pipeline Strip */}
      <div className="w-full border-t border-[#141413]/12 px-6 py-5 md:px-12 lg:px-16">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {PIPELINE_STEPS.map((step, i) => {
            const isActive = step.id === activeStep;
            return (
              <div key={step.id} className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveStep(step.id)}
                  className={`relative rounded-[2px] px-3.5 py-1.5 font-code text-[12px] transition-colors ${
                    isActive
                      ? 'font-semibold text-[#b81d24]'
                      : 'text-[#57534b] hover:text-[#141413]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="pipeline-active"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                      className="absolute inset-0 -z-10 rounded-[2px] border border-[#b81d24]/40 bg-[#b81d24]/10"
                    />
                  )}
                  {step.label}
                </button>
                {i < PIPELINE_STEPS.length - 1 && (
                  <ChevronRight className="h-3.5 w-3.5 text-[#141413]/30" />
                )}
              </div>
            );
          })}
        </div>
        <motion.p
          key={currentStep.id}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="mt-3 font-code text-[12px] text-[#45423d]"
        >
          <span className="mr-2 font-semibold text-[#b81d24]">→</span>
          {currentStep.note}
        </motion.p>
      </div>
    </section>
  );
}
