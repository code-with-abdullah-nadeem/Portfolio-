// One animated scene per project. Each is a pure function of time: (ctx, width, height, seconds, frame).
import { R, RED, SKY, T, TAU, PAPER, YELLOW, back, clamp, dot, eio, halftone, kana, lerp, panel, pill, pop, rr, speedLines, typed, wrapT } from './helpers.js';

/* Nazar: the bead watches the AI apps, one stops, one waits for a yes */
function sceneNazar(c,w,h,t,f){
  const u=Math.min(w,h), L=w>h, k=t%6;
  c.fillStyle='#0a1f7a'; c.fillRect(0,0,w,h);
  halftone(c,0,0,w,h,u*.04,(x,y)=>.16+.3*(y/h),'rgba(90,150,255,.16)');
  // the phone
  const ph=L?h*.9:h*.6, pw=L?u*.66:u*.72, px=L?w*.52:w/2-pw/2, py=L?h*.05:h*.36;
  panel(c,px,py,pw,ph,u*.06,'#000',u,SKY); c.fillStyle=PAPER; rr(c,px+u*.018,py+u*.018,pw-u*.036,ph-u*.036,u*.045); c.fill();
  T(c,'Nazar',px+u*.055,py+u*.075,u*.042,'#000',800);
  const waiting=k>3.1&&k<5.2; pill(c,px+pw-u*.27,py+u*.045,u*.22,u*.058,waiting?YELLOW:'#dfe5f5',waiting?'1 for you':'all calm','#000',u*.028);
  const rows=[['Claude','report',.5,'done','#0a7d3c'],['Gemini','night job',1.7,'stopped',RED],['ChatGPT','booking',3.1,'needs a yes','#000']], rh=(ph-u*.16)/3-u*.018, eye=L?[w*.27,h*.43]:[w*.5,h*.18];
  let target=null;
  rows.forEach((r,i)=>{ const y=py+u*.125+i*(rh+u*.018), on=k>r[2], fresh=on&&k<r[2]+1.1, yes=i===2&&k>4.5; if(fresh) target=[px+pw/2,y+rh/2];
    c.fillStyle=i===2&&on&&!yes?YELLOW:'#fff'; rr(c,px+u*.045,y,pw-u*.09,rh,u*.03); c.fill(); c.strokeStyle='#000'; c.lineWidth=fresh?u*.009:u*.004; rr(c,px+u*.045,y,pw-u*.09,rh,u*.03); c.stroke();
    T(c,r[0],px+u*.085,y+rh*.33,u*.04,'#000',800); T(c,r[1],px+u*.085,y+rh*.7,u*.029,'#555',600);
    if(!on) for(let j=0;j<3;j++) dot(c,px+pw-u*.17+j*u*.032,y+rh/2,u*.009*(1+.6*Math.max(0,Math.sin(t*8-j))),SKY);
    else { const s=pop(k,r[2],.25), txt=yes?'yes ✓':r[3], col=yes?'#0a7d3c':r[4]; c.save(); c.globalAlpha=clamp(s); T(c,txt,px+pw-u*.085,y+rh/2,u*.032*Math.min(1.1,.6+s*.4),col,800,'right'); c.restore(); } });
  // the bead: its pupil follows whatever just changed
  const r=u*(L?.24:.15), alert=target&&k>1.6, a=target?Math.atan2(target[1]-eye[1],target[0]-eye[0]):t*1.1, reach=r*(target?.17:.08);
  c.strokeStyle='rgba(255,255,255,.7)'; c.lineWidth=u*.008; c.beginPath(); c.moveTo(eye[0],0); c.lineTo(eye[0],eye[1]-r); c.stroke();
  if(alert){ const q=(t*1.6)%1; c.globalAlpha=1-q; c.strokeStyle='#fff'; c.beginPath(); c.arc(eye[0],eye[1],r*(1+q*.45),0,TAU); c.stroke(); c.globalAlpha=1; }
  dot(c,eye[0],eye[1],r,SKY,'#000',u*.012); dot(c,eye[0],eye[1],r*.7,'#fff'); const ix=eye[0]+Math.cos(a)*reach, iy=eye[1]+Math.sin(a)*reach; dot(c,ix,iy,r*.46,'#7db8ff'); dot(c,ix+Math.cos(a)*r*.05,iy+Math.sin(a)*r*.05,r*.23,'#000'); dot(c,ix-r*.1,iy-r*.12,r*.07,'#fff'); dot(c,eye[0]-r*.5,eye[1]-r*.62,r*.08,'rgba(255,255,255,.8)');
  if(L) T(c,'No internet access. Nothing leaves the phone.',eye[0],h*.84,u*.031,'#fff',700,'center');
  if(k>3.1&&k<3.9) kana(c,'ピコン',L?w*.43:w*.8,L?h*.13:h*.3,u*.1*(k<3.25?1.3:1),.1,YELLOW,'#000',u*.018);
}

/* Berry: hold two keys, talk, and the words type themselves with the connection off */
function sceneBerry(c,w,h,t,f){
  const u=Math.min(w,h), L=w>h, k=t%6, talk=k>.5&&k<3.3, ask=k>3.9;
  c.fillStyle=YELLOW; c.fillRect(0,0,w,h);
  halftone(c,0,h*.35,w,h,u*.036,(x,y)=>Math.max(0,(y-h*.35)/(h*.65))*.6,'rgba(0,0,0,.09)');
  // the voice
  const m=L?[w*.2,h*.4]:[w*.5,h*.2], mr=u*.1, lv=i=>talk||(ask&&k<4.6)?.25+Math.abs(Math.sin(t*(9+i*1.3)+i*2))*.75:.12;
  c.strokeStyle='#000'; c.lineCap='round'; c.lineWidth=u*.016; for(let s=-1;s<=1;s+=2) for(let i=0;i<4;i++){ const x=m[0]+s*(mr+u*.04+i*u*.036), b=u*.08*lv(i); c.beginPath(); c.moveTo(x,m[1]-b); c.lineTo(x,m[1]+b); c.stroke(); }
  dot(c,m[0],m[1],mr,RED,'#000',u*.01); c.fillStyle='#fff'; rr(c,m[0]-u*.022,m[1]-u*.052,u*.044,u*.066,u*.022); c.fill(); c.strokeStyle='#fff'; c.lineWidth=u*.008; c.beginPath(); c.arc(m[0],m[1]-u*.012,u*.038,.15,Math.PI-.15); c.stroke(); c.beginPath(); c.moveTo(m[0],m[1]+u*.027); c.lineTo(m[0],m[1]+u*.05); c.stroke();
  // the two keys
  const key=(x,y,s,lab)=>{ const d=talk?u*.008:0, kw=u*.15; c.fillStyle='#000'; rr(c,x,y+u*.014,kw,u*.1,u*.02); c.fill(); c.fillStyle=talk?'#fff':PAPER; rr(c,x,y+d,kw,u*.1,u*.02); c.fill(); c.strokeStyle='#000'; c.lineWidth=u*.007; rr(c,x,y+d,kw,u*.1,u*.02); c.stroke(); T(c,lab,x+kw/2,y+d+u*.052,u*.034,'#000',800,'center'); };
  const ky=L?h*.66:h*.325; key(m[0]-u*.165,ky,1,'Ctrl'); key(m[0]+u*.015,ky,1,'Win');
  // the app being typed into
  const x=L?w*.4:w*.07, y=L?h*.1:h*.48, W2=L?w*.54:w*.86, H2=L?h*.5:h*.28;
  panel(c,x,y,W2,H2,u*.03,'#fff',u); c.fillStyle='#000'; c.fillRect(x,y+u*.085,W2,u*.006); [RED,YELLOW,SKY].forEach((q,i)=>dot(c,x+u*.045+i*u*.04,y+u*.045,u*.013,q,'#000',u*.004)); T(c,'New message',x+W2/2,y+u*.046,u*.03,'#000',700,'center');
  const s='Running ten minutes late. Order without me, and save me a seat.', out=typed(s,k,.7,2.5), fs=u*.046;
  const end=wrapT(c,out+(Math.floor(t*3)%2&&k<3.9?'|':''),x+u*.045,y+u*.13,W2-u*.09,fs*1.35,fs,'#000',700);
  if(k>.7) T(c,'no “um”, no typos to fix',x+u*.045,y+H2-u*.05,u*.028,'#777',600);
  // then a command
  const cy=L?h*.7:h*.81, cw=W2, ch=u*.14; if(ask){ const q=pop(k,3.9,.35), ox=(1-q)*w*.5; panel(c,x+ox,cy,cw,ch,ch/2,'#000',u,'#fff'); T(c,k<4.7?typed('“Hey Berry, remind me at six”',k,4,.6):'Reminder set for 6:00 PM  ✓',x+ox+u*.06,cy+ch/2,u*.038,k<4.7?'#fff':YELLOW,700); }
  const oy=L?h*.06:h*.04; pill(c,L?w*.07:w*.5-u*.15,oy,u*.3,u*.066,'#000','OFFLINE  ✓','#fff',u*.03);
  if(k>4.7&&k<5.5) kana(c,'ピコン',x+cw*.86,cy-u*.03,u*.1*(k<4.85?1.3:1),.1,RED,'#000',u*.018);
}

/* MEET-AI: a person and an AI agent on a live call, then the summary job */
function sceneMeet(c,w,h,t,f){
  const u=Math.min(w,h), L=w>h, k=t%6;
  c.fillStyle=SKY; c.fillRect(0,0,w,h);
  halftone(c,0,0,w,h*.45,u*.034,(x,y)=>Math.max(0,1-y/(h*.45))*.6,'rgba(255,255,255,.13)');
  const tw=L?w*.4:w*.84, th=L?h*.5:h*.3, x1=L?w*.07:w*.08, y1=L?h*.08:h*.05, x2=L?w*.53:w*.08, y2=L?h*.08:h*.39;
  const youTalk=k>.3&&k<1.7, aiTalk=k>1.9&&k<3.7, ended=k>3.9;
  // person tile
  panel(c,x1,y1,tw,th,u*.03,PAPER,u);
  c.save(); rr(c,x1,y1,tw,th,u*.03); c.clip();
  const hx=x1+tw/2, hy=y1+th*.46, hr=th*.19;
  c.fillStyle='#000'; c.beginPath(); c.ellipse(hx,y1+th*1.04,hr*2.1,hr*1.55,0,Math.PI,TAU); c.fill();
  dot(c,hx,hy,hr,'#000');
  c.fillStyle=PAPER; c.fillRect(hx-hr*.45,hy-hr*.12,hr*.18,hr*.3); c.fillRect(hx+hr*.27,hy-hr*.12,hr*.18,hr*.3);
  c.fillRect(hx-hr*.28,hy+hr*.38,hr*.56,youTalk&&f%2?hr*.24:hr*.07);
  c.restore();
  T(c,'YOU',x1+u*.035,y1+th-u*.045,u*.032,'#000');
  if(youTalk){ c.strokeStyle=YELLOW; c.lineWidth=u*.014; rr(c,x1,y1,tw,th,u*.03); c.stroke(); }
  // AI agent tile
  panel(c,x2,y2,tw,th,u*.03,'#000',u);
  c.save(); rr(c,x2,y2,tw,th,u*.03); c.clip();
  const ax=x2+tw/2, ay=y2+th*.5, ar=th*.16*(1+(aiTalk?Math.sin(t*20)*.07:0));
  const gg=c.createRadialGradient(ax,ay,0,ax,ay,ar*3); gg.addColorStop(0,'rgba(255,225,74,.5)'); gg.addColorStop(1,'rgba(255,225,74,0)'); c.fillStyle=gg; c.fillRect(x2,y2,tw,th);
  c.strokeStyle=YELLOW; c.lineWidth=u*.009; c.lineCap='round';
  for(let i=0;i<32;i++){ const a=i/32*TAU, amp=aiTalk?.2+R(i*3.1+f*1.7)*.9:.1; c.beginPath(); c.moveTo(ax+Math.cos(a)*ar*1.3,ay+Math.sin(a)*ar*1.3); c.lineTo(ax+Math.cos(a)*ar*(1.35+amp),ay+Math.sin(a)*ar*(1.35+amp)); c.stroke(); }
  dot(c,ax,ay,ar,ended?'#555':YELLOW);
  c.restore();
  if(!ended&&Math.floor(t*2)%2) dot(c,x2+u*.045,y2+u*.05,u*.014,RED);
  T(c,ended?'CALL ENDED':'LIVE',x2+u*.07,y2+u*.052,u*.028,'#fff');
  pill(c,x2+tw-u*.17,y2+u*.025,u*.14,u*.055,YELLOW,'<1s','#000',u*.03);
  T(c,'AI AGENT',x2+u*.035,y2+th-u*.045,u*.032,'#fff');
  if(aiTalk){ c.strokeStyle=YELLOW; c.lineWidth=u*.014; rr(c,x2,y2,tw,th,u*.03); c.stroke(); }
  // transcript, then the background job
  const tx=x1, ty=L?h*.68:h*.74, tW=L?w*.86:w*.84, tH=L?h*.24:h*.2;
  if(k<4.5){ panel(c,tx,ty,tW,tH,u*.025,'#fff',u);
    T(c,typed('You: Can you sanity-check my pitch?',k,.3,1.3),tx+u*.04,ty+tH*.32,u*.036,'#000',700);
    T(c,typed('AI: Sure. Three things stand out...',k,1.9,1.6),tx+u*.04,ty+tH*.7,u*.036,SKY,700); }
  if(k>4){ const p=pop(k,4,.4), jx=tx+(1-p)*w;
    panel(c,jx,ty,tW,tH,u*.025,'#000',u,YELLOW);
    T(c,'AFTER THE CALL  ·  AI review',jx+u*.04,ty+tH*.32,u*.034,'#fff',700);
    if(k>4.7){ dot(c,jx+u*.06,ty+tH*.7,u*.025,YELLOW); T(c,'✓',jx+u*.06,ty+tH*.71,u*.032,'#000',800,'center'); T(c,'Call summary ready',jx+u*.1,ty+tH*.7,u*.036,YELLOW,800); } }
  if(k>4.7&&k<5.7) kana(c,'ピコン',tx+tW*.82,ty-u*.02,u*.1*(k<4.85?1.3:1),.1,YELLOW,'#000',u*.018);
}

/* PakTechJobs: a message crosses two server instances through the Redis adapter */
function sceneJobs(c,w,h,t,f){
  const u=Math.min(w,h), L=w>h, k=t%5;
  c.fillStyle='#000'; c.fillRect(0,0,w,h);
  halftone(c,0,h*.55,w,h,u*.034,(x,y)=>Math.max(0,(y-h*.55)/(h*.45))*.6,'rgba(21,87,255,.4)');
  const A=L?[w*.17,h*.52]:[w*.5,h*.23], H=[w*.5,L?h*.52:h*.5], B=L?[w*.83,h*.52]:[w*.5,h*.78], bw=u*.34, bh=u*.25;
  c.strokeStyle='rgba(255,255,255,.55)'; c.lineWidth=u*.006; c.setLineDash([u*.02,u*.018]); c.lineDashOffset=-t*u*.25;
  c.beginPath(); c.moveTo(A[0],A[1]); c.lineTo(H[0],H[1]); c.lineTo(B[0],B[1]); c.stroke(); c.setLineDash([]);
  const srv=(P,label,lit)=>{ const x=P[0]-bw/2, y=P[1]-bh/2; panel(c,x,y,bw,bh,u*.025,lit?YELLOW:PAPER,u,SKY);
    c.fillStyle='#000'; rr(c,x,y,bw,bh*.26,u*.025); c.fill(); c.fillRect(x,y+bh*.13,bw,bh*.13);
    T(c,label,x+u*.03,y+bh*.14,u*.03,'#fff');
    for(let i=0;i<3;i++){ c.fillStyle='#000'; rr(c,x+u*.03+(i%2?bw*.25:0),y+bh*(.38+i*.19),bw*(i%2?.62:.5),bh*.11,bh*.05); c.fill(); } };
  const along=(P,Q,p)=>[lerp(P[0],Q[0],p),lerp(P[1],Q[1],p)];
  srv(A,'SERVER 1',k>4&&k<4.9); srv(B,'SERVER 2',k>1.8&&k<3);
  const hp=Math.max(k>1.1&&k<1.5?1-(k-1.1)/.4:0,k>3.3&&k<3.7?1-(k-3.3)/.4:0);
  if(hp>0){ c.strokeStyle=RED; c.lineWidth=u*.01*hp; c.beginPath(); c.arc(H[0],H[1],u*(.1+(1-hp)*.12),0,TAU); c.stroke(); }
  dot(c,H[0],H[1],u*.1,RED,'#fff',u*.008); T(c,'REDIS',H[0],H[1]-u*.012,u*.036,'#fff',800,'center'); T(c,'adapter',H[0],H[1]+u*.032,u*.024,'#fff',600,'center');
  const pk=(P,Q,a,d,col)=>{ const p=clamp((k-a)/d); if(p<=0||p>=1) return; for(let j=4;j>=0;j--){ const q=Math.max(0,p-j*.05), xy=along(P,Q,q); dot(c,xy[0],xy[1],u*.026*(1-j*.17),j?'rgba(255,225,74,'+(.5-j*.1)+')':col); } };
  pk(A,H,.4,.7,YELLOW); pk(H,B,1.1,.7,YELLOW); pk(B,H,2.6,.7,'#fff'); pk(H,A,3.3,.7,'#fff');
  const bub=(P,txt,a,b)=>{ if(k<a||k>b) return; const s=pop(k,a,.3), bw2=bw*1.05, x=P[0]-bw2/2, y=P[1]-bh/2-u*.13; c.save(); c.translate(P[0],y+u*.05); c.scale(s,s); c.translate(-P[0],-(y+u*.05)); panel(c,x,y,bw2,u*.09,u*.045,YELLOW,u,'#fff'); T(c,txt,P[0],y+u*.047,u*.032,'#000',800,'center'); c.restore(); };
  bub(B,'New message',1.8,3); bub(A,'Applied ✓',4,4.95);
  if(k>1.8&&k<2.6) kana(c,'ピン',B[0]+bw*.55,B[1]-bh*.7,u*.09*(k<1.95?1.3:1),.15,YELLOW,'#000',u*.016);
  T(c,'socket.io  ·  multi-instance',w/2,h-u*.05,u*.03,'rgba(255,255,255,.75)',600,'center');
}

/* Fraviont Store: add to cart, then a traffic spike hits Redis rate limiting */
function sceneStore(c,w,h,t,f){
  const u=Math.min(w,h), L=w>h, k=t%5;
  c.fillStyle=PAPER; c.fillRect(0,0,w,h);
  halftone(c,0,h*.55,w,h,u*.03,(x,y)=>Math.max(0,(y-h*.55)/(h*.45))*.7,'rgba(21,87,255,.18)');
  const C=L?[w*.3,h*.5]:[w*.5,h*.33], S=L?[w*.75,h*.5]:[w*.5,h*.8], cw=u*.46, ch=L?u*.78:u*.6;
  const x=C[0]-cw/2, y=C[1]-ch/2, ih=ch*.56;
  panel(c,x,y,cw,ch,u*.03,'#fff',u);
  c.fillStyle='#e6ecff'; rr(c,x+u*.02,y+u*.02,cw-u*.04,ih,u*.02); c.fill();
  const bx=C[0], by=y+u*.02+ih*.58, bwd=cw*.3, bht=ih*.5;
  c.fillStyle='#000'; rr(c,bx-bwd/2,by-bht/2,bwd,bht,u*.02); c.fill();
  c.fillStyle=YELLOW; c.fillRect(bx-bwd/2,by-bht*.05,bwd,bht*.18);
  c.fillStyle='#000'; c.fillRect(bx-bwd*.18,by-bht/2-bht*.22,bwd*.36,bht*.24);
  const sp=.5+.5*Math.sin(t*5); c.fillStyle='#fff'; c.save(); c.translate(bx+bwd*.22,by-bht*.25); c.scale(sp,sp); c.beginPath(); c.moveTo(0,-u*.03); c.quadraticCurveTo(0,0,u*.03,0); c.quadraticCurveTo(0,0,0,u*.03); c.quadraticCurveTo(0,0,-u*.03,0); c.quadraticCurveTo(0,0,0,-u*.03); c.fill(); c.restore();
  T(c,'FRAVIONT NOIR',x+u*.035,y+ih+u*.06,u*.034,'#000',800); T(c,'$240',x+u*.035,y+ih+u*.11,u*.034,SKY,800);
  const press=k>1&&k<1.2, btY=y+ch-u*.105;
  c.fillStyle=press?YELLOW:'#000'; rr(c,x+u*.035,btY,cw-u*.07,u*.07,u*.035); c.fill();
  T(c,press?'ADDED ✓':'ADD TO CART',C[0],btY+u*.036,u*.03,press?'#000':'#fff',800,'center');
  const tp=k-1; if(tp>0&&tp<.5){ c.strokeStyle=SKY; c.lineWidth=u*.012*(1-tp/.5); c.beginPath(); c.arc(C[0]+cw*.2,btY+u*.035,u*(.02+tp*.22),0,TAU); c.stroke(); }
  if(k>1&&k<1.8) kana(c,'カチッ',C[0]+cw*.45,btY-u*.03,u*.08*(k<1.15?1.3:1),.12,YELLOW,'#000',u*.015);
  // cart badge
  const cx=w-u*.12, cy=u*.1; c.strokeStyle='#000'; c.lineWidth=u*.01; c.lineJoin='round'; c.beginPath(); c.moveTo(cx-u*.06,cy-u*.04); c.lineTo(cx-u*.04,cy-u*.04); c.lineTo(cx-u*.02,cy+u*.03); c.lineTo(cx+u*.05,cy+u*.03); c.lineTo(cx+u*.06,cy-u*.02); c.lineTo(cx-u*.03,cy-u*.02); c.stroke(); dot(c,cx-u*.01,cy+u*.055,u*.01,'#000'); dot(c,cx+u*.04,cy+u*.055,u*.01,'#000');
  const bs=k>1.15?pop(k,1.15,.3):0; if(bs>0){ dot(c,cx+u*.05,cy-u*.05,u*.025*bs,RED); T(c,'1',cx+u*.05,cy-u*.048,u*.03*bs,'#fff',800,'center'); }
  // traffic spike vs the rate limiter
  const flood=k>2&&k<4.8;
  if(k>2&&k<2.5) speedLines(c,S[0],S[1],u*.15,u*.55,40,f,'rgba(0,0,0,.55)',.6);
  for(let i=0;i<14;i++){ const s0=2+i*.15, p=clamp((k-s0)/.45); if(k<s0||k>s0+.9) continue; const oy=S[1]+(R(i*2.7)-.5)*(L?h*.7:h*.3), ox=w+u*.05, tx=S[0]+u*.12, px=lerp(ox,tx,p), py=lerp(oy,S[1],p), ok=i%4===0;
    if(p<1){ c.save(); c.translate(px,py); c.rotate(Math.atan2(S[1]-oy,tx-ox)); c.fillStyle='#000'; c.beginPath(); c.moveTo(u*.03,0); c.lineTo(-u*.02,-u*.015); c.lineTo(-u*.02,u*.015); c.fill(); c.fillRect(-u*.07,-u*.003,u*.05,u*.006); c.restore(); }
    else { const q=(k-s0-.45)/.45; c.globalAlpha=clamp(1-q); T(c,ok?'HIT 2ms':'429',S[0]+u*(.14+q*.08),S[1]+(R(i*2.7)-.5)*u*.3-q*u*.06,u*.036,ok?SKY:RED,800); c.globalAlpha=1; } }
  const hr=u*.11*(flood?1+Math.sin(t*30)*.03:1);
  c.beginPath(); for(let i=0;i<6;i++){ const a=i/6*TAU+Math.PI/6; c[i?'lineTo':'moveTo'](S[0]+Math.cos(a)*hr,S[1]+Math.sin(a)*hr); } c.closePath(); c.fillStyle=YELLOW; c.fill(); c.strokeStyle='#000'; c.lineWidth=u*.01; c.stroke();
  T(c,'REDIS',S[0],S[1]-u*.012,u*.034,'#000',800,'center'); T(c,'rate limit',S[0],S[1]+u*.03,u*.024,'#000',600,'center');
}

/* The Soft Biz: an AI-led interview, backend by one person */
function sceneSoft(c,w,h,t,f){
  const u=Math.min(w,h), L=w>h, k=t%6, flash=k>4.2&&k<4.29;
  c.fillStyle=flash?'#fff':'#000'; c.fillRect(0,0,w,h);
  if(k>4.2&&k<5) speedLines(c,w/2,h/2,u*.45,Math.hypot(w,h),56,f,flash?'#000':'rgba(255,255,255,.5)',.8);
  const bw=L?w*.6:w*.84, fs=u*.04, lh=fs*1.3, pad=u*.035;
  const b1x=w*.06, b1y=L?h*.13:h*.09, b1h=L?h*.22:h*.17;
  if(k>.1){ T(c,'AI INTERVIEWER',b1x,b1y-u*.035,u*.028,'#fff',800); panel(c,b1x,b1y,bw,b1h,u*.03,'#fff',u,SKY); wrapT(c,typed('Tell me about a customer you won back.',k,.2,1),b1x+pad,b1y+pad,bw-pad*2,lh,fs,'#000',700); }
  const b2x=w*.94-bw, b2y=L?h*.47:h*.36, b2h=L?h*.24:h*.23;
  if(k>1.4){ T(c,'CANDIDATE',b2x+bw,b2y-u*.035,u*.028,'#fff',800,'right'); panel(c,b2x,b2y,bw,b2h,u*.03,YELLOW,u,SKY); wrapT(c,typed('Their order was late. I called, fixed it that day, and they stayed.',k,1.5,1.4),b2x+pad,b2y+pad,bw-pad*2,lh,fs,'#000',700); }
  const my=L?h*.84:h*.72, p=eio(clamp((k-3.1)/.8))*.92;
  if(k>3){ T(c,'AI SCORE',w*.06,my-u*.05,u*.028,'#fff',800); T(c,Math.round(p*100)+'/100',w*.94,my-u*.05,u*.034,YELLOW,800,'right');
    c.strokeStyle='#fff'; c.lineWidth=u*.006; rr(c,w*.06,my,w*.88,u*.045,u*.022); c.stroke(); if(p>0){ c.fillStyle=YELLOW; rr(c,w*.06,my,w*.88*p,u*.045,u*.022); c.fill(); } }
  if(k>4.2){ const s=pop(k,4.2,.22); c.save(); c.globalAlpha=clamp(s*1.5); c.translate(w/2,h/2); c.rotate(-.14); c.scale(2.2-1.2*s,2.2-1.2*s); c.fillStyle=RED; rr(c,-u*.3,-u*.15,u*.6,u*.3,u*.03); c.fill(); c.strokeStyle='#fff'; c.lineWidth=u*.01; rr(c,-u*.28,-u*.13,u*.56,u*.26,u*.02); c.stroke(); T(c,'SHIPPED',0,-u*.025,u*.12,'#fff',800,'center'); T(c,'WHOLE BACKEND, ONE DEVELOPER',0,u*.082,u*.029,'#fff',800,'center'); c.restore(); }
  if(k>4.3&&k<5.6) kana(c,'ドン',w*.82,h*.14,u*.1,.12,YELLOW,'#000',u*.016);
}

/* Under the hood: webhook acknowledged fast, heavy work handed to a queue */
function scenePipe(c,w,h,t,f){
  const u=Math.min(w,h), L=w>h, k=t%6;
  c.fillStyle=SKY; c.fillRect(0,0,w,h);
  halftone(c,0,0,w,h*.4,u*.034,(x,y)=>Math.max(0,1-y/(h*.4))*.6,'rgba(255,255,255,.13)');
  const names=['SCREEN','API','DATABASE','AI','SHIPPED'], subs=['button tapped','typed call','row saved ✓','reply streams','in prod ✓'];
  const P=names.map((_,i)=>L?[w*(.1+i*.2),h*.42]:[w*.5,h*(.08+i*.18)]), nw=L?w*.17:w*.62, nh=L?h*.22:h*.12, hit=i=>.3+i*.7;
  c.strokeStyle='rgba(255,255,255,.6)'; c.lineWidth=u*.006; c.setLineDash([u*.02,u*.016]); c.lineDashOffset=-t*u*.25; c.beginPath(); P.forEach((p,i)=>c[i?'lineTo':'moveTo'](p[0],p[1])); c.stroke(); c.setLineDash([]);
  P.forEach((p,i)=>{ const on=k>=hit(i), s=on?1+.12*Math.max(0,1-(k-hit(i))/.25):1; c.save(); c.translate(p[0],p[1]); c.scale(s,s);
    panel(c,-nw/2,-nh/2,nw,nh,u*.025,on?(i===4?'#fff':YELLOW):PAPER,u);
    T(c,names[i],0,on?-nh*.14:0,u*.034,'#000',800,'center'); if(on) T(c,subs[i],0,nh*.2,u*.026,'#000',700,'center'); c.restore(); });
  for(let e=0;e<4;e++){ const p=clamp((k-hit(e))/.7); if(p<=0||p>=1) continue; const a=P[e], b=P[e+1], x=lerp(a[0],b[0],p), y=lerp(a[1],b[1],p), q=Math.max(0,p-.25);
    c.strokeStyle='#fff'; c.lineWidth=u*.012; c.lineCap='round'; c.beginPath(); c.moveTo(lerp(a[0],b[0],q),lerp(a[1],b[1],q)); c.lineTo(x,y); c.stroke(); dot(c,x,y,u*.024,'#000','#fff',u*.008); }
  if(k>1&&k<1.8) kana(c,'シュッ',P[1][0]+(L?0:nw*.42),P[1][1]-nh*.75,u*.09*(k<1.15?1.3:1),.12,YELLOW,'#000',u*.016);
  if(k>3.4){ const s=pop(k,3.4,.35), bw=L?w*.7:w*.84, bh=u*.09, by=L?h*.76:h*.9; c.save(); c.globalAlpha=clamp(s); panel(c,w/2-bw/2,by,bw,bh,bh/2,'#000',u,YELLOW); T(c,'One feature, every layer, one developer',w/2,by+bh/2,u*.034,'#fff',800,'center'); c.restore(); }
}

export const SCENES={nazar:sceneNazar,berry:sceneBerry,jobs:sceneJobs,meet:sceneMeet,store:sceneStore,soft:sceneSoft,pipe:scenePipe};
