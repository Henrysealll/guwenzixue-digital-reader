(()=>{
 const main=document.querySelector('main');
 const line=document.createElement('div');
 line.className='reading-line';
 line.setAttribute('aria-hidden','true');
 document.body.append(line);
 let frame,article;
 function refresh(){
   if(frame)return;
   frame=requestAnimationFrame(()=>{
     frame=0;
     if(!article)return;
     const rect=article.getBoundingClientRect();
     const range=rect.height-innerHeight;
     const fraction=range>0?Math.min(1,Math.max(0,-rect.top/range)):0;
     line.style.transform='scaleX('+fraction+')';
   });
 }
 const sizes=new ResizeObserver(refresh);
 function route(){
   sizes.disconnect();
   article=document.querySelector('.reader,.memorial');
   line.hidden=!article;
   if(article)sizes.observe(article);
   refresh();
 }
 new MutationObserver(route).observe(main,{childList:true});
 route();
 addEventListener('scroll',refresh,{passive:true});
 addEventListener('resize',refresh);
 const light=matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)');
 main.addEventListener('pointermove',e=>{
   if(!light.matches)return;
   const cover=e.target.closest('.book-cover');
   if(!cover)return;
   const box=cover.getBoundingClientRect();
   cover.style.setProperty('--light-x',e.clientX-box.left+'px');
   cover.style.setProperty('--light-y',e.clientY-box.top+'px');
 });
})();
