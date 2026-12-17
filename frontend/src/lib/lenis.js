import Lenis from "lenis";

let instance = null;

export const startLenis = () => {
  instance = new Lenis({ duration: 1.25, smoothWheel: true });
  let id;
  const raf = (t) => {
    instance?.raf(t);
    id = requestAnimationFrame(raf);
  };
  id = requestAnimationFrame(raf);
  return () => {
    cancelAnimationFrame(id);
    instance?.destroy();
    instance = null;
  };
};

export const scrollToTarget = (target, opts = {}) => {
  if (instance) instance.scrollTo(target, { offset: -40, ...opts });
  else if (typeof target === "string") document.querySelector(target)?.scrollIntoView({ behavior: "smooth" });
  else window.scrollTo(0, 0);
};
