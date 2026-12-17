import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Database, ShieldCheck, TrendingUp } from "lucide-react";
import { ACCELERATORS, MEASURES, STAGES, accIdsFor, pad, splitList } from "../../data/journey";
import { img } from "../../data/images";

export const stageAccs = (stage) => [...new Set(stage.steps.flatMap((t) => accIdsFor(t.accelerator)))];

export const StageSummary = ({ stage, si }) => {
  const next = STAGES[si + 1];
  const m = MEASURES[si];
  const accs = ACCELERATORS.filter((a) => stageAccs(stage).includes(a.id));
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }} className="mx-auto grid max-w-[1400px] gap-8 lg:grid-cols-12" data-testid="stage-summary">
      <div className="lg:col-span-5">
        <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-fpt">Stage {pad(si + 1)} · Summary</p>
        <h2 className="mt-4 font-display text-5xl font-black uppercase leading-[0.88] text-ink sm:text-6xl">{stage.title}</h2>
        <p className="mt-4 text-base text-ink-2">{stage.sub}</p>
        <div className="mt-8 rounded-2xl border border-cyan/40 bg-cyan/[0.06] p-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-cyan">Primary KPI · {m.owner}</p>
          <p className="mt-2 font-display text-3xl font-black uppercase text-ink">{m.kpi}</p>
          <p className="mt-1 text-sm text-ink-2">{m.definition}</p>
        </div>
        <div className="mt-4 rounded-2xl border border-fpt/50 bg-fpt/[0.07] p-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-fpt">FPT accelerators in this stage</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {accs.map((a) => <span key={a.id} className="rounded-full bg-fpt px-3 py-1 text-xs font-semibold text-black">{a.name}</span>)}
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-4 lg:col-span-7">
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-line bg-surface p-5">
            <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-ink-3"><TrendingUp className="h-3.5 w-3.5" />KPIs to track</p>
            <ul className="mt-3 space-y-1.5 text-sm text-ink">{splitList(stage.kpi).map((k) => <li key={k}>— {k}</li>)}</ul>
          </div>
          <div className="rounded-2xl border border-line bg-surface p-5">
            <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-ink-3"><Database className="h-3.5 w-3.5" />Data & integration</p>
            <p className="mt-3 text-sm text-ink">{stage.data}</p>
          </div>
          <div className="rounded-2xl border border-line bg-surface p-5">
            <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-ink-3"><ShieldCheck className="h-3.5 w-3.5" />Guardrail</p>
            <p className="mt-3 text-sm text-ink">{stage.guard}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {stage.steps.map((t, i) => (
            <Link key={t.id} to={`/experience/${stage.id}/${i + 1}`} data-testid={`summary-touchpoint-${t.id}`} className="group relative aspect-[4/5] overflow-hidden rounded-xl border border-line">
              <img src={img(t.id)} alt={t.name} className="absolute inset-0 h-full w-full object-cover opacity-70 transition-[transform,opacity] duration-700 group-hover:scale-110 group-hover:opacity-100" />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
              <p className="absolute bottom-2 left-2 right-2 text-xs font-semibold leading-tight text-ink">{pad(i + 1)} {t.name}</p>
            </Link>
          ))}
        </div>
        <div className="flex flex-col gap-4 rounded-2xl border border-line bg-abyss p-5 sm:flex-row sm:items-center sm:justify-between" data-testid="stage-handoff">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink-3">Handoff</p>
            <p className="mt-1 text-base text-ink">{stage.handoff}</p>
          </div>
          <Link to={next ? `/experience/${next.id}/1` : "/#value"} data-testid="handoff-next-btn" className="group flex shrink-0 items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-black transition-transform duration-300 hover:scale-[1.04]">
            {next ? `Continue to ${next.name}` : "See the value model"} <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </motion.div>
  );
};
