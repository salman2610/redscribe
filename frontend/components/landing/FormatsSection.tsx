'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { CreativeButton } from './CreativeButton';

interface FormatsSectionProps {
  onOpenSample: () => void;
}

export function FormatsSection({ onOpenSample }: FormatsSectionProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyShare = () => {
    navigator.clipboard?.writeText('https://secure.redscribe.com/share/abc123');
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section
      id="formats"
      className="relative z-10 flex min-h-screen w-full flex-col justify-between overflow-x-hidden border-t border-[#141413]/12 bg-[#f2ede4] text-[#141413]"
    >
      {/* Top Full-Bleed Eyebrow Bar */}
      <div className="flex w-full items-center gap-5 border-b border-[#141413]/12 px-6 py-5 md:px-12 lg:px-16">
        <span className="shrink-0 font-code text-[11px] font-medium tracking-[0.16em] text-[#57534b] uppercase">
          05 / EVERY FORMAT
        </span>
        <div className="h-px w-full bg-[#141413]/12" />
      </div>

      {/* Right-aligned content; Left side open for the traveling 3D book */}
      <div className="grid w-full flex-1 grid-cols-1 items-center bg-gradient-to-b from-transparent via-[#f2ede4]/95 to-[#f2ede4] px-6 pb-14 pt-[40vh] md:px-12 lg:grid-cols-12 lg:bg-none lg:px-16 lg:py-14">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-6 lg:col-start-7"
        >
          <h2 className="font-editorial text-[clamp(3.1rem,5.8vw,5.4rem)] leading-[0.95] tracking-[-0.025em] text-[#141413]">
            Same finding.
            <br />
            <em className="italic text-[#b81d24]">Wherever</em> it needs to live.
          </h2>
          <p className="mt-6 max-w-[460px] font-code text-[13.5px] leading-[1.8] text-[#45423d]">
            One source of truth, exported as a branded PDF, an editable Word
            document, or a live read-only client share link.
          </p>

          <div className="mt-9 space-y-4">
            {/* PDF */}
            <div className="flex items-center justify-between border border-[#141413]/15 bg-[#faf8f3] p-5 shadow-[3px_3px_0px_rgba(20,20,19,0.08)]">
              <div>
                <h3 className="font-sans text-[16px] font-semibold text-[#141413]">
                  PDF Export
                </h3>
                <p className="mt-0.5 font-code text-[11.5px] text-[#57534b]">
                  Professional, paginated, client-ready.
                </p>
              </div>
              <CreativeButton
                onClick={onOpenSample}
                label="Preview PDF"
                variant="outline"
                size="sm"
                cursorLabel="PDF"
              />
            </div>

            {/* DOCX */}
            <div className="flex items-center justify-between border border-[#141413]/15 bg-[#faf8f3] p-5 shadow-[3px_3px_0px_rgba(20,20,19,0.08)]">
              <div>
                <h3 className="font-sans text-[16px] font-semibold text-[#141413]">
                  DOCX Export
                </h3>
                <p className="mt-0.5 font-code text-[11.5px] text-[#57534b]">
                  Editable in Microsoft Word for enterprise QA.
                </p>
              </div>
              <span className="font-code text-[11px] text-[#6d6961]">.docx</span>
            </div>

            {/* Share Link */}
            <div className="flex items-center justify-between border border-[#141413]/15 bg-[#faf8f3] p-5 shadow-[3px_3px_0px_rgba(20,20,19,0.08)]">
              <div>
                <h3 className="font-sans text-[16px] font-semibold text-[#141413]">
                  Client Share Link
                </h3>
                <p className="mt-0.5 font-code text-[11.5px] text-[#57534b]">
                  View in browser — no login required.
                </p>
              </div>
              <CreativeButton
                onClick={handleCopyShare}
                label={copied ? 'Copied URL' : 'Copy URL'}
                variant="outline"
                size="sm"
                cursorLabel="COPY"
              />
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
