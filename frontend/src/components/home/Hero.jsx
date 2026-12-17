import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowDownRight, Play } from "lucide-react";
import { MaskLines } from "../Reveal";
import { HERO_IMG } from "../../data/images";
import { scrollToTarget } from "../../lib/lenis";

export const Hero = () => {
  const ref = useRef(null);
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const sx = useSpring(mx, { stiffness: 60, damping: 18 });
  const sy = useSpring(my, { stiffness: 60, damping: 18 });
  const rotY = useTransform(sx, [0, 1], [-6, 6]);
  const rotX = useTransform(sy, [0, 1], [5, -5]);
  const spotX = useTransform(sx, (v) => `${v * 100}%`);
  const spotY = useTransform(sy, (v) => `${v * 100}%`);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "-30%"]);

  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width);
    my.set((e.clientY - r.top) / r.height);
  };

  return (
    <section ref={ref} onMouseMove={onMove} className="relative min-h-[100svh] overflow-hidden bg-abyss" data-testid="hero-section">
      <motion.div style={{ y: imgY }} className="absolute inset-0 [perspective:1400px]">
        <motion.div
          style={{ rotateX: rotX, rotateY: rotY }}
          initial={{ scale: 1.25, opacity: 0 }}
          animate={{ scale: 1.08, opacity: 1 }}
          transition={{ duration: 2.4, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-[-4%]"
        >
          <img src={HERO_IMG} alt="Connected family EV under a spotlight" className="h-full w-full object-cover object-[60%_center] opacity-80" />
        </motion.div>
      </motion.div>
      <motion.div
        className="pointer-events-none absolute inset-0"
        style={{ background: useTransform([spotX, spotY], ([x, y]) => `radial-gradient(600px circle at ${x} ${y}, rgba(243,112,33,0.16), transparent 60%)`) }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-abyss via-abyss/50 to-abyss/20" />
      <div className="absolute inset-0 bg-gradient-to-r from-abyss/90 via-abyss/30 to-transparent" />
      <div className="grain" />

      <motion.div style={{ y: textY }} className="relative z-10 mx-auto flex min-h-[100svh] max-w-[1500px] flex-col justify-end px-5 pb-14 pt-32 sm:px-10 sm:pb-20">
        <motion.p
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2, duration: 0.8 }}
          className="mb-6 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.3em] text-ink-2"
        >
          <span className="h-px w-10 bg-fpt" /> FPT Digital Commerce & Experiences · AI-first driver journey
        </motion.p>
        <h1 className="font-display text-[15vw] font-black uppercase leading-[0.82] tracking-[-0.01em] text-ink sm:text-[11vw] lg:text-[9.2vw]" data-testid="hero-title">
          <MaskLines lines={["One driver.", "Eight moments."]} delay={0.35} />
          <MaskLines lines={["One connected", "relationship."]} delay={0.6} lineClass="text-stroke" />
        </h1>
        <div className="mt-10 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.3, duration: 0.9 }}
            className="max-w-xl text-base leading-relaxed text-ink-2 sm:text-lg"
          >
            A clickable walk through 40 digital touchpoints and the moments of truth that make an ideal ownership
            relationship — and exactly where FPT accelerators turn each one into measurable value.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.5, duration: 0.9 }}
            className="flex flex-wrap gap-3"
          >
            <Link to="/experience/discovery/1" data-testid="hero-start-walkthrough-btn" className="group flex items-center gap-3 rounded-full bg-ink px-6 py-4 font-semibold text-black transition-transform duration-300 hover:scale-[1.04]">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-fpt"><Play className="h-3.5 w-3.5 fill-black" /></span>
              Start the guided drive
            </Link>
            <button onClick={() => scrollToTarget("#journey")} data-testid="hero-view-map-btn" className="group flex items-center gap-2 rounded-full border border-line px-6 py-4 font-semibold text-ink transition-colors duration-300 hover:border-fpt hover:text-fpt">
              View journey map <ArrowDownRight className="h-4 w-4 transition-transform duration-300 group-hover:rotate-45" />
            </button>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
};
