import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { Eyebrow, FadeUp, MaskLines } from "../Reveal";
import { scenes } from "../../data/showcase";
import { STAGES, pad } from "../../data/journey";
import { STAGE_COVER, img } from "../../data/images";

const CONTINUITY = ["Identity & consent", "Shared intent", "Orchestration", "Commerce", "Vehicle / dealer / partner APIs"];

const StageCard = ({ s, i }) => (
  <FadeUp delay={(i % 4) * 0.07}>
    <Link
      to={`/experience/${s.id}/1`}
      data-testid={`journey-stage-card-${s.id}`}
      className="group relative block min-h-[340px] aspect-[3/4] overflow-hidden rounded-2xl border border-line bg-surface"
    >
      <img src={img(STAGE_COVER[i])} alt={s.name} loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-60 transition-[transform,opacity,filter] duration-1000 ease-out group-hover:scale-110 group-hover:opacity-90" />
      <div className="absolute inset-0 bg-gradient-to-t from-abyss via-abyss/80 to-abyss/10" />
      <div className="relative flex h-full flex-col justify-between p-6">
        <div className="flex items-start justify-between">
          <span className="text-4xl font-bold text-white">{pad(i + 1)}</span>
          <span className="grid h-10 w-10 place-items-center rounded-full border border-line bg-violet/70 backdrop-blur transition-[background-color,transform] duration-500 group-hover:rotate-45 group-hover:bg-fpt group-hover:text-black">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-white">{s.short}</p>
          <p className="mt-2 text-2xl font-bold text-ink">{s.name}</p>
          <p className="mt-3 text-sm leading-snug text-ink-2">{s.title}</p>
          <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
            <span className="text-[11px] uppercase tracking-wider text-fpt">{scenes.find(item => item.stage === s).tech.split(" · ")[0]}</span>
            <span className="text-[11px] text-ink-2">{scenes.filter(item => item.stage === s).length} demos</span>
          </div>
        </div>
      </div>
    </Link>
    <div className="mt-3">
      {scenes.filter(item => item.stage === s).map(item =>
        <Link key={item.id} to={item.path} className="flex justify-between gap-3 border-b border-line py-3 text-sm hover:text-fpt">
          {item.title}<ArrowUpRight size={16} />
        </Link>)}
    </div>
  </FadeUp>
);

export const JourneyMap = () => (
  <section id="journey" className="relative bg-abyss py-28 sm:py-36" data-testid="journey-map-section">
    <div className="mx-auto max-w-[1500px] px-5 sm:px-10">
      <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-8">
          <Eyebrow>Connected experience landscape</Eyebrow>
          <h2 className="display-title mt-6 text-[min(10vw,3.5rem)] text-ink lg:text-[min(5vw,4rem)]">
            <MaskLines onView lines={["Eight moments", "of truth."]} />
          </h2>
        </div>
        <p className="text-base leading-relaxed text-ink-2 lg:col-span-4">
          Explore 20 interactive scenarios. Choose any moment or follow Oliver from his first search to his next car.
        </p>
      </div>
      <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STAGES.map((s, i) => <StageCard key={s.id} s={s} i={i} />)}
      </div>
      <FadeUp className="mt-4 rounded-2xl border border-fpt/40 bg-fpt/[0.06] p-6" data-testid="continuity-layer">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
          <p className="shrink-0 text-xs uppercase tracking-wider text-fpt">FPT continuity layer</p>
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
