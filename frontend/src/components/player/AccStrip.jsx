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
          className={`rounded-full border px-2.5 py-1 text-[10px] tracking-wider transition-[background-color,border-color,color,box-shadow] duration-500 ${on ? "border-fpt bg-fpt text-black" : "border-line text-ink-3"}`}
        >
          {a.code}
        </span>
      );
    })}
  </div>
);
