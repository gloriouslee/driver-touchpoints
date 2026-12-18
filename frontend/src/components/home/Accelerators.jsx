import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { Eyebrow } from "../Reveal";
import SolutionExplorer, { SolutionButton } from "../showcase/SolutionExplorer";
import { solutions } from "../../data/solutions";
import { scenes } from "../../data/showcase";

const platforms = {
  "ON.Ecosystem": /ON\./,
  Salesforce: /Salesforce|Agentforce|Marketing Cloud|Sales Cloud|Service Cloud/,
  Adobe: /Adobe/,
  "ChatGPT Ads": /ChatGPT Ads/,
  "ChatGPT Apps": /ChatGPT Apps/,
  "Enterprise AI": /LLM|Agentforce|Predictive/,
};

export const Accelerators = () => {
  const [explorer,setExplorer]=useState(null);
  const [active, setActive] = useState("ON.Ecosystem");
  return (
    <section id="accelerators" className="bg-surface py-24">
      <div className="mx-auto max-w-[1500px] px-5 sm:px-10">
        <Eyebrow>Technology playground</Eyebrow>
        <div className="my-7 flex flex-wrap gap-4 items-center justify-between">
          <h2 className="display-title text-5xl sm:text-7xl">Explore by platform</h2>
          <SolutionButton open={setExplorer} id="all">Open Solution Explorer</SolutionButton>
        </div>
        {explorer&&<SolutionExplorer launch initial={explorer} close={()=>setExplorer(null)}/>}
        <div className="flex flex-wrap gap-2">
          {Object.keys(platforms).map(name =>
            <button key={name} aria-pressed={active === name} onClick={() => setActive(name)}
              className="rounded-full border border-line px-5 py-3 font-semibold aria-pressed:bg-fpt aria-pressed:text-black">{name}</button>)}
        </div>
        <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3">
          {solutions.filter(s=>platforms[active].test(s.family+" "+s.name)).map(s=>
            <SolutionButton key={s.id} id={s.id} open={setExplorer}/>)}
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {scenes.filter(item => platforms[active].test(item.tech)).map(item =>
            <Link key={item.id} to={item.path} className="rounded-2xl border border-line bg-abyss p-6 hover:border-fpt">
              <ArrowUpRight className="float-right text-fpt" />
              <p className="text-sm text-ink-2">{item.stage.name} · {item.tech}</p>
              <h3 className="my-3 text-xl font-bold">{item.title}</h3>
              <p className="text-sm text-ink-2">{item.implementation}</p>
            </Link>)}
        </div>
      </div>
    </section>
  );
};
