import { motion } from "framer-motion";
import { Building2, Cpu, TrendingUp, User } from "lucide-react";
import { ACCELERATORS, accIdsFor, pad, splitList } from "../../data/journey";

const Block = ({ icon: Icon, label, children, tone = "text-ink-2", testid }) => (
  <div className="rounded-xl border border-line bg-abyss/60 p-4" data-testid={testid}>
    <p className={`mb-2 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] ${tone}`}><Icon className="h-3.5 w-3.5" />{label}</p>
    {children}
  </div>
);

export const TouchpointPanel = ({ stage, si, step, ti }) => {
  const accs = ACCELERATORS.filter((a) => accIdsFor(step.accelerator).includes(a.id));
  return (
    <motion.div initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }} className="flex flex-col gap-4" data-testid="touchpoint-panel">
      <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-ink-3">
        Stage {pad(si + 1)} · {stage.name} <span className="text-fpt">/</span> Touchpoint {ti + 1} of 5
      </p>
      <h2 className="font-display text-4xl font-black uppercase leading-[0.9] text-ink sm:text-5xl" data-testid="touchpoint-title">{step.name}</h2>
      <p className="text-base leading-relaxed text-ink">
        <span className="text-ink-3">Oliver · </span>{step.driver}
      </p>

      <div className="relative overflow-hidden rounded-xl border border-fpt/60 bg-fpt/[0.08] p-4" data-testid="fpt-contribution">
        <p className="mb-2 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-fpt"><Cpu className="h-3.5 w-3.5" />FPT contribution</p>
        <div className="flex flex-wrap gap-1.5">
          {accs.map((a) => <span key={a.id} className="rounded-full bg-fpt px-3 py-1 text-xs font-semibold text-black">{a.name}</span>)}
        </div>
        <p className="mt-2 text-xs text-ink-2">{step.accelerator}</p>
        <p className="mt-2 text-sm text-ink">{step.action}</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2" data-testid="moment-of-truth">
        <div className="rounded-xl border border-line bg-abyss/60 p-4">
          <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.22em] text-ink-3">Moment of truth · today</p>
          <p className="text-sm text-ink-2 line-through decoration-white/20">{step.friction}</p>
        </div>
        <div className="rounded-xl border border-cyan/40 bg-cyan/[0.06] p-4">
          <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.22em] text-cyan">AI-first · with FPT</p>
          <p className="text-sm text-ink">{step.scene.response}</p>
        </div>
      </div>

      <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.25em] text-ink-3">Value impact</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <Block icon={User} label="For the driver" tone="text-cyan" testid="value-driver"><p className="text-sm text-ink">{step.driverImpact}</p></Block>
        <Block icon={Building2} label="For the business" tone="text-fpt" testid="value-business"><p className="text-sm text-ink">{step.businessImpact}</p></Block>
      </div>
      <Block icon={TrendingUp} label="KPIs to track" testid="kpis-to-track">
        <div className="flex flex-wrap gap-1.5">
          {splitList(step.kpi).map((k) => <span key={k} className="rounded-full border border-line bg-surface px-3 py-1 text-xs text-ink">{k}</span>)}
        </div>
      </Block>
    </motion.div>
  );
};
