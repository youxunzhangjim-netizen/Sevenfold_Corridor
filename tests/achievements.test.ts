import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import {
  emptyProgress,
  record,
  parseProgress,
  marks,
  startNight,
  visitNight,
  nightComplete,
} from "../src/engine/achievements";
import { move, loadSave, initial } from "../src/engine/game";
import { sheetKey } from "../src/engine/model";
import { WINGS } from "../src/data/wings";
it("requires distinct discoveries and rejects fabricated or duplicate records", () => {
  let p = emptyProgress();
  for (let i = 0; i < 5; i++) p = record(p, "prop:boots");
  expect(marks(p).props).toBe(false);
  expect(() => startNight(p)).toThrow();
  for (const bad of [
    { version: 1, evidence: ["nope"] },
    { version: 1, evidence: ["night"] },
    { version: 1, evidence: ["prop:boots", "prop:boots"] },
    { version: 1, evidence: ["clean:0"] },
  ])
    expect(() => parseProgress(bad)).toThrow();
  expect(parseProgress(null)).toEqual(emptyProgress());
});
it("does not advance repeated or wrong-year night visits", () => {
  expect(visitNight({ next: 1 }, "boots", "0:0").next).toBe(1);
  expect(visitNight({ next: 1 }, "radio", "0:0").next).toBe(0);
  expect(visitNight({ next: 1 }, "radio", "1:0").next).toBe(2);
});
it("persists hint use and migrates old saves", () => {
  const old = {
    version: 1,
    state: initial(),
    lang: "zh",
    sound: false,
    music: false,
  };
  expect(loadSave(old, WINGS).attemptHints).toBe(3);
  expect(loadSave({ ...old, attemptHints: 2 }, WINGS).attemptHints).toBe(2);
  expect(() => loadSave({ ...old, attemptHints: -1 }, WINGS)).toThrow();
});
it("walks the ordered night route through genuine paper crossings", () => {
  let p = emptyProgress();
  for (const id of ["boots", "radio", "chime", "curtain"])
    p = record(p, "prop:" + id);
  const fresh = startNight(p);
  let s = fresh.state,
    run = fresh.run;
  const routes = JSON.parse(
    readFileSync(
      new URL("../scripts/night-route.json", import.meta.url),
      "utf8",
    ),
  ) as Record<string, number[][]>;
  const go = (x: number, y: number) => {
    for (
      let i = 0;
      i < 1000 && Math.hypot(x - s.pos.x, y - s.pos.y) > 0.02;
      i++
    ) {
      const dx = x - s.pos.x,
        dy = y - s.pos.y;
      s = move(
        s,
        WINGS[0],
        { x: dx, y: dy },
        Math.min(0.05, Math.hypot(dx, dy) / 124),
      ).state;
    }
    expect(Math.hypot(x - s.pos.x, y - s.pos.y)).toBeLessThan(0.03);
  };
  for (const id of ["boots", "radio", "chime", "curtain"]) {
    for (const [x, y] of routes[id]) go(x, y);
    run = visitNight(run, id, sheetKey(s.sheet));
  }
  expect(run.next).toBe(4);
  expect(nightComplete(run, s)).toBe(false);
  for (const [x, y] of routes.exit) go(x, y);
  expect(nightComplete(run, s)).toBe(true);
});

it("awards notes and letters only at their exact distinct thresholds",()=>{let p=emptyProgress();const keys=WINGS.flatMap(w=>w.memories.map(m=>`read:${w.id}:${m.id}`));for(const key of keys.slice(0,4))p=record(p,key);expect(marks(p).notes).toBe(false);p=record(p,keys[4]);expect(marks(p).notes).toBe(true);p=record(p,"read:memory:mother-letter");expect(marks(p).letters).toBe(false);p=record(p,"read:memory:child-letter");expect(marks(p).letters).toBe(true);});
