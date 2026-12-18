import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowUpRight, Layers, Play, SlidersHorizontal } from "lucide-react";
import { MaskLines } from "../Reveal";
import { solutions } from "../../data/solutions";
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
      <div className="absolute inset-0 bg-gradient-to-t from-violet/90 via-transparent to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-r from-violet/95 via-violet/55 to-transparent" />

      <motion.div style={{ y: textY }} className="relative z-10 mx-auto flex min-h-[100svh] max-w-[1500px] flex-col justify-end px-5 pb-6 pt-24 sm:px-10 sm:pb-10">
        <motion.p
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2, duration: 0.8 }}
          className="mb-4 flex items-center gap-3 text-[10px] sm:text-xs uppercase tracking-wider text-ink-2"
        >
          <span className="h-px w-10 bg-fpt" /> FPT DCX · Automotive showcase · Las Vegas
        </motion.p>
        <h1 className="display-title hero-title text-white" data-testid="hero-title">
          <MaskLines lines={["Your next", "customer"]} delay={0.35} />
          <MaskLines lines={["might be AI."]} delay={0.6} lineClass="display-outline" />
        </h1>
        <div className="hero-actions mt-5 flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.9 }}
            className="max-w-lg text-base leading-relaxed text-white sm:text-lg"
          >
            Follow Oliver from AI search to EV ownership. See how FPT connects marketing, sales and service at every step.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.9 }}
            className="grid grid-cols-2 gap-2 text-sm sm:flex sm:gap-3 sm:text-base"
          >
            <Link to="/ces?chapter=Search" data-testid="hero-start-walkthrough-btn" className="col-span-2 flex items-center justify-center gap-3 rounded-full bg-fpt px-5 py-3 font-semibold text-black transition-transform hover:scale-[1.04]">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-white"><Play className="h-3.5 w-3.5 fill-black" /></span>
              Try the 3-minute tour
            </Link>
            <Link to="/?solutions=all" aria-haspopup="dialog" className="flex items-center justify-center gap-2 rounded-full bg-white px-1 py-3 font-semibold text-brand hover:bg-blue-50 sm:px-5">
              <Layers size={18} className="hidden sm:block" /> Explore {solutions.length} solutions
            </Link>
            <Link className="flex items-center justify-center rounded-full border border-white/60 px-3 py-3 font-semibold text-white hover:bg-white/10 sm:px-5" to="/ces?play=1">Watch demo</Link>
          </motion.div>
        </div>
        <nav aria-label="Demo shortcuts" className="mt-6 grid grid-cols-2 gap-x-3 border-t border-white/30 pt-2 text-sm font-semibold text-white sm:mt-9 sm:flex sm:flex-wrap sm:items-center sm:gap-x-7 sm:pt-4 lg:gap-x-8">
          <Link to="/?customize=1" aria-haspopup="dialog" className="col-span-2 flex items-center gap-2 py-2 text-orange-200 hover:underline">
            <SlidersHorizontal size={16}/> Personalize tour <span className="font-normal text-white/85">60s · 90s · 3 min</span>
          </Link>
          {[
            ["AI Agent Journey", "/ces?chapter=Search&view=agent"],
            ["Business View", "/ces?chapter=Test+drive&view=business"],
            ["3D showroom", "/ces?chapter=Build"],
            ["What If Simulator", "/lab"],
            ["Experience Studio", "/studio"],
            ["AI readiness", "/ces?chapter=Impact&view=readiness"],
          ].map(([label, path])=><Link key={label} className="flex items-center gap-1.5 py-3 hover:underline" to={path}>
            {label}<ArrowUpRight size={15} className="text-orange-300"/>
          </Link>)}
          <button onClick={() => scrollToTarget("#journey")} data-testid="hero-view-map-btn" className="flex items-center gap-1.5 py-3 hover:underline">
            Journey map <ArrowUpRight size={15} className="rotate-90 text-orange-300"/>
          </button>
        </nav>
      </motion.div>
    </section>
  );
};
