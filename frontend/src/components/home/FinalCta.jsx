import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { MaskLines } from "../Reveal";
import { LogoMark } from "../Logo";
import { img } from "../../data/images";

export const FinalCta = () => (
  <section className="relative overflow-hidden bg-abyss" data-testid="final-cta-section">
    <img src={img("s6t2")} alt="Family on a connected road trip" className="absolute inset-0 h-full w-full object-cover opacity-40" />
    <div className="absolute inset-0 bg-gradient-to-t from-abyss via-abyss/70 to-abyss" />
    <div className="relative mx-auto max-w-[1500px] px-5 py-32 sm:px-10 sm:py-44">
      <h2 className="font-display text-6xl font-black uppercase leading-[0.85] text-ink sm:text-8xl lg:text-[9rem]">
        <MaskLines onView lines={["Take the", "drive."]} />
      </h2>
      <Link to="/experience/discovery/1" data-testid="final-start-btn" className="group mt-12 inline-flex items-center gap-4 rounded-full bg-fpt px-8 py-5 text-lg font-semibold text-black transition-transform duration-300 hover:scale-[1.04]">
        Start the guided walkthrough
        <ArrowUpRight className="h-5 w-5 transition-transform duration-300 group-hover:rotate-45" />
      </Link>
    </div>
    <footer className="relative border-t border-line">
      <div className="mx-auto flex max-w-[1500px] flex-col gap-3 px-5 py-8 text-sm text-ink-3 sm:flex-row sm:items-center sm:justify-between sm:px-10">
        <span className="flex items-center gap-3"><LogoMark className="h-6 w-6" /> Continuum · FPT Digital Commerce & Experiences</span>
        <span>Illustrative prototype · fictional persona, catalog and data · no live system actions</span>
      </div>
    </footer>
  </section>
);
