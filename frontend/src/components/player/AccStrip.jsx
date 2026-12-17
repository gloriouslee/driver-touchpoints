import { ACCELERATORS } from "../../data/journey";

export const AccStrip = ({ active = [] }) => (
  <div className="flex flex-nowrap gap-1.5 md:flex-wrap" data-testid="accelerator-strip">
    {ACCELERATORS.map((a) => {
      const on = active.includes(a.id);
      return (
        <span
          key={a.id}
          title={a.name}
          data-testid={`acc-chip-${a.id}`}
          className={`rounded-full border px-2.5 py-1 font-mono text-[10px] tracking-[0.15em] transition-[background-color,border-color,color,box-shadow] duration-500 ${on ? "border-fpt bg-fpt text-black shadow-[0_0_18px_rgba(243,112,33,0.55)]" : "border-line text-ink-3"}`}
        >
          {a.code}
        </span>
      );
    })}
  </div>
);
