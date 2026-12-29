'use strict';
const assert=require('node:assert/strict');
const M=require('./docs/engine.js');
function play(i,seed,active,hz=60){
 const g=M.create(i,seed),s=g.s;
 let n=0;
 while(!s.over){
   ++n;
   const until=Math.min(1800,Math.floor(n*60/hz));
   while(s.frame<until){
    if(active){
     if(i===0&&s.obstacles.some(o=>o.at===s.frame+22)){g.press();g.release()}
     if(i===1&&Math.abs(s.x-s.origin)<6){g.press();g.release()}
     if(i===2){
       const t=s.gates.find(a=>a.at>s.frame);
       if(t&&s.y+s.vy*9>t.cy)g.press();else g.release()
     }
    }
    g.tick()
   }
 }
 const end=s.score;
 g.tick();g.press();assert.equal(s.score,end);assert.equal(s.frame,1800);
 if(active){assert.ok(s.score>0);assert.equal(s.miss,0)}else assert.equal(s.score,0);
 assert.deepEqual(M.decode(M.code(i,seed,s.score)),{game:i,seed,score:s.score});
 return [end,s.count,s.bonus,s.longest,s.miss];
}
for(let i=0;i<3;i++){
 for(let seed=0;seed<500;seed++){
   play(i,seed,false);
   const expected=play(i,seed,true);
   if(seed<20)for(const hz of [24,30,90,120,144])assert.deepEqual(play(i,seed,true,hz),expected)
 }
 console.log(M.names[i]+' passed');
}
for(const bad of ['','a','M1X2345-99','M1A0000-zzz','M1A123-1','M1T1234-<script>','http://example.org/'])assert.equal(M.decode(bad),null);
assert.equal(M.decode('m1kZZZZ-0').seed,1679615);
console.log('All rounds, idle scores, reachability, fixed timing, replay codes and invalid input checks passed.');

const fs=require('node:fs'),vm=require('node:vm');
const base='https://rajarshichakraborti.github.io/gully-rush-minis/';
function launch(url){
 const context={window:{},location:new URL(url),URLSearchParams};
 vm.runInNewContext(fs.readFileSync('./docs/bridge.js','utf8'),context);
 return context.window.MiniHost;
}
for(const [index,name] of M.keys.entries()){
 const host=launch(base+'?play='+name+'&src=test#anything');
 assert.equal(host.param,name);
 const id=M.code(index,1371,100),link=host.invitation(id);
 assert.equal(link,base+'?play='+id);
 assert.deepEqual(M.decode(launch(link).param),{game:index,seed:1371,score:100});
}
console.log('All deep links and public rematch URLs passed.');


// Same challenge for all devices and UTC offsets, with rollover at midnight IST.
const before=Date.parse('2026-12-29T18:29:59Z'), after=before+1000;
const d=M.daily(before), next=M.daily(after);
assert.deepEqual(M.daily(before-90000),d);
assert.equal(next.day,d.day+1);assert.equal(next.game,(d.game+1)%3);assert.notEqual(next.seed,d.seed);
for(let i=0;i<30;i++){const daily=M.daily(before+i*86400000);assert.ok(daily.seed>=0&&daily.seed<1679616);play(daily.game,daily.seed,true);}
console.log('Daily India-time rollover and 30 playable daily courses passed.');
