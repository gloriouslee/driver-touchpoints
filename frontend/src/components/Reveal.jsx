import { motion } from "framer-motion";

const EASE = [0.16, 1, 0.3, 1];

const lineV = {
  hidden: { y: "105%", rotate: 2 },
  show: (d) => ({ y: "0%", rotate: 0, transition: { duration: 1.1, ease: EASE, delay: d } }),
};

export const MaskLines = ({ lines, className = "", lineClass = "", delay = 0, onView = false }) => {
  const trigger = onView
    ? { whileInView: "show", viewport: { once: true, amount: 0.1 } }
    : { animate: "show" };
  return (
    <motion.span className={`block ${className}`} initial="hidden" {...trigger}>
      {lines.map((l, i) => (
        <span key={i} className="block overflow-hidden pb-[0.06em]">
          <motion.span className={`block ${lineClass}`} variants={lineV} custom={delay + i * 0.12}>
            {l}
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
};

export const FadeUp = ({ children, delay = 0, className = "", ...rest }) => (
  <motion.div
    className={className}
    initial={{ opacity: 0.001, y: 28 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.12 }}
    transition={{ duration: 0.9, ease: EASE, delay }}
    {...rest}
  >
    {children}
  </motion.div>
);

export const Eyebrow = ({ children, className = "" }) => (
  <p className={`flex items-center gap-3 text-sm font-semibold uppercase tracking-wider text-ink before:h-1 before:w-8 before:bg-fpt ${className}`}>{children}</p>
);
