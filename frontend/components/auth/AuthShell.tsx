'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';

interface AuthShellProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

const FEATURES = [
  'Nmap, Burp Suite & Nessus XML parsing',
  'AI enrichment via Ollama / Gemini / Claude',
  'CVSS 3.1 scoring & OWASP / CWE mapping',
  'Executive summary & attack chain synthesis',
  'Client-ready PDF, DOCX & live share links',
];

export function AuthShell({
  eyebrow,
  title,
  subtitle,
  children,
}: AuthShellProps) {
  return (
    <div className="rs-grain relative min-h-screen w-full overflow-hidden bg-[#f2ede4] text-[#141413] lg:grid lg:grid-cols-12">
      {/* Left Editorial Studio Panel */}
      <aside className="relative hidden flex-col justify-between overflow-hidden border-r border-[#141413]/12 p-12 lg:col-span-6 lg:flex xl:p-16">
        {/* Diagonal Crimson Ribbon */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[-60px] top-[-10%] z-0 h-[120%] w-[180px] skew-x-[-16deg] bg-gradient-to-b from-[#981219] via-[#b81d24] to-[#7a0e13] opacity-95"
        />

        {/* Subtle Rotating Mechanical Gear Watermark */}
        <motion.svg
          aria-hidden="true"
          viewBox="0 0 400 400"
          animate={{ rotate: 360 }}
          transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
          className="pointer-events-none absolute -bottom-28 -right-20 z-0 h-[420px] w-[420px] opacity-[0.12]"
        >
          <g transform="translate(200,200)">
            {Array.from({ length: 16 }).map((_, i) => (
              <rect
                key={i}
                x="-16"
                y="-190"
                width="32"
                height="36"
                rx="3"
                fill="#8e1117"
                transform={`rotate(${i * 22.5})`}
              />
            ))}
            <circle r="158" fill="none" stroke="#9e141b" strokeWidth="26" />
            <circle r="54" fill="#8e1117" />
          </g>
        </motion.svg>

        {/* Top Bar: Original Logo + Case Tag */}
        <div className="relative z-10 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center transition-transform duration-300 hover:scale-[1.03]"
          >
            <img
              src="/logo_light_trim.png"
              alt="RedScribe"
              className="h-10 w-auto object-contain"
            />
          </Link>

          <span className="inline-flex items-center gap-2 border border-[#141413]/15 bg-[#faf8f3]/90 px-3 py-1.5 font-code text-[10.5px] tracking-[0.14em] text-[#3a3731] uppercase backdrop-blur-sm">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#b81d24]" />
            Case RS-2026
          </span>
        </div>

        {/* Center Editorial Headline */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 max-w-[490px]"
        >
          <div className="mb-5 flex items-center gap-4">
            <span className="font-code text-[11px] font-medium tracking-[0.16em] text-[#4d4a44] uppercase">
              BUILT FOR OPERATORS
            </span>
            <span className="h-[1.5px] w-12 bg-[#b81d24]" />
          </div>

          <h1 className="font-sans text-[clamp(2.8rem,4.4vw,4.5rem)] font-bold leading-[0.94] tracking-[-0.035em] text-[#141413]">
            Raw scans.
            <br />
            <span
              className="font-bold italic text-[#b81d24]"
              style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
            >
              Client-ready
            </span>
            <br />
            reports.
          </h1>

          <p className="mt-6 max-w-[410px] font-code text-[13.5px] leading-[1.78] text-[#45423d]">
            Upload your Nmap, Burp, and Nessus outputs. AI parses, enriches, and
            structures every finding into signed deliverables in minutes.
          </p>
        </motion.div>

        {/* Bottom Capability List */}
        <div className="relative z-10 border-t border-[#141413]/15 pt-6">
          <div className="grid grid-cols-1 gap-2.5">
            {FEATURES.map((item) => (
              <div
                key={item}
                className="flex items-center gap-3 font-code text-[11.5px] text-[#3a3731]"
              >
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#b81d24]" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </aside>

      {/* Right Paper Form Area */}
      <main className="relative flex min-h-screen flex-col justify-between px-6 py-8 md:px-12 lg:col-span-6 lg:px-16">
        {/* Top Navigation Row */}
        <div className="flex items-center justify-between">
          <Link href="/" className="lg:hidden">
            <img
              src="/logo_light_trim.png"
              alt="RedScribe"
              className="h-8 w-auto object-contain"
            />
          </Link>
          <Link
            href="/"
            className="ml-auto inline-flex items-center gap-2 font-code text-[11.5px] text-[#57534b] transition-colors hover:text-[#b81d24]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to overview
          </Link>
        </div>

        {/* Center Paper Dossier Form Card */}
        <div className="mx-auto my-auto w-full max-w-[440px] py-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="relative"
          >
            {/* Stacked Paper Layers */}
            <div className="absolute -right-2 top-2 h-full w-full rounded-[2px] border border-[#141413]/10 bg-[#e2dcd0]" />
            <div className="absolute -right-1 top-1 h-full w-full rounded-[2px] border border-[#141413]/10 bg-[#ece7dc]" />

            {/* Top Sheet */}
            <div className="relative rounded-[2px] border border-[#141413]/18 bg-[#faf8f3] p-7 shadow-[0_24px_60px_rgba(20,20,19,0.12)] sm:p-9">
              <div className="mb-3 flex items-center gap-3">
                <span className="font-code text-[10.5px] font-medium tracking-[0.16em] text-[#b81d24] uppercase">
                  {eyebrow}
                </span>
                <span className="h-px flex-1 bg-[#141413]/12" />
              </div>

              <h2
                className="text-[38px] font-bold italic leading-none tracking-[-0.02em] text-[#141413]"
                style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
              >
                {title}
              </h2>
              <p className="mt-2.5 font-code text-[12px] text-[#57534b]">
                {subtitle}
              </p>

              <div className="mt-7">{children}</div>
            </div>
          </motion.div>
        </div>

        {/* Bottom Copyright Strip */}
        <div className="flex items-center justify-between border-t border-[#141413]/10 pt-4 font-code text-[10.5px] text-[#6d6961]">
          <span>© 2026 RedScribe</span>
          <span>BETTER REPORTS. FASTER.</span>
        </div>
      </main>
    </div>
  );
}
