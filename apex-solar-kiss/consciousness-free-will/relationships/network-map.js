/* Diagram // interactive network. The host supplies positions and presentation. */
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const INK = 'var(--map-ink, currentColor)';
  const MUTED = 'var(--map-muted, currentColor)';
  const PAPER = 'var(--map-paper, var(--paper, var(--map-surface, #f3eef6)))';
  const HAIR = 'var(--map-line, currentColor)';
  const MONO = 'var(--map-mono, "JetBrains Mono", ui-monospace, monospace)';
  const SANS = 'var(--map-sans, Inter, system-ui, sans-serif)';
  let instance = 0;

  function el(name, attrs, text) {
    const node = document.createElementNS(NS, name);
    for (const [key, value] of Object.entries(attrs || {})) node.setAttribute(key, value);
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function silhouette(mark, radius) {
    const r = radius, box = r * .86;
    const attrs = {
      fill:mark.fill ?? INK,
      stroke:mark.stroke ?? INK,
      'stroke-width':mark.strokeWidth ?? 1.15,
      'stroke-linejoin':'round'
    };
    if (mark.shape === 'ring') {
      const ring=el('g');
      ring.append(el('circle',{...attrs,r}),el('circle',{r:r*.37,fill:PAPER}));
      return ring;
    }
    if (!mark.shape || mark.shape === 'circle') return el('circle',{...attrs,r});
    if (mark.shape === 'square') return el('rect',{...attrs,x:-box,y:-box,width:2*box,height:2*box,rx:.65});
    const points = mark.shape === 'triangle' ? [[0,-r*1.12],[r,r*.78],[-r,r*.78]] :
      mark.shape === 'diamond' ? [[0,-r*1.12],[r*1.12,0],[0,r*1.12],[-r*1.12,0]] :
      [[-r,0],[-r*.52,-r*.87],[r*.52,-r*.87],[r,0],[r*.52,r*.87],[-r*.52,r*.87]];
    return el('polygon',{...attrs,points:points.map(p=>p.join(',')).join(' ')});
  }

  function mount(svg, {
    onSelect, shortId = id => id, nameFor = record => record.label || record.id,
    fullName = nameFor, markFor = () => ({shape:'circle'}),
    orientation, landmarks: priorities = [], order = () => 0,
    edge = row => ({key:'relation', label:row.label || ''}),
    ariaLabel = 'Relationship map. Select a mark or its name to inspect it. Use the arrow keys to pan, plus or minus to zoom, and Home to fit.'
  }) {
    const landmarks = new Set(priorities);
    const listeners = new AbortController();
    const listen = (name, callback, options) => svg.addEventListener(name, callback, {...options, signal:listeners.signal});
    const laneName = id => orientation?.(id) || nameFor(state.objects.get(id));
    function present(row) {
      return {key:'relation', directed:true, ...edge(row)};
    }
    const serial = ++instance;
    const arrow = 'network-arrow-' + serial;
    const defs = el('defs');
    const tip = el('marker',{id:arrow,'viewBox':'0 -3 6 6',refX:5.4,refY:0,markerWidth:5,markerHeight:5,orient:'auto',markerUnits:'userSpaceOnUse'});
    tip.append(el('path',{d:'M0,-2.8 L5.8,0 L0,2.8 Z',fill:INK}));
    defs.append(tip);
    const world = el('g');
    svg.replaceChildren(defs,world);
    svg.style.touchAction = 'none';
    svg.style.userSelect = 'none';
    svg.style.overflow = 'hidden';
    svg.style.cursor = 'grab';
    svg.setAttribute('role','group');
    svg.setAttribute('tabindex','-1');
    svg.setAttribute('aria-label',ariaLabel);
    let state = null, w = 0, h = 0, scale = 1, baseScale = 1, tx = 0, ty = 0;
    let lastW = 0, lastH = 0, frame = 0, repaintFrame = 0;
    let painted = {scale:1,tx:0,ty:0};
    let compact = false;
    let active = [];
    const cameras = new Map();
    const measuring = document.createElement('canvas').getContext('2d');
    let forceFrame = false;
    const pointers = new Map();
    let gesture = null, moved = false, downId = null;

    function measure() {
      const b = svg.getBoundingClientRect();
      // Never give the outer SVG a world-coordinate viewBox: labels and marks are screen-sized.
      if (!b.width || !b.height) return false;
      w = b.width; h = b.height;
      svg.setAttribute('viewBox','0 0 '+w+' '+h);
      return true;
    }
    function camera() {
      return {x:(lastW/2-tx)/scale, y:(lastH/2-ty)/scale, zoom:scale/baseScale};
    }
    function rememberCamera() {
      const current = camera();
      if (state.scope === 'overview') cameras.set(state.basis, current);
      svg.dataset.cameraX = current.x.toFixed(5);
      svg.dataset.cameraY = current.y.toFixed(5);
      svg.dataset.cameraZoom = current.zoom.toFixed(6);
    }
    function reframe(saved) {
      if (!state || !measure()) return;
      compact = Boolean(state.compact);
      let loX=Infinity, loY=Infinity, hiX=-Infinity, hiY=-Infinity;
      for (const {pt} of active) {
        loX=Math.min(loX,pt[0]); hiX=Math.max(hiX,pt[0]); loY=Math.min(loY,pt[1]); hiY=Math.max(hiY,pt[1]);
      }
      const dx = hiX-loX, dy=hiY-loY;
      // Keep deliberate label lanes on small presets. This is a uniform camera transform.
      const laneGutter = w < 430 ? Math.min(w * .36, 138) : Math.min(w * .24, 145);
      const gutterX = compact ? laneGutter : Math.min(w * .09, 45);
      const gutterY = compact ? Math.min(h*.22,80) : Math.min(h*.09,39);
      const sx = dx>0 ? Math.max(1,w-2*gutterX)/dx : Infinity;
      const sy = dy>0 ? Math.max(1,h-2*gutterY)/dy : Infinity;
      scale = Math.min(sx,sy);
      if (!Number.isFinite(scale)) scale=1;
      baseScale=scale;
      tx=w/2-(active.length ? (loX+hiX)/2 : 0)*scale;
      ty=h/2-(active.length ? (loY+hiY)/2 : 0)*scale;
      if (saved) {
        scale=baseScale*saved.zoom;
        tx=w/2-saved.x*scale;
        ty=h/2-saved.y*scale;
      }
      lastW=w; lastH=h;
    }
    function fit() {
      reframe(null);
      render();
    }
    function locate(id) {
      const record = active.find(item => item.id === id);
      if (!record) return;
      const [x,y] = record.pt;
      const px=x*scale+tx, py=y*scale+ty, margin=Math.min(30,w*.09,h*.09);
      if (px >= margin && px <= w-margin && py >= margin && py <= h-margin) return;
      tx=w/2-x*scale;
      ty=h/2-y*scale;
    }
    function zoomAt(factor,x,y) {
      const ns=Math.max(baseScale*.2,Math.min(baseScale*80,scale*factor));
      tx=x-(x-tx)*ns/scale; ty=y-(y-ty)*ns/scale; scale=ns;
    }
    function zoom(factor) {
      if (!state || !Number.isFinite(factor) || factor<=0) return;
      zoomAt(factor,w/2,h/2); render();
    }

    function appendEdges(layer, pos) {
      const inLanes = Boolean(state.compact);
      const normal = el('g'), incident=el('g');
      layer.append(normal,incident);
      for (const {a,b,rows} of state.pairs) {
        if (!pos.has(a) || !pos.has(b) || !rows.length) continue;
        const selected = state.selected===a || state.selected===b;
        // Collapse repeated styles at rest. A selected endpoint exposes every row, including reverse-direction rows.
        const variants = selected ? rows : Array.from(new Map(rows.map(row=>[present(row).key,row])).values());
        const sourcePos=pos.get(a), targetPos=pos.get(b);
        const vx=targetPos.x-sourcePos.x, vy=targetPos.y-sourcePos.y, length=Math.hypot(vx,vy);
        if (length < .01) continue;
        const ux=vx/length, uy=vy/length, perpX=-uy, perpY=ux;
        for (let n=0;n<variants.length;n++) {
          const row=variants[n], style=present(row), solid=!style.dashed;
          const fromA=row.from===a, start=fromA ? sourcePos:targetPos, end=fromA ? targetPos:sourcePos;
          const dir=fromA?1:-1, hasArrow=style.directed && selected && length>19;
          const r=Math.min(inLanes?6:4.8,length*.14);
          const fromX=start.x+dir*ux*r, fromY=start.y+dir*uy*r;
          const toX=end.x-dir*ux*(hasArrow?r+1:r), toY=end.y-dir*uy*(hasArrow?r+1:r);
          const bow=(n-(variants.length-1)/2)*Math.min(13,length*.19);
          const midX=(fromX+toX)/2+perpX*bow, midY=(fromY+toY)/2+perpY*bow;
          const fieldOpacity=state.scope==='overview'?.30:.15;
          const opacity=selected ? (solid?.94:.72) : inLanes ? (solid?.69:.39) : (solid?.48:fieldOpacity);
          const path=el('path',{
            d:'M'+fromX+','+fromY+' Q'+midX+','+midY+' '+toX+','+toY,
            fill:'none',stroke:selected ? INK:HAIR,'stroke-width':selected?(solid?1.9:1.45):(solid?1.45:.9),
            'stroke-opacity':opacity,'data-plane':style.key,'data-pair':JSON.stringify([a,b]),
            'data-from':row.from, 'data-to':row.to
          });
          if (!solid) path.setAttribute('stroke-dasharray',(selected||inLanes) ? '4 3.3' : '2.4 3');
          if (hasArrow) path.setAttribute('marker-end','url(#'+arrow+')');
          path.append(el('title',{},style.label || shortId(row.from)+(style.directed?' → ':' — ')+shortId(row.to)));
          (selected?incident:normal).append(path);
        }
      }
    }
    function labelLanes(labels,pos,group) {
      if (!labels.length) return;
      const narrow=w<430, monoSize=narrow?9.5:10.3, textSize=narrow?10:12;
      const all=labels.map(id=>({...pos.get(id),id})).filter(p=>p && Number.isFinite(p.x));
      // Equal coordinates are genuine. Only the external labels take distinct slots.
      all.sort((a,b)=>a.x-b.x||a.y-b.y||a.id.localeCompare(b.id));
      const middle=Math.ceil(all.length/2);
      for (const [side,items] of [[-1,all.slice(0,middle)],[1,all.slice(middle)]]) {
        if (!items.length) continue;
        const left=side<0;
        const edge=left?9:w-9, elbow=left?Math.min(123,w*.23):w-Math.min(123,w*.23);
        const anchors=items.sort((a,b)=>a.y-b.y||a.x-b.x||a.id.localeCompare(b.id));
        const labelH=narrow?25:31;
        const step=Math.min(labelH+8,(h-24)/Math.max(1,items.length));
        let last=-Infinity;
        const ys=anchors.map(p=>{last=Math.max(16,Math.min(h-24,p.y),last+step);return last;});
        let next=h-22+step;
        for(let j=ys.length-1;j>=0;j--) {ys[j]=Math.min(ys[j],next-step);next=ys[j];}
        for(let j=0;j<anchors.length;j++){
          const p=anchors[j], y=ys[j];
          if (p.x < -5 || p.x > w+5 || p.y < -5 || p.y > h+5) continue;
          const lineStartX=p.x+Math.sign(elbow-p.x)*7;
          group.append(el('path',{d:'M'+lineStartX+','+p.y+' L'+elbow+','+y+' L'+(elbow+side*8)+','+y,
            fill:'none',stroke:MUTED,'stroke-width':.85,'stroke-opacity':.42,'stroke-linecap':'round','pointer-events':'none'}));
          const label=el('g',{'data-id':p.id,'data-record-label':p.id===state.selected?'selected':'landmark',style:'cursor:pointer'});
          const textAnchor=left?'start':'end';
          const subj=laneName(p.id);
          const sub=el('text',{class:'record-name',x:edge,y:y+6,'text-anchor':textAnchor,'font-family':SANS,'font-weight':p.id===state.selected?680:510,'font-size':textSize,fill:INK},subj);
          const idText=el('text',{class:'record-id',x:edge,y:y-7,'text-anchor':textAnchor,'font-family':MONO,'font-weight':'580','font-size':monoSize,'letter-spacing':'.45',fill:INK},shortId(p.id));
          // A page-colored halo protects words from edge/leader ink in a dense preset.
          for(const text of [sub,idText]) {text.setAttribute('paint-order','stroke');text.setAttribute('stroke',PAPER);text.setAttribute('stroke-width',3.5);text.setAttribute('stroke-linejoin','round');}
          label.append(idText,sub);
          group.append(label);
        }
      }
    }
    function wrapName(name, maxWidth) {
      const words=name.trim().split(/\s+/), lines=[];
      let word=0;
      while (word < words.length && lines.length < 2) {
        let line=words[word++];
        while (word < words.length && measuring.measureText(line+' '+words[word]).width <= maxWidth)
          line+=' '+words[word++];
        if (measuring.measureText(line).width > maxWidth || (lines.length===1 && word<words.length)) {
          while (line.length && measuring.measureText(line+'…').width > maxWidth) line=line.slice(0,-1);
          line=line.trimEnd()+'…';
        }
        lines.push(line);
      }
      return lines;
    }
    function overlaps(a,b,pad) {
      return a.x < b.x+b.w+pad && b.x < a.x+a.w+pad && a.y < b.y+b.h+pad && b.y < a.y+a.h+pad;
    }
    function labelSite(point, width, height, sites, visiblePoints) {
      let best=null, least=Infinity;
      // Try the nearby gaps before pushing a name away from its mark. The small
      // penalty for covering marks makes labels favor the open side of a cluster.
      for (const gap of [10,24,44]) {
        for (const [side,vertical] of [[1,0],[-1,0],[0,-1],[0,1],[1,-1],[-1,1],[1,1],[-1,-1]]) {
          const x=side>0?point.x+gap:side<0?point.x-gap-width:point.x-width/2;
          const y=vertical>0?point.y+gap:vertical<0?point.y-gap-height:point.y-height/2;
          const box={x,y,w:width,h:height};
          if (x<3 || y<3 || x+width>w-3 || y+height>h-3) continue;
          if (sites.some(s=>overlaps(box,s,4) || overlaps(box,s.anchor,3))) continue;
          let cost=gap*.07;
          for (const p of visiblePoints) {
            if (p.x>=x-3 && p.x<=x+width+3 && p.y>=y-3 && p.y<=y+height+3) cost+=2;
          }
          if (cost < least) {least=cost;best=box;}
        }
      }
      return best;
    }
    function labelRecords(group,pos) {
      const size=w<450?11:12, lineHeight=size+3, relative=scale/baseScale;
      const fitCount=Math.min(13,Math.max(5,3+Math.floor(w*h/44000)));
      const level=Math.max(0,Math.floor(Math.log(Math.max(1,relative))/Math.log(1.4)+.001));
      const limit=Math.min(42,fitCount+3*level);
      const visible=active.filter(item=>{
        const p=pos.get(item.id);
        return p.x>=0 && p.x<=w && p.y>=0 && p.y<=h;
      });
      const byId=new Map(visible.map(item=>[item.id,item]));
      const visiblePoints=visible.map(item=>pos.get(item.id));
      const fallback=visible.slice().sort((a,b)=>a.order-b.order || a.id.localeCompare(b.id));
      const candidates=new Set([state.selected,...landmarks.keys(),...fallback.map(item=>item.id)]);
      const sites=[],named=new Map();
      const family=getComputedStyle(svg).getPropertyValue('--font-sans').trim() || 'Inter, system-ui, sans-serif';
      for (const id of candidates) {
        if (named.size >= limit) break;
        if (!byId.has(id)) continue;
        const selected=id===state.selected, record=byId.get(id).record, p=pos.get(id);
        const anchor={x:p.x-3,y:p.y-3,w:6,h:6};
        const spacing=landmarks.has(id)?(w<450?17:23):(w<450?43:64);
        const separation=spacing/Math.sqrt(Math.min(relative,4));
        if (sites.some(s=>overlaps(s,anchor,2) || Math.hypot(p.x-s.point.x,p.y-s.point.y)<separation)) continue;
        const weight=selected?680:520;
        measuring.font=weight+' '+size+'px '+family;
        const lines=wrapName(nameFor(record),Math.min(selected?190:150,w*(selected?.49:.38)));
        const tag=shortId(id);
        const width=Math.ceil(Math.max(selected?tag.length*6.7:0,...lines.map(line=>measuring.measureText(line).width)))+8;
        const height=lines.length*lineHeight+(selected?13:0)+4;
        const site=labelSite(p,width,height,sites,visiblePoints);
        if (!site) continue;
        sites.push({...site,anchor,point:p});
        named.set(id,lines.join(' '));
        const endX=Math.max(site.x,Math.min(site.x+site.w,p.x));
        const endY=Math.max(site.y,Math.min(site.y+site.h,p.y));
        const length=Math.hypot(endX-p.x,endY-p.y);
        // An elbow ending on the text, lighter than relation ink and without an arrow.
        if (length>8) {
          const startX=p.x+(endX-p.x)*5/length, startY=p.y+(endY-p.y)*5/length;
          const kneeX=startX+.65*(endX-startX);
          group.append(el('path',{d:'M'+startX+','+startY+' L'+kneeX+','+endY+' H'+endX,
            fill:'none',stroke:MUTED,'stroke-width':.75,'stroke-opacity':.62,'pointer-events':'none','aria-hidden':'true'}));
        }
        const label=el('g',{'data-id':id,'data-record-label':selected?'selected':'landmark','aria-hidden':'true',style:'cursor:pointer'});
        label.append(el('title',{},record.id+' · '+fullName(record)));
        label.append(el('rect',{x:site.x,y:site.y,width,height,rx:2,fill:selected?PAPER:'transparent','fill-opacity':selected?.96:0}));
        const attributes={'font-family':SANS,'font-weight':weight,'font-size':size,fill:INK,stroke:PAPER,
          'stroke-width':3.8,'stroke-linejoin':'round','paint-order':'stroke'};
        const name=el('text',{...attributes,class:'record-name'});
        const left=site.x+4;
        lines.forEach((line,i)=>name.append(el('tspan',{x:left,y:site.y+size+1+i*lineHeight},(i?' ':'')+line)));
        label.append(name);
        if (selected) label.append(el('text',{...attributes,class:'record-id',x:left,y:site.y+height-4,
          'font-family':MONO,'font-size':10,'font-weight':600},tag));
        group.append(label);
      }
      return named;
    }
    function render() {
      if (!state || !measure()) return;
      const focusId=world.contains(document.activeElement)?document.activeElement.getAttribute('data-id'):null;
      if (repaintFrame) {cancelAnimationFrame(repaintFrame);repaintFrame=0;}
      world.removeAttribute('transform');
      painted={scale,tx,ty};
      rememberCamera();
      const nodes = el('g'), edges=el('g'), labels=el('g'), pos=new Map();
      const inLanes=Boolean(state.compact);
      for (const {id,pt} of active) pos.set(id,{x:pt[0]*scale+tx,y:pt[1]*scale+ty});
      appendEdges(edges,pos);
      const named=inLanes?new Map(active.map(item=>[item.id,laneName(item.id)])):labelRecords(labels,pos);
      const r=state.scope==='overview'?Math.min(4.5,(w<450?2.1:3)*Math.sqrt(scale/baseScale)):4.5;
      const selected=state.selected;
      const ordered= [...active].sort((a,b)=>Number(a.id===selected)-Number(b.id===selected));
      for(const {id,record} of ordered) {
        const p=pos.get(id); if (p.x < -12 || p.x>w+12 || p.y < -12 || p.y>h+12) continue;
        const mark=markFor(record), isSelected=id===selected;
        const title=fullName(record);
        const accessibleName=(named.get(id) || title)+' · '+id;
        const g=el('g',{'data-id':id,'data-state':mark.state ?? '', 'data-shape':mark.shape || 'circle',transform:'translate('+p.x+','+p.y+')',role:'button','aria-label':accessibleName,style:'cursor:pointer'});
        if(named.has(id) || isSelected) g.setAttribute('tabindex','0');
        g.append(el('title',{},id+' · '+title));
        g.append(el('circle',{r:inLanes?11:7.5,fill:'transparent'}));
        if (isSelected) g.append(el('circle',{r:r+3.8,fill:'none',stroke:INK,'stroke-width':1.4,'stroke-opacity':.95}));
        const actual=silhouette(mark,r);
        g.append(actual);
        nodes.append(g);
      }
      if (inLanes) labelLanes(active.map(o=>o.id),pos,labels);
      world.replaceChildren(edges,nodes,labels);
      if (focusId) {
        const mark=nodes.querySelector('[data-id="'+CSS.escape(focusId)+'"][tabindex]');
        (mark || svg).focus({preventScroll:true});
      }
    }
    function scheduleRender() {
      if(!repaintFrame) repaintFrame=requestAnimationFrame(()=>{repaintFrame=0;render();});
    }
    function quickTransform() {
      const k=scale/painted.scale;
      world.setAttribute('transform','translate('+(tx-painted.tx*k)+' '+(ty-painted.ty*k)+') scale('+k+')');
    }
    function point(event) {const rect=svg.getBoundingClientRect();return {x:event.clientX-rect.left,y:event.clientY-rect.top};}
    function snapshotGesture() {
      const ps=[...pointers.values()];
      if(!ps.length){gesture=null;return;}
      const x=ps.length===1?ps[0].x:(ps[0].x+ps[1].x)/2, y=ps.length===1?ps[0].y:(ps[0].y+ps[1].y)/2;
      gesture={x,y,tx,ty,scale,dist:ps.length<2?0:Math.max(1,Math.hypot(ps[0].x-ps[1].x,ps[0].y-ps[1].y))};
    }
    listen('pointerdown',e=>{
      if(e.button!==0||!state)return;
      const target=e.target.closest('[data-id]');
      if(!pointers.size){moved=false;downId=target?target.getAttribute('data-id'):null;}
      pointers.set(e.pointerId,point(e));if(pointers.size>1)moved=true;
      svg.setPointerCapture(e.pointerId);snapshotGesture();svg.style.cursor='grabbing';
    });
    listen('pointermove',e=>{
      if(!pointers.has(e.pointerId)||!gesture) return;
      pointers.set(e.pointerId,point(e));
      const ps=[...pointers.values()], x=ps.length===1?ps[0].x:(ps[0].x+ps[1].x)/2, y=ps.length===1?ps[0].y:(ps[0].y+ps[1].y)/2;
      if(!moved && Math.hypot(x-gesture.x,y-gesture.y)<3)return;
      moved=true;
      scale=gesture.dist?Math.max(baseScale*.2,Math.min(baseScale*80,gesture.scale*Math.hypot(ps[0].x-ps[1].x,ps[0].y-ps[1].y)/gesture.dist)):gesture.scale;
      tx=x-(gesture.x-gesture.tx)*scale/gesture.scale;ty=y-(gesture.y-gesture.ty)*scale/gesture.scale;
      quickTransform();
    });
    function release(e) {
      if(!pointers.has(e.pointerId))return;
      pointers.delete(e.pointerId);
      if(pointers.size) {snapshotGesture();return;}
      svg.style.cursor='grab';
      const activate=!moved && e.type==='pointerup' && downId, hadMoved=moved;
      gesture=null;downId=null;moved=false;
      if(hadMoved)render();
      if(activate)onSelect(activate);
    }
    listen('pointerup',release);listen('pointercancel',release);listen('lostpointercapture',release);
    listen('wheel',e=>{
      if(!state)return;e.preventDefault();const p=point(e), delta=e.deltaY*(e.deltaMode===1?14:e.deltaMode===2?h:1);
      zoomAt(Math.exp(-Math.max(-180,Math.min(180,delta))*.0025),p.x,p.y);quickTransform();scheduleRender();
    },{passive:false});
    listen('click',e=>{
      const target=e.target.closest('[data-id]');
      if (e.detail===0 && target) onSelect(target.getAttribute('data-id'));
    });
    listen('keydown',e=>{
      const target=e.target.closest('[data-id]');
      if(target && (e.key==='Enter'||e.key===' ')){e.preventDefault();const id=target.getAttribute('data-id');onSelect(id);
        requestAnimationFrame(()=>Array.from(world.querySelectorAll('[tabindex]')).find(el=>el.getAttribute('data-id')===id)?.focus({preventScroll:true}));return;}
      if (!state || e.altKey || e.ctrlKey || e.metaKey) return;
      const shifts={ArrowLeft:[1,0],ArrowRight:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]};
      if (Object.hasOwn(shifts,e.key)) {
        e.preventDefault();
        const [x,y]=shifts[e.key];tx+=w*.15*x;ty+=h*.15*y;render();
      } else if (e.key==='+' || e.key==='=' || e.key==='-') {
        e.preventDefault();zoom(e.key==='-'?1/1.5:1.5);
      } else if (e.key==='Home') {e.preventDefault();fit();}
    });
    listen('focusin',e=>{ if(e.target.hasAttribute('tabindex')) e.target.style.outline='2px dotted currentColor'; });
    listen('focusout',e=>{ if(e.target.hasAttribute('tabindex')) e.target.style.outline=''; });
    function syncSize() {
      if (!state || !measure()) return;
      if (!lastW || !lastH) {
        reframe(state.scope==='overview'?cameras.get(state.basis):null);
        if (state.locate) locate(state.selected);
      } else if (Math.abs(w-lastW)>.5 || Math.abs(h-lastH)>.5) {
        reframe(camera());
      } else return;
      render();
    }
    const observer=new ResizeObserver(()=>{
      if(frame)return;
      frame=requestAnimationFrame(()=>{frame=0;syncSize();});
    });
    observer.observe(svg);
    document.fonts.ready.then(()=>{if (state && measure()) render();});
    return {draw(next) {
      const changed=!state || next.basis!==state.basis || next.scope!==state.scope;
      state=next;active=[];
      for(const id of state.ids) {
        const pt=state.points instanceof Map?state.points.get(id):state.points[id], record=state.objects.get(id);
        if (!record || !pt || !Number.isFinite(pt[0]) || !Number.isFinite(pt[1])) continue;
        active.push({id,pt,record,order:order(id)});
      }
      if (!measure()) {lastW=0;lastH=0;return;}
      if (changed || forceFrame || !lastW || (state.refit && state.scope!=='overview'))
        reframe(state.scope==='overview'?cameras.get(state.basis):null);
      else if (Math.abs(lastW-w)>.5 || Math.abs(lastH-h)>.5) reframe(camera());
      forceFrame=false;
      if (state.locate) locate(state.selected);
      render();
    },fit,zoom,
    locate(id){if(state && measure()){locate(id);render();}},
    resetCameras(){cameras.clear();forceFrame=true;},
    destroy(){
      state=null;
      listeners.abort();
      observer.disconnect();
      cancelAnimationFrame(frame);
      cancelAnimationFrame(repaintFrame);
    }
    };
  }
  window.ASKNetwork = Object.assign(window.ASKNetwork || {}, {mount});
})();
