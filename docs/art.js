/* Original pixel sprites, lettering, road furniture and playfields. */
(() => {
'use strict';
const scene=document.getElementById('scene'),ctx=scene.getContext('2d',{alpha:false});
const ink='#120f30',white='#fff7dc',gold='#ffca27';
const {sin,cos,max,min,abs,floor,round}=Math;
const {clamp}=Minis;
let W,H,ratio,game=0,skyLayer,streetCache;
const sky=new Image();
sky.onload=()=>skyLayer=null;sky.src='sky.jpg';
function resize(){
 W=scene.clientWidth; H=scene.clientHeight;
 ratio=min(devicePixelRatio||1,2,2100/W,2500/H);
 scene.width=round(W*ratio);scene.height=round(H*ratio);
 ctx.setTransform(ratio,0,0,ratio,0,0);ctx.imageSmoothingEnabled=false;skyLayer=null;streetCache=null
}
function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function path(c,points,col){
 c.fillStyle=col;c.beginPath();for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);c.closePath();c.fill()
}
function surface(w,h,job){
 const a=document.createElement('canvas');a.width=w;a.height=h;const c=a.getContext('2d');c.imageSmoothingEnabled=false;
 job(c,(...args)=>rect(c,...args));return a
}
const glyph={
 A:[14,27,27,31,27,27,27],B:[30,27,27,30,27,27,30],C:[15,24,24,24,24,24,15],D:[30,27,27,27,27,27,30],E:[31,24,24,30,24,24,31],F:[31,24,24,30,24,24,24],
 G:[15,24,24,27,27,27,15],H:[27,27,27,31,27,27,27],I:[31,14,14,14,14,14,31],K:[27,27,30,28,30,27,27],L:[24,24,24,24,24,24,31],M:[17,27,31,31,27,27,27],
 N:[27,27,31,31,31,27,27],O:[14,27,27,27,27,27,14],P:[30,27,27,30,24,24,24],R:[30,27,27,30,30,27,27],S:[15,24,24,14,3,3,30],
 T:[31,31,14,14,14,14,14],U:[27,27,27,27,27,27,14],W:[27,27,27,27,31,31,10]
};
function title(index){
 game=index;skyLayer=null;streetCache=null;
 const logo=document.getElementById('logo'),c=logo.getContext('2d');
 const str=Minis.names[index].toUpperCase();logo.setAttribute('aria-label',Minis.names[index]);
 c.clearRect(0,0,840,154);const span=str.length*6-3;
 const sx=min(18,774/span);c.save();c.translate(420-span*sx/2+9,14);c.transform(1,0,-.155,1,0,0);
 let second=false;const pixels=[];let x=0;
 for(const char of str){if(char===' '){second=true;x+=4;continue}
   glyph[char].forEach((v,y)=>{for(let i=0;i<5;i++)if(v&(16>>i))pixels.push([round((x+i)*sx),y*15,second])});x+=6
 }
 for(const [d,p,col] of [[16,11,'#120e2b'],[11,7,'#5b2846'],[7,5,'#c34d36'],[0,9,ink],[5,0,'#db692c']])
   for(const [x,y] of pixels)rect(c,x-p,y+d-p,Math.ceil(sx)+2*p,15+p*2,col);
 for(const [x,y,b] of pixels){
   const color=b?y<15?'#fff68f':y<60?'#ffda34':y<90?'#ffb224':'#ff9125':y<=45?'#fffdf2':y<90?'#ffedca':'#ffd293';
   rect(c,x,y,Math.ceil(sx),15,color);
   if(y===0)rect(c,x,y,Math.ceil(sx),4,b?'#ffffc1':'white')
 }
 c.restore()
}
const tire=surface(14,14,(c,r)=>{
 for(const [p,t,k] of [[0,4,ink],[2,2,'#3b3351'],[4,1,'#cedde2'],[5,1,'#696782']]){
   r(p+t,p,14-2*p-2*t,14-2*p,k);r(p,p+t,14-2*p,14-2*p-2*t,k);r(p+1,p+1,12-2*p,12-2*p,k)
 }
 r(3,2,6,1,'#8f7081');r(5,4,3,1,white);r(6,6,2,2,'#f3e1ab')
});
const cab=surface(72,50,(c,r)=>{
 const g='#009276',d='#005251',e='#00c482',a='#ff9521',z='#473154';
 r(10,3,34,4,ink);r(6,5,43,6,ink);r(4,8,48,12,ink);r(2,14,53,19,ink);
 r(4,26,55,13,ink);r(8,34,53,7,ink);r(0,29,68,8,ink);r(65,29,6,6,ink);
 // Yellow fabric canopy, rear window, gold piping
 r(10,5,34,4,gold);r(7,7,41,6,gold);r(6,10,46,2,a);
 r(10,6,31,1,'#fff9ac');r(5,12,19,14,gold);r(4,16,4,10,a);
 r(8,14,13,10,z);r(10,15,10,7,'#4486a4');r(10,15,4,6,'#88e2df');r(5,25,18,2,a);
 r(22,12,2,17,'#125262');r(25,13,20,16,'#482846');r(26,13,19,11,'#e78846');
 r(27,14,2,12,a);r(45,12,5,13,'#94e7e0');r(49,16,3,10,'#55b9c7');
 r(52,20,3,6,'#c7ffed');r(44,12,3,17,ink);
 // Driver
 r(32,16,8,8,ink);r(34,15,5,1,ink);r(35,18,6,6,'#c9693c');r(36,18,5,4,'#ffb05d');r(39,19,1,2,ink);
 r(33,24,8,7,white);r(31,25,3,6,'#70a6ac');r(39,25,6,2,'#f5a360');
 r(24,29,20,6,'#2d203c');r(28,29,6,4,'#674563');
 // Emerald body
 r(3,27,24,9,g);r(3,28,23,2,e);r(2,32,6,3,d);r(3,27,4,3,'#fb4256');
 r(46,26,12,8,g);r(44,28,17,5,e);r(44,31,13,5,g);r(10,34,45,4,g);r(23,36,23,2,'#0ad894');
 r(25,32,19,2,d);r(22,38,29,1,gold);r(2,36,9,1,gold);
 r(58,28,6,5,gold);r(59,28,4,3,white);r(60,34,9,2,'#fff3b6');r(63,31,3,3,a);
 r(7,30,14,1,d);r(8,32,12,1,d);r(49,29,5,2,'#b0f591');r(6,9,3,1,white);
 r(13,1,12,3,ink);r(14,2,10,2,a);r(53,19,6,2,ink);r(57,17,3,4,ink);r(58,17,2,3,'#9fe8e6');
 c.drawImage(tire,9,35);c.drawImage(tire,53,35);
 r(10,34,12,2,ink);r(11,33,10,2,e);r(54,33,11,2,ink);r(55,33,9,1,gold)
});
const tins=['#fa6246','#29c6b2','#ffb921','#9e84ff','#ea6087','#8fce56'].map(col=>surface(62,26,(c,r)=>{
 r(25,0,12,5,ink);r(27,2,8,2,'#d7eddd');r(3,4,56,19,ink);r(6,22,50,4,ink);r(0,6,62,5,ink);
 r(5,6,52,3,'#ffedce');r(2,8,58,2,'#7f90ac');r(6,11,50,11,col);r(6,18,50,4,'#19133052');r(6,21,50,2,'#72a3aa');r(7,21,45,1,white);r(8,12,5,7,'#fff8ba66');r(47,11,6,10,'#39083742');
 r(12,5,5,17,ink);r(13,6,3,14,'#ffe2ae');r(44,5,5,17,ink);r(45,6,3,14,'#ffe2ae');r(28,13,5,5,white);r(26,15,9,1,white)
}));
const kite=surface(40,48,(c,r)=>{
 for(let y=0;y<40;y++){
   const m=y<=17?y+1:round((40-y)*.85);
   r(20-m,y,m*2,1,ink);
   if(m>2){r(22-m,y,m-2,1,y<17?'#ffdb2e':'#ff5346');r(20,y,m-2,1,y<17?'#ff7042':'#8b4de5')}
 }
 r(19,4,2,30,'#fff6bf');r(4,16,32,2,ink);r(15,40,10,4,ink);r(13,39,4,7,ink);r(23,39,4,7,ink);r(15,41,10,2,'#ff5c5c')
});
const coin=surface(14,16,(c,r)=>{
 r(3,0,8,16,ink);r(1,2,12,12,ink);r(0,4,14,8,ink);r(3,2,8,12,'#f17d19');r(2,4,10,8,gold);r(4,2,6,12,gold);r(5,4,4,8,'#ee8520');r(6,5,2,6,'#fff697');r(3,4,2,4,'#fffbd7');r(5,2,4,2,'#fff9b7')
});
function drawIcons(){
 document.querySelectorAll('nav canvas').forEach((a,i)=>{
 const c=a.getContext('2d');c.imageSmoothingEnabled=false;
 if(i===0)c.drawImage(cab,6,2,85,59);
 if(i===1){c.drawImage(tins[1],9,30,80,33);c.drawImage(tins[0],13,3,77,32)}
 if(i===2){c.save();c.translate(54,29);c.rotate(.41);c.drawImage(kite,-28,-29,56,65);c.restore()}
 })
}
const cone=surface(28,32,(c,r)=>{
 r(2,26,24,5,ink);r(0,28,28,4,ink);
 for(let i=0;i<6;i++){const x=10-i*2;r(x,i*4+1,28-2*x,6,ink);r(x+2,i*4+2,24-2*x,4,i===2||i===4?white:'#ff6327');r(x+2,i*4+2,2,4,'#ffebb598')}
 r(3,28,22,2,'#ef502e')
});
const roadblock=surface(47,25,(c,r)=>{
 for(let x of [4,36]){r(x,5,7,20,ink);r(x+2,10,3,13,'#948298')}
 r(0,1,47,16,ink);r(2,3,43,11,gold);
 for(let i=0;i<4;i++)for(let y=0;y<11;y++)r(i*10+7-floor(y/2),3+y,5,1,ink);
 r(6,0,4,2,'#ff5029');r(37,0,4,2,'#ff5029')
});
function skyPaint(){
 const h=round(H*.824),a=surface(round(W*ratio),round(h*ratio),(c)=>{
   c.scale(ratio,ratio);c.imageSmoothingEnabled=false;
   const g=c.createLinearGradient(0,0,0,h);['#1d235c','#484593','#bd639e','#ffa077','#ffdf86'].forEach((col,i)=>g.addColorStop(i/4,col));rect(c,0,0,W,h,g);
   if(sky.naturalWidth){
     const k=max(W/sky.width,h/sky.height),w=sky.width*k,hh=sky.height*k;
     c.drawImage(sky,(W-w)*.65,(h-hh)*.87,w,hh)
   }else{
     const k=max(1,min(W/260,H/310));c.save();c.scale(k,k);
     const width=W/k,height=h/k;
     for(let i=0;i<66;i++)rect(c,floor(width*abs(sin(i*790))),floor(height*.58*abs(cos(i*19))),1,1,'#fff7b4');
     const R=height*.112;
     for(let i=-floor(R);i<R;i++){const w=floor(Math.sqrt(R*R-i*i));rect(c,width*.76-w,height*.69+i,w*2,1,'#ffeda2')}
     for(let j=0;j<3;j++)for(let x=0;x<width;x+=22){
        const y=height*(.65+j*.075+.16*abs(cos(34*x+j*5))),co=['#9d5484','#724372','#44335f'][j];
        rect(c,x,y,23,height-y,co);rect(c,x+5,y-5,7,5,co);rect(c,x+6,y-10,1,6,co);
        for(let m=3;m<22;m+=5)for(let n=y+3;n<height;n+=7)if(sin(x*n+m)>.2)rect(c,x+m,n,2,3,'#ffb877')
     }c.restore()
   }
   if(game===1)rect(c,0,0,W,h,'#eb632821');if(game===2)rect(c,0,0,W,h,'#0248d533');
   const shade=c.createLinearGradient(0,0,0,h);shade.addColorStop(0,'#0a10356b');shade.addColorStop(.62,'#180c2c0a');shade.addColorStop(1,'#13093060');rect(c,0,0,W,h,shade);
 });return a
}
function bg(t){
 if(!skyLayer)skyLayer=skyPaint();
 ctx.drawImage(skyLayer,0,0,W,H*.824);
 for(let i=0;i<4;i++){
   const x=round((W*.14+t*6+i*19)%(W+100)-50),y=round(.51*H+sin(i*9)*11+2*sin(t*4+i));
   rect(ctx,x,y,3,2,ink);rect(ctx,x-3,y-(sin(t*6+i)>0?2:0),3,1.8,ink);rect(ctx,x+3,y-2,3,1.8,ink)
 }
}
function blit(sprite,x,y,w,h){
 ctx.drawImage(sprite,round(x-w/2),round(y-h/2),round(w),round(h))
}
function road(f,t,ground,u){
 const top=round(ground-16*u),r=(...a)=>rect(ctx,...a);
 r(0,top,W,H-top,'#1c1938');r(0,top,W,6*u,'#191632');r(0,top+6*u,W,16*u,'#494162');
 r(0,top+6*u,W,u,'#847192');r(0,ground+5*u,W,2*u,'#9f7791');r(0,ground+7*u,W,5*u,'#302648');
 const span=38*u;
 for(let x=-(f*3.3*u)%span;x<W;x+=span){
   r(x,top,19*u,5*u,'#ffa144');r(x,top,19*u,1.8*u,'#ffe788');
   r(x,top+10*u,18*u,1.5*u,'#c5aabb');r(x+4*u,top+18*u,5*u,1.3*u,'#615379');
 }
 for(let x=-(f*.85*u)%(200*u);x<W;x+=200*u){
   r(x,top-10*u,200*u,1.5*u,'#2d254a');r(x,top-8*u,200*u,u,'#ed9978');r(x,top-4*u,200*u,1.4*u,'#282349');
   for(let j=0;j<200;j+=25)r(x+j*u,top-10*u,2*u,10*u,'#211b45');
   let X=x+56*u;
   r(X,top-57*u,2.5*u,57*u,'#26204b');r(X-u,top-12*u,4.5*u,12*u,'#26204b');r(X,top-57*u,16*u,2*u,'#26204b');r(X+9*u,top-59*u,10*u,3*u,'#211d38');r(X+10*u,top-56*u,8*u,2*u,'#fff6ae');
   path(ctx,[X+10*u,top-54*u,X+18*u,top-54*u,X+39*u,top,X-9*u,top],'#ffcf520f')
 }
 for(let x=-(f*3.9*u)%(68*u);x<W;x+=68*u) r(x,ground+12*u,32*u,1.5*u,'#342c53')
}
function autoScene(s,t,base,playing,u){
 const f=playing?s.frame:t*37;
 const x=playing?min(W*.29, max(W*.225,79*u)):W*.426+sin(t*1.8)*5;
 const w=playing?62*u:min(H*.292,W*.354);
 const h=w*50/72,dy=playing?s.y*u:0,baseline=base-dy;
 road(f,t,base,u);
 const showCoin=(cx,cy,a)=>{blit(coin,cx,cy,max(5,a*(.3+.7*abs(cos(t*3+cx/W*2)))),a*1.15)};
 if(playing){
    for(const obj of s.obstacles){
      const X=x+(obj.at-f)*3.3*u;
      if(X<-50||X>W+50)continue;
      if(obj.hit)ctx.globalAlpha=.42;
      blit(obj.wide?roadblock:cone,X,base-obj.h*u/2,(obj.wide?43:24)*u,obj.h*u);
      ctx.globalAlpha=1
    }
    for(const a of s.coins){
     const X=x+(a.at-f)*3.3*u;
     if(!a.taken&&X>-16&&X<W+16)showCoin(X,base-(a.y+19)*u,15*u)
    }
 }else{
   for(let i=0;i<3;i++)showCoin(x+w*(.68+i*.255),base-h*(.67+.3*sin(i*1.22)+.06*sin(t*3+i)),w*.142);
   blit(cone,x+w*1.34,base-h*.22,w*.244,h*.44)
 }
 rect(ctx,x-w*.46,base-4,w*.91,6,'#100b25ad');
 for(let i=0;i<6;i++){
   let p=(t*2.4+i*.167)%1;
   rect(ctx,x-w*(.45+p*.39),baseline-h*(.16+.4*p+sin(i*3)*.11),w*(1-p)*.12,2,'#ffeabc94')
 }
 ctx.save();ctx.translate(x,baseline-h/2+Math.sin(t*22)*(dy?0:1.3));ctx.rotate(playing?-s.vy*.023:0);
 if(playing&&s.flash&&s.flash%6<3)ctx.globalAlpha=.6;
 blit(cab,0,0,w,h);ctx.restore()
}
function tinsScene(s,t,base,playing,u){
 const cx=W*.5,h=playing?34*u:min(W*.104,H*.066),w=playing?93*u:h*2.6;
 const top=playing?base-min(s.visible,4.3)*h*.875:base-3*h*.875;
 const board=playing?base-max(0,s.stack.length-s.visible)*h*.875:base;
 for(let i=0;i<2;i++){
   const x=i?W-8*u:6*u;rect(ctx,x,base-67*u,4*u,68*u,'#2a1940');
   for(let n=-2;n<3;n++)rect(ctx,x+n*17*u,base-69*u,16.5*u,10*u,n%2===0?'#e4523d':'#ffcb78')
 }
 rect(ctx,0,board,W,H-board,'#241633');rect(ctx,0,board,W,13*u,'#a34242');rect(ctx,0,board,W,4*u,'#ffaf52');
 for(let x=0;x<W;x+=22*u)rect(ctx,x,board+8*u,17*u,3*u,'#74334c');
 const count=playing?s.stack.length:3;
 for(let j=max(0,count-7);j<count;j++){
    const sx=playing?s.stack[j].x*u:sin(j*3)*15;
    blit(tins[playing?s.stack[j].style:j],cx+sx,top+h*((count-j)*.875-.39),w,h)
 }
 if(playing){
   const y=top-h*.58,d=clamp(top-.22*H,1.5*h,4.2*h);
   if(!s.cool){
     const fy=y-d*(1-(s.falling?(s.falling.age/13)**2:0));
     for(let row=0;row<8;row++)rect(ctx,cx+s.origin*u-1.5,top-6-row*(d/8),3,d/16,'#fffbdaac');
     rect(ctx,cx+s.origin*u-w*.10,top-3,w*.2,3,'#94ffe0');
     blit(tins[s.phase%6],cx+s.x*u,fy,w,h)
   }
 }else blit(tins[3],cx+cos(t*2.1)*w*.81,top-h*.75+sin(t*3)*5,w,h)
}
function fly(x,y,size,T,angle){
 for(let i=1;i<=20;i++){
    const p=i/20;
    const X=x-p*size*1.36-size*.32,Y=y+size*(.42+p*.45+sin(p*9+T*6)*.105);
    rect(ctx,X,Y,size*.091,size*.03,'#ffe897');
    if(i%5===0){rect(ctx,X,Y-size*.07,size*.08,size*.17,i===10?'#ffdd55':'#ff5440')}
 }
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);blit(kite,0,0,size,size*1.2);ctx.restore()
}
function kiteScene(s,t,base,playing,u){
 rect(ctx,0,H*.816,W,H*.2,'#1c1738');
 for(let i=0;i<=W/(u*55);i++){
   const y=base+sin(i*35)*11*u;
   rect(ctx,i*55*u,y,56*u,H-y,'#201b41');rect(ctx,i*55*u,y,55*u,3*u,'#473260');
   for(let j=1;j<6;j++)rect(ctx,(i*55+j*8)*u,y+6*u,4*u,6*u,j%2===0?'#ff9944':'#4c396e')
 }
 if(!playing){
   fly(W*.52+cos(t*1.4)*13,H*.645+sin(t*2)*11,min(W*.22,H*.15),t,.44);
   fly(W*.815,H*.60+sin(t*2.6)*6,min(W*.065,H*.05),t+.7,.62);return
 }
 const from=H*.17,range=H*.61,px=max(70*u,W*.24);
 for(const g of s.gates){
    const X=px+(g.at-s.frame)*3.2*u;
    if(X<0||X>W+20)continue;
    const mid=from+range*g.cy,gap=range*g.r;
    ctx.globalAlpha=g.passed?.4:1;
    rect(ctx,X-4*u,mid-gap,8*u,gap*2,'#89ffcf29');
    for(let j=-1;j<=1;j+=2){
       const Y=mid+j*gap;
       rect(ctx,X-2*u,j<0?0:Y,4*u,j<0?Y:H-Y,'#312047');
       rect(ctx,X-.8*u,j<0?0:Y,1.6*u,j<0?Y:H-Y,'#fb8a67');
       rect(ctx,X-10*u,Y-5*u,20*u,10*u,ink);rect(ctx,X-8*u,Y-3*u,16*u,6*u,'#54f9ca');
       for(let k=0;k<3;k++)path(ctx,[X+u,Y+j*(8+k*10)*u,X+13*u,Y+j*(12+k*10)*u,X+u,Y+j*(17+k*10)*u],[gold,'#ff5b64','#ffb6d2'][k]);
    }
    if(!g.passed)blit(coin,X,mid,15*u,17*u);
    ctx.globalAlpha=1
 }
 fly(px,from+s.y*range,34*u,t,.57+s.vy*35)
}
function render(s,t,playing){
 if(!W||!H)return;
 bg(t);
 const u=min(W/360,H/340),base=H*(H<490?.769:.786);
 if(game===0)autoScene(s,t,base,playing,u);
 if(game===1)tinsScene(s,t,base,playing,u);
 if(game===2)kiteScene(s,t,base,playing,u);
 if(playing&&s.flash>0){ctx.globalAlpha=.18*s.flash/19;rect(ctx,0,0,W,H,'#ff5364');ctx.globalAlpha=1}
}
window.ArcadeArt={title,render,resize,drawIcons};
})();
