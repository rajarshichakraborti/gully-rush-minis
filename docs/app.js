(() => {
'use strict';
const el=id=>document.getElementById(id),M=Minis,Art=ArcadeArt,host=MiniHost;
const root=el('arcade'),panel=el('panel'),run=el('run'),menu=el('menu'),nav=[...document.querySelectorAll('nav button')];
const info=[
 ['Bengaluru','Tap to jump. Dodge barriers. Grab coins.','Jump','Clear a cone or a barrier for 10 points. Each coin adds 3. Jump just before the front wheel reaches a cone.','cleared','coins','Sakkath, maga!'],
 ['Mumbai','Tap to drop each tiffin onto the stack.','Drop','Land a box for 10 points. Line up the clips for 15. Three perfect drops give your next landing a wider margin.','stacked','perfect','Ek number, bhidu!'],
 ['Kolkata','Hold to fly up. Release to glide down.','Hold to climb','Get the centre of your kite through each green gap for 10 points. Thread the middle for 15.','gates','perfect','Fatafati!']
];
const local={};
function get(k){try{return localStorage.getItem('grMini.'+k)??local[k]}catch{return local[k]}}
function put(k,v){local[k]=String(v);try{localStorage.setItem('grMini.'+k,String(v))}catch{}}
let audio=null,muted=get('mute')==='1',mode='menu',index=0,game=null,challenge=null,seed=0,last=0,acc=0,nowFrame=0,fxEnd=0,playerPointer=null,dailyRound=null;
const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
function soundButton(){
 el('sound').setAttribute('aria-label',muted?'Turn on effects':'Mute effects');
 el('sound').querySelector('use').setAttribute('href',muted?'#silent':'#speaker')
}
function wake(){
 if(muted)return;
 try{audio??=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{})}catch{}
}
function beep(f,to,ms,type='sine',amp=.085){
 if(muted||!audio||audio.state!=='running')return;
 try{const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime,d=ms/1000;
 osc.frequency.setValueAtTime(f,t);osc.frequency.exponentialRampToValueAtTime(to,t+d);
 osc.type=type;gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(amp,t+.006);
 gain.gain.exponentialRampToValueAtTime(.0001,t+d);osc.connect(gain);gain.connect(audio.destination);
 osc.start(t);osc.stop(t+d+.01)}catch{}
}
function best(i=index){return Math.max(0,Math.min(2500,parseInt(get('best'+i),10)||0))}
function event(k,n){
 if(k==='finish')return;
 if(k==='jump')return beep(205,690,180,'triangle',.16);
 if(k==='drop')return beep(470,140,100);
 if(k==='coin')return beep(1060,1430,80);
 let s=game.s;
 const msg=el('feedback');
 if(k==='miss'){
   beep(160,48,195,'triangle',.19);host.vibrate();
   msg.textContent=['Oops!','Missed!','Outside!'][index];msg.style.color='#ffab8e'
 }else{
   beep(k==='perfect'?780:420,k==='perfect'?1380:750,120,'triangle',.14);
   msg.textContent=(s.combo%5===0?info[index][6]+' ':k==='perfect'?'Perfect! ':'')+'+'+n;
   msg.style.color=k==='perfect'?'#ffeb75':'#8bf9d2'
 }
 fxEnd=s.frame+31;msg.style.opacity=1
}
function setMode(k){
 mode=k;root.dataset.mode=k;const atHome=k==='menu';menu.hidden=!atHome;document.querySelector('header').hidden=!atHome;run.hidden=atHome;
 host.state(k!=='menu'||panel.open,k==='play');
}
function dailyScore(day){const saved=get('daily.'+day);return saved==null?null:Math.max(0,Math.min(2500,parseInt(saved,10)||0));}
function dailyLabel(){const d=M.daily();const personal=dailyScore(d.day);el('daily').textContent='Daily · '+M.names[d.game]+(personal==null?'':' · '+personal+' pts');}
function pick(i,c=null){
 dailyRound=null;challenge=c;dailyLabel();index=i;put('game',i);root.dataset.game=i;
 nav.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
 Art.title(i);el('place').textContent=info[i][0];el('pitch').textContent=info[i][1];
 el('personal').textContent=c?'Challenge • Beat '+c.score:'Best  '+best();
 el('start').querySelector('span').textContent='Play';
}
function closeDialog(){
 if(panel.open)panel.close();host.state(mode!=='menu',mode==='play')
}
function release(){game?.release();playerPointer=null;run.classList.remove('held')}
function leave(){
 release();closeDialog();game=null;challenge=null;setMode('menu');pick(index);el('start').focus({preventScroll:true})
}
function start(playSeed){
 closeDialog();wake();release();seed=playSeed??challenge?.seed??Math.floor(Math.random()*1679616);
 game=M.create(index,seed,event);fxEnd=0;el('feedback').textContent='';
 el('key').textContent='SPACE';el('verb').textContent=(index===2?'Hold to climb':'Tap to '+info[index][2].toLowerCase());
 if(!matchMedia('(pointer:coarse)').matches)el('verb').textContent=info[index][2];
 el('aim').hidden=!challenge;el('aim').textContent=challenge?'Beat '+challenge.score:'';
 setMode('play');el('start').blur();beep(300,700,120);last=performance.now();acc=0;hud()
}
function hud(){
 const s=game.s,remaining=M.round-s.frame;
 el('time').textContent=Math.ceil(remaining/60)+'s';
 el('bar').style.width=(remaining/M.round*100)+'%';el('bar').style.background=remaining>300?'#6cf6d2':'#ff705e';
 el('score').textContent=s.score;
 if(fxEnd)el('feedback').style.opacity=M.clamp((fxEnd-s.frame)/9,0,1);
 if(challenge&&s.score>challenge.score)el('aim').textContent='Target beaten!'
}
function show(title,subtitle,body,actions,canClose=true){
 closeDialog();
 el('kicker').textContent=subtitle;el('ptitle').textContent=title;el('close').hidden=!canClose;
 el('content').innerHTML=body;
 el('buttons').replaceChildren();
 actions.forEach(([text,action],i)=>{
   const b=document.createElement('button');b.type='button';b.textContent=text;b.className=i?'secondary':'hero';b.onclick=()=>action(b);el('buttons').append(b)
 });
 panel.showModal();host.state(true,false);
 (el('content').querySelector('input')||el('buttons').firstChild)?.focus({preventScroll:true})
}
function done(){
 release();setMode('end');
 const s=game.s,record=s.score>best();
 if(record)put('best'+index,s.score);
 if(dailyRound){const key='daily.'+dailyRound.day,old=dailyScore(dailyRound.day)||0;if(s.score>=old)put(key,s.score);}
 beep(400,1190,260,'triangle');
 const title=dailyRound?'Daily challenge complete!':challenge?(s.score>challenge.score?'You beat it!':s.score===challenge.score?'A tie!':'Try again?'):record?'New best!':s.score?info[index][6]:'Time’s up!';
 const id=M.code(index,seed,s.score),link=host.invitation(id);
 const share=async b=>{
    try{if(!navigator.clipboard)throw Error();await navigator.clipboard.writeText(link);b.textContent='Copied!';el('copymsg').textContent='Same game, same course. Send it to a friend.'}
    catch{
      const value=el('resultcode');
      let field=value.querySelector('input');
      if(!field){
        field=document.createElement('input');field.readOnly=true;field.value=link;
        field.setAttribute('aria-label',link===id?'Challenge code':'Challenge link');
        value.replaceChildren(field);
      }
      field.focus();field.select();field.setSelectionRange(0,link.length);
      el('copymsg').textContent='Copy the selected '+(link===id?'code':'link')+' to share this round.';
    }
 };
 show(title,M.names[index],'<strong>'+s.score+'</strong><p>'+s.count+' '+info[index][4]+' · '+s.bonus+' '+info[index][5]+'<br>'+(dailyRound?'Daily best '+dailyScore(dailyRound.day)+' · ':challenge?'Target '+challenge.score+' · ':'')+'Best '+best()+'</p><div class="code" id="resultcode">'+id+'</div><small id="copymsg">Enter this code in Challenge to play the same round.</small>',[
    ['Play again',()=>start(seed)],[link===id?'Copy challenge code':'Copy challenge link',share],['Choose a game',leave]
 ],false)
}
function resume(){
 if(mode!=='pause')return;closeDialog();last=performance.now();acc=0;setMode('play');wake()
}
function pause(){
 if(mode!=='play')return;release();setMode('pause');show('Paused',M.names[index],'<p>'+info[index][1]+'</p><p>'+game.s.score+' points · '+Math.ceil((1800-game.s.frame)/60)+'s left</p>',[['Resume',resume],['Restart',()=>start(seed)],['Choose a game',leave]],false)
}
function back(){
 if(mode==='play')pause();else if(mode==='pause')resume();else if(mode==='end')leave();else if(panel.open)closeDialog();else if(challenge)pick(index)
}
function codeBox(){
 function challengeStart(){
   const raw=el('entry').value.trim();let code=M.decode(raw);
   if(!code)try{const u=new URL(raw);code=M.decode(u.searchParams.get('play')||u.searchParams.get('startapp'))}catch{}
   if(!code){el('warning').textContent='Check the game code and try again.';return}
   closeDialog();pick(code.game,code);start(code.seed)
 }
 show('Challenge','Gully Rush Minis','<p>Enter a friend’s code to play their exact round and beat their score.</p><input aria-label="Challenge code" id="entry" maxlength="180" placeholder="M1A0123-2S" autocomplete="off" spellcheck="false"><div role="status" id="warning"></div>',[['Play challenge',challengeStart],['Back to games',leave]]);
 el('entry').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();challengeStart()}}
}
function guide(){
 show('How to play',M.names[index],'<p>'+info[index][1]+'</p><p>'+info[index][3]+'</p><p>Tap anywhere or use Space. Each round lasts 30 seconds. Misses reset your streak.</p><small>Scores stay on this device. Gully Rush artwork and original pixel sprites. Built with Astra.</small>',[['Play',()=>start()],['Enter a code',codeBox]])
}
function act(){if(mode!=='play')return;game.press();run.classList.add('held')}
function handleKey(e){
 if(panel.open)return;
 if(e.code==='Escape'){e.preventDefault();back();return}
 if(e.repeat)return;
 if(mode==='menu'&&['ArrowLeft','ArrowRight'].includes(e.code)){pick((index+(e.code==='ArrowRight'?1:2))%3);nav[index].focus();e.preventDefault()}
 if(e.code==='Space'||e.code==='ArrowUp'){
    if(mode==='play'){e.preventDefault();act()}
    else if(mode==='menu'&&(!e.target.closest('button')||e.target===el('start'))){e.preventDefault();start()}
 }
}
el('daily').onclick=()=>{const d=M.daily();pick(d.game);dailyRound=d;start(d.seed)};
el('start').onclick=()=>start();el('pause').onclick=pause;
el('codes').onclick=codeBox;el('close').onclick=back;el('help').onclick=guide;
panel.oncancel=e=>{e.preventDefault();back()};
el('sound').onclick=()=>{muted=!muted;put('mute',muted?1:0);wake();soundButton();beep(610,880,110)};
nav.forEach((b,i)=>b.onclick=()=>{pick(i);wake();beep(305,420,90)});
run.addEventListener('pointerdown',e=>{
 if(mode!=='play'||e.target.closest('button')||playerPointer!==null||e.button!==0)return;
 e.preventDefault();playerPointer=e.pointerId;
 try{run.setPointerCapture(playerPointer)}catch{}
 act()
});
for(const type of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(type,e=>{if(e.pointerId===playerPointer)release()});
window.addEventListener('keydown',handleKey);
window.addEventListener('keyup',e=>{if(e.code==='Space'||e.code==='ArrowUp')release()});
window.addEventListener('blur',pause);window.addEventListener('pagehide',pause);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
window.addEventListener('resize',()=>{Art.resize();if(mode==='play'&&Math.abs(innerWidth-lastWidth)>60)pause();lastWidth=innerWidth});
let lastWidth=innerWidth;
function paint(t){
 if(mode==='play'){
   let delta=t-last;last=t;
   if(delta>480){pause()}else{
     acc+=Math.max(0,delta)*.06;
     while(acc>=1&&!game.s.over){game.tick();acc-=1}
     hud();if(game.s.over)done()
   }
 }
 if(mode==='play'||t-nowFrame>(quiet?350:32)||!nowFrame){
   nowFrame=t;Art.render(game?.s,mode==='menu'?(quiet?1:t/1000):game.s.frame/60,mode!=='menu');
 }
 requestAnimationFrame(paint)
}
const launch=host.param;
const c=M.decode(launch),chosen=M.keys.indexOf(launch.toLowerCase());
const initial=c?.game??(chosen>=0?chosen:Math.min(2,Math.max(0,Number(get('game'))||0)));
Art.resize();Art.drawIcons();soundButton();host.bind(back);pick(Number.isInteger(initial)?initial:0,c);setMode('menu');requestAnimationFrame(paint)
})();

