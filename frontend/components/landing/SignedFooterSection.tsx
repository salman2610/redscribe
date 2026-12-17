'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { CreativeButton } from './CreativeButton';

interface SignedFooterSectionProps {
  onOpenSample: () => void;
  onScrollTop: () => void;
}

export function SignedFooterSection({
  onOpenSample,
  onScrollTop,
}: SignedFooterSectionProps) {
  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="signed"
      className="relative z-10 flex min-h-screen w-full flex-col justify-between overflow-x-hidden border-t border-[#141413]/12 bg-[#f2ede4] text-[#141413]"
    >
      {/* Top Full-Bleed Brand + Hairline */}
      <div className="flex w-full items-center justify-between border-b border-[#141413]/12 px-6 py-5 md:px-12 lg:px-16">
        <span className="font-code text-[11px] font-medium tracking-[0.16em] text-[#57534b] uppercase">
          06 / SIGNED
        </span>
        <span className="font-code text-[10.5px] tracking-[0.14em] text-[#6d6961] uppercase">
          CLIENT-READY SIGN-OFF
        </span>
      </div>

      {/* Right-aligned CTA animatedly pushed right by the 3D PDF staying on the left */}
      <div className="grid w-full flex-1 grid-cols-1 items-start bg-gradient-to-b from-transparent via-[#f2ede4]/95 to-[#f2ede4] px-6 pb-16 pt-[40vh] md:px-12 lg:grid-cols-12 lg:bg-none lg:px-16 lg:pt-16">
        <motion.div
          initial={{ opacity: 0, x: -90 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ type: 'spring', stiffness: 110, damping: 16 }}
          className="flex flex-col items-start text-left lg:col-span-6 lg:col-start-7"
        >
          <div className="mb-4 font-code text-[11px] font-medium tracking-[0.16em] text-[#57534b] uppercase">
            READY TO SHIP
          </div>

          <h2 className="font-editorial text-[clamp(3.3rem,6vw,5.8rem)] leading-[0.94] tracking-[-0.025em] text-[#141413]">
            Stop writing.
            <br />
            <em className="italic text-[#b81d24]">Start shipping.</em>
          </h2>

          <p className="mt-6 max-w-[440px] font-code text-[13.5px] leading-[1.78] text-[#45423d]">
            Turn real findings into client-ready reports — faster, cleaner, and
            with confidence.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <CreativeButton
              href="/register"
              label="Get early access"
              size="lg"
              cursorLabel="JOIN"
            />
            <CreativeButton
              onClick={onOpenSample}
              label="View sample PDF"
              variant="outline"
              size="lg"
              cursorLabel="PDF"
            />
          </div>

          <div className="mt-6 max-w-[440px] border border-[#141413]/15 bg-[#faf8f3] px-4 py-3 font-code text-[11.5px] leading-[1.6] text-[#45423d]">
            <span className="font-semibold text-[#b81d24]">LOCAL SETUP:</span>{' '}
            Since the backend is not hosted, we recommend you{' '}
            <a
              href="https://github.com/salman2610/redscribe"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#141413] underline decoration-[#b81d24] underline-offset-2 transition-colors hover:text-[#b81d24]"
            >
              clone the GitHub repository ↗
            </a>{' '}
            and run it locally.
          </div>
        </motion.div>
      </div>

      {/* Compact Editorial Footer */}
      <footer className="w-full border-t border-[#141413]/15 bg-[#ece6db]/75 px-6 pb-6 pt-7 md:px-12 lg:px-16">
        <div className="grid grid-cols-1 gap-8 pb-6 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-4">
            <button
              type="button"
              onClick={onScrollTop}
              data-cursor-label="TOP"
              className="flex items-center text-left transition-transform duration-300 hover:scale-[1.03]"
            >
              <img
                src="/logo_light_trim.png"
                alt="RedScribe"
                className="h-7 w-auto object-contain"
              />
            </button>
            <p className="mt-2.5 max-w-[260px] font-code text-[11px] leading-[1.6] text-[#57534b]">
              AI-powered pentest reporting. Raw scans into client-ready PDF,
              DOCX, and live share links.
            </p>
          </div>

          {/* Product Column */}
          <div className="md:col-span-2">
            <div className="mb-2 font-code text-[9.5px] font-semibold tracking-[0.14em] text-[#6d6961] uppercase">
              Sections
            </div>
            <ul className="space-y-1.5 font-code text-[11px] text-[#3a3731]">
              {[
                ['hero', 'Platform'],
                ['signal', '02 Signal'],
                ['enrichment', '03 Enrichment'],
                ['redaction', '04 Redaction'],
                ['formats', '05 Formats'],
              ].map(([id, label]) => (
                <li key={id}>
                  <button
                    type="button"
                    onClick={() => scrollTo(id)}
                    className="transition-colors hover:text-[#b81d24]"
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Access Column */}
          <div className="md:col-span-3">
            <div className="mb-2 font-code text-[9.5px] font-semibold tracking-[0.14em] text-[#6d6961] uppercase">
              Access &amp; Docs
            </div>
            <ul className="space-y-1.5 font-code text-[11px] text-[#3a3731]">
              <li>
                <Link href="/login" className="transition-colors hover:text-[#b81d24]">
                  Log in
                </Link>
              </li>
              <li>
                <Link href="/register" className="transition-colors hover:text-[#b81d24]">
                  Create account
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenSample}
                  className="transition-colors hover:text-[#b81d24]"
                >
                  Sample report PDF
                </button>
              </li>
              <li>
                <Link href="/dashboard" className="transition-colors hover:text-[#b81d24]">
                  Workspace dashboard
                </Link>
              </li>
            </ul>
          </div>

          {/* Supported Scanners Column */}
          <div className="md:col-span-3">
            <div className="mb-2 font-code text-[9.5px] font-semibold tracking-[0.14em] text-[#6d6961] uppercase">
              Ingests
            </div>
            <div className="flex flex-wrap gap-1.5 font-code text-[10px] text-[#45423d]">
              {['Nmap XML', 'Burp Suite', 'Nessus', 'OWASP ZAP', 'Nuclei', 'Nikto'].map(
                (t) => (
                  <span
                    key={t}
                    className="border border-[#141413]/15 bg-[#faf8f3] px-2 py-0.5"
                  >
                    {t}
                  </span>
                )
              )}
            </div>
          </div>
        </div>

        {/* Bottom Attribution Strip */}
        <div className="flex flex-col items-start justify-between gap-3 border-t border-[#141413]/12 pt-4 sm:flex-row sm:items-center">
          <div className="font-code text-[10.5px] text-[#57534b]">
            © 2026 RedScribe · Better reports, faster.
          </div>

          <div className="flex flex-wrap items-center gap-4 font-code text-[10.5px] text-[#57534b]">
            <a
              href="https://salman2610.github.io/"
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-1 font-medium text-[#141413] transition-colors hover:text-[#b81d24]"
            >
              Built by <span className="text-[#b81d24] underline underline-offset-2">P Salmanul Faris</span>
              <ArrowUpRight className="h-3 w-3 text-[#b81d24] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
            <span className="text-[#141413]/20">·</span>
            <a
              href="https://www.linkedin.com/in/p-salmanul-faris-68b733249/"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[#b81d24]"
            >
              LinkedIn ↗
            </a>
          </div>
        </div>
      </footer>
    </section>
  );
}
