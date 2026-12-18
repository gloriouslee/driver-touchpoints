import { readFileSync } from "fs";
import { join } from "path";

test("the showroom ships a self-contained GLB with editable PBR finishes and shared wheels", () => {
  const dir=join(process.cwd(),"public","drive");
  const buffer=readFileSync(join(dir,"aurora.glb"));
  expect(buffer.toString("ascii",0,4)).toBe("glTF");
  expect(buffer.readUInt32LE(4)).toBe(2);
  expect(buffer.readUInt32LE(8)).toBe(buffer.length);
  const doc=JSON.parse(buffer.toString("utf8",20,20+buffer.readUInt32LE(12)));
  expect(doc.buffers.every(b=>!b.uri)).toBe(true);
  expect((doc.images||[]).every(i=>!i.uri)).toBe(true);
  expect(doc.materials.map(m=>m.name)).toEqual(expect.arrayContaining([
    "AuroraPaint","SolarGlass","PolishedAlloy","Daylight","Ruby","Caliper"
  ]));
  const wheels=doc.nodes.filter(n=>/^(Front|Rear)(Left|Right)$/.test(n.name));
  expect(wheels).toHaveLength(4);
  expect(new Set(wheels.map(w=>w.mesh)).size).toBe(1);
  expect(readFileSync(join(dir,"aurora-preview.webp")).toString("ascii",8,12)).toBe("WEBP");
});
