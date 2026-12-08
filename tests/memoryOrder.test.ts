import {readFileSync} from 'node:fs';
import {move,collect,complete} from '../src/engine/game';
import {describe,it,expect} from 'vitest';
import {memoryTurn} from '../src/engine/memoryOrder';
import {WINGS} from '../src/data/wings';
import {turn,solids,loadSave,enter,initial} from '../src/engine/game';
describe('ordered memory rooms',()=>{
 it('well then clock opens Mother, reverse opens Child',()=>{const a=memoryTurn(memoryTurn(0,0,1),1,1),b=memoryTurn(memoryTurn(0,1,1),0,1);expect(a).toBe(5);expect(b).toBe(1);const w=WINGS[4];expect(w.rooms[0].open).toContain(`${a}:0`);expect(w.rooms[1].open).toContain(`${b}:0`);expect(solids(w,{b0:a,b1:0})).not.toContain(w.rooms[0].door);expect(solids(w,{b0:b,b1:0})).toContain(w.rooms[0].door)});
 it('every loop has its real reverse and three clock loops restore each arrangement',()=>{for(let s=0;s<6;s++)for(const a of [0,1] as const){expect(memoryTurn(memoryTurn(s,a,1),a,-1)).toBe(s);expect(memoryTurn(s,1,3)).toBe(s)}});
 it('rejects malformed turns and roundtrips all six valid pages',()=>{expect(()=>memoryTurn(6,0,1)).toThrow();expect(()=>memoryTurn(0,1,NaN)).toThrow();for(let b0=0;b0<6;b0++){const state=enter(initial(),4,WINGS[4]);state.pos={x:480,y:410};state.sheet={b0,b1:0};expect(loadSave({version:1,state,lang:'zh',sound:true,music:true},WINGS).state.sheet).toEqual(state.sheet);expect(turn('memories',state.sheet,1,3)).toEqual(state.sheet)}});
});

it('walks both hidden rooms and exits using only collision-checked movement',()=>{
 const routes=JSON.parse(readFileSync(new URL('../scripts/fifth-route.json',import.meta.url),'utf8')) as Record<string,number[][]>;
 const w=WINGS[4];let s=enter(initial(),4,w);
 const go=(x:number,y:number)=>{for(let i=0;i<1000&&Math.hypot(x-s.pos.x,y-s.pos.y)>.02;i++){const dx=x-s.pos.x,dy=y-s.pos.y;s=move(s,w,{x:dx,y:dy},Math.min(.05,Math.hypot(dx,dy)/124)).state;}expect(Math.hypot(x-s.pos.x,y-s.pos.y)).toBeLessThan(.03);};
 go(350,510);for(const [x,y] of routes.mother)go(x,y);s=collect(s,w,'mother-letter');expect(s.items).toContain('mother-letter');for(const [x,y] of routes.child)go(x,y);s=collect(s,w,'child-letter');expect(s.items).toContain('child-letter');for(const [x,y] of routes.finish)go(x,y);expect(complete(s,w).finished).toBe(true);
});
