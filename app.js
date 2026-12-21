(() => {
  'use strict';
  const data=window.PORTFOLIO;
  const byId=new Map(data.projects.map(p=>[p.id,p]));
  const ordered=data.allOrder.map(id=>byId.get(id)).filter(Boolean);
  const works=document.getElementById('works');
  const filters=[...document.querySelectorAll('.filters button')];
  const lightbox=document.getElementById('lightbox');
  const portfolio=document.getElementById('portfolio');
  const gallery=lightbox.querySelector('.gallery');
  const featured=lightbox.querySelector('.featured-media');
  const title=document.getElementById('project-title');
  const count=lightbox.querySelector('.slide-count');
  const prevPreview=lightbox.querySelector('.previous-preview');
  const nextPreview=lightbox.querySelector('.next-preview');
  const closeControl=lightbox.querySelector('.close-control');
  const prevControl=lightbox.querySelector('.previous-control');
  const nextControl=lightbox.querySelector('.next-control');
  const inlinePrevControl=lightbox.querySelector('.inline-previous');
  const inlineNextControl=lightbox.querySelector('.inline-next');
  const touchNavigation=matchMedia('(hover:none) and (pointer:coarse), (max-width:1050px) and (hover:none)');
  const pointer=lightbox.querySelector('.cursor');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let filter='all', activeProject=null, slide=0, opener=null, touched=null, scrollY=0, lastPointer=null, closePending=false, downAction=null;
  let pointerOpenedProject=false;
  let gridVideos=new Set(), visibleVideos=new Set(), currentCards=[], visibleProjects=[];
  let galleryRevision=0, transitioning=false, queuedDirection=0, galleryAnimations=[], carouselLayer=null;
  // Compact variants are provided only for the heavier grid covers.
  // Full artwork and gallery side previews are never substituted.
  const compactCovers={"p01":{"src":"assets/works/p01/cover-560.webp","thumb":"assets/works/p01/01-thumb.webp","smallWidth":560,"w":840},"p05":{"src":"assets/works/p05/cover-560.webp","thumb":"assets/works/p05/01-thumb.webp","smallWidth":560,"w":840},"p10":{"src":"assets/works/p10/cover-560.webp","thumb":"assets/works/p10/01-thumb.webp","smallWidth":560,"w":840},"p12":{"src":"assets/works/p12/cover-560.webp","thumb":"assets/works/p12/01-thumb.webp","smallWidth":560,"w":840},"p13":{"src":"assets/works/p13/cover-560.webp","thumb":"assets/works/p13/01-thumb.webp","smallWidth":560,"w":840},"p17":{"src":"assets/works/p17/cover-560.webp","thumb":"assets/works/p17/01-thumb.webp","smallWidth":560,"w":840},"p18":{"src":"assets/works/p18/cover-560.webp","thumb":"assets/works/p18/01-thumb.webp","smallWidth":560,"w":840},"p19":{"src":"assets/works/p19/cover-560.webp","thumb":"assets/works/p19/01-thumb.webp","smallWidth":560,"w":840},"p20":{"src":"assets/works/p20/cover-560.webp","thumb":"assets/works/p20/01-thumb.webp","smallWidth":560,"w":840},"p21":{"src":"assets/works/p21/cover-560.webp","thumb":"assets/works/p21/01-thumb.webp","smallWidth":560,"w":840},"p22":{"src":"assets/works/p22/cover-560.webp","thumb":"assets/works/p22/01-thumb.webp","smallWidth":560,"w":840},"p23":{"src":"assets/works/p23/cover-560.webp","thumb":"assets/works/p23/01-thumb.webp","smallWidth":560,"w":840},"p24":{"src":"assets/works/p24/cover-560.webp","thumb":"assets/works/p24/01-thumb.webp","smallWidth":560,"w":808},"p25":{"src":"assets/works/p25/cover-560.webp","thumb":"assets/works/p25/01-thumb.webp","smallWidth":560,"w":840},"p26":{"src":"assets/works/p26/cover-560.webp","thumb":"assets/works/p26/01-thumb.webp","smallWidth":560,"w":840},"p27":{"src":"assets/works/p27/cover-560.webp","thumb":"assets/works/p27/01-thumb.webp","smallWidth":560,"w":840},"p28":{"src":"assets/works/p28/cover-560.webp","thumb":"assets/works/p28/01-thumb.webp","smallWidth":560,"w":840},"p30":{"src":"assets/works/p30/cover-560.webp","thumb":"assets/works/p30/01-thumb.webp","smallWidth":560,"w":840},"p34":{"src":"assets/works/p34/cover-560.webp","thumb":"assets/works/p34/01-thumb.webp","smallWidth":560,"w":840},"p35":{"src":"assets/works/p35/cover-560.webp","thumb":"assets/works/p35/01-thumb.webp","smallWidth":560,"w":840},"p37":{"src":"assets/works/p37/cover-560.webp","thumb":"assets/works/p37/01-thumb.webp","smallWidth":560,"w":840},"p39":{"src":"assets/works/p39/cover-560.webp","thumb":"assets/works/p39/01-thumb.webp","smallWidth":560,"w":840},"p41":{"src":"assets/works/p41/cover-560.webp","thumb":"assets/works/p41/01-thumb.webp","smallWidth":560,"w":840},"p45":{"src":"assets/works/p45/cover-560.webp","thumb":"assets/works/p45/01-thumb.webp","smallWidth":560,"w":840},"p47":{"src":"assets/works/p47/cover-560.webp","thumb":"assets/works/p47/01-thumb.webp","smallWidth":560,"w":840},"p48":{"src":"assets/works/p48/cover-560.webp","thumb":"assets/works/p48/01-thumb.webp","smallWidth":560,"w":840},"p51":{"src":"assets/works/p51/cover-560.webp","thumb":"assets/works/p51/01-thumb.webp","smallWidth":560,"w":840},"p52":{"src":"assets/works/p52/cover-560.webp","thumb":"assets/works/p52/01-thumb.webp","smallWidth":560,"w":840},"p54":{"src":"assets/works/p54/cover-560.webp","thumb":"assets/works/p54/01-thumb.webp","smallWidth":560,"w":837},"p55":{"src":"assets/works/p55/cover-560.webp","thumb":"assets/works/p55/01-thumb.webp","smallWidth":560,"w":840},"p56":{"src":"assets/works/p56/cover-560.webp","thumb":"assets/works/p56/01-thumb.webp","smallWidth":560,"w":840},"p57":{"src":"assets/works/p57/cover-560.webp","thumb":"assets/works/p57/01-thumb.webp","smallWidth":560,"w":840},"p58":{"src":"assets/works/p58/cover-560.webp","thumb":"assets/works/p58/01-thumb.webp","smallWidth":560,"w":840},"p61":{"src":"assets/works/p61/cover-560.webp","thumb":"assets/works/p61/01-thumb.webp","smallWidth":560,"w":840}};
  const connection=navigator.connection||navigator.mozConnection||navigator.webkitConnection;
  const savesData=()=>connection?.saveData===true;
  const constrainedConnection=()=>savesData()||['slow-2g','2g'].includes(connection?.effectiveType);
  const GALLERY_DURATION=520;
  const GALLERY_EASING='cubic-bezier(.35,.04,.34,1)';

  // Rasterize the print marks and underlines on one device-pixel grid.
  // CSS boxes with identical 1px widths can otherwise round to different
  // physical pixel counts at fractional Windows display scales / browser zoom.
  function installPixelMarks(){
    const marks=document.querySelector('.print-marks');
    const links=[...document.querySelectorAll('.contacts a')];
    const corners=[...marks.querySelectorAll('.crop')];
    const crosses=[...marks.querySelectorAll('.cross')];
    const canvas=document.createElement('canvas');
    const ctx=canvas.getContext('2d');
    if(!ctx)return;
    canvas.className='pixel-marks';canvas.setAttribute('aria-hidden','true');
    marks.append(canvas);
    let frame=0,deviceSize=null,resolutionQuery=null;
    const adaptiveMarks=matchMedia('(max-width:1050px), (hover:none) and (pointer:coarse)');
    // Mobile browser chrome can resize/composite a full-screen canvas
    // independently of the fixed footer during a fling. Use small, locally
    // anchored rasters instead; their positions are resolved by CSS, not JS.
    const footer=document.querySelector('.contacts');
    let mobileParts=null, mobileActive=false;
    function drawAdaptiveMarks(){
      const dpr=window.devicePixelRatio||1;
      const stroke=Math.max(1,Math.round(dpr*(parseFloat(getComputedStyle(filters[1]).borderTopWidth)||1)));
      const length=Math.max(stroke,Math.round(parseFloat(getComputedStyle(corners[0]).width)*dpr));
      const arm=Math.max(1,Math.round((length-stroke)/2));
      const span=stroke+2*arm;
      const ink=getComputedStyle(marks).color;
      const cssPx=n=>(n/dpr)+'px';
      const topInset=parseFloat(getComputedStyle(corners.find(el=>el.classList.contains('top')&&el.classList.contains('left'))).top);
      const bottomInset=parseFloat(getComputedStyle(corners.find(el=>el.classList.contains('bottom')&&el.classList.contains('left'))).bottom);
      const leftInset=parseFloat(getComputedStyle(corners.find(el=>el.classList.contains('left'))).left);
      const rightInset=parseFloat(getComputedStyle(corners.find(el=>el.classList.contains('right'))).right);
      const snap=n=>cssPx(Math.round(n*dpr));
      const center=size=>{
        const value='calc(50% - '+cssPx(size/2)+')';
        const rounded='round(nearest, '+value+', '+cssPx(1)+')';
        return CSS.supports('left',rounded)?rounded:value;
      };
      if(!mobileParts){
        const shapes=[...corners,...crosses].map(mark=>{
          const el=document.createElement('canvas');
          const bottom=mark.classList.contains('bottom');
          el.className='adaptive-print-mark';
          el.setAttribute('aria-hidden','true');
          Object.assign(el.style,{position:bottom?'absolute':'fixed',display:'block',pointerEvents:'none',zIndex:bottom?'1':'11'});
          (bottom?footer:document.body).append(el);
          return {mark,el,ctx:el.getContext('2d')};
        });
        const lines=links.map(link=>{
          const el=document.createElement('span');
          el.className='adaptive-contact-underline';
          el.setAttribute('aria-hidden','true');
          Object.assign(el.style,{position:'absolute',left:'0',right:'0',bottom:'0',background:'currentColor',pointerEvents:'none'});
          link.append(el);
          return el;
        });
        mobileParts={shapes,lines};
      }
      if(!mobileActive){
        mobileActive=true;
        canvas.style.display='none';
        deviceSize=null;
        for(const {el} of mobileParts.shapes)el.hidden=false;
        for(const el of mobileParts.lines)el.hidden=false;
      }
      for(const {mark,el,ctx:local} of mobileParts.shapes){
        const cross=mark.classList.contains('cross');
        const size=cross?span:length;
        const extra=cross?arm/dpr:0;
        const left=mark.classList.contains('left'),right=mark.classList.contains('right');
        const top=mark.classList.contains('top'),bottom=mark.classList.contains('bottom');
        Object.assign(el.style,{
          width:cssPx(size),height:cssPx(size),
          left:left?snap(leftInset-extra):right?'auto':center(size),
          right:right?snap(rightInset-extra):'auto',
          top:top?snap(topInset-extra):bottom?'auto':center(size),
          bottom:bottom?snap(bottomInset-extra):'auto'
        });
        if(el.width!==size)el.width=size;
        if(el.height!==size)el.height=size;
        if(!local)continue;
        local.clearRect(0,0,size,size);
        local.fillStyle=ink;
        if(cross){
          local.fillRect(0,arm,span,stroke);
          local.fillRect(arm,0,stroke,span);
        }else{
          local.fillRect(0,bottom?size-stroke:0,size,stroke);
          local.fillRect(right?size-stroke:0,0,stroke,size);
        }
      }
      for(const el of mobileParts.lines)el.style.height=cssPx(stroke);
      document.documentElement.classList.add('has-pixel-marks');
    }
    function draw(){
      frame=0;
      if(adaptiveMarks.matches){drawAdaptiveMarks();return;}
      if(mobileActive){
        mobileActive=false;
        for(const {el} of mobileParts.shapes)el.hidden=true;
        for(const el of mobileParts.lines)el.hidden=true;
        canvas.style.display='';
        deviceSize=null;
      }
      const r=canvas.getBoundingClientRect(),dpr=window.devicePixelRatio||1;
      if(!r.width||!r.height)return;
      const w=deviceSize?.width||Math.round(r.width*dpr),h=deviceSize?.height||Math.round(r.height*dpr);
      if(!w||!h)return;
      if(canvas.width!==w)canvas.width=w;
      if(canvas.height!==h)canvas.height=h;
      const sx=w/r.width,sy=h/r.height;
      // 1.3 CSS px, quantized once for both axes: 3 physical px at 2–2.5x.
      const adaptive=adaptiveMarks.matches;
      // On phones and tablets match the browser's actual, quantized button
      // border. Retain the previously approved desktop mark weight exactly.
      const buttonBorder=parseFloat(getComputedStyle(filters[1]).borderTopWidth)||1;
      const stroke=Math.max(1,Math.round(dpr*(adaptive?buttonBorder:1.3)));
      const px=x=>Math.round((x-r.left)*sx),py=y=>Math.round((y-r.top)*sy);
      const bounds=el=>{const b=el.getBoundingClientRect();return {l:px(b.left),t:py(b.top),r:px(b.right),b:py(b.bottom)};};
      const rect=(x,y,width,height)=>ctx.fillRect(x,y,Math.max(0,width),Math.max(0,height));
      const c=Object.fromEntries(corners.map(el=>[(el.classList.contains('top')?'top':'bottom')+(el.classList.contains('left')?'Left':'Right'),bounds(el)]));
      ctx.clearRect(0,0,w,h);
      ctx.fillStyle=getComputedStyle(marks).color;
      ctx.globalAlpha=1;
      for(const el of corners){
        const b=bounds(el),right=el.classList.contains('right'),bottom=el.classList.contains('bottom');
        if(adaptive){
          // Equal arm lengths, even when CSS dimensions round differently
          // along the two physical pixel axes.
          const length=Math.max(stroke,Math.round(((b.r-b.l)+(b.b-b.t))/2));
          const x=right?b.r-length:b.l,y=bottom?b.b-length:b.t;
          rect(x,bottom?b.b-stroke:b.t,length,stroke);
          rect(right?b.r-stroke:b.l,y,stroke,length);
        }else{
          rect(b.l,bottom?b.b-stroke:b.t,b.r-b.l,stroke);
          rect(right?b.r-stroke:b.l,b.t,stroke,b.b-b.t);
        }
      }
      const bottomY=c.bottomLeft.b-stroke,topY=c.topLeft.t;
      const centerX=Math.round((w-stroke)/2),centerY=Math.round((h-stroke)/2);
      for(const el of crosses){
        const b=bounds(el);
        const x=el.classList.contains('left')?c.topLeft.l:el.classList.contains('right')?c.topRight.r-stroke:centerX;
        const y=el.classList.contains('top')?topY:el.classList.contains('bottom')?bottomY:centerY;
        if(adaptive){
          // Build BOTH strokes about their common intersection, not the
          // independently rounded CSS bounding box. Choose equal overhangs
          // in integer device pixels; all four arms are strictly symmetric.
          const length=((b.r-b.l)+(b.b-b.t))/2;
          const arm=Math.max(1,Math.round((length-stroke)/2));
          const span=stroke+2*arm;
          rect(x-arm,y,span,stroke);
          rect(x,y-arm,stroke,span);
        }else{
          rect(b.l,y,b.r-b.l,stroke);
          rect(x,b.t,stroke,b.b-b.t);
        }
      }
      // Underlines share the exact same row and thickness as the lower marks.
      for(const link of links){
        const b=bounds(link);
        ctx.globalAlpha=Number(getComputedStyle(link).opacity);
        rect(b.l,bottomY,b.r-b.l,stroke);
      }
      ctx.globalAlpha=1;
      document.documentElement.classList.add('has-pixel-marks');
    }
    function schedule(){if(!frame)frame=requestAnimationFrame(draw);}
    function watchResolution(){
      if(resolutionQuery)resolutionQuery.removeEventListener('change',watchResolution);
      deviceSize=null;
      resolutionQuery=matchMedia('(resolution: '+(window.devicePixelRatio||1)+'dppx)');
      resolutionQuery.addEventListener('change',watchResolution);
      schedule();
    }
    const observer=new ResizeObserver(entries=>{
      for(const entry of entries)if(entry.target===canvas){
        const size=entry.devicePixelContentBoxSize?.[0];
        deviceSize=size?{width:size.inlineSize,height:size.blockSize}:null;
      }
      schedule();
    });
    try{observer.observe(canvas,{box:'device-pixel-content-box'});}catch{observer.observe(canvas);}
    links.forEach(link=>{
      observer.observe(link);
      link.addEventListener('pointerenter',schedule);
      link.addEventListener('pointerleave',schedule);
    });
    window.addEventListener('resize',()=>{deviceSize=null;schedule();},{passive:true});
    document.fonts?.ready.then(schedule);
    adaptiveMarks.addEventListener('change',schedule);
    // Repaint the existing pixel-aligned marks with the new ink color.
    document.documentElement.addEventListener('portfolio-theme-change',schedule);
    watchResolution();
  }
  installPixelMarks();
  function installThemeToggle(){
    const root=document.documentElement,button=document.querySelector('.theme-toggle');
    const themeColor=document.querySelector('meta[name="theme-color"]');
    if(!button)return;
    function applyTheme(dark,save){
      if(dark)root.dataset.theme='dark';else delete root.dataset.theme;
      button.setAttribute('aria-pressed',String(dark));
      button.title=dark?'Switch to light mode':'Switch to dark mode';
      if(themeColor)themeColor.content=dark?'#000000':'#ffffff';
      if(save){try{localStorage.setItem('sdd-portfolio-theme',dark?'dark':'light');}catch{}}
      root.dispatchEvent(new Event('portfolio-theme-change'));
    }
    applyTheme(root.dataset.theme==='dark',false);
    button.addEventListener('click',()=>applyTheme(root.dataset.theme!=='dark',true));
    window.addEventListener('storage',e=>{
      if(e.key==='sdd-portfolio-theme'||e.key===null)applyTheme(e.newValue==='dark',false);
    });
  }
  installThemeToggle();
  const play=video=>{
    if(motion.matches||document.hidden||!video.paused)return;
    if(video.dataset.deferredSrc){video.src=video.dataset.deferredSrc;delete video.dataset.deferredSrc;}
    video.play().catch(()=>{});
  };
  const pause=video=>{if(!video.paused)video.pause();};
  const updateVideos=()=>{
    gridVideos.forEach(v=>{
      if(!activeProject&&visibleVideos.has(v)&&!document.hidden&&!motion.matches&&!savesData())play(v);
      else pause(v);
    });
    const v=featured.querySelector('video');
    if(v){if(document.hidden||motion.matches)pause(v);else play(v);}
  };
  const observer=new IntersectionObserver(entries=>{
    for(const e of entries){if(e.isIntersecting&&e.intersectionRatio>.06)visibleVideos.add(e.target);else visibleVideos.delete(e.target);}
    updateVideos();
  },{threshold:[0,.06]});
  function mediaElement(m,{thumb=false,lazy=false,priority='auto',deferSrc=false}={}){
    if(m.kind==='video'&&!thumb){
      const v=document.createElement('video');
      v.preload='none';v.muted=true;v.defaultMuted=true;v.loop=true;
      v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('disablepictureinpicture','');
      v.width=m.width;v.height=m.height;v.poster=m.thumb;
      if(deferSrc)v.dataset.deferredSrc=m.src;else v.src=m.src;
      return v;
    }
    const img=document.createElement('img');img.width=m.width;img.height=m.height;
    img.alt='';img.loading=lazy?'lazy':'eager';img.decoding='async';img.draggable=false;
    img.fetchPriority=priority;
    if(!deferSrc)img.src=thumb?m.thumb:m.src;
    return img;
  }
  // Use the same 260ms CSS ease curve on a single opaque canvas rather
  // than crossfading two separately clipped compositor layers.
  function installAlternateCover(btn,base,src,container=btn){
    const alternate=new Image();
    alternate.decoding='async';
    const canHover=matchMedia('(hover:hover) and (pointer:fine)');
    const canvas=document.createElement('canvas');
    canvas.className='cover-mix';canvas.setAttribute('aria-hidden','true');
    const ctx=canvas.getContext('2d',{alpha:false});
    if(!ctx)return;
    container.append(canvas);
    const duration=260;
    let amount=0,target=0,frame=0,from=0,started=0;
    const ready=()=>base.complete&&base.naturalWidth&&alternate.complete&&alternate.naturalWidth;
    const ease=x=>{
      if(x<=0||x>=1)return x;
      let low=0,high=1;
      for(let i=0;i<16;i++){
        const t=(low+high)/2,u=1-t;
        if(3*u*u*t*.25+3*u*t*t*.25+t*t*t<x)low=t;else high=t;
      }
      const t=(low+high)/2,u=1-t;
      return 3*u*u*t*.1+3*u*t*t+t*t*t;
    };
    function paint(){
      const dpr=window.devicePixelRatio||1;
      const w=Math.max(1,Math.min(alternate.naturalWidth,Math.ceil(btn.clientWidth*dpr)));
      const h=Math.max(1,Math.round(w*alternate.naturalHeight/alternate.naturalWidth));
      if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
      ctx.globalAlpha=1;
      if(amount<1)ctx.drawImage(base,0,0,w,h);
      if(amount>0){ctx.globalAlpha=amount;ctx.drawImage(alternate,0,0,w,h);}
      ctx.globalAlpha=1;
      btn.classList.add('is-mixing-cover');
    }
    function tick(now){
      frame=0;
      if(!btn.isConnected)return;
      const t=motion.matches?1:Math.max(0,Math.min(1,(now-started)/(duration*Math.abs(target-from))));
      amount=t===1?target:from+(target-from)*ease(t);
      if(amount===0){btn.classList.remove('is-mixing-cover');}
      else paint();
      if(t<1)frame=requestAnimationFrame(tick);
    }
    function setTarget(next){
      if(!ready()||target===next)return;
      cancelAnimationFrame(frame);frame=0;from=amount;target=next;
      if(from===target){if(target===0)btn.classList.remove('is-mixing-cover');else paint();return;}
      started=performance.now();
      if(motion.matches){amount=target;if(amount===0)btn.classList.remove('is-mixing-cover');else paint();}
      else frame=requestAnimationFrame(tick);
    }
    const sync=()=>setTarget(canHover.matches&&btn.matches(':hover')?1:0);
    const loadAlternate=()=>{if(canHover.matches&&!alternate.hasAttribute('src'))alternate.src=src;};
    btn.addEventListener('pointerenter',()=>{loadAlternate();sync();});
    btn.addEventListener('pointerleave',()=>setTarget(0));
    base.addEventListener('load',sync,{once:true});
    alternate.addEventListener('load',sync,{once:true});
    // Touch-only devices never show hover inversion. A data-saving desktop
    // can still load the alternate when the visitor actually hovers it.
    if(!constrainedConnection())loadAlternate();
  }
  // Fixed hitbox; the rounded card plane tilts, its image zooms independently.
  // Two time-based smoothing stages give continuous acceleration and braking,
  // rather than restarting a CSS transition on every pointermove.
  function installCoverTilt(btn,media,zoom){
    btn.classList.add('cover-tilt-card');
    if(zoom)btn.classList.add('has-cover-zoom');
    const surface=document.createElement('span');
    surface.className='cover-tilt-surface';
    btn.append(surface);surface.append(media);
    const canHover=matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
    const target=[0,0,0],filtered=[0,0,0],current=[0,0,0];
    let frame=0,last=0;
    const clean=()=>{
      btn.classList.remove('is-cover-tilting');
      for(const name of ['--cover-rx','--cover-ry','--cover-scale','--cover-perspective'])btn.style.removeProperty(name);
    };
    function tick(now){
      frame=0;
      if(!btn.isConnected)return;
      if(!canHover.matches){target.fill(0);filtered.fill(0);current.fill(0);clean();return;}
      const dt=Math.max(0,Math.min(50,now-last));last=now;
      const k=1-Math.exp(-dt/(target[2]?96:116));
      let moving=false;
      for(let i=0;i<3;i++){
        filtered[i]+=(target[i]-filtered[i])*k;
        current[i]+=(filtered[i]-current[i])*k;
        if(Math.abs(target[i]-current[i])>.0008||Math.abs(target[i]-filtered[i])>.0008)moving=true;
      }
      if(!moving){for(let i=0;i<3;i++)current[i]=filtered[i]=target[i];}
      if(!moving&&!target[2]){clean();return;}
      btn.style.setProperty('--cover-rx',(current[0]*4).toFixed(4)+'deg');
      btn.style.setProperty('--cover-ry',(current[1]*4).toFixed(4)+'deg');
      if(zoom)btn.style.setProperty('--cover-scale',(1+current[2]*.04).toFixed(5));
      if(moving)frame=requestAnimationFrame(tick);
    }
    const animate=()=>{if(!frame){last=performance.now();frame=requestAnimationFrame(tick);}};
    const reset=()=>{target.fill(0);if(frame||btn.classList.contains('is-cover-tilting'))animate();};
    const follow=e=>{
      if(!canHover.matches||e.pointerType!=='mouse'){reset();return;}
      const r=btn.getBoundingClientRect();
      if(!r.width||!r.height){reset();return;}
      const unit=(v,start,size)=>Math.max(-1,Math.min(1,2*(v-start)/size-1));
      target[0]=-unit(e.clientY,r.top,r.height);
      target[1]=unit(e.clientX,r.left,r.width);
      target[2]=1;
      btn.style.setProperty('--cover-perspective',Math.max(900,2*Math.max(r.width,r.height))+'px');
      btn.classList.add('is-cover-tilting');
      animate();
    };
    btn.addEventListener('pointerenter',follow);
    btn.addEventListener('pointermove',follow);
    btn.addEventListener('pointerleave',reset);
    btn.addEventListener('pointercancel',reset);
    btn.addEventListener('click',reset);
    return surface;
  }
  function render(){
    observer.disconnect();gridVideos.forEach(pause);gridVideos.clear();visibleVideos.clear();
    layoutSignature='';
    const frag=document.createDocumentFragment();
    visibleProjects=filter==='all'?ordered:data.projects.filter(p=>p.category===filter).sort((a,b)=>a.rank-b.rank);
    currentCards=visibleProjects.map((p,i)=>{
      const btn=document.createElement('button');btn.type='button';btn.className='work';btn.dataset.project=p.id;
      btn.setAttribute('aria-label',p.title+' — open project');
      const m=p.cover||p.media[0];let media;
      if(p.cover?.tone&&!p.cover.hoverSrc)btn.dataset.coverTone=p.cover.tone;
      if(m.kind==='video'){media=mediaElement(m,{deferSrc:true});gridVideos.add(media);}
      else media=mediaElement(m,{thumb:true,lazy:true,deferSrc:true});
      btn.append(media);
      const tilt=(p.category==='posters'||p.category==='identity')&&(m.kind==='image'||m.kind==='video');
      const surface=tilt?installCoverTilt(btn,media,p.category==='posters'&&m.kind==='image'):btn;
      if(p.cover?.hoverSrc)installAlternateCover(btn,media,p.cover.hoverSrc,surface);
      btn.addEventListener('click',e=>openProject(p.id,btn,true,e.detail>0));frag.append(btn);
      return btn;
    });
    works.replaceChildren(frag);
    layout();
    gridVideos.forEach(v=>observer.observe(v));
  }
  // A height-based masonry layout, preserving DOM/project order and image aspect ratios.
  let layoutSignature='';
  function layout(){
    const css=getComputedStyle(document.documentElement);
    const n=Number(css.getPropertyValue('--columns').trim())||4;
    const gap=parseFloat(css.getPropertyValue('--gap'))||16;
    // resolve clamp() via the computed filter gap rather than its declared token.
    const g=parseFloat(getComputedStyle(document.querySelector('.filters')).columnGap)||gap;
    const width=(works.clientWidth-(n-1)*g)/n;
    const signature=[n,g,width,currentCards.length].join(':');
    if(signature===layoutSignature)return;
    layoutSignature=signature;
    const heights=Array(n).fill(0);
    currentCards.forEach((el,i)=>{
      const p=visibleProjects[i],m=p.cover||p.media[0],col=heights.indexOf(Math.min(...heights)),height=width*m.height/m.width;
      Object.assign(el.style,{width:width+'px',height:height+'px',transform:'translate('+((width+g)*col)+'px,'+heights[col]+'px)'});
      heights[col]+=height+g;
      const img=el.querySelector('img');
      if(!img)return;
      const candidate=compactCovers[p.id];
      const variant=candidate?.thumb===m.thumb?candidate:null;
      // Set real CSS width before srcset/src, preventing an incorrect
      // 100vw candidate from being fetched before masonry layout.
      if(variant)img.sizes=Math.max(1,Math.ceil(width))+'px';
      if(!img.hasAttribute('src')){
        if(i<n){img.loading='eager';img.fetchPriority='high';}
        if(variant)img.srcset=variant.src+' '+variant.smallWidth+'w, '+m.thumb+' '+variant.w+'w';
        img.src=m.thumb;
      }
    });
    works.style.height=Math.max(0,Math.max(...heights)-g)+'px';
  }
  let layoutRAF=0;
  function scheduleLayout(){cancelAnimationFrame(layoutRAF);layoutRAF=requestAnimationFrame(layout);}
  new ResizeObserver(scheduleLayout).observe(works);
  window.addEventListener('resize',scheduleLayout,{passive:true});
  // One sticky nav, one focus order and one set of category buttons.
  // Before docking, the nav follows its natural document position.
  // After it has passed out of view, deliberate scroll reversal reveals it.
  function installScrollFilters(){
    const nav=filters[0].parentElement,anchor=document.querySelector('.filter-anchor');
    nav.classList.add('scroll-filters');
    const position=()=>Math.max(0,Math.min(window.scrollY,Math.max(0,document.documentElement.scrollHeight-document.documentElement.clientHeight)));
    let last=position(),direction=0,travel=0,shown=false,animated=false,frame=0;
    const dockTop=()=>parseFloat(getComputedStyle(nav).top)||0;
    function update(reset=false){
      const y=position(),delta=y-last;last=y;
      if(reset){direction=0;travel=0;shown=false;animated=false;}
      else if(delta!==0){
        const next=Math.sign(delta);
        if(next!==direction){direction=next;travel=0;}
        travel+=Math.abs(delta);
      }
      const top=dockTop(),natural=anchor.getBoundingClientRect().top;
      const height=nav.offsetHeight,gap=parseFloat(getComputedStyle(nav).marginBottom)||0;
      const off=-top-height-gap-2;
      const past=natural<top-0.5;
      const beyond=natural+height<=0;
      const keyboardFocus=nav.contains(document.activeElement)&&document.activeElement.matches(':focus-visible');
      if(!past||activeProject){
        shown=false;animated=false;direction=0;travel=0;
      }else if(keyboardFocus){
        if(!shown){shown=true;animated=beyond;}
      }else if(beyond){
        // Hysteresis avoids flickering from trackpads, inertial scrolling
        // or tiny changes in direction as mobile browser chrome resizes.
        if(direction<0&&travel>=28&&!shown){shown=true;animated=true;}
        else if(direction>0&&travel>=18&&shown){shown=false;animated=true;}
      }else if(!shown){
        animated=false;
      }else if(direction>0&&travel>=18){
        shown=false;animated=false;
      }
      // A programmatic reset never starts a reveal, even on restore.
      if(reset&&!keyboardFocus){shown=false;animated=false;}
      const floating=past&&(shown||(animated&&beyond))&&!activeProject;
      const offset=!past?0:shown&&!activeProject?0:animated&&beyond&&!activeProject?off:Math.max(off,natural-top);
      nav.classList.toggle('is-docked',floating);
      nav.classList.toggle('is-dock-animated',floating&&animated);
      nav.classList.toggle('is-dock-offscreen',!shown&&past&&natural+height<=0);
      nav.style.setProperty('--filter-y',offset+'px');
    }
    function schedule(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;update();});}
    function reset(){if(frame){cancelAnimationFrame(frame);frame=0;}update(true);}
    window.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('resize',schedule,{passive:true});
    window.visualViewport?.addEventListener('resize',schedule,{passive:true});
    nav.addEventListener('focusin',schedule);
    nav.addEventListener('focusout',schedule);
    return {reset,isDocked:()=>nav.classList.contains('is-docked'),
      scrollToStart:()=>{window.scrollTo(0,Math.max(0,window.scrollY+anchor.getBoundingClientRect().top-dockTop()));reset();}};
  }
  const scrollFilters=installScrollFilters();
  filters.forEach(btn=>btn.addEventListener('click',()=>{
    if(btn.dataset.filter===filter)return;
    const docked=scrollFilters.isDocked();
    filter=btn.dataset.filter;
    filters.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
    render();
    if(docked)scrollFilters.scrollToStart();
    else scrollFilters.reset();
  }));
  // Use already-decoded detached neighbors instead of creating another
  // image element for the same resource at the moment of navigation.
  let neighborPreloads=new Map(),preloadRevision=0,preloadTask=0;
  function galleryMedia(m,{thumb=false}={}){
    const key=thumb?m.thumb:m.src;
    const ready=neighborPreloads.get(key);
    if(ready&&!ready.isConnected){
      neighborPreloads.delete(key);
      ready.fetchPriority=thumb?'auto':'high';
      return ready;
    }
    return mediaElement(m,{thumb,priority:thumb?'auto':'high'});
  }
  // Motion surfaces are screen-sized rasters. The original image remains
  // the gallery's stationary image; no original assets are changed.
  // A cache holds at most the current and two adjacent sharp surfaces.
  const sharpSurfaces=new Map();
  let rasterLimits=null;
  function releaseSharp(key){
    const promise=sharpSurfaces.get(key);sharpSurfaces.delete(key);
    promise?.then(surface=>{if(surface&&!surface.isConnected){surface.width=0;surface.height=0;}});
  }
  function resetMotionSurfaces(){for(const key of sharpSurfaces.keys())releaseSharp(key);rasterLimits=null;}
  function imageLimits(){
    if(rasterLimits)return rasterLimits;
    const media=featured.firstElementChild;
    if(!media)return {w:innerWidth,h:innerHeight,dpr:Math.min(devicePixelRatio||1,2)};
    const css=getComputedStyle(media),probe=document.createElement('div');
    Object.assign(probe.style,{position:'absolute',visibility:'hidden',pointerEvents:'none',
      width:css.maxWidth,height:css.maxHeight,maxWidth:'none',maxHeight:'none'});
    lightbox.append(probe);const bounds=probe.getBoundingClientRect();probe.remove();
    rasterLimits={w:bounds.width||innerWidth,h:bounds.height||innerHeight,dpr:Math.min(devicePixelRatio||1,2)};
    return rasterLimits;
  }
  function imageKey(img){return img.currentSrc||img.src;}
  function rasterSize(img){
    const {w,h,dpr}=imageLimits(),nw=img.naturalWidth,nh=img.naturalHeight;
    // Do not upscale beyond the actual resource; the longest side of a
    // transition surface is bounded even on very high-density displays.
    const scale=Math.min(1,w*dpr/nw,h*dpr/nh,2200/Math.max(nw,nh));
    return {w:Math.max(1,Math.round(nw*scale)),h:Math.max(1,Math.round(nh*scale))};
  }
  async function createSharpSurface(img){
    if(!img?.naturalWidth||!img.naturalHeight)return null;
    const {w,h}=rasterSize(img),canvas=document.createElement('canvas');
    canvas.width=w;canvas.height=h;
    // Resize asynchronously where the browser supports it, then transfer
    // the already-sized bitmap. Safari/older browsers use a one-time draw.
    if(typeof createImageBitmap==='function'){
      let bitmap=null;
      try{
        bitmap=await createImageBitmap(img,{resizeWidth:w,resizeHeight:h,resizeQuality:'high'});
        if(bitmap.width===w&&bitmap.height===h){
          const ctx=canvas.getContext('bitmaprenderer');
          if(ctx){ctx.transferFromImageBitmap(bitmap);return canvas;}
        }
        const ctx=canvas.getContext('2d');if(!ctx){bitmap.close();return null;}
        ctx.drawImage(bitmap,0,0,w,h);bitmap.close();return canvas;
      }catch{bitmap?.close?.();}
    }
    const ctx=canvas.getContext('2d');if(!ctx)return null;
    try{ctx.drawImage(img,0,0,w,h);return canvas;}catch{return null;}
  }
  function sharpSurface(img){
    if(!img?.naturalWidth||!img.naturalHeight)return Promise.resolve(null);
    const key=imageKey(img);
    let promise=sharpSurfaces.get(key);
    if(!promise){
      promise=createSharpSurface(img).catch(()=>null);
      sharpSurfaces.set(key,promise);
      promise.then(surface=>{if(!surface&&sharpSurfaces.get(key)===promise)sharpSurfaces.delete(key);});
    }
    return promise;
  }
  function trimMotionSurfaces(p,index){
    const allowed=new Set();
    for(const delta of [-1,0,1]){
      const m=p.media[(index+delta+p.media.length)%p.media.length];
      allowed.add(new URL(m.src,document.baseURI).href);allowed.add(new URL(m.thumb,document.baseURI).href);
    }
    for(const key of sharpSurfaces.keys())if(!allowed.has(key))releaseSharp(key);
  }
  function roundedPath(ctx,x,y,w,h,r){
    r=Math.min(r,w/2,h/2);ctx.beginPath();
    ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);
    ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();
  }
  // Render only at the side slot's resolution and bake its constant blur
  // into pixels. Padding preserves the original soft edges; the filtered
  // image is never re-rasterized by CSS while the card scales or moves.
  function makeBlurSurface(img,slot){
    const dpr=Math.min(devicePixelRatio||1,1.75,960/Math.max(slot.w,slot.h));
    const w=Math.max(1,Math.round(slot.w*dpr)),h=Math.max(1,Math.round(slot.h*dpr));
    const radius=slot.radius*dpr,blur=slot.blur*dpr;
    const pad=Math.max(2,Math.ceil(blur*3));
    const source=document.createElement('canvas');source.width=w;source.height=h;
    const ctx=source.getContext('2d');
    if(!ctx)return null;
    roundedPath(ctx,0,0,w,h,radius);ctx.clip();
    try{ctx.drawImage(img,0,0,w,h);}catch{return null;}
    const canvas=document.createElement('canvas');canvas.width=w+2*pad;canvas.height=h+2*pad;
    const out=canvas.getContext('2d');
    if(!out)return null;
    let baked=false;
    if('filter' in out){
      out.filter=`blur(${blur}px)`;baked=out.filter!=='none';
    }
    if(baked){
      out.drawImage(source,pad,pad);source.width=0;source.height=0;
      // Express the raster's padding relative to the unblurred artwork.
      // This is independent of any subsequent compositor scale.
      return {canvas,padX:pad/w,padY:pad/h,cssBlur:0};
    }
    // Some Safari versions do not implement CanvasRenderingContext2D.filter.
    // Retain one static, small CSS-filtered texture instead, never a
    // per-frame animated blur or a full-size original.
    canvas.width=0;canvas.height=0;
    return {canvas:source,padX:0,padY:0,cssBlur:slot.blur};
  }
  function prepareSlide(p,index){
    const total=p.media.length;
    const media=galleryMedia(p.media[index]);
    const previous=total>1?galleryMedia(p.media[(index-1+total)%total],{thumb:true}):null;
    const next=total>1?galleryMedia(p.media[(index+1)%total],{thumb:true}):null;
    return {media,previous,next};
  }
  function stopNeighborPreloads(){
    preloadRevision++;
    if(preloadTask){
      if(window.cancelIdleCallback)cancelIdleCallback(preloadTask);else clearTimeout(preloadTask);
      preloadTask=0;
    }
  }
  function discardNeighbor(key){
    const img=neighborPreloads.get(key);neighborPreloads.delete(key);
    if(img&&!img.isConnected&&!img.complete)img.removeAttribute('src');
  }
  function clearNeighborPreloads(){for(const key of neighborPreloads.keys())discardNeighbor(key);}
  function preloadNeighbors(p,index){
    stopNeighborPreloads();
    if(p.media.length<2)return;
    if(motion.matches)resetMotionSurfaces();else trimMotionSurfaces(p,index);
    const current=featured.firstElementChild;
    const revision=preloadRevision,queue=[],seen=new Set();
    // Warm the next original and outer preview in the likely direction
    // first, then the other direction. On explicitly data-saving or very
    // slow connections only prefetch the small previews; direct navigation
    // always requests the chosen full-quality original.
    const tasks=constrainedConnection()?[[2,true],[-2,true]]:[[1,false],[2,true],[-1,false],[-2,true]];
    for(const [delta,thumb] of tasks){
      const m=p.media[(index+delta+p.media.length)%p.media.length];
      const key=thumb?m.thumb:m.src;
      if(m.kind!=='image'||seen.has(key))continue;
      seen.add(key);
      if(!neighborPreloads.has(key))queue.push({m,thumb,key});
    }
    for(const key of neighborPreloads.keys())if(!seen.has(key))discardNeighbor(key);
    const mainKey=current?.tagName==='IMG'?imageKey(current):'';
    if(!motion.matches&&mainKey&&!sharpSurfaces.has(mainKey))queue.unshift({current});
    const valid=()=>preloadRevision===revision&&activeProject===p&&slide===index&&!transitioning&&!closePending&&!document.hidden;
    const schedule=()=>{
      if(!valid()||!queue.length)return;
      preloadTask=window.requestIdleCallback?requestIdleCallback(run,{timeout:600}):setTimeout(run,100);
    };
    async function run(){
      preloadTask=0;if(!valid())return;
      const task=queue.shift();
      if(task.current){
        try{await task.current.decode();if(valid()&&!motion.matches)await sharpSurface(task.current);}catch{}
      }else{
        const {m,thumb,key}=task;
        const im=mediaElement(m,{thumb,priority:'low'});
        neighborPreloads.set(key,im);
        try{await im.decode();if(!thumb&&valid()&&!motion.matches)await sharpSurface(im);}
        catch{if(neighborPreloads.get(key)===im)neighborPreloads.delete(key);}
      }
      schedule();
    }
    schedule();
  }
  // Resolve exactly the existing responsive image caps against catalog
  // dimensions before displaying a cold thumbnail. Its intrinsic resolution
  // is smaller than the original, but its on-screen rectangle is identical.
  let initialPreview=null;
  function fitInitialPreview(preview,info){
    const bounds=imageLimits();
    const scale=Math.min(1,bounds.w/info.width,bounds.h/info.height);
    preview.style.width=info.width*scale+'px';preview.style.height=info.height*scale+'px';
  }
  function renderInitialGallery(p){
    initialPreview=null;
    const info=p.media[0];
    if(info.kind!=='image'){renderGallery();return;}
    const prepared=prepareSlide(p,0),original=prepared.media;
    original.fetchPriority='high';
    // A cached full-size picture can be displayed immediately. Otherwise
    // show its own small preview while the original decodes asynchronously.
    if(original.complete&&original.naturalWidth){renderGallery(prepared);return;}
    const preview=galleryMedia(info,{thumb:true});
    prepared.media=preview;renderGallery(prepared,false);fitInitialPreview(preview,info);
    const state={p,preview,info};initialPreview=state;
    original.decode().then(()=>{
      if(initialPreview!==state||activeProject!==p||slide!==0||featured.firstElementChild!==preview)return;
      original.setAttribute('aria-label',p.title);original.alt=preview.alt;
      featured.replaceChildren(original);initialPreview=null;
      if(!transitioning)preloadNeighbors(p,slide);
      if(lastPointer)positionCursor(lastPointer);
    }).catch(()=>{
      if(initialPreview===state){initialPreview=null;if(!transitioning)preloadNeighbors(p,slide);}
    });
  }
  function renderGallery(prepared,preload=true){
    const p=activeProject;if(!p)return;
    const total=p.media.length;
    lightbox.classList.toggle('is-single',total===1);
    lightbox.classList.remove('has-pointer');
    const old=featured.querySelector('video');if(old)old.pause();
    const {media,previous,next}=prepared||prepareSlide(p,slide);media.setAttribute('aria-label',p.title);
    if(media.tagName==='IMG')media.alt=p.title+(total>1?' — image '+(slide+1):'');
    if(media.tagName==='VIDEO'){media.preload='auto';}
    featured.replaceChildren(media);
    title.textContent=p.title;
    count.textContent=String(slide+1).padStart(2,'0')+' / '+String(total).padStart(2,'0');
    prevPreview.replaceChildren();nextPreview.replaceChildren();
    if(total>1){
      prevPreview.append(previous);
      nextPreview.append(next);
    }
    updateVideos();
    if(preload)preloadNeighbors(p,slide);
    if(lastPointer)positionCursor(lastPointer);
  }
  function clearGalleryAnimation(){
    galleryRevision++;transitioning=false;queuedDirection=0;
    for(const animation of galleryAnimations)animation.cancel();
    galleryAnimations=[];
    if(carouselLayer){
      const transient=carouselLayer.querySelectorAll('canvas[data-motion-transient]');
      carouselLayer.remove();for(const canvas of transient){canvas.width=0;canvas.height=0;}
    }
    carouselLayer=null;gallery.classList.remove('is-sliding');
  }
  function openProject(id,button,writeHistory,openedByPointer=false){
    const p=byId.get(id);if(!p)return;
    stopNeighborPreloads();clearNeighborPreloads();resetMotionSurfaces();initialPreview=null;
    clearGalleryAnimation();window.getSelection()?.removeAllRanges();
    const fresh=!activeProject;
    if(fresh){
      pointerOpenedProject=openedByPointer;
      opener=button||document.querySelector('[data-project="'+id+'"]');
      scrollY=window.scrollY;
      const scrollbar=window.innerWidth-document.documentElement.clientWidth;
      document.body.style.paddingRight=scrollbar+'px';
      document.body.style.overflow='hidden';
      portfolio.inert=true;
      lightbox.hidden=false;
    }
    activeProject=p;slide=0;lastPointer=null;closePending=false;downAction=null;
    scrollFilters.reset();
    if(writeHistory)history.pushState({portfolioProject:id},'', '#'+id);
    renderInitialGallery(p);if(p.media.length>1)imageLimits();lightbox.focus({preventScroll:true});
  }
  function closeProject(writeHistory=true){
    if(!activeProject||(writeHistory&&closePending))return;
    stopNeighborPreloads();initialPreview=null;clearGalleryAnimation();
    if(writeHistory&&history.state?.portfolioProject){closePending=true;history.back();return;}
    closePending=false;downAction=null;lastPointer=null;
    if(writeHistory&&location.hash)history.replaceState(null,'',location.pathname+location.search);
    const video=featured.querySelector('video');if(video)video.pause();
    activeProject=null;clearNeighborPreloads();resetMotionSurfaces();lightbox.hidden=true;lightbox.classList.remove('has-pointer');
    featured.replaceChildren();prevPreview.replaceChildren();nextPreview.replaceChildren();
    portfolio.inert=false;
    document.body.style.overflow='';document.body.style.paddingRight='';
    window.scrollTo(0,scrollY);
    scrollFilters.reset();
    restoreProjectFocus();
    opener=null;pointerOpenedProject=false;updateVideos();
  }
  // Keep the actual focus on the opener. Hide only the temporary ring
  // when returning from a pointer-opened gallery without Tab navigation.
  function restoreProjectFocus(){
    const target=opener?.isConnected?opener:filters[0];
    if(target===opener&&pointerOpenedProject){
      target.classList.add('return-focus-muted');
      target.addEventListener('blur',()=>target.classList.remove('return-focus-muted'),{once:true});
    }
    target.focus({preventScroll:true});
    if(document.activeElement!==target)target.classList.remove('return-focus-muted');
  }
  function gallerySlots(){
    return [prevPreview.firstElementChild,featured.firstElementChild,nextPreview.firstElementChild].map((el,i)=>{
      if(!el)return null;
      const r=el.getBoundingClientRect(),css=getComputedStyle(el);
      const side=i===1?null:el.parentElement;
      return {el,x:r.left,y:r.top,w:r.width,h:r.height,
        opacity:side?Number(getComputedStyle(side).opacity):1,
        blur:side?Number(css.filter.match(/blur\(([\d.]+)px\)/)?.[1])||0:0,
        radius:parseFloat(css.borderTopLeftRadius)||0};
    });
  }
  // All four moving planes retain the approved motion path, easing, timing
  // and side-opacity progression. Only cheap transform/opacity keyframes
  // run once the raster textures are prepared.
  function animateCarouselCard(el,from,to,blurImage=null,sharp=null,soft=null){
    const base=from.w>=to.w?from:to,w=base.w,h=base.h;
    const plane=document.createElement('div');plane.className='carousel-plane';
    Object.assign(plane.style,{width:w+'px',height:h+'px'});
    carouselLayer.append(plane);
    const mountSharp=image=>{
      Object.assign(image.style,{left:'0',top:'0',width:'100%',height:'100%',
        borderRadius:base.radius+'px',filter:'none',transform:'none'});
      plane.append(image);
    };
    const side=from.blur?from:to;
    const mountSoft=()=>{
      if(soft){
        const {canvas,padX,padY,cssBlur}=soft;
        canvas.dataset.motionTransient='true';
        Object.assign(canvas.style,{left:-padX*w+'px',top:-padY*h+'px',
          width:w*(1+2*padX)+'px',height:h*(1+2*padY)+'px',
          borderRadius:'0',filter:cssBlur?`blur(${cssBlur/Math.max(side.w/w,.01)}px)`:'none',transform:'none'});
        plane.append(canvas);return canvas;
      }
      // Graceful fallback for unavailable canvas contexts.
      const image=blurImage||el;
      Object.assign(image.style,{width:'100%',height:'100%',borderRadius:base.radius+'px',
        filter:side.blur?`blur(${side.blur/Math.max(side.w/w,.01)}px)`:'none',transform:'none'});
      plane.append(image);return image;
    };
    const stage=(node,frames)=>{
      const animation=node.animate(frames,{duration:GALLERY_DURATION,easing:GALLERY_EASING,fill:'both'});
      animation.pause();animation.currentTime=0;return animation;
    };
    const key=slot=>({transform:`translate3d(${slot.x}px,${slot.y}px,0) scale(${slot.w/w},${slot.h/h})`,opacity:slot.opacity});
    const animations=[stage(plane,[key(from),key(to)])];
    if(blurImage){
      const blurred=mountSoft(),crisp=sharp||el;mountSharp(crisp);
      blurred.classList.add('carousel-fading');crisp.classList.add('carousel-fading');
      if(from.blur){
        animations.push(stage(blurred,[{opacity:1},{opacity:1,offset:.35},{opacity:0}]));
        animations.push(stage(crisp,[{opacity:0},{opacity:1,offset:.65},{opacity:1}]));
      }else{
        animations.push(stage(blurred,[{opacity:0},{opacity:1,offset:.65},{opacity:1}]));
        animations.push(stage(crisp,[{opacity:1},{opacity:1,offset:.35},{opacity:0}]));
      }
    }else mountSoft();
    return animations;
  }
  // Optional diagnostics are only enabled for a deliberately opened test
  // URL, never during ordinary visits and with no visible UI or telemetry.
  function observeCarouselFrames(){
    if(!new URLSearchParams(location.search).has('motion-debug'))return ()=>{};
    const intervals=[];let previous=0,frame=0,stopped=false;
    const tick=t=>{
      if(stopped)return;
      if(previous)intervals.push(t-previous);previous=t;frame=requestAnimationFrame(tick);
    };
    frame=requestAnimationFrame(tick);
    return (p,index)=>{
      stopped=true;cancelAnimationFrame(frame);
      const sorted=[...intervals].sort((a,b)=>a-b),n=sorted.length;
      const avg=n?sorted.reduce((a,b)=>a+b,0)/n:0;
      console.debug('portfolio-carousel-metrics '+JSON.stringify({project:p.id,slide:index+1,frames:n,
        avgMs:+avg.toFixed(1),p95Ms:n?+sorted[Math.floor((n-1)*.95)].toFixed(1):null,
        maxMs:n?+sorted[n-1].toFixed(1):null,over33ms:sorted.filter(x=>x>33.4).length}));
    };
  }
  async function change(delta){
    if(!activeProject||closePending||activeProject.media.length<2)return;
    if(transitioning){queuedDirection=delta;return;}
    stopNeighborPreloads();
    const p=activeProject,nextSlide=(slide+delta+p.media.length)%p.media.length;
    if(motion.matches||!gallery.animate){initialPreview=null;slide=nextSlide;renderGallery();return;}
    transitioning=true;
    const revision=++galleryRevision,prepared=prepareSlide(p,nextSlide);
    const incoming=[prepared.media,prepared.previous,prepared.next];
    // Never measure a half-loaded side rectangle. The old gallery stays in
    // place until the actual destination and moving textures are decoded.
    const current=[prevPreview.firstElementChild,featured.firstElementChild,nextPreview.firstElementChild];
    await Promise.all([...incoming,...current.filter(el=>el&&!el.complete)].filter(el=>el?.tagName==='IMG').map(el=>el.decode().catch(()=>{})));
    if(revision!==galleryRevision||activeProject!==p)return;
    if(motion.matches){initialPreview=null;slide=nextSlide;transitioning=false;queuedDirection=0;renderGallery(prepared);return;}
    // The existing gallery stays on screen while both sharp textures are
    // resized; no original image is decoded, copied or uploaded mid-flight.
    let currentMain=featured.firstElementChild;
    let [outgoingSharp,incomingSharp]=await Promise.all([sharpSurface(currentMain),sharpSurface(prepared.media)]);
    if(revision!==galleryRevision||activeProject!==p)return;
    // An initial thumbnail may have been replaced while preparation ran.
    if(currentMain!==featured.firstElementChild){
      currentMain=featured.firstElementChild;
      outgoingSharp=await sharpSurface(currentMain);
      if(revision!==galleryRevision||activeProject!==p)return;
    }
    if(motion.matches){initialPreview=null;slide=nextSlide;transitioning=false;queuedDirection=0;renderGallery(prepared);return;}
    const from=gallerySlots();
    initialPreview=null;slide=nextSlide;
    renderGallery(prepared,false);
    const to=gallerySlots();
    const usable=slots=>slots.every(slot=>slot&&slot.w>0&&slot.h>0&&slot.el.tagName==='IMG'&&slot.el.naturalWidth>0);
    if(!usable(from)||!usable(to)||incoming.some(el=>el.tagName==='IMG'&&!el.naturalWidth)){
      const queued=queuedDirection;clearGalleryAnimation();preloadNeighbors(p,slide);if(queued)change(queued);return;
    }
    const offLeft=slot=>({...slot,x:-slot.w-24});
    const offRight=slot=>({...slot,x:innerWidth+24});
    // Build all soft textures before committing the first moving frame.
    // Originals in the new gallery are left intact for a seamless handoff.
    const outer=delta>0?to[2]:to[0],outgoingSide=delta>0?to[0]:to[2],incomingSide=delta>0?from[2]:from[0];
    const outerSoft=makeBlurSurface(outer.el,outer);
    const outgoingSoft=makeBlurSurface(outgoingSide.el,outgoingSide);
    const incomingSoft=makeBlurSurface(incomingSide.el,incomingSide);
    const leaving=delta>0?from[0]:from[2],leavingSoft=makeBlurSurface(leaving.el,leaving);
    // Clones are only a compatibility fallback if a canvas context failed.
    const movingMain=incomingSharp||prepared.media.cloneNode(true);
    const movingOuter=outerSoft?outerSoft.canvas:outer.el.cloneNode(true);
    const outgoingBlur=outgoingSoft?outgoingSoft.canvas:outgoingSide.el.cloneNode(true);
    const moves=delta>0?[
      [from[0].el,from[0],offLeft(from[0]),null,null,leavingSoft],
      [from[1].el,from[1],to[0],outgoingBlur,outgoingSharp,outgoingSoft],
      [movingMain,from[2],to[1],from[2].el,incomingSharp,incomingSoft],
      [movingOuter,offRight(to[2]),to[2],null,null,outerSoft]
    ]:[
      [movingOuter,offLeft(to[0]),to[0],null,null,outerSoft],
      [movingMain,from[0],to[1],from[0].el,incomingSharp,incomingSoft],
      [from[1].el,from[1],to[2],outgoingBlur,outgoingSharp,outgoingSoft],
      [from[2].el,from[2],offRight(from[2]),null,null,leavingSoft]
    ];
    carouselLayer=document.createElement('div');
    carouselLayer.className='carousel-motion';carouselLayer.setAttribute('aria-hidden','true');
    gallery.classList.add('is-sliding');
    lightbox.append(carouselLayer);
    galleryAnimations=moves.flatMap(([el,a,b,blur,sharp,soft])=>animateCarouselCard(el,a,b,blur,sharp,soft));
    // Let the browser prepare all four animation textures before starting.
    // A shared timeline prevents the cards getting out of step.
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    if(revision!==galleryRevision||activeProject!==p)return;
    const stopMetrics=observeCarouselFrames();
    const start=document.timeline.currentTime;
    for(const animation of galleryAnimations){animation.play();if(start!==null)animation.startTime=start;}
    await Promise.allSettled(galleryAnimations.map(a=>a.finished));
    stopMetrics(p,nextSlide);
    if(revision!==galleryRevision||activeProject!==p)return;
    const queued=queuedDirection;clearGalleryAnimation();
    if(lastPointer)positionCursor(lastPointer);
    if(queued)change(queued);else preloadNeighbors(p,slide);
  }
  window.addEventListener('resize',()=>{
    resetMotionSurfaces();
    if(initialPreview?.preview.isConnected)fitInitialPreview(initialPreview.preview,initialPreview.info);
    // Complete rather than distort a running carousel if the viewport changes.
    if(carouselLayer){const queued=queuedDirection;clearGalleryAnimation();if(queued)change(queued);else if(activeProject)preloadNeighbors(activeProject,slide);}
    if(lastPointer)positionCursor(lastPointer);
  },{passive:true});
  closeControl.addEventListener('click',()=>closeProject());
  prevControl.addEventListener('click',()=>change(-1));nextControl.addEventListener('click',()=>change(1));
  inlinePrevControl.addEventListener('click',()=>change(-1));inlineNextControl.addEventListener('click',()=>change(1));
  // Keep keyboard focus on the equivalent control if the input mode changes.
  touchNavigation.addEventListener('change',()=>{
    if(!activeProject||activeProject.media.length<2)return;
    const focused=document.activeElement;
    if(focused===prevControl||focused===inlinePrevControl)(touchNavigation.matches?inlinePrevControl:prevControl).focus({preventScroll:true});
    if(focused===nextControl||focused===inlineNextControl)(touchNavigation.matches?inlineNextControl:nextControl).focus({preventScroll:true});
  });
  const finePointer=matchMedia('(hover:hover) and (pointer:fine)');
  function containsPoint(el,x,y,padX=0,padY=0){
    if(!el)return false;
    const r=el.getBoundingClientRect();
    return r.width>0&&r.height>0&&x>=r.left-padX&&x<=r.right+padX&&y>=r.top-padY&&y<=r.bottom+padY;
  }
  // Form a cross-shaped hit area: each side image extends inward to
  // the main image, but not above or below its own vertical extent.
  function galleryAction(x,y,expanded){
    if(!activeProject||closePending)return 'none';
    const multiple=activeProject.media.length>1,main=featured.firstElementChild;
    if(containsPoint(title.parentElement,x,y))return 'none';
    if(containsPoint(main,x,y))return multiple?'center':'none';
    if(multiple){
      const central=main?.getBoundingClientRect();
      for(const [side,action] of [[prevPreview,'left'],[nextPreview,'right']]){
        const el=side.firstElementChild;if(!el)continue;
        const r=el.getBoundingClientRect();
        if(r.width<=0||r.height<=0)continue;
        const px=expanded?Math.min(18,Math.max(8,r.width*.05)):0;
        const py=expanded?Math.min(18,Math.max(8,r.height*.05)):0;
        const left=action==='right'&&central?.width>0?Math.min(r.left-px,central.right):r.left-px;
        const right=action==='left'&&central?.width>0?Math.max(r.right+px,central.left):r.right+px;
        if(x>=left&&x<=right&&y>=r.top-py&&y<=r.bottom+py)return action;
      }
    }
    return 'close';
  }
  function positionCursor(e){
    const x=e.clientX,y=e.clientY;
    if(!activeProject||e.pointerType==='touch'||!finePointer.matches||document.elementFromPoint(x,y)?.closest('button')){
      lightbox.classList.remove('has-pointer');return;
    }
    const action=galleryAction(x,y,true);
    if(action==='none'||action==='center'){lightbox.classList.remove('has-pointer');return;}
    pointer.classList.toggle('is-left',action==='left');
    pointer.classList.toggle('is-close',action==='close');
    lightbox.classList.add('has-pointer');
    const radius=pointer.offsetWidth/2||26;
    const px=Math.max(radius,Math.min(innerWidth-radius,x)),py=Math.max(radius,Math.min(innerHeight-radius,y));
    pointer.style.transform=`translate3d(${px}px,${py}px,0) translate(-50%,-50%)`;
  }
  let cursorFrame=0;
  lightbox.addEventListener('pointermove',e=>{
    lastPointer=e;
    if(!cursorFrame)cursorFrame=requestAnimationFrame(()=>{cursorFrame=0;if(lastPointer)positionCursor(lastPointer);});
  });
  lightbox.addEventListener('pointerleave',()=>{lastPointer=null;lightbox.classList.remove('has-pointer');});
  lightbox.addEventListener('selectstart',e=>e.preventDefault());
  lightbox.addEventListener('dragstart',e=>e.preventDefault());
  lightbox.addEventListener('pointerdown',e=>{
    downAction=null;
    if(e.target.closest('button')||!activeProject||!e.isPrimary||e.button!==0)return;
    const expanded=e.pointerType!=='touch'&&finePointer.matches;
    downAction={action:galleryAction(e.clientX,e.clientY,expanded),expanded,x:e.clientX,y:e.clientY};
    if(e.pointerType==='mouse')e.preventDefault();
    window.getSelection()?.removeAllRanges();
    if(downAction.action!=='none')pointer.classList.add('pressed');
  });
  window.addEventListener('pointerup',()=>pointer.classList.remove('pressed'));
  window.addEventListener('pointercancel',()=>{pointer.classList.remove('pressed');downAction=null;touched=null;});
  lightbox.addEventListener('click',e=>{
    const press=downAction;downAction=null;
    if(e.target.closest('button')||!activeProject||e.detail===0||closePending)return;
    if(lastSwipeAt&&performance.now()-lastSwipeAt<400)return;
    const action=galleryAction(e.clientX,e.clientY,press?.expanded??(finePointer.matches&&e.pointerType!=='touch'));
    // Dragging from the artwork onto the backdrop must not dismiss it.
    if(press&&(press.action!==action||Math.hypot(e.clientX-press.x,e.clientY-press.y)>12))return;
    if(action==='left')change(-1);
    else if(action==='right'||action==='center')change(1);
    else if(action==='close')closeProject();
  });
  let lastSwipeAt=0;
  lightbox.addEventListener('touchstart',e=>{if(e.target.closest('button')||e.touches.length!==1){touched=null;return;}const t=e.changedTouches[0];touched={x:t.clientX,y:t.clientY};},{passive:true});
  lightbox.addEventListener('touchcancel',()=>{touched=null;downAction=null;},{passive:true});
  lightbox.addEventListener('touchend',e=>{if(!touched)return;const t=e.changedTouches[0],dx=t.clientX-touched.x,dy=t.clientY-touched.y;touched=null;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.2){lastSwipeAt=performance.now();change(dx>0?-1:1);}},{passive:true});
  document.addEventListener('keydown',e=>{
    if(!activeProject){if(e.key==='Tab')document.activeElement?.classList.remove('return-focus-muted');return;}
    if(e.key==='Escape'){e.preventDefault();closeProject();}
    else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();change(e.key==='ArrowLeft'?-1:1);}
    else if(e.key==='Tab'){
      pointerOpenedProject=false;
      const focusable=activeProject.media.length>1?(touchNavigation.matches?[closeControl,inlinePrevControl,inlineNextControl]:[closeControl,prevControl,nextControl]):[closeControl];
      const idx=focusable.indexOf(document.activeElement);
      if(e.shiftKey&&(idx===0||idx<0)){e.preventDefault();focusable.at(-1).focus();}
      else if(!e.shiftKey&&(idx===focusable.length-1||idx<0)){e.preventDefault();focusable[0].focus();}
    }
  });
  function fromHash(){const id=location.hash.slice(1);if(byId.has(id)){if(activeProject?.id!==id)openProject(id,null,false);}else if(activeProject)closeProject(false);}
  window.addEventListener('popstate',fromHash);
  window.addEventListener('hashchange',fromHash);
  const resumeMediaWork=()=>{
    updateVideos();
    if(document.hidden)stopNeighborPreloads();
    else if(activeProject&&!transitioning&&!closePending&&!initialPreview)preloadNeighbors(activeProject,slide);
  };
  document.addEventListener('visibilitychange',resumeMediaWork);
  motion.addEventListener('change',resumeMediaWork);
  connection?.addEventListener?.('change',resumeMediaWork);
  render();fromHash();scrollFilters.reset();
})();


