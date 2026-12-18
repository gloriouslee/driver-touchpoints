import { Link } from "react-router-dom";
import { Eyebrow } from "../Reveal";
import { scenes } from "../../data/showcase";

const pillars = {
  "Experience Strategy": "Map the decisions that move a buyer from interest to an offer.",
  "Experience Design": "Prototype the interactions across web, mobile and in-car displays.",
  "Experience Platform": "Connect content, customer records and dealer systems through APIs.",
  "Commerce Platform": "Compose a catalog, product configuration and checkout.",
  "Experience Insight": "Use customer preferences and behavior to personalize the next message.",
  Operation: "Monitor service requests, escalate issues and improve ongoing support.",
};

export const Architecture = () => (
  <section id="architecture" className="on-paper bg-white py-24">
    <div className="mx-auto grid max-w-[1500px] gap-12 px-5 sm:px-10 lg:grid-cols-2">
      <div>
        <Eyebrow>FPT DCX services</Eyebrow>
        <h2 className="display-title mt-6 text-5xl text-brand sm:text-7xl">From strategy<br />to operations</h2>
      </div>
      <div>
        {Object.entries(pillars).map(([pillar, text]) =>
          <details key={pillar} className="border-b border-line py-4">
            <summary className="cursor-pointer text-xl font-bold text-brand">{pillar}</summary>
            <p className="my-3">{text}</p>
            {scenes.filter(item => item.pillar === pillar).map(item =>
              <Link key={item.id} className="block py-2 font-semibold text-brand hover:underline" to={item.path}>{item.title} ↗</Link>)}
          </details>)}
      </div>
    </div>
  </section>
);
