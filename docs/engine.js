// Gully Rush Minis • the same course for every device, in 60 Hz steps.
(function(root) {
'use strict';
const names=['Auto Hop','Tiffin Tower','Kite Dash'], keys=['auto','tiffin','kite'];
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const round=1800;
function code(game,seed,score){
  return 'M1'+('ATK'[game])+seed.toString(36).toUpperCase().padStart(4,'0')+'-'+score.toString(36).toUpperCase();
}
function decode(value){
 const m=/^M1([ATK])([A-Z0-9]{4})-([A-Z0-9]{1,3})$/.exec(String(value||'').trim().toUpperCase());
 if(!m)return null;
 const game='ATK'.indexOf(m[1]),seed=parseInt(m[2],36),score=parseInt(m[3],36);
 return score<=2500?{game,seed,score}:null;
}
// All devices use the same India calendar day; no account or network clock.
function daily(now=Date.now()){
  const day=Math.floor((now+19800000)/86400000);
  return {day,game:((day%3)+3)%3,seed:((Math.imul(day,7919)>>>0)%1679616)};
}
function rand(seed){
 let a=seed|0;
 return ()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}
}
function create(game,seed,emit=()=>{}){
 const rng=rand(seed+game*17543),s={game,seed,frame:0,score:0,combo:0,longest:0,miss:0,count:0,bonus:0,flash:0,down:false,over:false,
   obstacles:[],coins:[],gates:[],stack:[],falling:null,wind:0,x:0,y:0,vy:0,buffer:0,cool:0,streak:0,phase:0};
 let time=105;
 if(!game){
   while(time<round-12){
     const long=rng()>.59, height=long?23:32;
     s.obstacles.push({at:time,wide:long,h:height,hit:false,passed:false});
     const shiny=rng()>.62;
     for(let i=-1;i<=1;i++) s.coins.push({at:time+i*10,y:shiny?86-15*i*i:73-13*i*i,taken:false});
     time+=Math.floor((time<600?88:time<1200?74:63)+rng()*27);
   }
 }else if(game===1){
   s.x=-126;s.origin=0;s.dir=1;s.speed=2.9;s.phase=Math.floor(rng()*6);s.visible=0;
 }else{
   s.y=0.52;
   let centre=.49;
   while(time<round-8){
     let target=clamp(.23+rng()*.54,centre-.285,centre+.285);
     if(Math.abs(centre-target)<.09)target=clamp(centre+(centre>.5?-.15:.15),.24,.76);
     target=clamp(target,.25,.75);centre=target;s.gates.push({at:time,cy:target,r:time<600?.205:time<1200?.177:.151,passed:false});
     time+=Math.floor((time<600?85:time<1200?73:62)+rng()*15);
   }
 }
 function add(n,perfect=false){
   s.count++;s.combo++;s.longest=Math.max(s.longest,s.combo);s.score+=n;
   if(perfect)s.bonus++;
   emit(perfect?'perfect':'pass',n);
 }
 function hit(){s.combo=0;s.streak=0;s.miss++;s.flash=19;emit('miss',0)}
 function jump(){s.vy=7.6;s.buffer=0;emit('jump',0)}
 function press(){
   if(s.over||s.down)return;
   s.down=true;
   if(game===0){if(s.y<=0)jump();else s.buffer=7}
   if(game===1&&!s.falling&&s.cool===0&&s.frame<=round-13){
      s.falling={x:s.x,age:0,style:s.phase%6};emit('drop',0)
   }
 }
 function release(){s.down=false}
 function tick(){
   if(s.over)return;
   s.frame++;
   if(s.flash>0)s.flash--;
   if(game===0){
     if(s.y>0||s.vy>0){s.y+=s.vy;s.vy-=.36;if(s.y<=0){s.y=s.vy=0;if(s.buffer>0)jump()}}
     if(s.buffer>0)s.buffer--;
     for(const coin of s.coins){
       const diff=coin.at-s.frame;
       if(!coin.taken&&Math.abs(diff)<4&&s.y>12&&Math.abs(coin.y-s.y)<28){
         coin.taken=true;s.score+=3;s.bonus++;emit('coin',3)
       }
     }
     for(const o of s.obstacles){
       const dt=o.at-s.frame;
       if(o.passed)continue;
       if(!o.hit&&Math.abs(dt)<(o.wide?10:8)&&s.y<o.h-4){o.hit=true;hit()}
       if(dt<=-10){o.passed=true;if(!o.hit)add(10)}
     }
   }else if(game===1){
     s.visible+=(s.stack.length-s.visible)*.16;
     if(s.cool>0){s.cool--}
     else if(!s.falling){
       s.speed=2.9+s.frame*.00135+Math.min(.45,s.count*.025);s.x+=s.dir*s.speed;
       if(Math.abs(s.x)>=127){s.dir*=-1;s.x=clamp(s.x,-127,127)}
     }else if(++s.falling.age>=13){
       const d=Math.abs(s.x-s.origin),land=s.streak>=3?56:43;
       if(d<=land){
         const perfect=d<=10;
         s.stack.push({x:perfect?s.origin:s.x,style:s.falling.style});
         s.origin=s.stack[s.stack.length-1].x;
         s.streak=perfect?s.streak+1:0;
         add(perfect?15:10,perfect);
       }else{hit()}
       s.phase++;s.falling=null;s.cool=5;
       s.dir=s.origin>0?1:s.origin<0?-1:rng()>.5?1:-1;
       s.x=-127*s.dir;
     }
   }else{
      s.vy=clamp(s.vy+(s.down?-.00093:.00073),-.0105,.0098);
      s.y+=s.vy;
      if(s.y<.032||s.y>.968){s.y=clamp(s.y,.032,.968);s.vy=0}
      for(const gate of s.gates){
       if(!gate.passed&&gate.at<=s.frame){
          gate.passed=true;
          const d=Math.abs(s.y-gate.cy);
          if(d<=gate.r)add(d<=.058?15:10,d<=.058);else hit()
       }
      }
   }
   if(s.frame===round){s.over=true;release();emit('finish',s.score)}
 }
 return {s,press,release,tick};
}
const api={create,decode,code,names,keys,round,clamp,daily};
if(typeof module==='object'&&module.exports)module.exports=api;else root.Minis=api;
})(globalThis);

