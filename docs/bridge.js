// Share the public game URL. The optional Telegram bot is unconfigured.
(() => {
 'use strict';
 const bot = '', publicPlayURL = 'https://rajarshichakraborti.github.io/gully-rush-minis/';
 const launch=new URLSearchParams(location.search);
 const fragment=new URLSearchParams(location.hash.slice(1));
 let tg=null,action=null,wantsBack=false,isRound=false;
 const safely=fn=>{try{return fn()}catch{}};
 function sync(){
    if(!tg)return;
    safely(()=>wantsBack?tg.BackButton.show():tg.BackButton.hide());
    if(safely(()=>tg.isVersionAtLeast('7.7')))safely(()=>isRound?tg.disableVerticalSwipes():tg.enableVerticalSwipes());
 }
 function ready(){
    if(tg||!window.Telegram?.WebApp||!action)return;
    tg=window.Telegram.WebApp;
    safely(()=>tg.ready());safely(()=>tg.expand());
    safely(()=>tg.BackButton.onClick(()=>action()));
    if(safely(()=>tg.isVersionAtLeast('6.1')))safely(()=>tg.setHeaderColor('#151333'));
    sync();
 }
 if(fragment.has('tgWebAppVersion')&&fragment.has('tgWebAppPlatform')){
    const s=document.createElement('script');s.src='https://telegram.org/js/telegram-web-app.js?65';
    s.async=true;s.onload=ready;document.head.append(s);
 }
 window.MiniHost={
   param:(launch.get('tgWebAppStartParam')||launch.get('play')||fragment.get('play')||'').slice(0,24),
   bind(back){action=back;ready()},
   state(back,playing){wantsBack=back;isRound=playing;sync()},
   vibrate(){if(tg&&safely(()=>tg.isVersionAtLeast('6.1')))safely(()=>tg.HapticFeedback.impactOccurred('light'))},
   invitation(code){
     if(bot&&/^[a-z0-9_]+bot$/i.test(bot))return 'https://t.me/'+bot+'?startapp='+code;
     if(publicPlayURL&&/^https:\/\//.test(publicPlayURL))return publicPlayURL+'?play='+code;
     return code;
   }
 };
})();
