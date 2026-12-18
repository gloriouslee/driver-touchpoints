import { Link, Navigate, useParams, useSearchParams } from "react-router-dom";
import { StageSummary } from "../components/player/StageSummary";
import { STAGES } from "../data/journey";
import { screens } from "../data/screens";
import { scenes } from "../data/showcase";
import Showcase from "./Showcase";

export default function Experience() {
  const { stageId, step } = useParams();
  const [query] = useSearchParams();
  const index = STAGES.findIndex(stage => stage.id === stageId);
  if (index >= 0 && step === "summary") {
    return <main className="min-h-screen bg-abyss p-6 text-ink">
      <Link className="mb-6 inline-block" to="/#journey">← Journey map</Link>
      <StageSummary stage={STAGES[index]} si={index} />
    </main>;
  }
  const scene = scenes.find(item => item.index === index && item.steps.includes(Number(step)));
  if (!scene) return <Navigate to={scenes[0].path} replace />;
  const fast = query.get("tour") === "quick" && ["search","advisor","test","follow","delivery","lookup","booking","complaint"].includes(scene.id);
  const detail = screens.find(item=>item.index===index && item.step===Number(step));
  return <Showcase scene={fast ? scene : detail} fast={fast} />;
}
