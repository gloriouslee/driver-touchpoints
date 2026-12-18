import { Link } from "react-router-dom";
import { ArrowUpRight, QrCode, Layers } from "lucide-react";
import { Logo } from "./Logo";
import { scrollToTarget } from "../lib/lenis";

const LINKS = [
  ["Persona", "#persona"],
  ["Journey", "#journey"],
  ["Platforms", "#accelerators"],
  ["DCX Services", "#architecture"],
  ["Value", "#value"],
];

export const Nav = () => (
  <header className="on-paper fixed inset-x-0 top-0 z-50 border-b border-line bg-white" data-testid="main-nav">
    <div className="mx-auto flex max-w-[1500px] items-center justify-between px-3 py-3 sm:px-6 xl:px-10 sm:py-4">
      <Link to="/" data-testid="nav-home-link"><Logo /></Link>
      <nav className="hidden items-center gap-1 xl:flex">
        {LINKS.map(([l, h]) => (
          <button
            key={h}
            onClick={() => scrollToTarget(h)}
            data-testid={`nav-link-${l.toLowerCase()}`}
            className="rounded-full px-4 py-2 text-[11px] uppercase tracking-wider text-ink-2 transition-colors duration-300 hover:bg-surface hover:text-ink"
          >
            {l}
          </button>
        ))}
      </nav>
      <div className="flex items-center gap-1 text-xs font-semibold text-brand sm:gap-3 sm:text-sm">
        <Link to="/?solutions=all" aria-haspopup="dialog" className="flex items-center gap-1.5 rounded-full px-2 py-3 hover:bg-surface">
          <Layers size={16} className="hidden sm:block"/> Solutions
        </Link>
        <Link to="/booth" aria-label="Connected Booth" className="flex items-center gap-1.5 rounded-full px-2 py-3 hover:bg-surface">
          <QrCode size={16}/><span className="hidden md:inline">Connected</span> Booth
        </Link>
        <Link
          to="/experience/discovery/1"
          data-testid="nav-start-experience-btn"
          className="group flex items-center gap-2 rounded-full bg-fpt px-2.5 sm:px-4 py-2.5 font-semibold text-black transition-transform duration-300 hover:scale-[1.04]"
        >
          <span className="hidden sm:inline">Full journey</span>
          <span className="sm:hidden">Journey</span>
          <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:rotate-45" />
        </Link>
      </div>
    </div>
  </header>
);
