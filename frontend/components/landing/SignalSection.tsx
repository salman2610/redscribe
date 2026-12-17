'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function SignalSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.signal-left-reveal', {
        y: 36,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 72%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="signal"
      ref={sectionRef}
      className="relative z-10 flex min-h-screen w-full flex-col justify-between overflow-x-hidden border-t border-[#141413]/12 bg-[#f2ede4] text-[#141413]"
    >
      {/* Top Full-Bleed Eyebrow Bar */}
      <div className="flex w-full items-center gap-5 border-b border-[#141413]/12 px-6 py-5 md:px-12 lg:px-16">
        <span className="shrink-0 font-code text-[11px] font-medium tracking-[0.16em] text-[#57534b] uppercase">
          02 / SIGNAL
        </span>
        <div className="h-px w-full bg-[#141413]/12" />
      </div>

      {/* Left-aligned content; Right side open for the traveling 3D book */}
      <div className="grid w-full flex-1 grid-cols-1 items-center bg-gradient-to-b from-transparent via-[#f2ede4]/95 to-[#f2ede4] px-6 pb-14 pt-[40vh] md:px-12 lg:grid-cols-12 lg:bg-none lg:px-16 lg:py-14">
        <div className="lg:col-span-5">
          <h2 className="signal-left-reveal font-editorial text-[clamp(3.3rem,6vw,5.8rem)] leading-[0.92] tracking-[-0.025em] text-[#141413]">
            Somewhere in the noise, a <em className="italic text-[#b81d24]">finding.</em>
          </h2>

          <p className="signal-left-reveal mt-7 max-w-[460px] font-code text-[13.5px] leading-[1.8] text-[#45423d]">
            Drop in Nmap, Burp, Nessus, ZAP or Nuclei output. RedScribe isolates
            the line that matters: SQL Injection in Login Form, at{' '}
            <span className="font-semibold text-[#141413]">app.acme-corp.com/login</span>,
            parameter <span className="font-semibold text-[#141413]">username</span>.
          </p>

          <div className="signal-left-reveal mt-10 border-t border-[#141413]/15 pt-6 font-code text-[12.5px]">
            <dl className="space-y-3">
              <div className="grid grid-cols-[110px_1fr] items-baseline gap-4">
                <dt className="text-[10.5px] tracking-[0.12em] text-[#6d6961] uppercase">
                  FINDING:
                </dt>
                <dd className="font-semibold text-[#141413]">SQL Injection in Login Form</dd>
              </div>
              <div className="grid grid-cols-[110px_1fr] items-baseline gap-4">
                <dt className="text-[10.5px] tracking-[0.12em] text-[#6d6961] uppercase">
                  TARGET:
                </dt>
                <dd className="text-[#252422]">app.acme-corp.com/login</dd>
              </div>
              <div className="grid grid-cols-[110px_1fr] items-baseline gap-4">
                <dt className="text-[10.5px] tracking-[0.12em] text-[#6d6961] uppercase">
                  PARAMETER:
                </dt>
                <dd className="text-[#252422]">username</dd>
              </div>
              <div className="grid grid-cols-[110px_1fr] items-baseline gap-4">
                <dt className="text-[10.5px] tracking-[0.12em] text-[#6d6961] uppercase">
                  CVSS:
                </dt>
                <dd className="font-semibold text-[#b81d24]">9.8 CRITICAL</dd>
              </div>
              <div className="grid grid-cols-[110px_1fr] items-baseline gap-4">
                <dt className="text-[10.5px] tracking-[0.12em] text-[#6d6961] uppercase">
                  CWE:
                </dt>
                <dd className="text-[#252422]">CWE-89</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
