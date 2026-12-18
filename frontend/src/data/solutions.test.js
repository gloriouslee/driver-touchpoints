import { clearSolutions, media, parseIds, savedIds, saveIds, sceneSolutions, solutionById, solutions } from "./solutions";
import { act, merge, seed } from "./ces";
import { scenes } from "./showcase";
import { existsSync } from "fs";
import { join } from "path";

test("solution links, scene destinations and local assets resolve",()=>{
  expect(new Set(solutions.map(s=>s.id)).size).toBe(solutions.length);
  for(const s of solutions){
    expect(scenes.some(scene=>scene.id===s.scene)).toBe(true);
    expect(existsSync(join(process.cwd(),"public","drive",s.photo+".jpg"))).toBe(true);
    expect(s.nodes.length).toBeGreaterThanOrEqual(3);
    expect(s.work).toHaveLength(3);
    s.links.forEach(id=>expect(solutionById(id)).toBeDefined());
    if(!["onx","match","one","optima","agentforce"].includes(s.id))
      expect(s.options.length).toBeGreaterThan(1);
  }
  for(const [key,id] of Object.entries(sceneSolutions)){
    expect(scenes.find(scene=>scene.id===key)).toBeDefined();
    expect(solutionById(id)).toBeDefined();
  }
  for(const [id,clip] of Object.entries(media)){
    expect(solutionById(id)).toBeDefined();
    for(const path of [clip.src,clip.captions,clip.poster,clip.chapters].filter(Boolean)){
      expect(path.startsWith("/")).toBe(true);
      expect(existsSync(join(process.cwd(),"public",path))).toBe(true);
    }
    expect(clip.captions).toMatch(/\.vtt$/);
    expect(clip.src).toMatch(/\.mp4$/);
  }
});

test("collection IDs exclude unknown parameters and reset between guests",()=>{
  expect(parseIds("optima,agentforce,not-real,agentforce,__proto__,123")).toEqual(["optima","agentforce"]);
  saveIds(["optima","service"]);
  expect(savedIds()).toEqual(["optima","service"]);
  clearSolutions();
  expect(savedIds()).toEqual([]);
});

test("a published FAQ covers only its topics until the full comparison is requested",()=>{
  const d=merge(seed(),{faqTopics:["Family","Explorer"]});
  expect(d.optimized).toBe(true);
  const commute=merge(d,{profile:"Commuter"});
  expect(commute.optimized).toBe(false);
  expect(merge(commute,{profile:"Explorer"}).optimized).toBe(true);
  expect(act(0,commute).optimized).toBe(true);
  expect(act(0,d).optimized).toBe(false);
});
