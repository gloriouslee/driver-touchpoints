import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { Eyebrow, FadeUp, MaskLines } from "../Reveal";
import { STAGES, pad } from "../../data/journey";
import { STAGE_COVER, img } from "../../data/images";

const CONTINUITY = ["Identity & consent", "Shared intent", "Orchestration", "Commerce", "Vehicle / dealer / partner APIs"];

const StageCard = ({ s, i }) => (
  <FadeUp delay={(i % 4) * 0.07}>
    <Link
      to={`/experience/${s.id}/1`}
      data-testid={`journey-stage-card-${s.id}`}
      className="group relative block aspect-[3/4] overflow-hidden rounded-2xl border border-line bg-surface"
    >
      <img src={img(STAGE_COVER[i])} alt={s.name} loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-60 grayscale-[40%] transition-[transform,opacity,filter] duration-[1200ms] ease-out group-hover:scale-110 group-hover:opacity-90 group-hover:grayscale-0" />
      <div className="absolute inset-0 bg-gradient-to-t from-abyss via-abyss/60 to-abyss/10" />
      <div className="relative flex h-full flex-col justify-between p-6">
        <div className="flex items-start justify-between">
          <span className="font-display text-6xl font-black text-stroke-thin">{pad(i + 1)}</span>
          <span className="grid h-10 w-10 place-items-center rounded-full border border-line bg-black/40 backdrop-blur transition-[background-color,transform] duration-500 group-hover:rotate-45 group-hover:bg-fpt group-hover:text-black">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-cyan">{s.short}</p>
          <p className="mt-2 font-display text-4xl font-black uppercase text-ink">{s.name}</p>
          <p className="mt-3 text-sm leading-snug text-ink-2">{s.title}</p>
          <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-fpt">{s.tag}</span>
            <span className="font-mono text-[11px] text-ink-2">5 touchpoints</span>
          </div>
        </div>
      </div>
    </Link>
  </FadeUp>
);

export const JourneyMap = () => (
  <section id="journey" className="relative bg-abyss py-28 sm:py-36" data-testid="journey-map-section">
    <div className="mx-auto max-w-[1500px] px-5 sm:px-10">
      <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-8">
          <Eyebrow>Connected experience landscape</Eyebrow>
          <h2 className="mt-6 font-display text-5xl font-black uppercase leading-[0.9] text-ink sm:text-6xl lg:text-7xl">
            <MaskLines onView lines={["Eight moments", "of truth."]} />
          </h2>
        </div>
        <p className="text-base leading-relaxed text-ink-2 lg:col-span-4">
          Select any stage to step into its touchpoints, the FPT AI-first accelerators behind them and the value they
          create for Oliver and for the business.
        </p>
      </div>
      <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STAGES.map((s, i) => <StageCard key={s.id} s={s} i={i} />)}
      </div>
      <FadeUp className="mt-4 rounded-2xl border border-fpt/40 bg-fpt/[0.06] p-6" data-testid="continuity-layer">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
          <p className="shrink-0 font-mono text-xs uppercase tracking-[0.25em] text-fpt">FPT continuity layer</p>
          <div className="flex flex-wrap gap-2">
            {CONTINUITY.map((c) => (
              <span key={c} className="rounded-full border border-line bg-abyss px-4 py-2 text-sm text-ink">{c}</span>
            ))}
          </div>
        </div>
      </FadeUp>
    </div>
  </section>
);
