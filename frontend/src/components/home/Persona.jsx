import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { Eyebrow, FadeUp, MaskLines } from "../Reveal";
import { OLIVER_IMG } from "../../data/images";

const CARDS = [
  ["01", "The need", "A family-ready EV that fits budget, commute and weekend travel."],
  ["02", "The expectation", "Research online, then arrive at the dealer with choices already saved."],
  ["03", "The friction", "Fragmented information, repeated data entry and disconnected ownership support."],
  ["04", "The promise", "Consent-based continuity from anonymous intent to known owner and renewal."],
];

export const Persona = () => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);
  return (
    <section id="persona" ref={ref} className="relative bg-abyss py-28 sm:py-40" data-testid="persona-section">
      <div className="mx-auto grid max-w-[1500px] gap-14 px-5 sm:px-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="clip-frame relative aspect-[4/5] overflow-hidden bg-surface">
            <motion.img style={{ y, scale: 1.15 }} src={OLIVER_IMG} alt="Oliver, the representative family EV driver" className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-abyss/80 via-transparent to-transparent" />
            <div className="absolute bottom-6 left-6 right-6">
              <p className="font-mono text-xs uppercase tracking-[0.25em] text-cyan">Persona · Illustrative</p>
              <p className="mt-2 font-display text-5xl font-black uppercase text-ink">Oliver</p>
              <p className="text-sm text-ink-2">Family EV shopper → owner → connected-services customer → repeat buyer</p>
            </div>
          </div>
        </div>
        <div className="flex flex-col justify-center lg:col-span-7 lg:pl-10">
          <Eyebrow>The customer story</Eyebrow>
          <h2 className="mt-6 font-display text-5xl font-black uppercase leading-[0.9] text-ink sm:text-6xl lg:text-7xl">
            <MaskLines onView lines={["Meet Oliver.", "The context", "moves with him."]} />
          </h2>
          <div className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
            {CARDS.map(([n, t, d], i) => (
              <FadeUp key={n} delay={i * 0.08} className="group bg-abyss p-7 transition-colors duration-500 hover:bg-surface" data-testid={`persona-card-${n}`}>
                <p className="font-mono text-xs text-fpt">{n}</p>
                <p className="mt-4 font-display text-2xl font-bold uppercase text-ink">{t}</p>
                <p className="mt-3 text-sm leading-relaxed text-ink-2 sm:text-base">{d}</p>
              </FadeUp>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
