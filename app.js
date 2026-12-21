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
  const play=video=>{ if(!motion.matches&&!document.hidden)video.play().catch(()=>{}); };
  const updateVideos=()=>{
    gridVideos.forEach(v=>{if(!activeProject&&visibleVideos.has(v)&&!document.hidden&&!motion.matches)play(v);else v.pause();});
    const v=featured.querySelector('video');
    if(v){if(document.hidden||motion.matches)v.pause();else play(v);}
  };
  const observer=new IntersectionObserver(entries=>{
    for(const e of entries){if(e.isIntersecting&&e.intersectionRatio>.06)visibleVideos.add(e.target);else visibleVideos.delete(e.target);}
    updateVideos();
  },{threshold:[0,.06]});
  const videoPosters=new Map();
  function mediaElement(m,{thumb=false,lazy=false}={}){
    if(m.kind==='video'&&!thumb){
      if(!videoPosters.has(m.thumb)){const poster=new Image();poster.src=m.thumb;videoPosters.set(m.thumb,poster);}
      const v=document.createElement('video');
      v.src=m.src;v.poster=m.thumb;v.preload='none';v.muted=true;v.defaultMuted=true;v.loop=true;
      v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('disablepictureinpicture','');
      v.width=m.width;v.height=m.height;
      return v;
    }
    const img=document.createElement('img');img.src=thumb?m.thumb:m.src;img.width=m.width;img.height=m.height;
    img.alt='';img.loading=lazy?'lazy':'eager';img.decoding='async';img.draggable=false;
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
    btn.addEventListener('pointerenter',sync);
    btn.addEventListener('pointerleave',()=>setTarget(0));
    base.addEventListener('load',sync,{once:true});
    alternate.addEventListener('load',sync,{once:true});
    alternate.src=src;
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
    observer.disconnect();gridVideos.forEach(v=>v.pause());gridVideos.clear();visibleVideos.clear();
    const frag=document.createDocumentFragment();
    visibleProjects=filter==='all'?ordered:data.projects.filter(p=>p.category===filter).sort((a,b)=>a.rank-b.rank);
    currentCards=visibleProjects.map((p,i)=>{
      const btn=document.createElement('button');btn.type='button';btn.className='work';btn.dataset.project=p.id;
      btn.setAttribute('aria-label',p.title+' — open project');
      const m=p.cover||p.media[0];let media;
      if(p.cover?.tone&&!p.cover.hoverSrc)btn.dataset.coverTone=p.cover.tone;
      if(m.kind==='video'){media=mediaElement(m);gridVideos.add(media);}
      else{media=mediaElement(m,{thumb:true,lazy:i>=8});if(i<4)media.fetchPriority='high';}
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
  function layout(){
    const css=getComputedStyle(document.documentElement);
    const n=Number(css.getPropertyValue('--columns').trim())||4;
    const gap=parseFloat(css.getPropertyValue('--gap'))||16;
    // resolve clamp() via the computed filter gap rather than its declared token.
    const g=parseFloat(getComputedStyle(document.querySelector('.filters')).columnGap)||gap;
    const width=(works.clientWidth-(n-1)*g)/n;
    const heights=Array(n).fill(0);
    currentCards.forEach((el,i)=>{
      const p=visibleProjects[i],m=p.cover||p.media[0],col=heights.indexOf(Math.min(...heights)),height=width*m.height/m.width;
      Object.assign(el.style,{width:width+'px',height:height+'px',transform:'translate('+((width+g)*col)+'px,'+heights[col]+'px)'});
      heights[col]+=height+g;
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
  function prepareSlide(p,index){
    const total=p.media.length;
    const media=mediaElement(p.media[index]);
    const previous=total>1?mediaElement(p.media[(index-1+total)%total],{thumb:true}):null;
    const next=total>1?mediaElement(p.media[(index+1)%total],{thumb:true}):null;
    return {media,previous,next};
  }
  let neighborPreloads=new Map();
  function preloadNeighbors(p,index){
    const keep=new Map();
    if(p.media.length>1){
      // Hold decoded neighbors until they are used. Do not load larger
      // next-neighbor textures during the actual carousel movement.
      for(const delta of [-2,-1,0,1,2]){
        const m=p.media[(index+delta+p.media.length)%p.media.length];
        if(m.kind!=='image')continue;
        const paths=delta===-1||delta===1?[m.src,m.thumb]:[m.thumb];
        for(const src of paths){
          if(keep.has(src))continue;
          const im=neighborPreloads.get(src)||new Image();
          if(!im.src){im.decoding='async';im.src=src;im.decode().catch(()=>{});}
          keep.set(src,im);
        }
      }
    }
    neighborPreloads=keep;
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
    carouselLayer?.remove();carouselLayer=null;gallery.classList.remove('is-sliding');
  }
  // Shared card/lightbox motion. Every moving surface has a fixed layout
  // rectangle; only its compositor transform and opacity are animated.
  let projectMotion=null,openingPreview=null;
  const PROJECT_DURATION=500;
  const PROJECT_EASING='cubic-bezier(.33,.02,.23,1)';
  const usableRect=r=>r&&r.width>0&&r.height>0&&r.right>0&&r.left<innerWidth&&r.bottom>0&&r.top<innerHeight;
  function snapshotMedia(el,withTransform=false){
    if(!el)return null;
    let image;
    if(el.tagName==='IMG'){
      if(!el.complete||!el.naturalWidth)return null;
      // Reuse the decoded image resource, rather than reading it back into
      // a new large canvas (and uploading another texture on every click).
      image=new Image();image.decoding='async';image.src=el.currentSrc||el.src;
    }else if(el.tagName==='VIDEO'&&el.readyState<2){
      const poster=videoPosters.get(el.getAttribute('poster'))||
        [...videoPosters.values()].find(im=>im.src===el.poster);
      return snapshotMedia(poster);
    }else{
      // Only a video frame or the custom alternate-cover blend needs a
      // bitmap snapshot. Bound its texture size independently of screen DPI.
      const w=el.videoWidth||el.width,h=el.videoHeight||el.height;
      if(!w||!h)return null;
      image=document.createElement('canvas');
      const scale=Math.min(1,1200/Math.max(w,h));
      image.width=Math.max(1,Math.round(w*scale));image.height=Math.max(1,Math.round(h*scale));
      try{image.getContext('2d').drawImage(el,0,0,image.width,image.height);}catch{return null;}
    }
    const css=getComputedStyle(el);
    image.style.filter=css.filter;
    if(withTransform)image.style.transform=css.transform;
    return image;
  }
  function cardState(btn,leaving=false){
    if(!btn?.isConnected)return null;
    const rect=btn.getBoundingClientRect();
    if(!usableRect(rect))return null;
    const surface=btn.querySelector('.cover-tilt-surface');
    const media=btn.classList.contains('is-mixing-cover')?btn.querySelector('.cover-mix'):btn.querySelector('img,video');
    const image=snapshotMedia(media,leaving);
    return {rect,image,tilt:leaving&&surface?getComputedStyle(surface).transform:'none',
      radius:getComputedStyle(btn).borderTopLeftRadius};
  }
  function galleryState(){
    const el=featured.firstElementChild;
    if(!el)return null;
    return {rect:el.getBoundingClientRect(),image:snapshotMedia(el),tilt:'none',
      radius:getComputedStyle(el).borderTopLeftRadius};
  }
  // The thumbnail and original have the same aspect ratio, but not the
  // same intrinsic size. Resolve the site's existing responsive caps once,
  // using catalog dimensions, even if the browser has not decoded a pixel.
  function sizeOpeningPreview(el,info){
    const css=getComputedStyle(el),probe=document.createElement('div');
    Object.assign(probe.style,{position:'absolute',visibility:'hidden',pointerEvents:'none',
      width:css.maxWidth,height:css.maxHeight,maxWidth:'none',maxHeight:'none'});
    lightbox.append(probe);
    const bounds=probe.getBoundingClientRect();probe.remove();
    const scale=Math.min(1,(bounds.width||info.width)/info.width,(bounds.height||info.height)/info.height);
    el.style.width=info.width*scale+'px';el.style.height=info.height*scale+'px';
  }
  function prepareOpening(p){
    const media=mediaElement(p.media[0],{thumb:true});
    const previous=p.media.length>1?mediaElement(p.media.at(-1),{thumb:true}):null;
    const next=p.media.length>1?mediaElement(p.media[1],{thumb:true}):null;
    return {media,previous,next};
  }
  function loadOpeningOriginal(){
    const state=openingPreview;if(!state||state.loading||closePending)return;
    state.loading=true;
    const {p,preview}=state,info=p.media[0];
    const original=mediaElement(info);
    const stillCurrent=()=>openingPreview===state&&activeProject===p&&slide===0&&
      featured.firstElementChild===preview&&!closePending&&!projectMotion?.closing;
    const install=()=>{
      if(!stillCurrent())return;
      original.setAttribute('aria-label',p.title);original.alt=preview.alt;
      if(original.tagName==='VIDEO')original.preload='auto';
      featured.replaceChildren(original);openingPreview=null;
      if(original.tagName==='VIDEO'&&!original.videoWidth){
        sizeOpeningPreview(original,info);
        original.addEventListener('loadedmetadata',()=>{
          original.style.removeProperty('width');original.style.removeProperty('height');
        },{once:true});
      }
      updateVideos();preloadNeighbors(p,slide);
      if(lastPointer)positionCursor(lastPointer);
    };
    if(original.tagName==='VIDEO'){install();return;}
    original.decode().then(install).catch(()=>{
      if(stillCurrent()){openingPreview=null;preloadNeighbors(p,slide);}
    });
  }
  function finishProjectMotion(){
    const m=projectMotion;if(!m)return;
    projectMotion=null;
    for(const animation of m.animations)animation.cancel();
    m.layer.remove();m.backdrop.remove();m.card?.classList.remove('is-project-moving');
    lightbox.classList.remove('is-project-transition','is-project-preparing-close');
    if(m.closing)m.complete();
    else{
      loadOpeningOriginal();
      if(lastPointer)positionCursor(lastPointer);
    }
  }
  function cancelClosingMotion(){
    if(!projectMotion?.closing)return;
    const m=projectMotion;
    m.closing=false;closePending=false;
    if(openingPreview)openingPreview.loading=false;
    finishProjectMotion();
  }
  function animateProjectMotion(from,to,card,closing,complete){
    if(motion.matches||!lightbox.animate||!from?.image||!usableRect(from.rect)||!usableRect(to?.rect))return false;
    const layer=document.createElement('div'),backdrop=document.createElement('div');
    const plane=document.createElement('div'),tilt=document.createElement('div'),clip=document.createElement('div');
    layer.className='project-motion';layer.setAttribute('aria-hidden','true');
    backdrop.className='project-motion-backdrop';
    plane.className='project-motion-plane';tilt.className='project-motion-tilt';clip.className='project-motion-clip';
    plane.append(tilt);tilt.append(clip);clip.append(from.image);layer.append(plane);
    // Keep the existing gallery UI above the dimming surface, not the reverse.
    const background=getComputedStyle(lightbox).backgroundColor;
    backdrop.style.backgroundColor=background;
    const base=from.rect.width*from.rect.height>=to.rect.width*to.rect.height?from:to;
    const w=base.rect.width,h=base.rect.height;
    Object.assign(plane.style,{width:w+'px',height:h+'px',borderRadius:base.radius});
    const m={layer,backdrop,card,closing,complete,animations:[],started:false};
    projectMotion=m;
    lightbox.classList.remove('has-pointer');
    lightbox.classList.add('is-project-transition');
    if(closing)lightbox.classList.add('is-project-preparing-close');
    layer.style.visibility='hidden';
    lightbox.prepend(backdrop);lightbox.append(layer);
    const stage=(el,frames,options={})=>{
      const animation=el.animate(frames,{duration:PROJECT_DURATION,easing:PROJECT_EASING,fill:'both',...options});
      animation.pause();animation.currentTime=0;
      m.animations.push(animation);return animation;
    };
    const position=s=>({transform:`translate3d(${s.rect.left}px,${s.rect.top}px,0) scale(${s.rect.width/w},${s.rect.height/h})`});
    const path=stage(plane,[position(from),position(to)]);
    if(from.tilt!=='none'||to.tilt!=='none')stage(tilt,[{transform:from.tilt},{transform:to.tilt}]);
    stage(backdrop,[{opacity:closing?1:0},{opacity:closing?0:1}]);
    const chrome=lightbox.querySelector('figcaption');
    for(const el of [prevPreview,nextPreview,chrome,closeControl,lightbox.querySelector('.gallery-controls')]){
      const opacity=getComputedStyle(el).opacity;
      stage(el,closing?[{opacity},{opacity:0,offset:.65},{opacity:0}]:
        [{opacity:0},{opacity:0,offset:.25},{opacity}]);
    }
    if(from.image.style.transform&&from.image.style.transform!=='none'){
      stage(from.image,[{transform:from.image.style.transform},{transform:'none'}]);
    }
    // Only install destination textures before the synchronized start.
    // An undecoded thumbnail must never cause the motion itself to be skipped.
    function addTarget(image){
      if(!image||m.started||projectMotion!==m)return;
      const identical=from.image.tagName==='IMG'&&image.tagName==='IMG'&&
        from.image.src===image.src&&from.image.style.filter===image.style.filter;
      if(identical)return;
      clip.append(image);
      stage(image,[{opacity:0},{opacity:0,offset:.18},{opacity:1}]);
    }
    if(to.image)addTarget(to.image);
    else if(!closing){
      const preview=featured.firstElementChild;
      preview?.decode?.().then(()=>addTarget(snapshotMedia(preview))).catch(()=>{});
    }
    // A fixed initial frame is committed before the shared compositor clock
    // starts. Heavy full-resolution loading is held until after the flight.
    const ready=from.image.tagName==='IMG'?from.image.decode().catch(()=>{}):Promise.resolve();
    ready.then(()=>{
      if(projectMotion!==m)return;
      // Keep the original artwork visible until the moving texture exists.
      layer.style.visibility='visible';card?.classList.add('is-project-moving');
      lightbox.classList.remove('is-project-preparing-close');
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        if(projectMotion!==m)return;
        m.started=true;const start=document.timeline.currentTime;
        for(const animation of m.animations){animation.play();if(start!==null)animation.startTime=start;}
      }));
    });
    path.finished.then(async()=>{
      if(projectMotion!==m)return;
      // On a cold cache hold the last frame, never reveal an empty image.
      if(!closing){
        const preview=featured.firstElementChild;
        if(preview?.tagName==='IMG'&&!preview.naturalWidth){
          await Promise.race([preview.decode().catch(()=>{}),new Promise(resolve=>setTimeout(resolve,1200))]);
          if(projectMotion!==m)return;
          if(!preview.naturalWidth&&from.image.tagName==='IMG'){
            preview.style.backgroundImage='url("'+from.image.src+'")';
            preview.style.backgroundSize='cover';
            preview.style.backgroundPosition='center';
            preview.addEventListener('load',()=>preview.style.removeProperty('background-image'),{once:true});
          }
        }
      }
      finishProjectMotion();
    },()=>{});
    return true;
  }
  function openProject(id,button,writeHistory,openedByPointer=false){
    const p=byId.get(id);if(!p)return;
    if(projectMotion?.closing)cancelClosingMotion();else finishProjectMotion();
    clearGalleryAnimation();window.getSelection()?.removeAllRanges();
    const fresh=!activeProject;
    const origin=fresh&&button&&!motion.matches?cardState(button,true):null;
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
    openingPreview=null;
    if(origin?.image&&lightbox.animate){
      // Use the small thumbnail during motion; dimensions are independent
      // of its download state, so even the first uncached click animates.
      const prepared=prepareOpening(p);
      renderGallery(prepared,false);
      sizeOpeningPreview(prepared.media,p.media[0]);
      openingPreview={p,preview:prepared.media,loading:false};
      if(!animateProjectMotion(origin,galleryState(),button,false,null))loadOpeningOriginal();
    }else renderGallery();
    lightbox.focus({preventScroll:true});
  }
  function closeProject(writeHistory=true){
    if(!activeProject||projectMotion?.closing||(writeHistory&&closePending))return;
    closePending=true;finishProjectMotion();clearGalleryAnimation();
    if(writeHistory&&history.state?.portfolioProject){closePending=true;history.back();return;}
    closePending=true;downAction=null;lastPointer=null;
    if(writeHistory&&location.hash)history.replaceState(null,'',location.pathname+location.search);
    const destination=cardState(opener);
    if(animateProjectMotion(galleryState(),destination,opener,true,completeClose))return;
    completeClose();
  }
  function completeClose(){
    closePending=false;openingPreview=null;
    const video=featured.querySelector('video');if(video)video.pause();
    activeProject=null;neighborPreloads.clear();lightbox.hidden=true;lightbox.classList.remove('has-pointer');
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
  // Each frame follows its own slot. All slots interpolate together, with the
  // same easing and ordered edges: no cross-fade, empty flash, or overlap.
  function animateCarouselCard(el,from,to){
    const base=from.w>=to.w?from:to;
    const w=base.w,h=base.h;
    // Avoid animating border-radius (which can force a paint each frame).
    // With a fixed radius on the texture, the rounded corners scale with it.
    Object.assign(el.style,{width:w+'px',height:h+'px',borderRadius:base.radius+'px'});
    carouselLayer.append(el);
    const key=slot=>{
      const sx=slot.w/w,sy=slot.h/h;
      return {
        transform:`translate3d(${slot.x}px,${slot.y}px,0) scale(${sx},${sy})`,
        filter:`blur(${slot.blur/Math.max(sx,.01)}px)`,
        opacity:slot.opacity
      };
    };
    const a=key(from),b=key(to);
    // The outer previews never change blur. Leave it static rather than
    // asking the renderer to animate four filters simultaneously.
    if(a.filter===b.filter){el.style.filter=a.filter;delete a.filter;delete b.filter;}
    const animation=el.animate([a,b],{duration:GALLERY_DURATION,easing:GALLERY_EASING,fill:'both'});
    animation.pause();animation.currentTime=0;
    return animation;
  }
  async function change(delta){
    if(!activeProject||closePending||activeProject.media.length<2)return;
    openingPreview=null;
    if(projectMotion)finishProjectMotion();
    if(transitioning){queuedDirection=delta;return;}
    const p=activeProject,nextSlide=(slide+delta+p.media.length)%p.media.length;
    if(motion.matches||!gallery.animate){slide=nextSlide;renderGallery();return;}
    transitioning=true;
    const revision=++galleryRevision,prepared=prepareSlide(p,nextSlide);
    // Two incoming motion elements are decoded separately; the real gallery
    // is ready before movement begins and remains ready at its final position.
    const movingMain=prepared.media.cloneNode(true);
    const movingOuter=(delta>0?prepared.next:prepared.previous).cloneNode(true);
    const incoming=[prepared.media,prepared.previous,prepared.next,movingMain,movingOuter];
    await Promise.all(incoming.filter(el=>el?.tagName==='IMG').map(el=>el.decode().catch(()=>{})));
    if(revision!==galleryRevision||activeProject!==p)return;
    if(motion.matches){slide=nextSlide;renderGallery(prepared);transitioning=false;queuedDirection=0;return;}
    const from=gallerySlots();
    slide=nextSlide;
    renderGallery(prepared,false);
    const to=gallerySlots();
    const usable=slots=>slots.every(slot=>slot&&slot.w>0&&slot.h>0&&slot.el.tagName==='IMG');
    if(!usable(from)||!usable(to)||incoming.some(el=>el.tagName==='IMG'&&!el.naturalWidth)){
      const queued=queuedDirection;clearGalleryAnimation();preloadNeighbors(p,slide);if(queued)change(queued);return;
    }
    const offLeft=slot=>({...slot,x:-slot.w-24});
    const offRight=slot=>({...slot,x:innerWidth+24});
    const moves=delta>0?[
      [from[0].el,from[0],offLeft(from[0])],
      [from[1].el,from[1],to[0]],
      [movingMain,from[2],to[1]],
      [movingOuter,offRight(to[2]),to[2]]
    ]:[
      [movingOuter,offLeft(to[0]),to[0]],
      [movingMain,from[0],to[1]],
      [from[1].el,from[1],to[2]],
      [from[2].el,from[2],offRight(from[2])]
    ];
    carouselLayer=document.createElement('div');
    carouselLayer.className='carousel-motion';carouselLayer.setAttribute('aria-hidden','true');
    gallery.classList.add('is-sliding');
    lightbox.append(carouselLayer);
    galleryAnimations=moves.map(([el,a,b])=>animateCarouselCard(el,a,b));
    // Let the browser prepare all four animation textures before starting.
    // A shared timeline prevents the cards getting out of step.
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    if(revision!==galleryRevision||activeProject!==p)return;
    const start=document.timeline.currentTime;
    for(const animation of galleryAnimations){animation.play();if(start!==null)animation.startTime=start;}
    await Promise.allSettled(galleryAnimations.map(a=>a.finished));
    if(revision!==galleryRevision||activeProject!==p)return;
    const queued=queuedDirection;clearGalleryAnimation();
    if(lastPointer)positionCursor(lastPointer);
    if(queued)change(queued);else preloadNeighbors(p,slide);
  }
  window.addEventListener('resize',()=>{
    if(openingPreview?.preview.isConnected)sizeOpeningPreview(openingPreview.preview,openingPreview.p.media[0]);
    if(projectMotion)finishProjectMotion();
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
    if(!activeProject||closePending||projectMotion)return 'none';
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
    if(!activeProject||projectMotion||e.pointerType==='touch'||!finePointer.matches||document.elementFromPoint(x,y)?.closest('button')){
      lightbox.classList.remove('has-pointer');return;
    }
    const action=galleryAction(x,y,true);
    if(action==='none'||action==='center'){lightbox.classList.remove('has-pointer');return;}
    pointer.classList.toggle('is-left',action==='left');
    pointer.classList.toggle('is-close',action==='close');
    lightbox.classList.add('has-pointer');
    const radius=pointer.offsetWidth/2||26;
    pointer.style.left=Math.max(radius,Math.min(innerWidth-radius,x))+'px';
    pointer.style.top=Math.max(radius,Math.min(innerHeight-radius,y))+'px';
  }
  lightbox.addEventListener('pointermove',e=>{lastPointer=e;positionCursor(e);});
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
  function fromHash(){const id=location.hash.slice(1);if(byId.has(id)){if(projectMotion?.closing)cancelClosingMotion();if(activeProject?.id!==id)openProject(id,null,false);}else if(activeProject)closeProject(false);}
  window.addEventListener('popstate',fromHash);
  window.addEventListener('hashchange',fromHash);
  document.addEventListener('visibilitychange',updateVideos);
  motion.addEventListener('change',()=>{if(motion.matches)finishProjectMotion();updateVideos();});
  render();fromHash();scrollFilters.reset();
})();

