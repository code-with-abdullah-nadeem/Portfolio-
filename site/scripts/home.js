// Home page: hero sky, opening film, reel, storyboard and the process section.
/* global gsap, ScrollTrigger, ScrambleTextPlugin, Lenis, KV */
import { R, TAU, back, clamp, dot, lerp, mix, p2, rng, smooth } from './helpers.js';
import { SCENES } from './scenes.js';

const $=(s,r)=>(r||document).querySelector(s), $$=(s,r)=>Array.from((r||document).querySelectorAll(s));
const root=document.documentElement;
const fail=e=>{ root.classList.add('no-anim'); console.error(e); };
if(typeof gsap==='undefined'||typeof ScrollTrigger==='undefined'){ fail('gsap missing'); throw new Error('gsap missing'); }

const isTouch=matchMedia('(hover:none),(pointer:coarse)').matches;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const SCRUB=isTouch?.5:true;

gsap.registerPlugin(ScrollTrigger);
if(typeof ScrambleTextPlugin!=='undefined') gsap.registerPlugin(ScrambleTextPlugin);
ScrollTrigger.config({ignoreMobileResize:true});

/* ---------- text splitting ---------- */
function splitChars(el){ const txt=el.textContent; el.textContent=''; const out=[]; for(const ch of txt){ const s=document.createElement('span'); s.className='ch'; s.setAttribute('aria-hidden','true'); s.textContent=ch===' '?' ':ch; el.appendChild(s); out.push(s);} return out; }
function splitWords(el){ const out=[], frag=document.createDocumentFragment(); el.textContent.trim().split(/\s+/).forEach((w,i)=>{ if(i) frag.appendChild(document.createTextNode(' ')); const s=document.createElement('span'); s.className='w'; s.textContent=w; frag.appendChild(s); out.push(s); }); el.textContent=''; el.appendChild(frag); return out; }

/* ---------- sky (hero) ---------- */
const hero=$('.hero'), slot=$('#slot');
const slotRect=()=>{ let el=slot,x=0,y=0; while(el&&el!==hero){ x+=el.offsetLeft; y+=el.offsetTop; el=el.offsetParent; } return {x,y,w:slot.offsetWidth,h:slot.offsetHeight}; };
const SKYKEYS=[[0,'#0f43d9','#2f7dff','#a9d4ff'],[.5,'#0a2fc0','#1557ff','#5fa6ff'],[.75,'#030b3d','#0a2a9e','#1e62ff'],[1,'#000000','#00030f','#020a2e']];
function skyCols(alt){ let i=0; while(i<SKYKEYS.length-2&&alt>SKYKEYS[i+1][0]) i++; const a=SKYKEYS[i],b=SKYKEYS[i+1],t=clamp((alt-a[0])/(b[0]-a[0])); return [mix(a[1],b[1],t),mix(a[2],b[2],t),mix(a[3],b[3],t)]; }
function cloudSprite(wd,ht,seed){
  const cv=document.createElement('canvas'); cv.width=wd; cv.height=ht; const c=cv.getContext('2d'), rnd=rng(seed), blobs=[];
  const base=ht*.86, cols=6+Math.floor(rnd()*4);
  for(let i=0;i<cols;i++){ const uu=i/(cols-1), cx=wd*(.2+.6*uu), tall=ht*.6*Math.pow(Math.sin(Math.PI*(.12+.76*uu)),1.4)*(.5+.5*rnd()), n=2+Math.round(tall/(ht*.11));
    for(let j=0;j<n;j++){ const v=j/Math.max(1,n-1), r=wd*(.07+.04*rnd())*(1-.42*v); blobs.push([cx+(rnd()-.5)*wd*.06,base-r*.7-tall*v,r]); } }
  c.fillStyle='#8fb4ff'; blobs.forEach(b=>{c.beginPath();c.arc(b[0],b[1],b[2],0,TAU);c.fill()});
  c.fillStyle='#ffffff'; blobs.forEach(b=>{c.beginPath();c.arc(b[0]+b[2]*.12,b[1]-b[2]*.2,b[2]*.87,0,TAU);c.fill()});
  c.globalCompositeOperation='source-atop'; const g=c.createLinearGradient(0,ht*.5,0,base); g.addColorStop(0,'rgba(120,165,255,0)'); g.addColorStop(1,'rgba(120,165,255,.8)'); c.fillStyle=g; c.fillRect(0,0,wd,ht);
  c.globalCompositeOperation='destination-out'; c.fillStyle='#000'; c.fillRect(0,base,wd,ht);
  c.globalCompositeOperation='source-over';
  return cv;
}
const sky={cv:$('#skyCv'),ctx:null,w:0,h:0,alt:0,clouds:[],stars:[],visible:true,dirty:true};
function skyBuild(){
  if(GLS) return;
  const dpr=Math.min(window.devicePixelRatio||1,1.5), w=Math.round(hero.clientWidth*dpr), h=Math.round(hero.clientHeight*dpr);
  if(w===sky.w&&h===sky.h) return;
  sky.cv.width=sky.w=w; sky.cv.height=sky.h=h; sky.ctx=sky.cv.getContext('2d');
  const rnd=rng(11), u=Math.min(w,h), clouds=[];
  const add=(n,d0,d1,y0,y1,s0,s1,q)=>{ for(let i=0;i<n;i++){ const depth=lerp(d0,d1,rnd()), cw=u*lerp(s0,s1,rnd()), ch=cw*lerp(.5,.68,rnd()); clouds.push({depth,q,x:(i+rnd()*.7)/n,wy:lerp(y0,y1,(i+rnd())/n),dw:cw,dh:ch,spr:cloudSprite(Math.max(32,Math.round(cw*q)),Math.max(24,Math.round(ch*q)),Math.floor(rnd()*1e6)),speed:lerp(.004,.011,rnd())*depth}); } };
  add(5,.3,.45,.26,.56,.6,1,.8);
  add(5,.85,1,-.4,.62,.75,1.15,.6);
  add(4,1.3,1.6,-1.15,.75,1.1,1.7,.4);
  { const r=slotRect(), cw=u*.62, ch=cw*.6; clouds.push({depth:.55,q:.6,pin:(r.x+r.w/2)*dpr-cw*.5,wy:((r.y+r.h/2)*dpr+ch*.3)/h,dw:cw,dh:ch,spr:cloudSprite(Math.round(cw*.6),Math.round(ch*.6),4242),speed:.003}); }
  clouds.sort((a,b)=>a.depth-b.depth); sky.clouds=clouds;
  sky.stars=[]; for(let i=0;i<150;i++) sky.stars.push([rnd(),rnd(),rnd()]);
  sky.dirty=true;
}
function skyDraw(t){
  const c=sky.ctx,w=sky.w,h=sky.h,alt=sky.alt,u=Math.min(w,h);
  const cols=skyCols(alt), g=c.createLinearGradient(0,0,0,h); g.addColorStop(0,cols[0]); g.addColorStop(.58,cols[1]); g.addColorStop(1,cols[2]); c.fillStyle=g; c.fillRect(0,0,w,h);
  const sa=smooth(.6,.95,alt);
  if(sa>0){ c.fillStyle='#fff'; const f=Math.floor(t*6); for(const s of sky.stars){ c.globalAlpha=sa*(.3+.7*R(s[2]*99+f*.37+s[0]*13)); const r=u*(.0014+s[2]*.0022); c.fillRect(s[0]*w,s[1]*h*.92,r*2,r*2); } c.globalAlpha=1; }
  const sun=1-smooth(.12,.42,alt);
  if(sun>0){ const sx=w*.82, sy=h*.14+alt*h*.3, rad=u*.5, gr=c.createRadialGradient(sx,sy,0,sx,sy,rad); gr.addColorStop(0,'rgba(255,255,255,'+(.98*sun)+')'); gr.addColorStop(.1,'rgba(255,255,255,'+(.6*sun)+')'); gr.addColorStop(.4,'rgba(255,255,255,'+(.14*sun)+')'); gr.addColorStop(1,'rgba(255,255,255,0)'); c.fillStyle=gr; c.fillRect(sx-rad,sy-rad,rad*2,rad*2); }
  for(const cl of sky.clouds){ const span=w+cl.dw, x=cl.pin!=null?cl.pin+(t-40)*cl.speed*u:((cl.x*span+t*cl.speed*u)%span)-cl.dw, y=cl.wy*h+alt*3*cl.depth*h-cl.dh/2; if(y>h||y+cl.dh<0) continue; c.drawImage(cl.spr,x,y,cl.dw,cl.dh); }
  const gy=alt*4.5*h;
  if(gy<h*.5){ c.save(); c.translate(0,gy); c.fillStyle='#000'; c.strokeStyle='#000'; c.lineWidth=Math.max(1.5,u*.004);
    const py=h*.64, xs=[w*.1,w*.6,w*1.1];
    xs.forEach((x,i)=>{ const top=py+i*h*.025; c.fillRect(x,top,u*.012,h); c.fillRect(x-u*.05,top+u*.03,u*.112,u*.008); c.fillRect(x-u*.035,top+u*.07,u*.082,u*.008);
      if(i<xs.length-1){ const nx=xs[i+1], nt=py+(i+1)*h*.025; [[-.05,.03,.17],[.06,.03,.2],[-.035,.07,.23]].forEach(o=>{ c.beginPath(); c.moveTo(x+u*o[0],top+u*o[1]); c.quadraticCurveTo((x+nx)/2,top+u*o[2],nx+u*o[0],nt+u*o[1]); c.stroke(); }); } });
    let rx=0,k=0; c.beginPath(); while(rx<w){ const rh=h*(.05+R(k*3.3)*.07), rw=u*(.12+R(k*7.1)*.18); c.rect(rx,h-rh,rw+1,rh); rx+=rw; k++; } c.fill(); c.restore(); }
  const lk=smooth(.78,1,alt);
  if(lk>0){ const Rr=Math.max(w,h)*1.5, cy=h+Rr-h*.17*lk, gl=c.createRadialGradient(w/2,cy,Rr*.99,w/2,cy,Rr*1.07); gl.addColorStop(0,'rgba(120,180,255,'+(.95*lk)+')'); gl.addColorStop(.2,'rgba(21,87,255,'+(.5*lk)+')'); gl.addColorStop(1,'rgba(21,87,255,0)'); c.fillStyle=gl; c.fillRect(0,h*.4,w,h*.6); c.fillStyle='#01040f'; c.beginPath(); c.arc(w/2,cy,Rr,0,TAU); c.fill(); }
}
/* ---------- WebGL sky: cel-shaded cumulus in a fragment shader ---------- */
const FRAG=`
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes; uniform float uT,uAlt,uSun,uStars,uLimb,uDark; uniform vec3 uTop,uMid,uBot;
float hash(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*noise(p); p=p*2.02+vec2(13.7,7.3); a*=.5; } return s; }
float dens(vec2 p,float wy,float cover,float fall,float tw){ float n=fbm(p)+.2*(1.-abs(2.*noise(p*3.1+1.7)-1.))+.15*(1.-abs(2.*noise(p*6.9+5.3)-1.)); return (n-cover-wy*fall+tw)*smoothstep(0.,.035,wy); }
vec4 layer(vec2 q,float asp,float sc,float par,float spd,float base,float cover,float fall,float tws,float seed){
  float wy=q.y-base+uAlt*par; if(wy<0.||wy>1.4) return vec4(0.);
  float tx=(q.x-asp*.62)/(.30*max(asp,.7)), tx2=(q.x-asp*.1)/(.22*max(asp,.7));
  float tw=tws*(exp(-tx*tx)*(1.-smoothstep(.15,.95,wy))+.55*exp(-tx2*tx2)*(1.-smoothstep(.1,.6,wy)));
  float fq=sc*mix(1.75,1.,smoothstep(.5,1.2,asp));
  vec2 p=vec2(q.x*fq+uT*spd+seed,wy*fq*.8+seed*.37);
  float d=dens(p,wy,cover,fall,tw); float a=smoothstep(0.,.03,d); if(a<=0.) return vec4(0.);
  vec2 l=vec2(.10,.12); float d2=dens(p+l,wy+l.y/(fq*.8),cover,fall,tw);
  float lit=clamp((d-d2)*3.4+.7,0.,1.);
  vec3 s2=vec3(.47,.62,.96),s1=vec3(.76,.85,1.);
  vec3 c=mix(s2,s1,smoothstep(.28,.33,lit)); c=mix(c,vec3(1.),smoothstep(.52,.57,lit));
  c=mix(c,s1,(1.-smoothstep(0.,.3,wy))*.45); c=mix(c,s2,(1.-smoothstep(0.,.07,wy))*.6);
  return vec4(c,a);
}
void main(){
  vec2 uv=gl_FragCoord.xy/uRes; float asp=uRes.x/uRes.y; vec2 q=vec2(uv.x*asp,uv.y);
  vec3 col=mix(uBot,uMid,smoothstep(0.,.42,uv.y)); col=mix(col,uTop,smoothstep(.42,1.,uv.y));
  if(uStars>0.){ vec2 g=floor(gl_FragCoord.xy/3.); float h=hash(g); col+=vec3(step(.9972,h))*(.55+.45*sin(uT*3.+h*40.))*uStars; }
  vec2 sp=vec2(asp*.82,.86-uAlt*.3),dv=q-sp; float dist=length(dv),ang=atan(dv.y,dv.x);
  float rays=pow(.5+.5*sin(ang*9.+uT*.25),3.)*.5+pow(.5+.5*sin(ang*23.-uT*.4),5.)*.5;
  col+=vec3(1.,.98,.92)*(exp(-dist*3.2)*.85+exp(-dist*15.)*1.3+rays*exp(-dist*2.1)*.2)*uSun;
  vec4 c1=layer(q,asp,2.4,.9,.006,.02,.64,1.0,.95,3.);   col=mix(col,mix(c1.rgb,uBot,.22),c1.a);
  vec4 c2=layer(q,asp,1.5,1.6,.012,-.04,.66,1.5,0.,11.); col=mix(col,c2.rgb,c2.a);
  vec4 c3=layer(q,asp,.95,2.6,.022,-.2,.72,1.3,0.,27.); col=mix(col,c3.rgb,c3.a);
  col=mix(col,col*uTop*1.5+uTop*.25,uDark);
  if(uLimb>0.){ float R=1.5*max(asp,1.); vec2 pc=vec2(asp*.5,-R+.17*uLimb); float dl=length(q-pc); col+=vec3(.35,.6,1.)*exp(-max(dl-R,0.)*26.)*uLimb*.9; col=mix(col,vec3(.004,.016,.06),step(dl,R)); }
  gl_FragColor=vec4(col,1.);
}`;
function glInit(){
  try{
    const cv=$('#glCv'), gl=cv.getContext('webgl',{antialias:false,alpha:false,powerPreference:'high-performance'})||cv.getContext('experimental-webgl');
    if(!gl) return null;
    const sh=(type,src)=>{ const o=gl.createShader(type); gl.shaderSource(o,src); gl.compileShader(o); if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const pr=gl.createProgram(); gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}')); gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FRAG)); gl.linkProgram(pr);
    if(!gl.getProgramParameter(pr,gl.LINK_STATUS)) throw new Error('link failed');
    gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const loc=gl.getAttribLocation(pr,'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
    const UL={}; ['uRes','uT','uAlt','uSun','uStars','uLimb','uDark','uTop','uMid','uBot'].forEach(n=>UL[n]=gl.getUniformLocation(pr,n));
    const st={lost:false}; cv.addEventListener('webglcontextlost',e=>{ e.preventDefault(); st.lost=true; });
    const rgb=c=>{ const v=c.match(/\d+/g); return [v[0]/255,v[1]/255,v[2]/255]; };
    return { st, resize(w,h){ cv.width=w; cv.height=h; gl.viewport(0,0,w,h); },
      draw(t,alt){ const c=skyCols(alt); gl.uniform2f(UL.uRes,cv.width,cv.height); gl.uniform1f(UL.uT,t+40); gl.uniform1f(UL.uAlt,alt); gl.uniform1f(UL.uSun,1-smooth(.12,.42,alt)); gl.uniform1f(UL.uStars,smooth(.6,.95,alt)); gl.uniform1f(UL.uLimb,smooth(.78,1,alt)); gl.uniform1f(UL.uDark,smooth(.5,.8,alt)); gl.uniform3fv(UL.uTop,rgb(c[0])); gl.uniform3fv(UL.uMid,rgb(c[1])); gl.uniform3fv(UL.uBot,rgb(c[2])); gl.drawArrays(gl.TRIANGLES,0,3); } };
  }catch(e){ console.warn('WebGL sky unavailable, drawing in 2D',e); return null; }
}
let GLS=null, glScale=1, perfN=0, perfT=0;
/* the key visual: Niko and Twos on the roof, drawn on twos over the sky */
const kv={rise:0,par:[0,0],tpar:[0,0],ctx:null,w:0,h:0,dpr:1,last:''};
function sizeLayers(){
  const cw=hero.clientWidth, ch=hero.clientHeight, dpr=Math.min(window.devicePixelRatio||1,2);
  if(GLS){ const q=Math.min(dpr*(isTouch?.5:.6),Math.sqrt(900000/(cw*ch)))*glScale; GLS.resize(Math.max(2,Math.round(cw*q)),Math.max(2,Math.round(ch*q))); $('#skyCv').style.display='none'; } else $('#glCv').style.display='none';
  const k=$('#kvCv'); kv.w=cw; kv.h=ch; kv.dpr=dpr; k.width=Math.round(cw*dpr); k.height=Math.round(ch*dpr); kv.ctx=k.getContext('2d'); kv.last=''; sky.dirty=true;
}
let skyClock=0, skyT=0, lastAlt=-1, lastGL=-1;
function kvTick(){
  if(!kv.ctx||typeof KV==='undefined') return;
  kv.par[0]+=(kv.tpar[0]-kv.par[0])*.08; kv.par[1]+=(kv.tpar[1]-kv.par[1])*.08;
  const tq=reduce?0:Math.floor(skyClock*12), key=tq+'|'+kv.rise.toFixed(4)+'|'+kv.par[0].toFixed(1)+'|'+kv.par[1].toFixed(1);
  if(key===kv.last) return; kv.last=key;
  const c=kv.ctx; c.setTransform(kv.dpr,0,0,kv.dpr,0,0); c.clearRect(0,0,kv.w,kv.h);
  if(kv.rise<1) KV.draw(c,kv.w,kv.h,tq/12+3,{rise:kv.rise*kv.h*1.25,par:kv.par,air:1-smooth(.3,.85,kv.rise)});
}
function skyTick(time,dt){
  if(!sky.visible) return;
  if(!reduce) skyClock+=Math.min(dt,100)/1000;
  const moved=Math.abs(sky.alt-lastAlt)>.0003||sky.dirty;
  if(GLS&&GLS.st.lost){ GLS=null; $('#glCv').style.display='none'; $('#skyCv').style.display=''; sky.w=0; skyBuild(); }
  if(GLS){ if(moved||time-lastGL>.032){ lastGL=time; GLS.draw(skyClock,sky.alt); }
    if(moved&&root.classList.contains('intro-done')){ perfN++; perfT+=dt; if(perfN>=40){ if(perfT/perfN>27&&glScale>.4){ glScale*=.72; sizeLayers(); } perfN=0; perfT=0; } } }
  else if(sky.ctx&&(moved||skyClock-skyT>.083)){ skyT=skyClock; skyDraw(skyT+40); }
  kvTick(); lastAlt=sky.alt; sky.dirty=false;
}

/* ---------- init ---------- */
function init(){
  let lenis=null;
  if(!reduce&&typeof Lenis!=='undefined'){
    lenis=new Lenis({lerp:.11,smoothWheel:true});
    lenis.on('scroll',ScrollTrigger.update);
    gsap.ticker.add(t=>lenis.raf(t*1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }
  window.scrollTo(0,0);

  /* staircase transitions between sections (K72) */
  const edges=[];
  if(!reduce) [['.looks','#000'],['.process','#f5f6fa'],['.crew','#f5f6fa'],['.cta','#1557ff'],['.foot','#000']].forEach(([sel,c])=>{ const sec=$(sel); if(!sec) return; const w=document.createElement('div'); w.className='edge-wrap'; w.setAttribute('aria-hidden','true'); w.innerHTML='<div class="edge">'+('<i style="background:'+c+'"></i>').repeat(5)+'</div>'; sec.parentNode.insertBefore(w,sec); edges.push(w); });
  $$('.cut-media').forEach(el=>el.dataset.cur='Pause'); $('#cmp').dataset.cur='Drag'; $('.sheetimg-scroll').dataset.cur='Drag';

  /* hero */
  const lineChars=$$('.hero-title .lni').map(splitChars);
  const words=splitWords($('#tag'));
  GLS=glInit(); sizeLayers(); skyBuild();
  if(!isTouch) window.addEventListener('pointermove',e=>{ kv.tpar[0]=(e.clientX/innerWidth-.5)*-40; kv.tpar[1]=(e.clientY/innerHeight-.5)*-22; },{passive:true});
  const skyEl=$('#sky');
  const clipFrom=()=>{ const r=slotRect(),W=hero.clientWidth,H=hero.clientHeight; return 'inset('+r.y+'px '+(W-r.x-r.w)+'px '+(H-r.y-r.h)+'px '+r.x+'px round '+(r.h/2)+'px)'; };
  const originPx=()=>{ const r=slotRect(); return (r.x+r.w/2)+'px '+(r.y+r.h/2)+'px'; };
  const s0=()=>{ const r=slotRect(),W=hero.clientWidth,H=hero.clientHeight,cx=r.x+r.w/2,cy=r.y+r.h/2; return Math.min(1,Math.max(.5,1.05*Math.max(r.w/2/cx,r.w/2/(W-cx),r.h/2/cy,r.h/2/(H-cy)))); };
  gsap.set(skyEl,{visibility:'visible'});
  const htl=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:hero,start:'top top',end:'+=420%',pin:true,scrub:SCRUB,invalidateOnRefresh:true}});
  htl.fromTo(skyEl,{clipPath:clipFrom},{clipPath:'inset(0px 0px 0px 0px round 0px)',ease:'power2.inOut',duration:2.2},0)
     .fromTo('#skyScene',{scale:s0,transformOrigin:originPx},{scale:1,transformOrigin:originPx,ease:'power2.inOut',duration:2.2},0)
     .to('.l1',{xPercent:-110,ease:'power2.in',duration:1.3},0)
     .to('.l2',{xPercent:110,ease:'power2.in',duration:1.3},0)
     .to('.l3 .lni',{xPercent:160,ease:'power2.in',duration:1.3},0)
     .to('.pu',{autoAlpha:0,duration:.6},0)
     .to(kv,{rise:1,duration:1.9,ease:'power2.in'},.9)
     .to(sky,{alt:.5,duration:2.1,ease:'power2.inOut'},.9)
     .to(sky,{alt:.72,duration:4.5},3)
     .to(sky,{alt:1,duration:2.5,ease:'power1.in'},7.5)
     .fromTo('.tagline',{autoAlpha:0,y:48},{autoAlpha:1,y:0,duration:.8,ease:'power2.out'},2.6)
     .fromTo(words,{opacity:.28},{opacity:1,duration:.5,ease:'power2.out',stagger:3.9/words.length},3.2)
     .to('.tagline',{autoAlpha:0,y:-64,duration:.9,ease:'power2.in'},7.7)
     .fromTo('.hero-end',{autoAlpha:0,y:40},{autoAlpha:1,y:0,duration:1,ease:'power2.out'},8.7);
  new IntersectionObserver(es=>{ sky.visible=es[0].isIntersecting; sky.dirty=true; }).observe(hero);
  gsap.ticker.add(skyTick);

  /* videos load on demand from /media */
  const vurl=id=>'/media/'+id+'.mp4';
  const onView=(el,fn,opts)=>new IntersectionObserver(es=>fn(es[es.length-1].isIntersecting),opts).observe(el);

  /* the opening film */
  (function(){
    const box=$('#player'), v=$('#opVideo'), seek=$('#opSeek'), bar=$('i',seek), tcEl=$('#opTc'), chips=$$('#opBeats .chip');
    let loaded=false, want=!reduce, inView=false;
    const vert=matchMedia('(max-width:760px) and (orientation:portrait)').matches;
    if(vert){ box.classList.add('vert'); v.poster=v.dataset.posterV; }
    const load=()=>{ if(!loaded){ loaded=true; v.src=vurl(vert?'op-v':'op'); } };
    const sync=()=>{ if(!loaded) return; if(want&&inView) v.play().catch(()=>{}); else v.pause(); };
    onView($('#film'),on=>{ if(on) load(); },{rootMargin:'100% 0px'});
    onView(box,on=>{ inView=on; if(on) load(); sync(); },{threshold:.35});
    const setPaused=()=>box.classList.toggle('paused',v.paused);
    v.addEventListener('play',setPaused); v.addEventListener('pause',setPaused);
    const setSound=on=>{ v.muted=!on; box.classList.toggle('sound',on); $('#opMute').setAttribute('aria-label',on?'Turn sound off':'Turn sound on'); };
    $('#opBig').addEventListener('click',()=>{ load(); setSound(true); v.currentTime=0; want=true; v.play().catch(()=>{}); });
    $('#opMute').addEventListener('click',()=>setSound(v.muted));
    $('#opPlay').addEventListener('click',()=>{ load(); want=v.paused; if(want) v.play().catch(()=>{}); else v.pause(); });
    $('#opFs').addEventListener('click',()=>{ load(); if(v.requestFullscreen) v.requestFullscreen().catch(()=>{}); else if(v.webkitEnterFullscreen) v.webkitEnterFullscreen(); });
    v.addEventListener('timeupdate',()=>{ const d=v.duration||19.17, t=v.currentTime, fr=Math.floor(t*30); bar.style.transform='scaleX('+(t/d).toFixed(4)+')'; tcEl.textContent='00:'+p2(Math.floor(fr/30))+':'+p2(fr%30); let k=-1; chips.forEach((c,i)=>{ if(t>=+c.dataset.t-.05) k=i; }); chips.forEach((c,i)=>c.classList.toggle('on',i===k)); });
    const seekTo=e=>{ const r=seek.getBoundingClientRect(); load(); v.currentTime=clamp((e.clientX-r.left)/r.width)*(v.duration||19.17); };
    seek.addEventListener('pointerdown',e=>{ seek.setPointerCapture(e.pointerId); seekTo(e); const up=()=>{ seek.removeEventListener('pointermove',seekTo); seek.removeEventListener('pointerup',up); seek.removeEventListener('pointercancel',up); }; seek.addEventListener('pointermove',seekTo); seek.addEventListener('pointerup',up); seek.addEventListener('pointercancel',up); });
    seek.addEventListener('keydown',e=>{ if(e.key==='ArrowLeft'||e.key==='ArrowRight'){ load(); v.currentTime=clamp(v.currentTime+(e.key==='ArrowLeft'?-1:1),0,(v.duration||19.17)-.1); } });
    chips.forEach(c=>c.addEventListener('click',()=>{ load(); v.currentTime=+c.dataset.t; want=true; v.play().catch(()=>{}); }));
    if(!reduce) gsap.fromTo(box,{scale:vert?.72:.6,rotation:-5,yPercent:6},{scale:1,rotation:0,yPercent:0,ease:'none',scrollTrigger:{trigger:box,start:'top 105%',end:vert?'top 16%':'top 24%',scrub:SCRUB}});
  })();

  /* work reel */
  const track=$('#track');
  const cuts=$$('.cut[data-scene]').map((el,i)=>{
    const media=$('.cut-media',el), cv=$('canvas',el), btn=$('.cut-play',el);
    const o={el,cv,ctx:cv.getContext('2d'),draw:SCENES[el.dataset.scene],loop:+el.dataset.loop||6,time:i*.4,visible:false,playing:!reduce,dirty:true,video:null,tcEl:$('.cut-tc',el),bar:$('.cut-bar i',el)};
    if(reduce) el.classList.add('paused');
    if(el.dataset.video){ const v=document.createElement('video'); v.src=el.dataset.video; v.muted=true; v.loop=true; v.playsInline=true; v.setAttribute('playsinline',''); v.preload='metadata'; media.insertBefore(v,cv); cv.style.display='none'; o.video=v; }
    media.addEventListener('click',()=>{ o.playing=!o.playing; el.classList.toggle('paused',!o.playing); btn.setAttribute('aria-label',o.playing?'Pause':'Play'); if(o.video){ if(o.playing&&o.visible) o.video.play().catch(()=>{}); else o.video.pause(); } });
    return o;
  });
  const sizeCuts=()=>{ const portrait=innerWidth<720; cuts.forEach(o=>{ const w=portrait?720:960, h=portrait?900:540; if(o.cv.width!==w||o.cv.height!==h){ o.cv.width=w; o.cv.height=h; } o.dirty=true; }); };
  sizeCuts();
  const cio=new IntersectionObserver(es=>es.forEach(e=>{ const o=cuts.find(c=>c.el===e.target); if(!o) return; o.visible=e.isIntersecting; o.dirty=true; if(o.video){ if(o.visible&&o.playing) o.video.play().catch(()=>{}); else o.video.pause(); } }),{rootMargin:'80px'});
  cuts.forEach(o=>cio.observe(o.el));
  let cutAcc=0;
  gsap.ticker.add((time,dt)=>{ cutAcc+=dt; if(cutAcc<83.3) return; const step=Math.min(cutAcc,250)/1000; cutAcc=0;
    for(const o of cuts){ if(!o.visible||o.video) continue; if(o.playing) o.time+=step; else if(!o.dirty) continue; o.dirty=false;
      const lt=o.time%o.loop; o.draw(o.ctx,o.cv.width,o.cv.height,lt,Math.floor(o.time*12));
      const fr=Math.floor(lt*24); o.tcEl.textContent='00:'+p2(Math.floor(fr/24))+':'+p2(fr%24); o.bar.style.transform='scaleX('+(lt/o.loop).toFixed(3)+')'; } });
  const dist=()=>Math.max(0,track.scrollWidth-window.innerWidth);
  gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:'.work',start:'top top',end:()=>'+='+dist(),pin:true,scrub:SCRUB,invalidateOnRefresh:true,anticipatePin:1}})
    .to(track,{x:()=>-dist()},0);

  /* marquee */
  const mqs=$$('.mq-track').map((el,i)=>{ el.innerHTML+=el.innerHTML; return {el,dir:i%2?1:-1,x:0,half:1}; });
  const mqMeasure=()=>mqs.forEach(m=>{ m.half=m.el.scrollWidth/2||1; });
  mqMeasure();
  let mqBoost=0, mqDir=1, mqLive=false;
  ScrollTrigger.create({trigger:'.mq',start:'top bottom',end:'bottom top',onToggle:s=>{mqLive=s.isActive},onUpdate:s=>{ mqBoost=Math.min(1.6,Math.abs(s.getVelocity())/1800); mqDir=s.direction||1; }});
  gsap.ticker.add((time,dt)=>{ if(!mqLive||reduce) return; mqBoost*=.93; const d=Math.min(dt,50); mqs.forEach(m=>{ m.x+=m.dir*mqDir*(.05+mqBoost)*d; if(m.x<=-m.half) m.x+=m.half; else if(m.x>0) m.x-=m.half; m.el.style.transform='translate3d('+m.x.toFixed(1)+'px,0,0) skewX('+(-m.dir*mqDir*mqBoost*7).toFixed(2)+'deg)'; }); });

  /* storyboard */
  $$('.sb-row').forEach(row=>{
    gsap.to($$('.d',row),{strokeDashoffset:0,ease:'none',stagger:.25,scrollTrigger:{trigger:row,start:'top 88%',end:'top 42%',scrub:SCRUB}});
    gsap.from($('.sb-act',row),{opacity:0,y:24,duration:.8,ease:'power4.out',scrollTrigger:{trigger:row,start:'top 82%',once:true}});
  });

  /* one cut, four looks */
  (function(){
    const cmp=$('#cmp'), a=$('.cmp-a',cmp), b=$('.cmp-b',cmp), handle=$('#cmpHandle'), tag=$('#cmpTag'), chips=$$('.looks .chip');
    let loaded=false, inView=false, x=50;
    const setX=v=>{ x=clamp(v,4,96); cmp.style.setProperty('--x',x+'%'); handle.setAttribute('aria-valuenow',Math.round(x)); };
    const play=()=>{ if(!loaded) return; if(inView&&!reduce){ a.play().catch(()=>{}); b.play().catch(()=>{}); } else { a.pause(); b.pause(); } };
    const load=()=>{ if(loaded) return; loaded=true; a.src=vurl('look-paper'); b.src=vurl('look-neon'); };
    onView(cmp,on=>{ inView=on; if(on) load(); play(); },{rootMargin:'30% 0px'});
    a.addEventListener('timeupdate',()=>{ if(b.readyState>1&&Math.abs(b.currentTime-a.currentTime)>.15) b.currentTime=a.currentTime; });
    chips.forEach(c=>c.addEventListener('click',()=>{ chips.forEach(o=>o.classList.toggle('on',o===c)); load(); b.src=vurl('look-'+c.dataset.look); b.currentTime=a.currentTime; tag.textContent=c.textContent; play(); if(x>70) setX(50); }));
    const move=e=>{ const r=cmp.getBoundingClientRect(); setX((e.clientX-r.left)/r.width*100); };
    cmp.addEventListener('pointerdown',e=>{ cmp.setPointerCapture(e.pointerId); move(e); const up=()=>{ cmp.removeEventListener('pointermove',move); cmp.removeEventListener('pointerup',up); cmp.removeEventListener('pointercancel',up); }; cmp.addEventListener('pointermove',move); cmp.addEventListener('pointerup',up); cmp.addEventListener('pointercancel',up); });
    handle.addEventListener('keydown',e=>{ if(e.key==='ArrowLeft') setX(x-4); else if(e.key==='ArrowRight') setX(x+4); });
    if(!reduce){ const o={v:94}; setX(94); gsap.to(o,{v:50,duration:1.6,ease:'power3.inOut',onUpdate:()=>setX(o.v),scrollTrigger:{trigger:cmp,start:'top 65%',once:true}}); }
  })();

  /* process */
  (function(){
    const sec=$('.process'), steps=$$('.step',sec), rows=$$('.ae-row',sec), tc=$('#aeTc'), rays=$('.e-rays',sec);
    for(let i=0;i<14;i++){ const a=i/14*TAU+R(i)*.2, r0=200+R(i*3)*40, r1=330+R(i*5)*130, l=document.createElementNS('http://www.w3.org/2000/svg','line'); l.setAttribute('x1',410+Math.cos(a)*r0); l.setAttribute('y1',262+Math.sin(a)*r0*.8); l.setAttribute('x2',410+Math.cos(a)*r1); l.setAttribute('y2',262+Math.sin(a)*r1*.8); rays.appendChild(l); }
    let cur=0;
    const setStep=i=>{ if(i===cur) return; cur=i; steps.forEach((s,k)=>s.classList.toggle('on',k===i)); rows.forEach(r=>r.classList.toggle('on',+r.dataset.i===i)); };
    const tl=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:sec,start:'top top',end:'+=420%',pin:true,scrub:SCRUB,anticipatePin:1,onUpdate(self){ const p=self.progress; setStep(Math.min(4,Math.floor(p*5))); const fr=Math.floor(p*120); tc.textContent='0:00:'+p2(Math.floor(fr/24))+':'+p2(fr%24); }}});
    tl.fromTo('#aePh',{xPercent:0},{xPercent:100,duration:5},0)
      .to($$('.e-board .d',sec),{strokeDashoffset:0,duration:.5,stagger:.09},.05)
      .to('.e-board',{opacity:.3,duration:.3},1)
      .to($$('.e-key',sec),{strokeDashoffset:0,duration:.42,stagger:.06},1.05)
      .to($$('.e-ghost .d',sec),{strokeDashoffset:0,duration:.26,stagger:.1},2.05)
      .to('.e-eye',{scaleY:.1,svgOrigin:'410 262',duration:.2,ease:'power2.in'},2.48)
      .to('.e-eye',{scaleY:1,svgOrigin:'410 262',duration:.22,ease:'power2.out'},2.68)
      .to('.e-ghost',{opacity:0,duration:.12},2.88)
      .to('.e-board',{opacity:0,duration:.2},3)
      .fromTo($$('.e-fill',sec),{opacity:0},{opacity:1,duration:.3,stagger:.1},3.05)
      .fromTo($$('.e-hl',sec),{scale:0,transformOrigin:'50% 50%'},{scale:1,duration:.3,stagger:.1,ease:'back.out(2.5)'},3.55)
      .to(sec,{backgroundColor:'#000',color:'#fff',duration:.3},4.02)
      .to($$('.e-ink',sec),{color:'#fff',duration:.3},4.02)
      .fromTo('.e-glow',{opacity:0},{opacity:1,duration:.4},4.08)
      .fromTo('.e-rays',{opacity:0,rotation:-18,svgOrigin:'410 262'},{opacity:.6,rotation:12,duration:.92},4.08)
      .fromTo($$('.e-spark',sec),{scale:0,transformOrigin:'50% 50%'},{scale:1,duration:.24,stagger:.09,ease:'back.out(3)'},4.3)
      .fromTo('.e-flare',{scaleX:0,opacity:0,transformOrigin:'50% 50%'},{scaleX:1,opacity:.95,duration:.4},4.36);
  })();

  /* cta + footer */
  gsap.fromTo('.cta-sun',{yPercent:55},{yPercent:0,ease:'none',scrollTrigger:{trigger:'.cta',start:'top 80%',end:'bottom bottom',scrub:SCRUB}});
  gsap.from(splitChars($('#footWord')),{yPercent:110,duration:1.1,ease:'power4.out',stagger:.06,scrollTrigger:{trigger:'.foot-word',start:'top 96%',once:true}});

  let sVel=0;
  /* nav: timecode, chapter, current link */
  const navTc=$('#navTc'), navCh=$('#navCh'), navProg=$('#navProg'), links=$$('.nav-links a, .menu nav a');
  $$('[data-ch]').forEach(sec=>ScrollTrigger.create({trigger:sec,start:'top 50%',end:'bottom 50%',onToggle:s=>{ if(!s.isActive) return; const name=sec.dataset.ch;
    if(typeof ScrambleTextPlugin!=='undefined'&&!reduce) gsap.to(navCh,{duration:.7,scrambleText:{text:name,chars:'アイウエオカキクケコサシスセソ',speed:.6}}); else navCh.textContent=name;
    links.forEach(a=>{ if(a.getAttribute('href')==='#'+sec.id) a.setAttribute('aria-current','true'); else a.removeAttribute('aria-current'); }); }}));
  ScrollTrigger.create({start:0,end:'max',onUpdate:s=>{ sVel=s.getVelocity(); const fr=Math.floor(s.progress*90*24); navTc.textContent=p2(Math.floor(fr/1440))+':'+p2(Math.floor(fr/24)%60)+':'+p2(fr%24); navProg.style.transform='scaleX('+s.progress.toFixed(4)+')'; }});

  /* headings rise word by word from behind a mask */
  const maskWords=el=>{ const label=el.textContent.trim(), ws=label.split(/\s+/); el.setAttribute('aria-label',label); el.textContent=''; return ws.map((w,i)=>{ if(i) el.appendChild(document.createTextNode(' ')); const mk=document.createElement('span'); mk.className='wm'; mk.setAttribute('aria-hidden','true'); const sp=document.createElement('span'); sp.textContent=w; mk.appendChild(sp); el.appendChild(mk); return sp; }); };
  if(!reduce) $$('.h2, .cta h2').forEach(h=>{ if(h.closest('.hero')) return; gsap.from(maskWords(h),{yPercent:118,duration:.9,ease:'power4.out',stagger:.06,scrollTrigger:{trigger:h,start:'top 92%',once:true}}); });
  edges.forEach(w=>gsap.to($$('i',w),{scaleY:1,ease:'none',stagger:.14,scrollTrigger:{trigger:w,start:'top bottom',end:'top 42%',scrub:true}}));

  /* scroll velocity leans the reel */
  let sSm=0, skewOn=false; const skewSet=gsap.quickSetter('.cut-media','skewX','deg');
  gsap.ticker.add(()=>{ sSm+=(sVel-sSm)*.12; sVel*=.86; const k=clamp(sSm/-340,-7,7); if(Math.abs(k)>.03||skewOn){ skewOn=Math.abs(k)>.03; skewSet(skewOn?k:0); } });

  /* the eye watches the pointer (or wanders on touch) */
  (function(){
    const sec=$('.process'), svg=$('.eye',sec), look=[$('.e-eye g[clip-path="url(#irisClip)"]',sec),$('.e-eye .e-key',sec)].concat($$('.e-hl',sec)).filter(Boolean);
    const eyeP={x:0,y:0}, put=()=>gsap.set(look,{x:eyeP.x,y:eyeP.y});
    const ex=gsap.quickTo(eyeP,'x',{duration:.6,ease:'power3.out',onUpdate:put}), ey=gsap.quickTo(eyeP,'y',{duration:.6,ease:'power3.out',onUpdate:put});
    if(!isTouch) sec.addEventListener('pointermove',e=>{ const r=svg.getBoundingClientRect(); ex(clamp((e.clientX-(r.left+r.width*.51))/r.width*70,-18,18)); ey(clamp((e.clientY-(r.top+r.height*.5))/r.height*44,-10,10)); },{passive:true});
    else if(!reduce){ let k=0; setInterval(()=>{ if(!ScrollTrigger.isInViewport(sec)) return; k++; ex(Math.sin(k*1.3)*13); ey(Math.cos(k*.9)*6); },900); }
  })();

  /* cursor, magnetic buttons, tilting cards: fine pointers only */
  if(!isTouch&&!reduce){
    root.classList.add('has-cur');
    const dot=$('#curDot'), ring=$('#curRing'), dx=gsap.quickSetter(dot,'x','px'), dy=gsap.quickSetter(dot,'y','px'), rx=gsap.quickTo(ring,'x',{duration:.35,ease:'power3.out'}), ry=gsap.quickTo(ring,'y',{duration:.35,ease:'power3.out'});
    let live=false; window.addEventListener('pointermove',e=>{ if(!live){ live=true; root.classList.add('cur-live'); } dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); },{passive:true});
    document.addEventListener('pointerover',e=>{ const t=e.target.closest&&e.target.closest('[data-cur],a,button,summary'); ring.classList.toggle('on',!!t); const l=t&&t.dataset.cur; ring.classList.toggle('lab',!!l); if(l) ring.dataset.l=l; });
    $$('.btn').forEach(b=>{ const qx=gsap.quickTo(b,'x',{duration:.5,ease:'power3.out'}), qy=gsap.quickTo(b,'y',{duration:.5,ease:'power3.out'}); b.addEventListener('pointermove',e=>{ const r=b.getBoundingClientRect(); qx((e.clientX-r.left-r.width/2)*.3); qy((e.clientY-r.top-r.height/2)*.4); }); b.addEventListener('pointerleave',()=>{ qx(0); qy(0); }); });
    $$('.cc').forEach(c=>{ c.addEventListener('pointermove',e=>{ const r=c.getBoundingClientRect(); gsap.to(c,{rotationY:((e.clientX-r.left)/r.width-.5)*10,rotationX:-((e.clientY-r.top)/r.height-.5)*10,transformPerspective:900,duration:.5,ease:'power3.out'}); }); c.addEventListener('pointerleave',()=>gsap.to(c,{rotationX:0,rotationY:0,duration:.9,ease:'elastic.out(1,.5)'})); });
  }

  ScrollTrigger.sort();

  /* menu + anchors */
  const menu=$('#menu'), toggle=$('#navToggle');
  const setMenu=open=>{ menu.classList.toggle('open',open); toggle.setAttribute('aria-expanded',open); toggle.setAttribute('aria-label',open?'Close menu':'Open menu'); if(lenis){ open?lenis.stop():lenis.start(); } else root.style.overflow=open?'hidden':''; };
  toggle.addEventListener('click',()=>setMenu(!menu.classList.contains('open')));
  document.addEventListener('keydown',e=>{ if(e.key==='Escape') setMenu(false); });
  $$('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{ const id=a.getAttribute('href'), tgt=id.length>1&&$(id); if(!tgt) return; e.preventDefault(); if(menu.classList.contains('open')) setMenu(false); if(lenis){ lenis.start(); lenis.scrollTo(tgt,{duration:1.6}); } else tgt.scrollIntoView({behavior:reduce?'auto':'smooth'}); }));

  /* line boil for doodles, 8 drawings a second */
  const boilT=$('#boilT'); let boilN=0, seed=2; const bio=new IntersectionObserver(es=>es.forEach(e=>{ boilN+=e.isIntersecting?1:-1; })); $$('.boil').forEach(el=>bio.observe(el)); boilN=0;
  if(!reduce) setInterval(()=>{ if(boilN>0&&!document.hidden){ seed=seed%9+1; boilT.setAttribute('seed',seed); } },125);

  /* resize */
  let rt; window.addEventListener('resize',()=>{ clearTimeout(rt); rt=setTimeout(()=>{ sizeLayers(); skyBuild(); sizeCuts(); mqMeasure(); },200); });

  /* intro */
  const done=()=>{ root.classList.add('intro-done'); if(lenis) lenis.start(); ScrollTrigger.refresh(); };
  if(reduce){ gsap.set('#loader',{display:'none'}); root.classList.add('intro-in'); gsap.set($$('.chart .d'),{strokeDashoffset:0}); done(); return; }
  const num=$('#loaderNum'), cnt={v:0};
  if(typeof ScrambleTextPlugin!=='undefined') gsap.to('#loaderJp',{duration:1.4,scrambleText:{text:'ロード中',chars:'アイウエオカキクケコサシスセソ',speed:.5}});
  gsap.timeline({defaults:{ease:'power4.out'}})
    .to(cnt,{v:100,duration:1.5,ease:'power2.inOut',onUpdate(){ num.textContent=String(Math.round(cnt.v)).padStart(3,'0'); }})
    .to('.loader-ui',{yPercent:-12,autoAlpha:0,duration:.4,ease:'power2.in'})
    .to('.stairs i',{yPercent:-101,duration:.75,stagger:.07,ease:'power4.inOut'},'-=.1')
    .set('#loader',{display:'none'})
    .add(()=>root.classList.add('intro-in'),'-=.55')
    .from(lineChars.flat(),{yPercent:120,duration:1,stagger:.028},'-=.6')
    .fromTo(skyEl,{scale:0,transformOrigin:originPx()},{scale:1,duration:.9,ease:'back.out(1.6)',clearProps:'transform'},'-=.75')
    .to($$('.chart .d'),{strokeDashoffset:0,duration:.9,stagger:.15,ease:'power2.out'},'-=.6')
    .add(done,'-=.3');
}
const start=()=>{ try{ init(); }catch(e){ fail(e); } };
const fontsReady=document.fonts&&document.fonts.ready?Promise.race([Promise.all([document.fonts.load('700 40px Manrope'),document.fonts.load('40px "Dela Gothic One"','ドンズバッポチアブドゥラ全力')]).then(()=>document.fonts.ready),new Promise(r=>setTimeout(r,1800))]):Promise.resolve();
fontsReady.then(start,start);
