import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Check, Database, Sparkles } from "lucide-react";

const Body = ({ step, state, onRun }) => {
  const sc = step.scene;
  return (
    <div className="flex h-full flex-col gap-3 p-4">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan">{sc.channel}</span>
        <span className="flex items-center gap-1 font-mono text-[10px] text-ink-3"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan" />LIVE DEMO</span>
      </div>
      <div className="ml-auto max-w-[88%] rounded-2xl rounded-tr-sm bg-white/10 px-3 py-2 text-[13px] leading-snug text-ink" data-testid="device-prompt">{sc.prompt}</div>
      {state === "idle" && (
        <button onClick={onRun} data-testid="device-cta-btn" className="mt-auto flex items-center justify-center gap-2 rounded-xl bg-cyan px-4 py-3 text-sm font-semibold text-black transition-transform duration-300 hover:scale-[1.03]">
          <Sparkles className="h-4 w-4" /> {sc.cta}
        </button>
      )}
      {state === "thinking" && (
        <div className="flex w-16 gap-1 rounded-2xl bg-cyan/10 px-3 py-3" data-testid="device-thinking">
          {[0, 1, 2].map((i) => <span key={i} className="h-1.5 w-1.5 animate-bounce rounded-full bg-cyan" style={{ animationDelay: `${i * 0.15}s` }} />)}
        </div>
      )}
      {state === "done" && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-2" data-testid="device-response">
          <div className="max-w-[92%] rounded-2xl rounded-tl-sm border border-cyan/30 bg-cyan/10 px-3 py-2 text-[13px] leading-snug text-ink">{sc.response}</div>
          <p className="flex items-center gap-1.5 text-[11px] text-ink-2"><Database className="h-3 w-3" />{sc.source}</p>
          <p className="mt-1 flex items-center gap-1.5 rounded-lg bg-fpt/15 px-2 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-fpt" data-testid="device-event">
            <Check className="h-3 w-3" /> Event · {sc.event}
          </p>
          <button onClick={onRun} className="mt-1 self-start text-[11px] text-ink-3 underline-offset-2 hover:underline" data-testid="device-replay-btn">Replay</button>
        </motion.div>
      )}
    </div>
  );
};

export const DeviceScreen = ({ step, hmi }) => {
  const [state, setState] = useState("idle");
  useEffect(() => {
    if (state !== "thinking") return undefined;
    const t = setTimeout(() => setState("done"), 900);
    return () => clearTimeout(t);
  }, [state]);
  const run = () => setState("thinking");

  if (hmi) {
    return (
      <div className="w-full max-w-[460px] rounded-[1.4rem] border border-white/15 bg-black/85 p-1.5 shadow-[0_30px_80px_rgba(0,0,0,0.7),0_0_40px_rgba(0,240,255,0.12)] backdrop-blur-xl" data-testid="device-hmi">
        <div className="min-h-[230px] rounded-[1.1rem] border border-cyan/20 bg-gradient-to-br from-[#0B1420] to-black">
          <Body step={step} state={state} onRun={run} />
        </div>
      </div>
    );
  }
  return (
    <div className="w-[250px] rounded-[2.4rem] border border-white/15 bg-black p-2 shadow-[0_30px_80px_rgba(0,0,0,0.7),0_0_40px_rgba(0,240,255,0.12)] sm:w-[270px]" data-testid="device-phone">
      <div className="relative h-[330px] overflow-hidden rounded-[2rem] bg-gradient-to-b from-[#0B1420] to-black sm:h-[440px]">
        <div className="mx-auto mt-2 h-5 w-24 rounded-full bg-black" />
        <div className="h-[calc(100%-1.75rem)]"><Body step={step} state={state} onRun={run} /></div>
      </div>
    </div>
  );
};
