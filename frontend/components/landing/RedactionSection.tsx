'use client';

import { motion } from 'framer-motion';

export function RedactionSection() {
  return (
    <section
      id="redaction"
      className="relative z-10 flex min-h-screen w-full flex-col justify-between overflow-x-hidden border-t border-[#141413]/12 bg-[#f2ede4] text-[#141413]"
    >
      {/* Top Full-Bleed Hairline */}
      <div className="flex w-full items-center gap-5 border-b border-[#141413]/12 px-6 py-5 md:px-12 lg:px-16">
        <span className="shrink-0 font-code text-[11px] font-medium tracking-[0.16em] text-[#57534b] uppercase">
          04 / REDACTION
        </span>
        <div className="h-px w-full bg-[#141413]/12" />
        <span className="shrink-0 font-code text-[10px] tracking-[0.16em] text-[#6d6961] uppercase">
          SECURITY FINDINGS. REAL CONTEXT.
        </span>
      </div>

      {/* Left-aligned content; Right side open for the traveling 3D book */}
      <div className="grid w-full flex-1 grid-cols-1 items-center bg-gradient-to-b from-transparent via-[#f2ede4]/95 to-[#f2ede4] px-6 pb-14 pt-[40vh] md:px-12 lg:grid-cols-12 lg:bg-none lg:px-16 lg:py-14">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-5"
        >
          <div className="mb-4 font-code text-[11px] font-medium tracking-[0.16em] text-[#57534b] uppercase">
            DECLASSIFY SCAN OUTPUT
          </div>
          <h2 className="font-editorial text-[clamp(3.3rem,6.2vw,6rem)] leading-[0.94] tracking-[-0.025em] text-[#141413]">
            We <em className="italic text-[#b81d24]">declassify</em>
            <br />
            your scan data.
          </h2>
          <p className="mt-6 max-w-[420px] font-code text-[13.5px] leading-[1.8] text-[#45423d]">
            Client details stay redacted until you are ready to reveal them.
            Proof is attached to every finding, so each claim can be checked.
          </p>

          <div className="mt-9 border-t border-[#141413]/15 pt-5 font-code text-[12px] text-[#57534b]">
            Scroll to watch the client briefing declassify live inside the 3D
            report →
          </div>
        </motion.div>
      </div>
    </section>
  );
}
