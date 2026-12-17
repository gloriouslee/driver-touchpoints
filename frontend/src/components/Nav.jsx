import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { Logo } from "./Logo";
import { scrollToTarget } from "../lib/lenis";

const LINKS = [
  ["Persona", "#persona"],
  ["Journey", "#journey"],
  ["Accelerators", "#accelerators"],
  ["Architecture", "#architecture"],
  ["Value", "#value"],
];

export const Nav = () => (
  <header className="fixed inset-x-0 top-0 z-50" data-testid="main-nav">
    <div className="mx-auto flex max-w-[1500px] items-center justify-between px-5 py-4 sm:px-10">
      <Link to="/" data-testid="nav-home-link"><Logo /></Link>
      <nav className="hidden items-center gap-1 rounded-full border border-line bg-black/40 p-1 backdrop-blur-xl lg:flex">
        {LINKS.map(([l, h]) => (
          <button
            key={h}
            onClick={() => scrollToTarget(h)}
            data-testid={`nav-link-${l.toLowerCase()}`}
            className="rounded-full px-4 py-2 font-mono text-[11px] uppercase tracking-[0.2em] text-ink-2 transition-colors duration-300 hover:bg-white/10 hover:text-ink"
          >
            {l}
          </button>
        ))}
      </nav>
      <Link
        to="/experience/discovery/1"
        data-testid="nav-start-experience-btn"
        className="group flex items-center gap-2 rounded-full bg-fpt px-4 py-2.5 text-sm font-semibold text-black transition-transform duration-300 hover:scale-[1.04]"
      >
        <span className="hidden sm:inline">Live experience</span>
        <span className="sm:hidden">Start</span>
        <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:rotate-45" />
      </Link>
    </div>
  </header>
);
