(()=>{
 const menus=[...document.querySelectorAll('.k-tools details')];
 const close=except=>menus.forEach(m=>{if(m!==except)m.open=false});
 menus.forEach(m=>m.addEventListener('toggle',()=>{if(m.open)close(m)}));
 document.addEventListener('click',e=>{if(e.target.closest('.k-choices a')||!e.target.closest('.k-tools'))close()});
 document.addEventListener('focusin',e=>{if(!e.target.closest('.k-tools'))close()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){const m=menus.find(n=>n.open);if(m){m.open=false;m.querySelector('summary').focus()}}});
 window.addEventListener('pageshow',()=>close());
 function reveal(){
  const id=location.hash.slice(1),target=document.getElementById(id);
  if(!target||!target.closest('.k-page'))return;
  const d=target.closest('details');
  if(d)d.open=true;
  if(d)requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));
 }
 addEventListener('hashchange',reveal);reveal();
})();
