import { Nav } from "../components/Nav";
import { Hero } from "../components/home/Hero";
import { Marquee } from "../components/home/Marquee";
import { Persona } from "../components/home/Persona";
import { JourneyMap } from "../components/home/JourneyMap";
import { Accelerators } from "../components/home/Accelerators";
import { Architecture } from "../components/home/Architecture";
import { ValueMatrix } from "../components/home/ValueMatrix";
import { FinalCta } from "../components/home/FinalCta";

export default function Home() {
  return (
    <main className="bg-abyss text-ink" data-testid="home-page">
      <Nav />
      <Hero />
      <Marquee />
      <Persona />
      <JourneyMap />
      <Accelerators />
      <Architecture />
      <ValueMatrix />
      <FinalCta />
    </main>
  );
}
