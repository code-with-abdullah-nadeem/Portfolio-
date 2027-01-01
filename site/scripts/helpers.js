// Shared maths and canvas helpers for the home page and the project pages.
const TAU=Math.PI*2, YELLOW='#ffe14a', SKY='#1557ff', RED='#ff4530', PAPER='#f5f6fa';
const JPF='"Dela Gothic One","Hiragino Sans","Noto Sans JP","Yu Gothic",sans-serif';
const lerp=(a,b,t)=>a+(b-a)*t, clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const R=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const back=x=>{const c1=1.70158,c3=c1+1;return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2)};
const eio=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const p2=n=>String(n).padStart(2,'0');
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const mix=(a,b,t)=>{const A=hex(a),B=hex(b);return 'rgb('+Math.round(lerp(A[0],B[0],t))+','+Math.round(lerp(A[1],B[1],t))+','+Math.round(lerp(A[2],B[2],t))+')'};

// ---------- canvas ----------
function rr(c,x,y,w,h,r){ c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
function speedLines(c,cx,cy,inner,outer,n,f,color,thick){ c.fillStyle=color; for(let i=0;i<n;i++){ const a=(i/n)*TAU+(R(i*1.7+f*13.1)-.5)*.09, hw=(.003+R(i*3.3+f*7.7)*.011)*thick, r0=inner*(.75+R(i*5.1+f*3.3)*.6); c.beginPath(); c.moveTo(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0); c.lineTo(cx+Math.cos(a-hw)*outer,cy+Math.sin(a-hw)*outer); c.lineTo(cx+Math.cos(a+hw)*outer,cy+Math.sin(a+hw)*outer); c.fill(); } }
function halftone(c,x0,y0,x1,y1,step,fn,color){ c.fillStyle=color; for(let y=y0,row=0;y<y1;y+=step*.866,row++){ for(let x=x0+(row%2?step/2:0);x<x1;x+=step){ const r=fn(x,y)*step*.5; if(r>.4){ c.beginPath(); c.arc(x,y,r,0,TAU); c.fill(); } } } }
function kana(c,txt,x,y,size,rot,fill,stroke,sw){ c.save(); c.translate(x,y); c.rotate(rot); c.font=size+'px '+JPF; c.textAlign='center'; c.textBaseline='middle'; if(stroke){ c.lineJoin='round'; c.lineWidth=sw; c.strokeStyle=stroke; c.strokeText(txt,0,0); } c.fillStyle=fill; c.fillText(txt,0,0); c.restore(); }
function T(c,s,x,y,sz,col,wt,al){ c.font=(wt||800)+' '+sz+'px Manrope,sans-serif'; c.fillStyle=col; c.textAlign=al||'left'; c.textBaseline='middle'; c.fillText(s,x,y); }
function panel(c,x,y,w,h,r,fill,u,sh){ c.fillStyle=sh||'#000'; rr(c,x+u*.014,y+u*.014,w,h,r); c.fill(); c.fillStyle=fill; rr(c,x,y,w,h,r); c.fill(); c.strokeStyle='#000'; c.lineWidth=u*.008; rr(c,x,y,w,h,r); c.stroke(); }
function wrapT(c,s,x,y,maxW,lh,sz,col,wt){ c.font=(wt||700)+' '+sz+'px Manrope,sans-serif'; c.fillStyle=col; c.textAlign='left'; c.textBaseline='top'; let line='',yy=y; for(const wd of s.split(' ')){ const tst=line?line+' '+wd:wd; if(line&&c.measureText(tst).width>maxW){ c.fillText(line,x,yy); line=wd; yy+=lh; } else line=tst; } if(line) c.fillText(line,x,yy); return yy+lh; }
const typed=(s,k,a,d)=>s.slice(0,Math.floor(s.length*clamp((k-a)/d)));
const pop=(k,a,d)=>Math.max(0,back(clamp((k-a)/(d||.3))));
function dot(c,x,y,r,fill,ring,lw){ c.beginPath(); c.arc(x,y,r,0,TAU); c.fillStyle=fill; c.fill(); if(ring){ c.strokeStyle=ring; c.lineWidth=lw; c.stroke(); } }
function pill(c,x,y,w,h,fill,txt,tc,sz){ c.fillStyle=fill; rr(c,x,y,w,h,h/2); c.fill(); T(c,txt,x+w/2,y+h/2+sz*.04,sz,tc,800,'center'); }

export { JPF, PAPER, R, RED, SKY, T, TAU, YELLOW, back, clamp, dot, eio, halftone, hex, kana, lerp, mix, p2, panel, pill, pop, rng, rr, smooth, speedLines, typed, wrapT };
