import { test } from 'node:test';
import assert from 'node:assert/strict';
import { boardVolume, logVolume, stackVolume, convertWood, logYield, cordM3, boardFootM3 } from '../src/lib/wood.ts';
const close=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-8, a+' != '+b);
test('board foot measures rectangular solid volume, metric and imperial',()=>{
 const v=boardVolume(1,6,96,10,'in')!;close(v.bf,40);close(v.m3,40*boardFootM3);
 close(boardVolume(25,150,2000,10,'mm')!.m3,0.075);
 assert.equal(boardVolume(1,1,1,1.2,'m'),null);
});
test('Huber volume from midpoint diameter and length',()=>{
 close(logVolume(40,3,1,'cm','m')!.m3,Math.PI*.2**2*3);
 close(logVolume(40,3,3,'cm','m')!.m3,Math.PI*.2**2*9);
 assert.equal(logVolume(0,3,1,'cm','m'),null);
});
test('cord and solid fraction are distinct',()=>{
 const v=stackVolume(8,4,4,'ft',.7)!;close(v.cord,1);close(v.stacked,cordM3);close(v.solid,.7*cordM3);
 assert.equal(stackVolume(1,1,1,'m',1.1),null);
});
test('wood units round trip with editable factors',()=>{
 const v=convertWood(1,'solid',.7,.4)!;close(v.stacked,1/.7);close(v.loose,2.5);
 close(convertWood(v.cord,'cord',.7,.4)!.solid,1);
 close(convertWood(v.bf,'bf',.7,.4)!.solid,1);
 assert.equal(convertWood(1,'solid',.4,.7),null);
});
test('Doyle and estimates for other log rules are distinct and guarded',()=>{
 const v=logYield(16,16,1,'in','ft')!;close(v.doyle,144);close(v.scribner,166.24);assert.ok(v.international>v.scribner);
 assert.equal(logYield(4,16,1,'in','ft'),null);
 assert.equal(logYield(16,40,1,'in','ft'),null);
});
