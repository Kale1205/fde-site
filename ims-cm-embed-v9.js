(() => {
 for(const table of document.querySelectorAll('.quiet-demo .demo-table')){
  const head=Array.from(table.querySelectorAll('thead th'),e=>e.textContent.trim());
  const list=table.tBodies[0];
  if(!list)continue;
  const apply=()=>Array.from(list.rows).forEach(r=>Array.from(r.cells).forEach((c,i)=>{
   c.setAttribute('data-short-label',head[i]||'');
  }));
  apply();
  new MutationObserver(apply).observe(list,{childList:true,subtree:true});
 }
})();
