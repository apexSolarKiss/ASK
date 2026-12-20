/* The browser's initial fragment jump can precede typesetting and the three
   imported plates. Settle that navigation only. Never move focus or history. */
(() => {
  const hash = location.hash;
  if (!hash || performance.getEntriesByType('navigation')[0]?.type === 'back_forward') return;
  let id;
  try { id=decodeURIComponent(hash.slice(1)); } catch { return; }
  const stop=new AbortController();
  const cancel=()=>stop.abort();
  for (const name of ['wheel','keydown','touchstart','pointerdown','hashchange','pagehide'])
    addEventListener(name,cancel,{once:true,passive:true,signal:stop.signal});
  function settle() {
    if (stop.signal.aborted || location.hash!==hash) return;
    const anchor=document.getElementById(id);
    if (anchor && anchor.closest('#reading') && anchor.getClientRects().length)
      anchor.scrollIntoView({block:'start',behavior:'instant'});
  }
  function afterLayout(){
    requestAnimationFrame(()=>document.fonts.ready.then(()=>requestAnimationFrame(settle)));
  }
  document.addEventListener('cfw:diagrams-mounted',afterLayout,{once:true,signal:stop.signal});
  addEventListener('load',afterLayout,{once:true,signal:stop.signal});
})();
