import assert from 'node:assert/strict';
import {exchange} from './worker/rooms.js';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
const db=new DatabaseSync(':memory:');
db.exec(readFileSync('drizzle/'+readdirSync('drizzle').find(n=>n.endsWith('.sql')),'utf-8'));
const d1={prepare:q=>({bind(...v){return {run:()=>({results:db.prepare(q).all(...v)})}}}),batch:arr=>arr.map(x=>x.run())};
let now=Date.now();Date.now=()=>now;
async function send(data,status=200){
 const req=new Request("https://example.invalid/api/world",{method:"POST",headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
 const r=await exchange(req,d1);assert.equal(r.status,status);return r.json()
}
let scene={r:5,parts:[],island:0},host=await send({op:'open',scene,pulse:{name:'example'}}),code=host.code;
assert.match(code,/^[A-Z2-9]{8}$/);
const join={op:'join',code};const users=await Promise.all([send(join),send(join),send(join)]);assert.deepEqual(users.map(p=>p.seat),[1,2,3]);await send(join,409);
const A={op:'sync',seat:0,code,secret:host.secret,rev:1},B={op:'sync',seat:2,code,secret:users[1].secret,rev:1};
await send({...A,secret:B.secret},403);await send({...B,secret:host.secret},403);
let parts=Array.from({length:5000},(_,i)=>[30,15,15,23,16777215,3]);
await send({...B,pulse:{events:[[1,'stamp',[2,1,parts],0]]}});
let v=await send({...A,scene:{...scene,parts},rev:2});assert.equal(v.players.find(p=>p[0]===2)[1].events[0][2][2].length,5000);
let u=await send(B);assert.equal(u.scene.parts.length,5000);assert.equal(u.rev,2);
assert.equal((await send({...B,rev:2})).scene,null);
await send({...B,op:'leave'});await send(B,403);assert.equal((await send(join)).seat,2);
now+=121000;await send(join,404);await send(A,403);
let C=await send({op:'open',scene});await send({...C,op:'leave'});await send({...join,code:C.code},404);
console.log("Passed: 4 players, rejection of fifth, seat checks, 5000 piece transfer and host scene, revisions, departure, timeout, room closure.");

