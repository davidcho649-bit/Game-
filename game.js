const S=320,N=14,R=96,W=S*N,H=Math.hypot,$=id=>document.getElementById(id);
let vw,vh;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),nd=v=>Math.round(v/S);
const turn=(a,t,m)=>a+clamp(Math.atan2(Math.sin(t-a),Math.cos(t-a)),-m,m);
let citySeed=1;
function h2(x,y,s){let n=(x*374761393+y*668265263+s*1442695041)|0;n=((n^(n>>>13))*1274126177)|0;return((n^(n>>>16))>>>0)/4294967296}
function hasRoad(gx,gy,dx,dy){
 if(dx<0)return hasRoad(gx-1,gy,1,0);
 if(dy<0)return hasRoad(gx,gy-1,0,1);
 if(dy===0&&gy===2&&gx>=0&&gx<=5)return true;
 const pickE=h2(gx,gy,citySeed)<.5,extra=h2(gx,gy,citySeed+99)<.38;
 return dx===1?(pickE||extra):(!pickE||extra);
}
/* police station block is cell (2,1). Lot centre (800,524) size 208x132, building centre (800,414) */
const inLot=(x,y,m=0)=>Math.abs(x-800)<104+m&&Math.abs(y-524)<66+m;
const bhash=(i,j)=>((i*73856093)^(j*19349663)^(citySeed*2654435761))>>>0;
function bRect(i,j){
 if(i===2&&j===1)return{cx:800,cz:414,hx:100,hz:40};
 const h=bhash(i,j);if(h%9===0)return null;
 const bw=S-R-(62+((h>>>7)%20));
 return{cx:i*S+S/2,cz:j*S+S/2,hx:bw/2,hz:bw/2}}
function free(x,y,p){const b=bRect(Math.floor(x/S),Math.floor(y/S));return!(b&&Math.abs(x-b.cx)<b.hx+p&&Math.abs(y-b.cz)<b.hz+p)}
function road(x,y,m=0){
 if(inLot(x,y,m))return true;
 const gx=Math.floor(x/S),gy=Math.floor(y/S),nx=Math.round(x/S),ny=Math.round(y/S),hw=R/2+m;
 if(Math.abs(x-nx*S)<hw&&Math.abs(y-ny*S)<hw)return true;
 if(Math.abs(y-ny*S)<hw&&hasRoad(gx,ny,1,0))return true;
 if(Math.abs(x-nx*S)<hw&&hasRoad(nx,gy,0,1))return true;
 return false;
}
const gh=(x,y)=>inLot(x,y)?3.8:road(x,y,0)?0:3.4;
const BK=[{n:'Patrol car',d:'Fast. Chases and boxes the suspect in.',cd:14,s:1},{n:'Spike strip',d:'Drops on the suspect’s route ahead.',cd:20,s:1},{n:'SWAT truck',d:'Heavy. Rams hard, drops two officers.',cd:28,s:2},{n:'Air unit',d:'Helicopter. Tracks from above.',cd:40,s:2},{n:'Roadblock',d:'Two cruisers across the road ahead.',cd:35,s:3},{n:'Armored APC',d:'Tough ram. Drops three officers.',cd:45,s:4},{n:'Army tank',d:'Slow. Cannon shells wreck the car.',cd:70,s:5},{n:'Army helicopter',d:'Fast gunship with accurate fire.',cd:90,s:5},{n:'Patrol convoy',d:'Three cruisers in a row.',cd:30,s:1}];
const CAR_TYPES=[
 {id:'cruiser',n:'Cruiser',L:34,W:18,h:10,sp:1,acc:1,turn:1},
 {id:'interceptor',n:'Interceptor',L:36,W:18,h:8.5,sp:1.12,acc:1.15,turn:1.1,spoiler:1},
 {id:'suv',n:'SWAT SUV',L:38,W:21,h:13,sp:.94,acc:.95,turn:.92},
 {id:'muscle',n:'Muscle',L:36,W:19,h:9,sp:1.08,acc:1.2,turn:1.05,scoop:1}
];
const CAR_COLORS=[0xe8ecf5,0x1a2234,0x181a1f,0xb82828,0xd4a017,0x2d6a4f];
const LIGHT_STYLES=[{id:'rb',n:'Red / Blue'},{id:'bb',n:'All Blue'},{id:'aw',n:'Amber'},{id:'none',n:'Undercover'}];
let cfg={type:0,col:0,light:0};
let st='title',menu=false,K={},T=0,P,Sx,V,strips,cds,Z,ab,pc,boxT,bailAt,el,cash=0,star=1,C=[],fx=[],sh=0,cam={x:0,y:0},tl=1,it=0;
const INTRO=2.4;
function ui(s){st=s;document.body.classList.toggle('nohud',s==='title'||s==='intro');$('scr').classList.toggle('title',s==='title');$('scr').hidden=!(s==='title'||s==='end');$('cin').hidden=s!=='intro'}
addEventListener('keydown',e=>{const k=e.key.toLowerCase();K[k]=1;if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();
 if(st==='title'&&k==='enter'){$('go').click();return}
 if(st==='intro'){if(k==='enter'||k===' ')endIntro();return}
 if(st!=='play')return;if(k==='b'&&!e.repeat)menu=!menu;else if(k==='escape')menu=false;else if(k==='='||k==='+')setStar(1);else if(k==='-')setStar(-1);else if(menu&&k>='1'&&k<='9')call(+k-1);else if(!menu&&k==='f')tase();else if(!menu&&k==='e'&&!e.repeat)ride()});
addEventListener('keyup',e=>K[e.key.toLowerCase()]=0);addEventListener('blur',()=>K={});
function nb(cx,cy){return[[1,0],[-1,0],[0,1],[0,-1]].filter(d=>hasRoad(cx,cy,d[0],d[1])).map(d=>[cx+d[0],cy+d[1]])}
function pick(v,sc){let o=nb(v.cx,v.cy),f=o.filter(n=>!(n[0]===v.px&&n[1]===v.py));if(f.length)o=f;if(!o.length){v.tx=v.cx;v.ty=v.cy;return}let b=o[0],bs=-1e9;for(const n of o){const s=sc(n[0]*S,n[1]*S)+Math.random()*20;if(s>bs){bs=s;b=n}}v.tx=b[0];v.ty=b[1]}
function mk(type,gx,gy,sp,sc){const v={type,x:gx*S,y:gy*S,a:0,cx:gx,cy:gy,px:-1,py:-1,sp,life:70,stun:0,spike:0};pick(v,sc);return v}
const copSc=(x,y)=>-H(x-Sx.x,y-Sx.y);
const bonus=()=>Math.max(0,Math.round(1000-el*1000/300));
function threats(){const t=[{x:P.x,y:P.y,w:P.foot?.6:1.2}];for(const c of V){if(c.type==='heli')continue;t.push({x:c.x,y:c.y,w:c.rb?2:c.type==='tank'?1.4:1})}return t}
function segD(px,py,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy||1,t=clamp(((px-ax)*dx+(py-ay)*dy)/l,0,1);return H(px-ax-dx*t,py-ay-dy*t)}
function susSc(x,y){const T2=threats(),ex=nb(nd(x),nd(y)),ok=Sx&&!Sx.foot,ax=ok?Sx.x:x,ay=ok?Sx.y:y;let s=1e9,best=0;
 for(const t of T2)s=Math.min(s,H(x-t.x,y-t.y)/t.w);
 for(const n of ex){let m=1e9;for(const t of T2)m=Math.min(m,H(n[0]*S-t.x,n[1]*S-t.y)/t.w);best=Math.max(best,m)}
 s+=best*.4+ex.length*70;if(ex.length<=1)s-=800;
 for(const t of T2)s-=Math.max(0,170-segD(t.x,t.y,ax,ay,x,y))*4*t.w;
 for(const k of strips||[])if(H(k.x-x,k.y-y)<60)s-=900;
 return s}
function drive(v,dt,sp,sc){const X=v.tx*S,Y=v.ty*S,dx=X-v.x,dy=Y-v.y,d=H(dx,dy),s=sp*dt;v.a=turn(v.a,Math.atan2(dy,dx),9*dt);
 if(d<=s){v.x=X;v.y=Y;v.px=v.cx;v.py=v.cy;v.cx=v.tx;v.cy=v.ty;pick(v,sc)}else{v.x+=dx/d*s;v.y+=dy/d*s}}
function reset(){citySeed=(Math.random()*1e6|0)+1;P={x:800,y:524,a:Math.PI/2,v:0,foot:0,cd:0};V=[];Sx=mk('sus',0,2,340,susSc);Sx.x=-420;Sx.y=2*S;Sx.a=0;strips=[];Z=[];ab=null;pc=null;cds=Array(9).fill(0);star=1;cash=0;C=[];fx=[];el=0;boxT=0;bailAt=0;menu=false;cam={x:P.x,y:P.y}}
function startIntro(){if(st==='intro'||st==='play')return;reset();it=0;ui('intro')}
function endIntro(){Sx.x=Math.max(Sx.x,-420+800*INTRO);const g=Math.ceil(Sx.x/S);Sx.y=2*S;Sx.cx=g-1;Sx.cy=2;Sx.px=g-2;Sx.py=2;Sx.tx=g;Sx.ty=2;ui('play');toast('Suspect is running. Get after them!')}
function intro(dt){it+=dt;Sx.x+=800*dt;Sx.y=2*S;Sx.a=0;if(it>=INTRO)endIntro()}
function toast(m){const t=$('toast');t.textContent=m;t.style.opacity=1;clearTimeout(toast.h);toast.h=setTimeout(()=>t.style.opacity=0,2200)}
function setStar(d){star=clamp(star+d,1,5);toast('Threat level '+star)}
function call(i){const b=BK[i];if(cds[i]>0||star<b.s)return;cds[i]=b.cd;menu=false;
 const dd=H(Sx.x-P.x,Sx.y-P.y)||1,kk=Math.min(550,dd*.6)/dd,gx=nd(P.x+(Sx.x-P.x)*kk),gy=nd(P.y+(Sx.y-P.y)*kk),add=(t,sp)=>{const v=mk(t,gx,gy,sp,copSc);v.a=Math.atan2(Sx.y-v.y,Sx.x-v.x);V.push(v)};
 if(i===8){const f=mk('patrol',gx,gy,370,copSc),ux=f.tx-gx,uy=f.ty-gy;for(let q=0;q<3;q++){const v=q?{...f}:f;v.x=gx*S-ux*q*46;v.y=gy*S-uy*q*46;v.a=Math.atan2(uy,ux);V.push(v)}}else if(i===0)add('patrol',370);else if(i===2)add('swat',300);else if(i===5)add('apc',330);else if(i===6)add('tank',215);
 else if(i===3||i===7){const a=Math.random()*6.28;V.push({type:'heli',army:i===7,x:P.x+Math.cos(a)*800,y:P.y+Math.sin(a)*800,a:0,ph:0,life:50})}
 else{let tx=Sx.tx*S,ty=Sx.ty*S;if(H(tx-Sx.x,ty-Sx.y)<160){const n=nb(Sx.tx,Sx.ty).find(n=>!(n[0]===Sx.cx&&n[1]===Sx.cy));if(n){tx=n[0]*S;ty=n[1]*S}}
  if(i===1)strips.push({x:tx,y:ty,life:25});else{const a=Math.atan2(ty-Sx.y,tx-Sx.x)+Math.PI/2;for(const o of[-24,24])V.push({type:'parked',rb:1,x:tx+Math.cos(a)*o,y:ty+Math.sin(a)*o,a,life:40})}}
 toast('Dispatch: '+b.n)}
const rnd=()=>Math.random()*100;
function spawnCiv(){const a=Math.random()*6.28,r=650+Math.random()*450,t=Math.random(),k=t<.14?'gas':t<.24?'bus':t<.3?'ice':'car';
 const v=mk(k,nd(P.x+Math.cos(a)*r),nd(P.y+Math.sin(a)*r),k==='bus'?120:k==='gas'?175:150+Math.random()*90,rnd);
 v.col=k==='gas'?'#e8641a':k==='bus'?'#2a9d8f':k==='ice'?'#f7a8c8':['#c0392b','#2e86c1','#27ae60','#8e44ad','#d4ac0d','#8a96a6'][Math.random()*6|0];
 v.a=Math.atan2(v.ty*S-v.y,v.tx*S-v.x);C.push(v)}
function boom(v){cash+=200;fx.push({x:v.x,y:v.y,t:0});sh=16;const hit=C.filter(o=>o!==v&&o.type==='gas'&&H(o.x-v.x,o.y-v.y)<130);C=C.filter(o=>o!==v&&!hit.includes(o));
 if(!P.foot&&H(P.x-v.x,P.y-v.y)<130)P.v*=.3;
 if(H(Sx.x-v.x,Sx.y-v.y)<130){if(!Sx.foot)bail('Gas car explosion wrecks the suspect’s car!');Sx.stun=2.5}
 hit.forEach(boom)}
function traffic(dt){while(C.length<16)spawnCiv();C=C.filter(v=>H(v.x-P.x,v.y-P.y)<1500);
 for(const v of [...C]){if(!C.includes(v))continue;drive(v,dt,v.sp*(v.stun>0?.3:1),rnd);v.stun=Math.max(0,v.stun-dt);const big=v.type==='bus'?30:24;
  if(!P.foot&&H(v.x-P.x,v.y-P.y)<big){if(v.type==='gas'&&Math.abs(P.v)>160){boom(v);continue}sep(P,v,big,1,v.type==='bus'?2.5:.9);P.v*=.7;v.stun=Math.max(v.stun,.6);sh=6}
  if(!Sx.foot&&H(v.x-Sx.x,v.y-Sx.y)<big){if(v.type==='gas'){boom(v);continue}Sx.stun=Math.max(Sx.stun,v.type==='bus'?1.3:.7);v.stun=1.2;cash+=25;sep(Sx,v,big,1,v.type==='bus'?2.5:.9)}
  for(const c of V){if(['heli','off'].includes(c.type))continue;const q=H(c.x-v.x,c.y-v.y)||1;if(q<big+4){if(v.type==='gas'){boom(v);break}c.stun=.9;v.stun=1;sep(c,v,big+4,1.2,.9)}}
  if(!C.includes(v))continue;
  if(v.type==='gas')for(const z of Z)if(H(z.x-v.x,z.y-v.y)<24){boom(v);break}}
 for(let i=fx.length-1;i>=0;i--)if((fx[i].t+=dt)>.6)fx.splice(i,1)}
function copUpdate(v,dt){v.stun=Math.max(0,(v.stun||0)-dt);const dx=Sx.x-v.x,dy=Sx.y-v.y,d=H(dx,dy),onV=Math.abs(v.x-nd(v.x)*S)<14,onH=Math.abs(v.y-nd(v.y)*S)<14;
 const al=d<750&&d>1&&((onV&&Math.abs(dx)<30)||(onH&&Math.abs(dy)<30))&&road(v.x+dx/d*28,v.y+dy/d*28);
 if(al){v.a=turn(v.a,Math.atan2(dy,dx),8*dt);if(d>38){const s=Math.min(v.sp*(v.stun>0?.35:1)*dt,d-38);v.x+=dx/d*s;v.y+=dy/d*s}v.dir=1}
 else{if(v.dir){v.dir=0;v.cx=v.tx=nd(v.x);v.cy=v.ty=nd(v.y);v.px=v.py=-1}drive(v,dt,v.sp*(v.stun>0?.35:1),copSc)}}
function end(win,msg){ui('end');$('t1').textContent=win?'Suspect in custody':'Suspect escaped';
 $('t2').textContent=win?msg+' Arrest made after '+Math.floor(el)+' seconds.':'Five minutes passed and they got away clean. Box them in or get a taser on them sooner.';
 $('end-stats').textContent='Score: '+(bonus()+cash)+'  |  Cash: $'+cash;$('end-stats').hidden=false;
 $('go').textContent='Pursue again'}
function bail(m){cash+=150;ab={type:'ab',x:Sx.x,y:Sx.y,a:Sx.a};Sx.foot=1;Sx.fa=Sx.a;Sx.spike=0;Sx.bt=0;boxT=0;toast(m)}
function tase(){if(P.cd>0)return;P.cd=2;let a=P.a;const ta=Math.atan2(Sx.y-P.y,Sx.x-P.x);
 if(H(Sx.x-P.x,Sx.y-P.y)<300&&Math.abs(Math.atan2(Math.sin(ta-a),Math.cos(ta-a)))<.6)a=ta;
 Z.push({x:P.x,y:P.y,vx:Math.cos(a)*900,vy:Math.sin(a)*900,life:.35,p:1})}
function ride(){if(!P.foot){P.foot=1;pc={type:'pcar',x:P.x,y:P.y,a:P.a,gy:gh(P.x,P.y)};P.v=0;toast('On foot. Press E beside your car to get back in')}
 else if(pc&&H(P.x-pc.x,P.y-pc.y)<50){P.foot=0;P.x=pc.x;P.y=pc.y;P.a=pc.a;P.v=0;pc=null}}
function dismount(v){const n=v.type==='apc'?3:v.type==='swat'?2:1;for(let i=0;i<n;i++)V.push({type:'off',x:v.x+i*14,y:v.y+8,a:v.a,sp:175,life:60,cd:1+i*.7});v.big=v.type==='swat'||v.type==='apc';v.type='parked';v.life=60}

const SOLID=['patrol','swat','apc','tank','parked'],MASS={patrol:1,swat:2,apc:3,tank:5,parked:3};
const rad=v=>v.type==='tank'?44:(v.type==='swat'||v.type==='apc'||v.big)?38:32;
function ok(o,x,y){return o===P?free(x,y,12):road(x,y,6)}
function push(o,x,y){if(ok(o,x,y)){o.x=x;o.y=y}else if(ok(o,x,o.y))o.x=x;else if(ok(o,o.x,y))o.y=y}
function sep(a,b,min,wa,wb){const dx=b.x-a.x,dy=b.y-a.y,d=H(dx,dy);if(d>=min)return 0;const ux=d?dx/d:1,uy=d?dy/d:0,o=min-d,t=wa+wb;
 push(a,a.x-ux*o*wb/t,a.y-uy*o*wb/t);push(b,b.x+ux*o*wa/t,b.y+uy*o*wa/t);return o}
function collide(){
 for(const v of V){if(!SOLID.includes(v.type))continue;
  if(!P.foot){const o=sep(P,v,rad(v),1.2,MASS[v.type]);if(o){P.v*=.92;if(o>4)sh=Math.max(sh,5)}}
  if(!Sx.foot&&sep(Sx,v,rad(v),1,MASS[v.type]))Sx.stun=Math.max(Sx.stun,.25)}
 for(let i=0;i<V.length;i++)for(let j=i+1;j<V.length;j++){const a=V[i],b=V[j];
  if(SOLID.includes(a.type)&&SOLID.includes(b.type)&&!(a.type==='parked'&&b.type==='parked'))sep(a,b,30,MASS[a.type],MASS[b.type])}
 if(!P.foot&&!Sx.foot)sep(P,Sx,31,1.1,1)}
function susThink(dt){Sx.rv=(Sx.rv||0)-dt;if(Sx.rv>0)return;
 const dx=Sx.tx*S-Sx.x,dy=Sx.ty*S-Sx.y,d=H(dx,dy);if(d<60||H(Sx.x-Sx.cx*S,Sx.y-Sx.cy*S)<60)return;
 const ux=dx/d,uy=dy/d;let ahead=0,behind=0;
 for(const t of threats()){const rx=t.x-Sx.x,ry=t.y-Sx.y,f=rx*ux+ry*uy,l=Math.abs(-rx*uy+ry*ux);
  if(f>0&&f<260&&l<50)ahead+=t.w;else if(f<0&&f>-200&&l<60)behind+=t.w}
 for(const k of strips)if(H(k.x-Sx.tx*S,k.y-Sx.ty*S)<10)ahead+=1;
 if(ahead>=1&&behind<1){const ox=Sx.tx,oy=Sx.ty;Sx.tx=Sx.cx;Sx.ty=Sx.cy;Sx.cx=ox;Sx.cy=oy;Sx.rv=2}}

function update(dt){el+=dt;P.cd=Math.max(0,P.cd-dt);const up=K.w||K.arrowup,dn=K.s||K.arrowdown,lf=K.a||K.arrowleft,rt=K.d||K.arrowright;
 if(P.foot){P.a+=((rt?1:0)-(lf?1:0))*3.2*dt;const s=((up?1:0)-(dn?1:0))*(K.shift?280:215)*dt,nx=P.x+Math.cos(P.a)*s,ny=P.y+Math.sin(P.a)*s;
  if(free(nx,ny,10)){P.x=nx;P.y=ny}else if(free(nx,P.y,10))P.x=nx;else if(free(P.x,ny,10))P.y=ny}
 else{const ct=CAR_TYPES[cfg.type],on=road(P.x,P.y,0),mx=(K.shift?520:430)*ct.sp*(on?1:.5);
  if(up)P.v+=(K.shift?500:380)*ct.acc*(on?1:.6)*dt;else if(dn)P.v-=(P.v>0?700:260)*ct.acc*dt;else P.v*=1-1.2*dt;
  if(!on)P.v*=1-.6*dt;
  if(K[' '])P.v*=1-3.2*dt;
  if(P.v>mx)P.v+=(mx-P.v)*Math.min(1,5*dt);
  P.v=Math.max(P.v,-140);
  const steer=(rt?1:0)-(lf?1:0),turnRate=(K[' ']?3.2:2.6)*ct.turn;
  P.a+=steer*turnRate*dt*clamp(P.v/170,-1,1);
  const nx=P.x+Math.cos(P.a)*P.v*dt,ny=P.y+Math.sin(P.a)*P.v*dt;
  if(free(nx,ny,12)){P.x=nx;P.y=ny}
  else{if(free(nx,P.y,12))P.x=nx;else if(free(P.x,ny,12))P.y=ny;P.v*=.9}}
 Sx.stun=Math.max(0,Sx.stun-dt);Sx.spike=Math.max(0,Sx.spike-dt);
 if(!Sx.foot){let box=0;if(!P.foot&&H(P.x-Sx.x,P.y-Sx.y)<70)box++;for(const v of V)if(['patrol','swat','apc','tank'].includes(v.type)&&H(v.x-Sx.x,v.y-Sx.y)<70)box++;
  if(box>=2){if(boxT<=0)bailAt=2.5+Math.random()*6.5;boxT+=dt}else boxT=Math.max(0,boxT-dt*2);
  if(boxT>=6)return end(true,'Suspect boxed in and gave up.');
  if(Sx.spike>0)Sx.bt=(Sx.bt||0)+dt;
  if((Sx.bt>1.5)||(box>=2&&boxT>=bailAt))bail('Suspect bails out on foot!');
  else{susThink(dt);drive(Sx,dt,(300+Math.min(el,120)*.25)*(1+.04*(star-1))*(H(P.x-Sx.x,P.y-Sx.y)<160?1.1:1)*(Sx.stun>0?.55:1)*(Sx.spike>0?.45:1)*(box>=2?.35:1),susSc);
   if(!P.foot&&H(P.x-Sx.x,P.y-Sx.y)<34){Sx.stun=Math.max(Sx.stun,1);P.v*=.92;sh=5}}}
 if(Sx.foot){let qx=0,qy=0;for(const t of [P,...V]){if(t.type==='heli'||t.type==='parked')continue;const dx=Sx.x-t.x,dy=Sx.y-t.y,d=H(dx,dy)||1;if(d<700){const w=1/(d*d);qx+=dx/d*w;qy+=dy/d*w}}
  const na=qx||qy?Math.atan2(qy,qx):Sx.fa;let best=Sx.fa;
  for(const o of [0,.5,-.5,1,-1,1.6,-1.6,2.4,Math.PI]){const a=na+o;if(road(Sx.x+Math.cos(a)*14,Sx.y+Math.sin(a)*14,12)&&road(Sx.x+Math.cos(a)*45,Sx.y+Math.sin(a)*45,12)){best=a;break}}
  Sx.fa=turn(Sx.fa,best,7*dt);const s=(150+Math.min(el,150)*.1)*(1+.05*(star-1))*(Sx.stun>0?.2:1)*dt,nx=Sx.x+Math.cos(Sx.fa)*s,ny=Sx.y+Math.sin(Sx.fa)*s;if(road(nx,ny,12)){Sx.x=nx;Sx.y=ny}Sx.a=Sx.fa}
 for(let i=V.length-1;i>=0;i--){const v=V[i];if((v.life-=dt)<0){V.splice(i,1);continue}const d=H(v.x-Sx.x,v.y-Sx.y);
  if(v.rb&&!Sx.foot&&d<40)bail('Suspect hits the roadblock and bails!');
  if(v.type==='heli'){v.ph+=dt;const tx=Sx.x+Math.cos(v.ph)*70,ty=Sx.y+Math.sin(v.ph)*70,dx=tx-v.x,dy=ty-v.y,dd=H(dx,dy)||1,s=Math.min(440,dd*2+60)*dt;
   v.x+=dx/dd*Math.min(s,dd);v.y+=dy/dd*Math.min(s,dd);v.a=turn(v.a,Math.atan2(dy,dx),6*dt);if(v.army){v.cd=(v.cd||1)-dt;if(v.cd<=0&&d<420){v.cd=1.4;const e=Math.atan2(Sx.y-v.y,Sx.x-v.x)+(Math.random()-.5)*.1;Z.push({x:v.x,y:v.y,vx:Math.cos(e)*1100,vy:Math.sin(e)*1100,life:.45})}}}
  else if(v.type==='off'){const a=Math.atan2(Sx.y-v.y,Sx.x-v.x);v.a=a;
   if(d>60){const s=v.sp*dt,nx=v.x+Math.cos(a)*s,ny=v.y+Math.sin(a)*s;if(road(nx,ny,12)){v.x=nx;v.y=ny}else if(road(nx,v.y,12))v.x=nx;else if(road(v.x,ny,12))v.y=ny}
   v.cd-=dt;if(v.cd<=0&&d<230){v.cd=1.8;const e=a+(Math.random()-.5)*.3;Z.push({x:v.x,y:v.y,vx:Math.cos(e)*900,vy:Math.sin(e)*900,life:.35})}}
  else if(v.type!=='parked'){if(Sx.foot&&d<300&&v.type!=='tank'){dismount(v);continue}copUpdate(v,dt);if(v.type==='tank'){v.cd=(v.cd||2)-dt;if(v.cd<=0&&d<300){v.cd=4;const e=Math.atan2(Sx.y-v.y,Sx.x-v.x);Z.push({x:v.x,y:v.y,vx:Math.cos(e)*700,vy:Math.sin(e)*700,life:.5,s:1})}}if(!Sx.foot&&d<36)Sx.stun=Math.max(Sx.stun,v.type==='swat'||v.type==='apc'?1.8:.6)}}
 for(let i=Z.length-1;i>=0;i--){const z=Z[i];if((z.life-=dt)<0){Z.splice(i,1);continue}
  for(let k=0;k<3;k++){z.x+=z.vx*dt/3;z.y+=z.vy*dt/3;if(H(z.x-Sx.x,z.y-Sx.y)<(Sx.foot?16:22)){if(z.s&&!Sx.foot){bail('Tank shell wrecks the suspect’s car!');Z.splice(i,1);break}return end(true,z.p?'You tased the suspect.':'Backup stopped the suspect.')}}}
 for(let i=strips.length-1;i>=0;i--){const s=strips[i];if((s.life-=dt)<0){strips.splice(i,1);continue}
  if(!Sx.foot&&H(s.x-Sx.x,s.y-Sx.y)<44){Sx.spike=5;strips.splice(i,1);toast('Suspect’s tires are shot')}}
 collide();traffic(dt);cds=cds.map(c=>Math.max(0,c-dt));if(el>300)end(false);sh*=.9}

const R3=new THREE.WebGLRenderer({canvas:$('c'),antialias:true}),scene=new THREE.Scene(),camr=new THREE.OrthographicCamera(-1,1,1,-1,-3000,3000),pool=[];let ca=0,fr=0,cfx=800,cfy=524;
function rs(){vw=innerWidth;vh=innerHeight;R3.setPixelRatio(Math.min(devicePixelRatio,2));R3.setSize(vw,vh,false);const hh=360,ar2=vw/vh;camr.left=-hh*ar2;camr.right=hh*ar2;camr.top=hh;camr.bottom=-hh;camr.updateProjectionMatrix()}addEventListener('resize',rs);rs();
scene.background=new THREE.Color(0x63a742);
scene.add(new THREE.HemisphereLight(0xffffff,0x8a7a6a,1.05));R3.shadowMap.enabled=true;R3.shadowMap.type=THREE.PCFSoftShadowMap;const sun=new THREE.DirectionalLight(0xfff1d6,.7),shc=sun.shadow.camera;sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);shc.left=shc.bottom=-720;shc.right=shc.top=720;shc.near=10;shc.far=1600;shc.updateProjectionMatrix();scene.add(sun,sun.target);
function roadTex(vert){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#4b505b';x.fillRect(0,0,128,128);
 x.fillStyle='#e9edf5';for(const f of[.285,.715]){if(vert)x.fillRect(f*128-1.5,6,3,52);else x.fillRect(6,f*128-1.5,52,3)}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(vert?1:4,vert?4:1);t.anisotropy=Math.min(8,R3.capabilities.getMaxAnisotropy());return t}
const roadM=new THREE.MeshLambertMaterial({color:0x4b505b}),roadH=new THREE.MeshLambertMaterial({map:roadTex(false)}),roadV=new THREE.MeshLambertMaterial({map:roadTex(true)});
const ground=new THREE.Mesh(new THREE.PlaneGeometry(S*12,S*12),new THREE.MeshLambertMaterial({color:0x5c9e3d}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
function wtex(h){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle='#ffffff';x.fillRect(0,0,64,64);
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.fillStyle=Math.random()<.25?'#ffe9a8':'#2c3550';x.fillRect(i*16+3,j*16+4,10,9)}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(4,h/32);return t}
const mats=[];for(const c of[0xd9b26f,0x8e7cd0,0xe0832f,0xd0604f,0xa0a8b8,0x5ea0d9])for(const h of[34,52,74])mats.push(new THREE.MeshLambertMaterial({color:c,map:wtex(h)}));
const matsT=mats.map(m=>{const c=m.clone();c.transparent=true;c.opacity=.28;c.depthWrite=false;return c});
const RAD=3,blocks=[],slabM=new THREE.MeshLambertMaterial({color:0xeeeae0}),dirtM=new THREE.MeshLambertMaterial({color:0x7cc152}),trunkM=new THREE.MeshLambertMaterial({color:0x6b4a2a}),leafM=new THREE.MeshLambertMaterial({color:0x3f9a3a}),roofM=[0x4d86b8,0x4a3f7a,0x3d7a9a,0x8a4a3a,0x6d7380,0x2f8a7a].map(c=>new THREE.MeshLambertMaterial({color:c})),BX=new THREE.BoxGeometry(1,1,1),CY=new THREE.CylinderGeometry(1,1,1,10),SP=new THREE.SphereGeometry(1,12,8);
for(let k=0;k<(2*RAD+1)**2;k++){const a=new THREE.Mesh(BX,slabM),b=new THREE.Mesh(BX,mats[0]),c=new THREE.Mesh(BX,dirtM),d=new THREE.Mesh(BX,roofM[0]),e=new THREE.Mesh(BX,trunkM),f=new THREE.Mesh(BX,leafM),g2=new THREE.Mesh(BX,mats[0]),e2=new THREE.Mesh(BX,trunkM),f2=new THREE.Mesh(BX,leafM),ri=new THREE.Mesh(BX,roadM),re=new THREE.Mesh(BX,roadH),rs=new THREE.Mesh(BX,roadV);a.receiveShadow=c.receiveShadow=b.receiveShadow=b.castShadow=d.castShadow=f.castShadow=g2.castShadow=f2.castShadow=ri.receiveShadow=re.receiveShadow=rs.receiveShadow=true;scene.add(a,b,c,d,e,f,g2,e2,f2,ri,re,rs);blocks.push([a,b,c,d,e,f,g2,e2,f2,ri,re,rs])}
function city(){const ci=Math.round(P.x/S),cj=Math.round(P.y/S);let k=0;
 for(let i=ci-RAD;i<=ci+RAD;i++)for(let j=cj-RAD;j<=cj+RAD;j++){const [a,b,c,d,e,f,g2,e2,f2,ri,re,rs]=blocks[k++];
  const ix=i*S,iz=j*S,hasE=hasRoad(i,j,1,0),hasS=hasRoad(i,j,0,1),pol=i===2&&j===1;
  ri.scale.set(R,.6,R);ri.position.set(ix,.25,iz);
  re.visible=hasE;if(hasE){re.scale.set(S-R,.6,R);re.position.set(ix+S/2,.25,iz)}
  rs.visible=hasS;if(hasS){rs.scale.set(R,.6,S-R);rs.position.set(ix,.25,iz+S/2)}
  const hash=bhash(i,j);
  const h=hash%3,bh=[38,60,88][h]+((hash>>>2)%5)*8,w=S-R,cx=i*S+S/2,cz=j*S+S/2;
  const ci2=(hash>>>5)%6,isPark=(hash%9)===0,hasTier=!isPark&&(hash%3)===0;
  a.scale.set(w,3,w);a.position.set(cx,1.5,cz);c.scale.set(w-16,3.8,w-16);c.position.set(cx,1.9,cz);c.visible=!pol;
  const ox2=cx-P.x,oz2=cz-P.y,tt=(ox2+oz2)*.707,oc=tt>0&&tt<460&&Math.abs(oz2-ox2)*.707<w/2+40;
  const bw=w-(62+((hash>>>7)%20));
  b.visible=!isPark&&!pol;d.visible=!isPark&&!oc&&!pol;g2.visible=hasTier&&!oc&&!pol;
  if(!isPark){
   b.scale.set(bw,bh,bw);b.position.set(cx,3+bh/2,cz);b.material=(oc?matsT:mats)[ci2*3+h];
   d.scale.set(bw+6,5,bw+6);d.position.set(cx,3+bh+2.5,cz);d.material=roofM[(ci2+2)%6];
   if(hasTier){const th=18+((hash>>>9)%18);g2.scale.set(bw*.62,th,bw*.62);g2.position.set(cx,3+bh+5+th/2,cz);g2.material=mats[ci2*3+((h+1)%3)]}
  }
  const tx=cx+(((i*5+j*11)&1)*2-1)*88,tz=cz+(((i*3+j*7)&1)*2-1)*88;e.scale.set(4,10,4);e.position.set(tx,8.8,tz);f.scale.set(14,14,14);f.position.set(tx,20.8,tz);
  e.visible=f.visible=!pol;
  e2.visible=f2.visible=isPark&&!pol;
  if(isPark){e2.scale.set(4,12,4);e2.position.set(cx-30,9.8,cz+24);f2.scale.set(17,17,17);f2.position.set(cx-30,23.8,cz+24)}}}
const bm=c=>new THREE.MeshLambertMaterial({color:c}),LR=new THREE.MeshBasicMaterial({color:0xff3b4e}),LB=new THREE.MeshBasicMaterial({color:0x3d8bff}),GM=new THREE.MeshBasicMaterial({color:0xffe14d}),HL=new THREE.MeshBasicMaterial({color:0xfff2b0}),TL=new THREE.MeshBasicMaterial({color:0xd02030}),DK=bm(0x111318),GL=bm(0x9ec4ff);
function box(g,m,sx,sy,sz,x,y,z){const o=new THREE.Mesh(BX,m);o.scale.set(sx,sy,sz);o.position.set(x,y,z);o.castShadow=true;g.add(o);return o}
function vehicle(col,L,W,h,lt,ex){const g=new THREE.Group(),m=bm(col);
 for(const a of[-.32,.32])for(const b of[-.5,.5]){const w=new THREE.Mesh(BX,DK);w.scale.set(9,9,W*.16);w.position.set(L*a,4.5,W*b);w.castShadow=true;g.add(w)}
 box(g,m,L,h*.5,W,0,4.5+h*.25,0);box(g,GL,L*.5,h*.45,W*.88,-L*.06,4.5+h*.5+h*.22,0);for(const b of[-.3,.3]){box(g,HL,2,2.5,3.5,L*.5,4.5+h*.3,W*b);box(g,TL,2,2.5,3.5,-L*.5,4.5+h*.3,W*b)}
 if(lt){box(g,LR,3,2,W*.36,-L*.06,4.5+h*.95,-W*.2);box(g,LB,3,2,W*.36,-L*.06,4.5+h*.95,W*.2)}
 if(ex)ex(g);return g}
function person(c){const g=new THREE.Group(),b=new THREE.Mesh(BX,bm(c)),h=new THREE.Mesh(BX,bm(0xf1c9a5));b.scale.set(6,11,6);b.position.y=6;h.scale.setScalar(6);h.position.y=15;g.add(b,h);return g}
function heli(army){const g=new THREE.Group(),m=bm(army?0x2f3d22:0x161b26),b=new THREE.Mesh(BX,m),r=new THREE.Group();b.scale.set(40,13,13);g.add(b);box(g,m,26,2.5,2.5,-30,2,0);
 box(r,DK,70,.8,3,0,0,0);box(r,DK,3,.8,70,0,0,0);r.position.y=9;g.add(r);g.userData.rot=r;return g}
/* ---- police station (fixed in world at block 2,1) ---- */
(function(){const g=new THREE.Group();
 const lc=document.createElement('canvas');lc.width=256;lc.height=128;const lx=lc.getContext('2d');lx.scale(256/208,128/132);
 lx.fillStyle='#3a3f4a';lx.fillRect(0,0,208,132);lx.fillStyle='#e8ecf5';
 for(let q=0;q<6;q++)lx.fillRect(24+32*q-1,44,2,48);lx.fillRect(24,43,160,2);lx.fillRect(24,91,160,2);
 const lot=new THREE.Mesh(BX,new THREE.MeshLambertMaterial({map:new THREE.CanvasTexture(lc)}));lot.scale.set(208,.8,132);lot.position.set(800,3.4,524);lot.receiveShadow=true;g.add(lot);
 const body=box(g,new THREE.MeshLambertMaterial({color:0xd5ddee,map:wtex(56)}),200,56,80,800,3.8+28,414);body.receiveShadow=true;
 box(g,bm(0x5b6475),208,5,88,800,3.8+58.5,414);box(g,bm(0x7b8496),60,8,30,830,3.8+65.5,420);
 const sc=document.createElement('canvas');sc.width=256;sc.height=64;const sx=sc.getContext('2d');sx.fillStyle='#16367a';sx.fillRect(0,0,256,64);sx.fillStyle='#ffc43d';sx.fillRect(0,54,256,6);
 sx.fillStyle='#fff';sx.font='bold 40px "Trebuchet MS",sans-serif';sx.textAlign='center';sx.textBaseline='middle';sx.fillText('POLICE',128,28);
 box(g,new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(sc)}),120,16,3,800,3.8+46,455.6);
 box(g,bm(0x1a3a6a),18,22,2,800,3.8+11,455);box(g,bm(0xd8d8d0),40,2,10,800,3.8+1,460);
 for(const x of[736,864]){const c=vehicle(0xe8ecf5,34,18,10,1);c.position.set(x,3.8,524);c.rotation.y=-Math.PI/2;g.add(c)}
 scene.add(g)})();
function buildPlayerCar(){const ct=CAR_TYPES[cfg.type],col=CAR_COLORS[cfg.col],ls=LIGHT_STYLES[cfg.light].id;
 return vehicle(col,ct.L,ct.W,ct.h,0,g=>{
  if(ls!=='none'){
   const m1=ls==='bb'?LB:ls==='aw'?GM:LR,m2=ls==='bb'?LB:ls==='aw'?HL:LB;
   box(g,m1,3,2,ct.W*.36,-ct.L*.06,4.5+ct.h*.95,-ct.W*.2);
   box(g,m2,3,2,ct.W*.36,-ct.L*.06,4.5+ct.h*.95,ct.W*.2);
  }
  if(ct.spoiler){box(g,DK,3,1.5,ct.W*.9,-ct.L*.45,4.5+ct.h*.85,0);box(g,DK,2,3,2,-ct.L*.45,4.5+ct.h*.65,-ct.W*.3);box(g,DK,2,3,2,-ct.L*.45,4.5+ct.h*.65,ct.W*.3)}
  if(ct.scoop){box(g,DK,8,2.5,6,ct.L*.2,4.5+ct.h*.58,0)}
 })}
function build(e){const t=e.type,g=new THREE.Group();
 if(e.vx!==undefined){box(g,GM,16,2,2,0,10,0);return g}
 if(t===undefined){if(e.t!==undefined){g.add(new THREE.Mesh(SP,new THREE.MeshBasicMaterial({color:0xff8c28,transparent:true})));return g}
  box(g,bm(0xd8dde8),44,1.5,8,0,1.5,0);for(let q=-18;q<=18;q+=9)box(g,LR,2,2.5,10,q,2,0);return g}
 if(t==='off')return person(0x3d8bff);if(t==='heli')return heli(e.army);
 if(t==='tank')return vehicle(0x3b4a2c,56,28,10,0,g=>{box(g,bm(0x2f3b24),26,7,18,0,18,0);const b=new THREE.Mesh(CY,DK);b.scale.set(2,34,2);b.rotation.z=Math.PI/2;b.position.set(26,19,0);g.add(b)});
 if(t==='apc')return vehicle(0x2d3a2a,46,24,15,1);if(t==='swat')return vehicle(0x10131b,46,22,14,1);
 if(t==='parked')return e.big?vehicle(0x10131b,46,22,14,1):vehicle(0x222a3c,34,18,10,1);
 if(t==='patrol')return vehicle(0x222a3c,34,18,10,1);if(t==='ab')return vehicle(0x7a5d1a,34,18,10);if(t==='pcar')return buildPlayerCar();
 if(t==='bus')return vehicle(e.col,60,22,22);
 if(t==='ice')return vehicle(e.col,42,20,15,0,g=>{const c=new THREE.Mesh(new THREE.ConeGeometry(6,14,8),bm(0xffe0a0));c.position.y=29;g.add(c)});
 if(t==='gas')return vehicle(e.col,36,18,10,0,g=>{const c=new THREE.Mesh(CY,bm(0xb83d12));c.scale.set(7,16,7);c.rotation.x=Math.PI/2;c.position.y=18;g.add(c);box(g,GM,4,4,4,0,28,0)});
 return vehicle(e.col,36,18,10)}
function ens(e,slot,fn){if(!e[slot]){const m=fn();scene.add(m);pool.push(m);e[slot]=m;m.userData.e=e;m.userData.slot=slot}const m=e[slot];m.userData.f=fr;return m}
function place(m,e,r){m.position.set(e.x,e.gy||0,e.y);m.rotation.y=-(e.a||0)}
function sync(L){for(const e of L){if(!e)continue;const m=ens(e,'m',()=>build(e));place(m,e);
 if(e.vx!==undefined)m.rotation.y=-Math.atan2(e.vy,e.vx);
 else if(e.type==='heli'){m.position.y=60+Math.sin(T*3)*3;m.userData.rot.rotation.y=T*40}
 else if(e.t!==undefined&&!e.type){const r=20+e.t*230;m.scale.setScalar(r);m.position.y=r*.3;m.children[0].material.opacity=Math.max(0,.85-e.t*1.3)}}}
const ar=$('arr'),ring=$('ring'),ra=$('ra'),rd=$('rd'),mg=$('mm').getContext('2d');
function mini(){const m=140,k=m/3200;mg.fillStyle='rgba(14,18,28,.88)';mg.fillRect(0,0,m,m);mg.strokeStyle='#4a546b';mg.lineWidth=3;mg.beginPath();
 const x0=Math.floor((P.x-1600)/S),x1=Math.ceil((P.x+1600)/S),y0=Math.floor((P.y-1600)/S),y1=Math.ceil((P.y+1600)/S);
 for(let gx=x0;gx<=x1;gx++)for(let gy=y0;gy<=y1;gy++){
  const X=m/2+(gx*S-P.x)*k,Y=m/2+(gy*S-P.y)*k;
  if(hasRoad(gx,gy,1,0)){mg.moveTo(X,Y);mg.lineTo(X+S*k,Y)}
  if(hasRoad(gx,gy,0,1)){mg.moveTo(X,Y);mg.lineTo(X,Y+S*k)}
 }mg.stroke();mg.lineWidth=1;
 const dot=(o,c,r)=>{mg.fillStyle=c;mg.beginPath();mg.arc(m/2+(o.x-P.x)*k,m/2+(o.y-P.y)*k,r,0,7);mg.fill()};
 for(const v of C)dot(v,'#667',1.5);dot(Sx,'#ffc43d',4);for(const v of V)dot(v,v.type==='heli'?'#fff':'#ff4057',3);dot(P,'#3d8bff',4)}
function render(dt){fr++;const f=Math.floor(T*8)%2;LR.color.setHex(f?0xff3b4e:0x2a0a10);LB.color.setHex(f?0x0a1230:0x3d8bff);GM.color.setHex(Math.floor(T*4)%2?0xffe14d:0xc0392b);
 ca=-3*Math.PI/4;
 const tg=gh(P.x,P.y);P.gy=P.gy===undefined?tg:P.gy+(tg-P.gy)*Math.min(1,14*dt);
 const lean=((K.d||K.arrowright?1:0)-(K.a||K.arrowleft?1:0))*P.v*.0003,pc2=ens(P,'m',()=>buildPlayerCar()),pp=ens(P,'mp',()=>person(0xffffff));
 pc2.visible=!P.foot;pp.visible=!!P.foot;place(pc2,P);place(pp,P);pc2.rotation.x=lean;
 const pil=()=>{const c=new THREE.Mesh(CY,new THREE.MeshBasicMaterial({color:0xffc43d,transparent:true,opacity:.35,fog:false}));c.scale.set(3,400,3);c.position.y=200;return c},sc=ens(Sx,'m',()=>{const g=vehicle(0xf5b021,34,18,10);g.add(pil());return g}),sp=ens(Sx,'mp',()=>{const g=person(0xffc43d);g.add(pil());return g});sc.visible=!Sx.foot;sp.visible=!!Sx.foot;place(sc,Sx);place(sp,Sx);
 sync([...V,...C,...Z,...fx,...strips,ab,pc]);city();ground.position.set(Math.round(P.x/S)*S,0,Math.round(P.y/S)*S);sun.position.set(P.x+350,700,P.y+250);sun.target.position.set(P.x,0,P.y);
 const w=st==='intro'?Math.sin(clamp(it/INTRO,0,1)*Math.PI)*.55:0,D=(vw>700?vw*.19:0)*720/vh*tl;
 const txc=P.x+Math.cos(P.a)*P.v*.2+(Sx.x-P.x)*w-D*.7071,tyc=P.y+Math.sin(P.a)*P.v*.2+(Sx.y-P.y)*w+D*.7071;
 if(st==='title'||st==='end'){cfx=txc;cfy=tyc}
 const k2=Math.min(1,dt*(st==='intro'?2.5:5));cfx+=(txc-cfx)*k2;cfy+=(tyc-cfy)*k2;camr.position.set(cfx+400+(Math.random()-.5)*sh,700,cfy+400+(Math.random()-.5)*sh);camr.lookAt(cfx,0,cfy);R3.render(scene,camr);
 for(let i=pool.length-1;i>=0;i--){const m=pool[i];if(m.userData.f!==fr){scene.remove(m);if(m.userData.e[m.userData.slot]===m)m.userData.e[m.userData.slot]=null;pool.splice(i,1)}}
 const v=new THREE.Vector3(Sx.x,22,Sx.y).project(camr),vis=v.z<1&&Math.abs(v.x)<.92&&Math.abs(v.y)<.88;
 ar.style.left=(v.x+1)/2*vw+'px';ar.style.top=((1-v.y)/2*vh-34)+'px';ar.style.display=vis?'block':'none';
 const dx=Sx.x-P.x,dz=Sx.y-P.y,fw=dx*Math.cos(ca)+dz*Math.sin(ca),rx=-dx*Math.sin(ca)+dz*Math.cos(ca),l=H(rx,fw)||1,rr=Math.min(vw,vh)*.3;
 ring.style.left=vw/2+rx/l*rr+'px';ring.style.top=vh*.5-fw/l*rr+'px';ring.style.opacity=vis?.55:1;ra.style.transform='rotate('+Math.atan2(rx,fw)+'rad)';rd.textContent=Math.round(l/10)+' m';mini()}
function hud(){$('fill').style.width=Math.min(100,el/3)+'%';const l=Math.max(0,300-el);$('tm').textContent=Math.floor(l/60)+':'+String(Math.floor(l%60)).padStart(2,'0');
 $('hint').textContent=Sx.foot?'Suspect is on foot. Tase them with F.':boxT>.3?'Boxed in: '+boxT.toFixed(1)+' of 6s':Sx.spike>0?'Suspect’s car is crippled.':P.cd>0?'Taser recharging':!P.foot&&!road(P.x,P.y,0)?'Off-road: slower':'';
 $('st').textContent='★'.repeat(star)+'☆'.repeat(5-star);$('stars').textContent='★'.repeat(star)+'☆'.repeat(5-star);$('cv').textContent=cash;$('sv').textContent=bonus();$('menu').hidden=!menu;
 if(menu){const h='<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px"><span>Threat level '+'★'.repeat(star)+'☆'.repeat(5-star)+'</span><span><button onclick="setStar(-1)">−</button> <button onclick="setStar(1)">+</button></span></div>'+BK.map((b,i)=>{const lk=star<b.s;return '<button class="o" '+(cds[i]>0||lk?'disabled':'')+' onclick="call('+i+')"><kbd>'+(i+1)+'</kbd><span>'+b.n+'<small>'+b.d+'</small></span><em>'+(lk?'★'+b.s:cds[i]>0?Math.ceil(cds[i])+'s':'Ready')+'</em></button>'}).join('');if(hud.c!==h){hud.c=h;$('opts').innerHTML=h}}}
let last=0;function loop(t){requestAnimationFrame(loop);T=t/1000;const dt=Math.min(.05,(t-last)/1000||0);last=t;
 if(st==='play')update(dt*(menu?.25:1));else if(st==='intro')intro(dt);
 tl+=((st==='title'?1:0)-tl)*Math.min(1,dt*(st==='title'?20:2.5));
 if(P){render(dt);if(st==='play')hud()}}
function renderGarage(){
 $('car-types').innerHTML=CAR_TYPES.map((c,i)=>`<button type="button" class="g-btn${cfg.type===i?' active':''}" data-t="${i}">${c.n}</button>`).join('');
 $('car-colors').innerHTML=CAR_COLORS.map((c,i)=>`<button type="button" class="g-col${cfg.col===i?' active':''}" data-c="${i}" style="background:#${c.toString(16).padStart(6,'0')}"></button>`).join('');
 $('car-lights').innerHTML=LIGHT_STYLES.map((l,i)=>`<button type="button" class="g-btn${cfg.light===i?' active':''}" data-l="${i}">${l.n}</button>`).join('');
 const refresh=()=>{if(P&&P.m){scene.remove(P.m);P.m=null}renderGarage()};
 $('car-types').querySelectorAll('button').forEach(b=>b.onclick=()=>{cfg.type=+b.dataset.t;refresh()});
 $('car-colors').querySelectorAll('button').forEach(b=>b.onclick=()=>{cfg.col=+b.dataset.c;refresh()});
 $('car-lights').querySelectorAll('button').forEach(b=>b.onclick=()=>{cfg.light=+b.dataset.l;refresh()});
}
$('go').onclick=()=>{startIntro();$('end-stats').hidden=true;$('go').blur()};
renderGarage();reset();ui('title');requestAnimationFrame(loop);
