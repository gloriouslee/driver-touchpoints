import { scenes } from "./showcase";

export const screens = scenes.flatMap(scene => scene.steps.map(step => {
  const source = scene.stage.steps[step-1];
  return {...scene, step, source:{...scene.source,...source}, title:source.name,
    path:"/experience/"+scene.stage.id+"/"+step};
})).sort((a,b)=>a.index-b.index || a.step-b.step);

export const screenNumber = scene => scene.index*5 + scene.step;
