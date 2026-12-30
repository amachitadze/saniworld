
const abc='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const codeGen=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),n=>abc[n%32]).join('');
const send=(d,s=200)=>Response.json(d,{status:s,headers:{'cache-control':'private, no-store','X-Content-Type-Options':'nosniff'}});
const fail=(s=403)=>send({error:s},s);
export async function exchange(req,db){
 if(req.method!=='POST'||!req.headers.get('content-type')?.startsWith('application/json'))return fail(405);
 if(Number(req.headers.get('content-length'))>1100000)return fail(413);
 const now=Date.now(),until=now-120000,alive=now-17000;
 const raw=await req.text();if(raw.length>1050000)return fail(413);
 let body;try{body=JSON.parse(raw)}catch{return fail(400)}
 if(!body||typeof body!=='object')return fail(400);
 const {op,code,secret,seat,rev,scene,pulse}=body;
 const state=JSON.stringify(pulse||{}),map=scene&&JSON.stringify(scene);
 if(state.length>(seat===0||op==='open'?112000:198000)||map?.length>960000)return fail(413);
 const sql=(q,...args)=>db.prepare(q).bind(...args);
 const token=()=>crypto.randomUUID();
 if(op==='open'){
  if(!map)return fail(400);
  const a=codeGen(),t=token();
  await db.batch([sql('DELETE FROM players WHERE ts<?',until),sql('DELETE FROM rooms WHERE ts<?',until),sql('INSERT INTO rooms VALUES (?,?,?,?,?,?)',a,t,now,1,map,state)]);
  return send({code:a,secret:t,seat:0,rev:1,players:[],now});
 }
 if(typeof code!=='string'||!/^[A-Z2-9]{8}$/.test(code))return fail(400);
 if(op==='join'){
  const t=token();
  const r=await db.batch([
    sql('DELETE FROM players WHERE code=? AND ts<?',code,alive),
    sql('INSERT OR IGNORE INTO players(code,seat,secret,ts,pulse) SELECT ?,n,?,?,? FROM (SELECT 1 n UNION SELECT 2 UNION SELECT 3) WHERE EXISTS(SELECT 1 FROM rooms WHERE code=? AND ts>?) AND n NOT IN (SELECT seat FROM players WHERE code=?) ORDER BY n LIMIT 1',code,t,now,'{}',code,until,code),
    sql('SELECT seat FROM players WHERE code=? AND secret=?',code,t),
    sql('SELECT rev,scene,pulse,ts FROM rooms WHERE code=? AND ts>?',code,until)]);
  const room=r[3].results[0];if(!room)return fail(404);if(!r[2].results.length)return fail(409);
  return send({code,secret:t,seat:r[2].results[0].seat,rev:room.rev,scene:JSON.parse(room.scene),host:JSON.parse(room.pulse),now});
 }
 if(!Number.isInteger(seat)||seat<0||seat>3||typeof secret!=='string'||secret.length!==36)return fail();
 if(op==='leave'){
  if(!seat)await db.batch([sql('DELETE FROM players WHERE code=? AND EXISTS(SELECT 1 FROM rooms WHERE code=? AND secret=?)',code,code,secret),sql('DELETE FROM rooms WHERE code=? AND secret=?',code,secret)]);
  else await sql('DELETE FROM players WHERE code=? AND seat=? AND secret=?',code,seat,secret).run();
  return send({ok:true});
 }
 if(op!=='sync'||!Number.isSafeInteger(rev))return fail(400);
 if(seat===0){
   const r=await db.batch([map?sql('UPDATE rooms SET ts=?,pulse=?,scene=?,rev=? WHERE code=? AND secret=? AND ts>? RETURNING rev',now,state,map,rev,code,secret,until):sql('UPDATE rooms SET ts=?,pulse=? WHERE code=? AND secret=? AND ts>? RETURNING rev',now,state,code,secret,until),
     sql('SELECT seat,pulse FROM players WHERE code=? AND ts>?',code,alive)]);
   if(!r[0].results.length)return fail();
   return send({players:r[1].results.map(p=>[p.seat,JSON.parse(p.pulse)]),rev:r[0].results[0].rev,now});
 }
 const r=await db.batch([
  sql('UPDATE players SET ts=?,pulse=? WHERE code=? AND seat=? AND secret=? AND ts>? RETURNING seat',now,state,code,seat,secret,until),
  sql('SELECT rev,CASE WHEN rev!=? THEN scene END scene,pulse,ts FROM rooms WHERE code=? AND ts>?',rev,code,until),
  sql('SELECT seat,pulse FROM players WHERE code=? AND seat!=? AND ts>?',code,seat,alive)]);
 let room=r[1].results[0];if(!r[0].results.length||!room)return fail();
 return send({host:JSON.parse(room.pulse),scene:room.scene?JSON.parse(room.scene):null,rev:room.rev,delay:now-room.ts,players:r[2].results.map(p=>{let v=JSON.parse(p.pulse);return [p.seat,{p:v.p}]}),now});
}


