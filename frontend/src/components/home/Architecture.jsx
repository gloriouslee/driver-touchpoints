import { Eyebrow, FadeUp, MaskLines } from "../Reveal";

const LAYERS = [
  ["Experience channels", "AI answer engines / web / social / dealer / mobile app / vehicle HMI / service", false],
  ["AI-first experience & orchestration", "ON.Optima • ON.Browser • ON.X • ON.Match • ON.E • AI Agents • Ready-to-Use Journeys", true],
  ["Customer & journey intelligence", "Consent and identity • CDP / CRM • event streams • recommendations • Journey Tracker / Analytics Portal", true],
  ["Systems of record & ecosystem", "CMS / DAM / PIM • configurator / pricing • dealer CRM / DMS • finance / payments • telematics / mobility", false],
  ["Governance & value realization", "Grounded knowledge • data permissions • human approvals • security • observability • CX-Ray / DXMA", true],
];

export const Architecture = () => (
  <section id="architecture" className="bg-abyss py-28 sm:py-36" data-testid="architecture-section">
    <div className="mx-auto grid max-w-[1500px] gap-14 px-5 sm:px-10 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <Eyebrow>Connected architecture</Eyebrow>
        <h2 className="mt-6 font-display text-5xl font-black uppercase leading-[0.9] text-ink sm:text-6xl">
          <MaskLines onView lines={["FPT connects", "the experience", "across boundaries."]} />
        </h2>
        <p className="mt-6 text-base leading-relaxed text-ink-2">
          A shared context and a controlled integration fabric. Accelerators complement — not replace — core systems.
          DCX owns experience design and orchestration; automotive engineering and enterprise teams own validated
          system and vehicle interfaces.
        </p>
      </div>
      <div className="flex flex-col gap-3 lg:col-span-7">
        {LAYERS.map(([t, d, fpt], i) => (
          <FadeUp key={t} delay={i * 0.07}>
            <div
              data-testid={`architecture-layer-${i + 1}`}
              className={`group relative overflow-hidden rounded-2xl border p-6 transition-[transform,border-color] duration-500 hover:translate-x-2 ${fpt ? "border-fpt/50 bg-fpt/[0.07]" : "border-line bg-surface"}`}
              style={{ marginLeft: `${i * 2}%` }}
            >
              <div className="flex items-center justify-between gap-4">
                <p className="font-display text-2xl font-extrabold uppercase text-ink">{t}</p>
                <span className={`shrink-0 font-mono text-[11px] tracking-[0.2em] ${fpt ? "text-fpt" : "text-ink-3"}`}>L{i + 1}{fpt ? " · FPT" : ""}</span>
              </div>
              <p className="mt-2 text-sm text-ink-2">{d}</p>
            </div>
          </FadeUp>
        ))}
      </div>
    </div>
  </section>
);
