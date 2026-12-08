import {sheetKey,type Wing,type Sheet} from '../engine/model';
export function onionSkin(c:CanvasRenderingContext2D,w:Wing,previous:Sheet){
 c.save();c.fillStyle='rgba(252,249,237,.22)';c.fillRect(60,62,840,496);c.strokeStyle='#315e77';c.fillStyle='#315e77';c.lineWidth=2;c.setLineDash([5,3]);
 for(const r of w.rooms){c.strokeRect(r.x+3,r.y-3,r.w,r.h);const open=r.open.includes(sheetKey(previous));c.setLineDash(open?[2,5]:[]);c.strokeRect(r.door.x,r.door.y-4,r.door.w,r.door.h+8);if(!open){c.beginPath();c.moveTo(r.door.x,r.door.y-5);c.lineTo(r.door.x+r.door.w,r.door.y+9);c.stroke();}}
 c.setLineDash([2,3]);for(const m of w.memories.filter(m=>m.sheet===sheetKey(previous)))c.strokeRect(m.x-9,m.y-12,18,24);c.restore();
}
