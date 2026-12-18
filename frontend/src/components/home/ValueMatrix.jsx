import { Link } from "react-router-dom";
import { Eyebrow, FadeUp, MaskLines } from "../Reveal";
import { MEASURES, STAGES, pad, splitList } from "../../data/journey";

export const ValueMatrix = () => (
  <section id="value" className="on-paper relative bg-surface py-28 sm:py-36" data-testid="value-section">
    <div className="mx-auto max-w-[1500px] px-5 sm:px-10">
      <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <Eyebrow>Value realization</Eyebrow>
          <h2 className="display-title mt-6 text-[min(10vw,3.5rem)] text-ink lg:text-[min(5vw,4rem)]">
            <MaskLines onView lines={["Prove value at", "every moment."]} />
          </h2>
        </div>
        <p className="text-base leading-relaxed text-ink-2 lg:col-span-5">
          The KPIs to track at each stage. Every KPI is baselined with OEM and dealer stakeholders before a pilot —
          no unvalidated uplift claims.
        </p>
      </div>

      <div className="mt-14 overflow-hidden rounded-2xl border border-line" data-testid="kpi-matrix">
        <div className="hidden grid-cols-12 border-b border-line bg-abyss px-6 py-4 text-[11px] uppercase tracking-wider text-ink-3 lg:grid">
          <span className="col-span-2">Stage</span>
          <span className="col-span-3">Primary KPI</span>
          <span className="col-span-4">Supporting KPIs to track</span>
          <span className="col-span-3">Definition · Owner</span>
        </div>
        {MEASURES.map((m, i) => (
          <FadeUp key={m.stage} delay={0.03 * i}>
            <Link
              to={`/experience/${STAGES[i].id}/summary`}
              data-testid={`kpi-row-${STAGES[i].id}`}
              className="group grid gap-3 border-b border-line bg-abyss/40 px-6 py-6 transition-colors duration-500 last:border-0 hover:bg-abyss lg:grid-cols-12 lg:items-center"
            >
              <span className="flex items-center gap-3 lg:col-span-2">
                <span className="text-xs text-brand">{pad(i + 1)}</span>
                <span className="text-2xl font-bold text-ink">{m.stage}</span>
              </span>
              <span className="text-2xl font-bold text-brand transition-transform duration-500 group-hover:translate-x-1 lg:col-span-3">{m.kpi}</span>
              <span className="flex flex-wrap gap-1.5 lg:col-span-4">
                {splitList(STAGES[i].kpi).map((k) => (
                  <span key={k} className="rounded-full border border-line px-3 py-1 text-xs text-ink-2">{k}</span>
                ))}
              </span>
              <span className="text-sm text-ink-2 lg:col-span-3">
                {m.definition}
                <span className="mt-1 block text-[11px] uppercase tracking-wider text-ink-3">Owner · {m.owner}</span>
              </span>
            </Link>
          </FadeUp>
        ))}
      </div>

      <FadeUp className="mt-6 rounded-2xl border border-fpt/50 bg-abyss p-8" data-testid="value-model">
        <p className="text-xs uppercase tracking-wider text-brand">Value model</p>
        <p className="mt-4 text-2xl font-bold leading-tight text-ink sm:text-4xl">
          Incremental qualified demand <span className="text-brand">×</span> conversion <span className="text-brand">×</span> margin
          <span className="text-brand"> + </span>incremental service contribution <span className="text-ink-3">−</span> cost to deliver
        </p>
      </FadeUp>
    </div>
  </section>
);
