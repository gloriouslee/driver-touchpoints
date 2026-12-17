import { useEffect } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, LayoutGrid } from "lucide-react";
import { LogoMark } from "../components/Logo";
import { AccStrip } from "../components/player/AccStrip";
import { ProgressRail } from "../components/player/ProgressRail";
import { DeviceScreen } from "../components/player/DeviceScreen";
import { TouchpointPanel } from "../components/player/TouchpointPanel";
import { StageSummary, stageAccs } from "../components/player/StageSummary";
import { SLIDES, STAGES, accIdsFor, pad } from "../data/journey";
import { img } from "../data/images";

const Scene = ({ step, hmi }) => (
  <div className="relative">
    <div className="clip-frame-lg relative aspect-[4/3] overflow-hidden bg-surface lg:aspect-auto lg:h-[calc(100vh-15rem)]">
      <motion.img
        key={step.id}
        src={img(step.id)}
        alt={step.name}
        initial={{ scale: 1.12, opacity: 0.3 }}
        animate={{ scale: 1.02, opacity: 1 }}
        transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }}
        className="h-full w-full object-cover"
        data-testid="touchpoint-image"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-abyss/80 via-transparent to-transparent" />
      <p className="absolute left-5 top-5 rounded-full border border-white/20 bg-black/50 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-ink backdrop-blur">{step.visual}</p>
    </div>
    <div className={`relative z-10 -mt-24 flex px-4 lg:absolute lg:bottom-6 lg:mt-0 ${hmi ? "lg:left-6 lg:right-6 justify-center" : "lg:right-6 justify-end"}`}>
      <DeviceScreen key={step.id} step={step} hmi={hmi} />
    </div>
  </div>
);

export default function Experience() {
  const { stageId, step: stepParam } = useParams();
  const nav = useNavigate();
  const si = STAGES.findIndex((s) => s.id === stageId);
  const stage = STAGES[si];
  const ti = stepParam === "summary" ? "summary" : Number(stepParam) - 1;
  const idx = SLIDES.findIndex((x) => x.si === si && x.ti === ti);
  const prev = SLIDES[idx - 1];
  const next = SLIDES[idx + 1];

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowRight" && next) nav(next.path);
      if (e.key === "ArrowLeft" && prev) nav(prev.path);
      if (e.key === "Escape") nav("/");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev, nav]);

  if (!stage || idx < 0) return <Navigate to="/experience/discovery/1" replace />;
  const step = ti === "summary" ? null : stage.steps[ti];
  const active = step ? accIdsFor(step.accelerator) : stageAccs(stage);

  return (
    <main className="relative flex min-h-screen flex-col bg-abyss text-ink" data-testid="experience-page">
      <div className="grain" />
      <header className="sticky top-0 z-40 border-b border-line bg-abyss/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-4 px-4 py-3 sm:px-8">
          <Link to="/" data-testid="exp-home-link" className="flex items-center gap-2"><LogoMark className="h-7 w-7" /><span className="hidden font-display text-lg font-extrabold tracking-[0.12em] sm:inline">CONTINUUM</span></Link>
          <span className="min-w-0 flex-1 truncate font-mono text-[11px] uppercase tracking-[0.2em] text-ink-2">
            <span className="text-fpt">{pad(si + 1)}</span> {stage.name} · {stage.short}
          </span>
          <div className="flex items-center gap-4">
            <div className="hidden md:block"><AccStrip active={active} /></div>
            <Link to="/#journey" data-testid="exp-map-btn" className="flex items-center gap-2 rounded-full border border-line px-3 py-2 text-xs text-ink transition-colors duration-300 hover:border-fpt hover:text-fpt">
              <LayoutGrid className="h-3.5 w-3.5" /> Map
            </Link>
          </div>
          <div className="w-full overflow-x-auto md:hidden" data-lenis-prevent><AccStrip active={active} /></div>
        </div>
      </header>

      <section className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-6 sm:px-8">
        {step ? (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7"><Scene step={step} hmi={si === 5} /></div>
            <div className="lg:col-span-5 lg:max-h-[calc(100vh-15rem)] lg:overflow-y-auto lg:pr-2" data-lenis-prevent>
              <TouchpointPanel key={step.id} stage={stage} si={si} step={step} ti={ti} />
            </div>
          </div>
        ) : (
          <StageSummary key={stage.id} stage={stage} si={si} />
        )}
      </section>

      <footer className="sticky bottom-0 z-40 border-t border-line bg-abyss/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1600px] items-center gap-4 px-4 py-3 sm:px-8">
          <button disabled={!prev} onClick={() => prev && nav(prev.path)} data-testid="exp-back-btn" className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line transition-colors duration-300 hover:border-ink disabled:opacity-30">
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div className="min-w-0 flex-1"><ProgressRail si={si} ti={ti} /></div>
          <button disabled={!next} onClick={() => next && nav(next.path)} data-testid="exp-next-btn" className="group flex h-11 shrink-0 items-center gap-2 rounded-full bg-fpt px-5 text-sm font-semibold text-black transition-transform duration-300 hover:scale-[1.04] disabled:opacity-30">
            <span className="hidden sm:inline">{next ? (next.ti === "summary" ? "Stage summary" : next.si !== si ? `Next: ${STAGES[next.si].name}` : "Next") : "End"}</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </button>
        </div>
      </footer>
    </main>
  );
}
