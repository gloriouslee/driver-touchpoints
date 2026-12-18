import { STAGES } from "../../data/journey";

const words = STAGES.flatMap((s) => [s.name, s.short]);

export const Marquee = () => (
  <section className="relative overflow-hidden border-y border-line bg-abyss py-7" data-testid="editorial-marquee">
    <div className="marquee-track flex w-max">
      {[0, 1].map((k) => (
        <div key={k} className="flex shrink-0 items-center" aria-hidden={k === 1}>
          {words.map((w, i) => (
            <span key={i} className="flex items-center">
              <span className={`display-title px-8 text-5xl sm:text-7xl ${i % 2 ? "display-outline italic" : "text-ink"}`}>
                {w}
              </span>
              <span className="h-3 w-3 rotate-45 bg-fpt" />
            </span>
          ))}
        </div>
      ))}
    </div>
  </section>
);
