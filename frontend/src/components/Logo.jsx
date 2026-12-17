export const LogoMark = ({ className = "h-8 w-8" }) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
    <path d="M24.5 8.2A11 11 0 1 0 24.5 23.8" stroke="#F37021" strokeWidth="3.4" fill="none" strokeLinecap="round" />
    <path d="M19.6 12.4a5 5 0 1 0 0 7.2" stroke="#00F0FF" strokeWidth="2.4" fill="none" strokeLinecap="round" />
    <circle cx="26" cy="16" r="2.2" fill="#F8FAFC" />
  </svg>
);

export const Logo = () => (
  <span className="flex items-center gap-3" data-testid="brand-logo">
    <LogoMark />
    <span className="leading-none">
      <span className="block font-display text-xl font-extrabold tracking-[0.12em] text-ink">CONTINUUM</span>
      <span className="block font-mono text-[10px] tracking-[0.25em] text-ink-2">BY FPT DCX</span>
    </span>
  </span>
);
