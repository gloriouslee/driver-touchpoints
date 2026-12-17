import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Eyebrow, FadeUp, MaskLines } from "../Reveal";
import { ACCELERATORS, STAGES, accIdsFor, pad } from "../../data/journey";

const Matrix = ({ active }) => (
  <div className="overflow-x-auto" data-lenis-prevent>
    <div className="grid min-w-[640px] grid-cols-8 gap-3" data-testid="accelerator-matrix">
      {STAGES.map((s) => (
        <div key={s.id}>
          <p className="mb-3 truncate font-mono text-[11px] uppercase tracking-[0.15em] text-ink-2">{s.name}</p>
          <div className="flex flex-col gap-2">
            {s.steps.map((t, ti) => {
              const on = active === "cxray" || accIdsFor(t.accelerator).includes(active);
              return (
                <Link
                  key={t.id}
                  to={`/experience/${s.id}/${ti + 1}`}
                  title={`${t.name} — ${t.accelerator}`}
                  data-testid={`matrix-cell-${t.id}`}
                  className={`block rounded-md border px-2 py-2 text-[11px] leading-tight transition-[background-color,border-color,color] duration-500 ${on ? "border-fpt bg-fpt/15 text-ink" : "border-line bg-surface/50 text-ink-3"}`}
                >
                  {t.name}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  </div>
);

export const Accelerators = () => {
  const [active, setActive] = useState("onx");
  const count = useMemo(
    () => Object.fromEntries(ACCELERATORS.map((a) => [a.id, a.id === "cxray" ? "ALL 40" : STAGES.flatMap((s) => s.steps).filter((t) => accIdsFor(t.accelerator).includes(a.id)).length])),
    [],
  );
  const cur = ACCELERATORS.find((a) => a.id === active);
  return (
    <section id="accelerators" className="relative overflow-hidden bg-surface py-28 sm:py-36" data-testid="accelerators-section">
      <div className="glow-orb" />
      <div className="relative mx-auto max-w-[1500px] px-5 sm:px-10">
        <Eyebrow>FPT AI-first portfolio</Eyebrow>
        <h2 className="mt-6 font-display text-5xl font-black uppercase leading-[0.9] text-ink sm:text-6xl lg:text-7xl">
          <MaskLines onView lines={["Accelerators,", "mapped to impact."]} />
        </h2>
        <p className="mt-6 max-w-2xl text-base text-ink-2">
          Select an accelerator to light up every touchpoint where it acts. Existing portfolio capabilities, applied to
          proposed automotive scenarios — integrations and readiness to be validated.
        </p>

        <div className="mt-14 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {ACCELERATORS.map((a, i) => {
            const on = a.id === active;
            return (
              <FadeUp key={a.id} delay={(i % 4) * 0.06} className="h-full">
                <button
                  onClick={() => setActive(a.id)}
                  data-testid={`accelerator-card-${a.id}`}
                  className={`group relative flex h-full w-full flex-col justify-between overflow-hidden rounded-2xl border p-6 text-left transition-[border-color,background-color,transform] duration-500 hover:-translate-y-1 ${on ? "border-fpt bg-abyss" : "border-line bg-abyss/60"}`}
                >
                  {on && <motion.span layoutId="acc-glow" className="absolute inset-x-0 top-0 h-1 bg-fpt" />}
                  <div className="flex items-start justify-between">
                    <span className="font-mono text-xs text-ink-3">{pad(i + 1)}</span>
                    <span className={`font-mono text-[11px] tracking-[0.2em] ${on ? "text-fpt" : "text-ink-3"}`}>{count[a.id]} TOUCHPOINTS</span>
                  </div>
                  <div className="mt-10">
                    <p className="font-display text-2xl font-extrabold uppercase leading-none text-ink">{a.name}</p>
                    <p className="mt-3 text-sm text-ink-2">{a.capability}</p>
                  </div>
                </button>
              </FadeUp>
            );
          })}
        </div>

        <motion.div key={active} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="mt-10 grid gap-6 rounded-2xl border border-line bg-abyss p-6 sm:p-8 lg:grid-cols-12" data-testid="accelerator-detail">
          <div className="lg:col-span-4">
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-fpt">Automotive application</p>
            <p className="mt-3 font-display text-3xl font-black uppercase text-ink">{cur.name}</p>
            <p className="mt-3 text-base text-ink">{cur.application}</p>
            <p className="mt-4 font-mono text-xs uppercase tracking-[0.2em] text-cyan">Primary stages · {cur.stages}</p>
            {active === "cxray" && <p className="mt-3 text-sm text-ink-2">Works across the whole journey: detects friction, prioritises improvements and validates ROI at every touchpoint.</p>}
          </div>
          <div className="lg:col-span-8"><Matrix active={active} /></div>
        </motion.div>
      </div>
    </section>
  );
};
