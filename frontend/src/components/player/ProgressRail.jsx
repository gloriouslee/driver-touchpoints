import { Link } from "react-router-dom";
import { STAGES } from "../../data/journey";

export const ProgressRail = ({ si, ti }) => (
  <div className="flex gap-2 overflow-x-auto pb-1" data-lenis-prevent data-testid="progress-rail">
    {STAGES.map((s, i) => (
      <div key={s.id} className="min-w-[88px] flex-1">
        <Link to={`/experience/${s.id}/1`} data-testid={`rail-stage-${s.id}`} className={`block truncate font-mono text-[10px] uppercase tracking-[0.15em] transition-colors duration-300 ${i === si ? "text-fpt" : "text-ink-3 hover:text-ink"}`}>
          {String(i + 1).padStart(2, "0")} {s.name}
        </Link>
        <div className="mt-1.5 flex gap-1">
          {[...s.steps.map((_, k) => k), "summary"].map((k) => {
            const cur = i === si && k === ti;
            const past = i < si || (i === si && (ti === "summary" || (k !== "summary" && k < ti)));
            return (
              <Link
                key={k}
                to={`/experience/${s.id}/${k === "summary" ? "summary" : k + 1}`}
                data-testid={`rail-dot-${s.id}-${k === "summary" ? "summary" : k + 1}`}
                className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${cur ? "bg-fpt" : past ? "bg-ink/50" : "bg-white/10 hover:bg-white/30"} ${k === "summary" ? "max-w-[10px]" : ""}`}
              />
            );
          })}
        </div>
      </div>
    ))}
  </div>
);
