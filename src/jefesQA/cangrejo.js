import a0 from "./cangrejo/0.webp"
import a1 from "./cangrejo/1.webp"
import a2 from "./cangrejo/2.webp"
import a3 from "./cangrejo/3.webp"
import a4 from "./cangrejo/4.webp"
import a5 from "./cangrejo/5.webp"
import a6 from "./cangrejo/6.webp"
import a7 from "./cangrejo/7.webp"
export async function create(canvas,bridge){
const images=await Promise.all([a0,a1,a2,a3,a4,a5,a6,a7].map(async src=>{const el=new Image();el.src=src;await el.decode();return el}))

const ctx=canvas.getContext('2d')
ctx.scale(1.6,1.6)
const colors=new Map()
function color(c){if(!colors.has(c))colors.set(c,'#'+c.toString(16).padStart(6,'0'));return colors.get(c)}
function paint(op,x,y,w,h,c,a,l,s,e,sy,clip){
 ctx.globalAlpha=a
 if(op==='P'){ctx.save();ctx.translate(x,y);ctx.rotate(clip);ctx.drawImage(images[c],l,s,e,sy,-(s===384?120:72)*w/e,-205*h/sy,w,h);ctx.restore();return}
 if(op=="A"){ctx.save();ctx.translate(x,y);ctx.rotate(clip);ctx.scale(1,-1);ctx.drawImage(images[c],l,s,e,sy,-w/2,0,w,h);ctx.restore();return}
 if(op=='V'){ctx.save();ctx.translate(x,y);ctx.scale(1,-1);ctx.drawImage(images[c],l,s,e,sy,0,-h,w,h);ctx.restore();return}
 if(op=='I'){
 let dh=min(h,max(0,clip-y));if(dh>0)ctx.drawImage(images[c],l,s,e,sy*dh/h,x,y,w,dh)
 return
 }
 ctx.strokeStyle=ctx.fillStyle=color(c)
 if(op=='R'){ctx.fillRect(x,y,w,h);return}
 if(op=='T'){ctx.font=(h?'bold ':'')+w+'px '+(h==2?'Georgia,serif':'system-ui,sans-serif');ctx.textAlign='center';ctx.fillText(bridge.tr?bridge.tr(l):l,x,y,427);return}
 ctx.beginPath()
 if(op=='L'){ctx.moveTo(x,y);ctx.lineTo(w,h);ctx.lineWidth=l;ctx.stroke();return}
 if(op=='G'){ctx.save();ctx.translate(x,y);ctx.scale(w,h);let gr=ctx.createRadialGradient(0,0,0,0,0,1);gr.addColorStop(0,color(c));gr.addColorStop(1,color(c)+'00');ctx.fillStyle=gr;ctx.fillRect(-1,-1,2,2);ctx.restore();return}
 ctx.ellipse(x,y,w,h,0,s,e)
 if(l){ctx.lineWidth=l;ctx.stroke()}else ctx.fill()
}
const W=450,H=800,pi=Math.PI,TAU=pi*2,{sin,cos,pow,floor,abs,max,min}=Math,cl=x=>min(1,max(0,x)),ease=x=>cl(x)**2*(3-2*cl(x)),frac=x=>x-floor(x)
const navy=0x041126,gold=0xffdb8f,ice=0xbaf7ff,teal=0x4af9e2,red=0xff6556,white=0xfff7e6
let t=0,points=0,hit=false,held=false,winAt=0,auto=false
let dx=0,dy=0,waitCall=0,roar=()=>{},calm=false
const emit=(op,x,y,w,h,c,a,...args)=>{if(a>0&&w!==undefined)paint(op,x+dx,y+dy,op==="L"?w+dx:w,op==="L"?h+dy:h,c,cl(a),...args)}
const rect=(x,y,w,h,c,a=1)=>emit('R',x,y,w,h,c,a)
const oval=(x,y,w,h,c,a=1,l=0,s=0,e=TAU)=>{if(w>0&&h>0)emit('E',x,y,w,h,c,a,l,s,e)}
const glow=(x,y,w,h,c,a=1)=>{if(w>0&&h>0)emit('G',x,y,w,h,c,a,0,0,TAU)}
const line=(x,y,X,Y,l,c,a=1)=>emit('L',x,y,X,Y,c,a,l)
const txt=(s,y,size,c=white,b=1,x=225,a=1)=>emit('T',x,y,size,b,c,a,s)
const img=(i,x,y,w,h,a=1,sx=0,sy=0,sw=512,sh=768,clip=900)=>emit('I',x,y,w,h,i,a,sx,sy,sw,sh,clip)
function foam(x,y,r,power,phase,side=0){
 for(let j=0;j<42;j++){
 let a=j*2.4+phase*.6,u=frac(j*.618+phase*.58),k=r*(.65+.39*u)
 if(side && (sin(a)<0?-1:1)!==side)continue
 oval(x+cos(a)*k,y+sin(a)*k*.29,2+5*sin(pi*u),1.1+1.4*sin(pi*u),j%3?ice:teal,power*sin(pi*u)*.82)
 }
}
function burst(x,y,u,size,c=ice){
 if(u<0||u>1)return
 for(let i=0;i<3;i++)oval(x,y,(u+.04)*size*(1+i*.19),(u+.04)*size*(.28+i*.06),c,(1-u)**2*.86,2.8-i*.8)
 for(let i=0;i<48;i++){
 const A=i*2.4,r=size*u*(.35+frac(i*.67)),h=size*(.16+.74*frac(i*.39)),X=x+r*cos(A),Y=y+r*.26*sin(A)-4*u*(1-u)*h
 line(X,Y,X+4*cos(A),Y-(1-2*u)*11,1+i%3,c,(1-u)**.5)
 }
}
function bar(y,w,amount,c){
 rect(225-w/2-2,y-2,w+4,11,navy);rect(225-w/2,y,w,7,0x31415a);rect(225-w/2,y,w*cl(amount),7,c);rect(225-w/2,y,w*cl(amount),1.8,white,.57)
}
function ocean(){
 rect(0,0,W,H,0x081e39);glow(218,414,410,515,0x078f94,.91)
 for(let j=0;j<36;j++){
 const y=105+j*17+3*sin(t*2+j)
 for(let k=0;k<6;k++){
 const x=500*frac(k*.167+sin(j*44)*.55+t*.018)-45
 let z=(.5+.5*sin(j+k*3+t*2))
 oval(x,y,18+31*z,5+4*z,0x47c4d4,.045+.17*z,1+z,3.1+z,5.2+z)
 oval(x+4,y+5,26+20*z,6,0x020f2e,.26,3,.3,2.6)
 }}
 for(let j=1;j<95;j++){let x=510*frac(j*.618+t*.12)-35,y=820*frac(j*.14+t*.82);line(x,y,x-4,y+11,1,ice,.145)}
}
function intro(){
 img(0,-42,-2,536,804);rect(0,0,W,H,navy,.34)
 glow(222,375,340,325,0x321342,.65);img(1,15,26+6*sin(t*3),420,630)
 for(let j=0;j<45;j++)oval(450*frac(j*.618),706-550*frac(j*.375+t*.15),1.8,1.8,gold,.7*abs(sin(t*2+j)))
 rect(0,0,450,97,navy,.8);txt('F A R O   E N   L A   T O R M E N T A',43,13,gold);txt('ARRECIFE ROJO    /    JEFE  02',72,12,ice)
 rect(0,598,450,202,navy,.93);txt('REY CANGREJO',664,36,white,2);txt('La guardia del arrecife',700,21,gold,2)


 rect(50,711,350,37,0x13615f);txt('JUGAR COMBATE COMPLETO',735,14,white)
 rect(50,754,350,37,0x493046);txt('PROBAR DESDE EL LLAMADO  ·  50 %',778,14,gold)
}
let roundTwo=false,clawIndex,moveTime,parried,lead,reachOut,openerHits
function wounded(a){return a.hp<=a.max*.1+.001}
function idleArm(a){return roundTwo?a.dead:wounded(a)}
let formation,lag,started=false,fx,wave,deadAt,stop,pressed,phase,p,g,boss,arms,arm,visit,next,mini,bolts,shot,charge,ram,events,flash,block,impact
const sx=x=>x,sy=y=>y
function unit(type,hp,x,y,r){return {type,hp,max:hp,x,y,r,start:t,lit:-1}}
function phaseTo(n){
 phase=n;p=0;arm=null;events.push([n,Math.round(t),Math.round(g.hp)])
 charge=0;ram=n===4?4.9:5.1
 if(n===1){next=roundTwo?.82:1.3;visit=roundTwo?3:0}
 if(n===2){for(let a of wave)pop(a);wave=[];boss.x=225;boss.y=300;boss.hp=boss.max*.5}
 if(n===4){boss.x=225;boss.y=300}

 if(n===2||n===4)next=n===4?1.3:2
 if(n===3){waitCall=2.1;roar();mini=unit('mini',3560,225,334,70);mini.start=t+1.4;next=2.2}
}
function reset(){
 waitCall=0;roundTwo=false;parried=false;moveTime=0;clawIndex=0;lead=false;openerHits=0;reachOut=0
 t=lag=deadAt=pressed=shot=impact=0;formation=0;started=true;stop=false;fx=[];wave=[];bolts=[];events=[];flash=block=-1
 g={hp:1650,taps:5,lamp:-1.57};boss=unit('king',18200,225,300,111)
 arms=[unit('arm',2220,0,0,61),unit('arm',2220,0,0,61)];arm=mini=null
 phaseTo(0)
}
function spawn(n,y){
 formation++;if(phase===4)n=[4,5,3,5][formation%4]
 for(let i=0;i<n;i++){
 const x=55+i*340/(n-1),a=unit('crab',76,x,y+13*sin(i*3.7+t),32)
 a.start=t+(formation%2?i*.17:abs(i-(n-1)/2)*.32);a.i=i;a.ox=x;a.oy=a.y;a.pattern=formation%3;a.speed=(phase===4?47:30)+i%2*4
 if(phase===4&&i===(formation%2?0:n-1)){a.guard=true;a.hp=a.max=152}
 wave.push(a)
 }}
function guard(){return wave.find(a=>a.guard&&!a.dead&&t>a.start+.5)}
function active(){
 let all=wave.filter(a=>!a.dead&&t>a.start+.49)
 if(arm&&t>arm.start+.65&&t-arm.start<arm.span-.38)all.push(arm)
 if(phase===3&&t>mini.start+.59)all.push(mini)
 if((!phase||phase===4)&&p>1.05)all.push(boss)
 return all
}
function target(){
 const rank=a=>a.type==='crab'&&a.y>415?a.y+250:a.y
 return active().sort((a,b)=>rank(b)-rank(a))[0]
}
function hurt(d){g.hp=bridge.damage(d/1650)*1650;flash=t;if(!g.hp){stop=true;deadAt=t}}
function pop(a){a.dead=true;fx.push({x:a.x,y:a.y,t,splash:a.r})}
function damage(a,d,touch){
 if(!a||a.dead||deadAt)return
 if(a===arm&&touch&&t-arm.start>2.45&&t-arm.start<3.54){a.strike=true;a.cancel=true}
 a.lit=t;fx.push({t,x:a.x,y:a.y-13,tap:touch})
 if(a===boss){
 if(!phase){
 boss.hp=max(boss.max*.75,boss.hp-d)
 if(boss.hp<=boss.max*.75)phaseTo(1)
 return
 }
 if(phase===4&&!charge&&guard())d*=.35
 if(charge){charge-=d;if(charge<=0){block=t;charge=0;ram=phase===4?5.3:7}}
 if(t-block<1.9)d*=1.7
 boss.hp=max(0,boss.hp-d)
 if(!boss.hp){deadAt=t;roar()}
 return
 }
 if(a===mini&&mini.warn&&touch){mini.count++;if(mini.count===2)mini.stun=true}
 if(a.type==='arm'&&!roundTwo){
 a.hp=max(.1*a.max,a.hp-d)
 boss.hp=boss.max*(.5+.25*(arms[0].hp+arms[1].hp-.2*a.max)/(1.8*a.max))
 if(wounded(a)){
 fx.push({x:a.x,y:a.y,t,splash:43});arm=null;next=p+.65
 if(arms.every(wounded))phaseTo(2)
 }
 return
 }
 a.hp=max(0,a.hp-d)
 if(a.hp<=0){
 pop(a)
 if(a.guard)g.taps=min(5,g.taps+1)
 if(a===mini){roundTwo=true;phaseTo(1)}
 if(a===arm){arm=null;next=p+.65;if(arms.every(e=>e.dead))phaseTo(4)}
 }}
function tap(x,y){
 if(deadAt||g.taps<1||waitCall>1e-8)return
 if(!phase&&lead&&!parried&&Math.hypot(x-(225+(clawIndex?129:-129)),y-410)<77){
 g.taps--;pressed++;parried=true;damage(boss,96,true);return
 }
 let a=active().map(a=>({a,d:Math.hypot(x-a.x,y-a.y+(12))})).filter(b=>b.d<b.a.r+6).sort((a,b)=>a.d-b.d)[0]?.a
 if(a){g.taps--;pressed++;damage(a,96,true)}
}
function step(dt){
 lag+=dt
 while(lag>=1/60-1e-9){
 const h=1/60;lag-=h;if(waitCall>1e-8){waitCall=max(0,waitCall-h);continue}t+=h;if(deadAt)continue
 p+=h;g.taps=min(5,g.taps+h/1.18)
 if(!phase){
 moveTime=p%4.4;clawIndex=floor(p/4.4)%2
 boss.y=370;boss.x=225
 if(moveTime<.1)parried=false
 lead=moveTime>1.92&&moveTime<3.18
 reachOut=parried?0:ease((moveTime-3.18)/.42)*(1-ease((moveTime-3.76)/.55))
 if(moveTime>=3.6&&openerHits<=floor(p/4.4)){openerHits++;if(!parried)hurt(82)}
 }
 if(phase===2&&p>=1.36)phaseTo(3)
 if(phase===1){
 if(!arm&&p>=next){
 let i=visit%2;if(idleArm(arms[i]))i=1-i
 arm=arms[i];arm.side=i;arm.start=t;arm.span=4.7;arm.strike=false
 arm.cancel=false;arm.slam=0
 ;[arm.bx,arm.by]=[[97,591],[348,530],[128,475],[351,606],[100,529],[322,474]][visit%6]
 spawn(3,259);visit++
 }
 if(arm){
 let age=t-arm.start
 const r=arm.bx<225?1:-1
 let reach=arm.cancel?0:ease((age-3.47)/.31)*(1-ease((age-3.9)/.46))
 let angle=Math.atan2(225-arm.bx,arm.by-564)
 arm.angle=angle*reach-r*.27*ease((age-2.45)/.75)*(1-reach)
 arm.len=123+(Math.hypot(225-arm.bx,arm.by-564)+20-123)*reach
 arm.x=arm.bx+sin(arm.angle)*arm.len*.7
 arm.y=arm.by-cos(arm.angle)*arm.len*.7+10
 if(age>=3.78&&!arm.strike){arm.strike=true;arm.slam=t;hurt(103)}
 if(age>arm.span){arm=null;next=p+.35}
 }}
 if((phase===3||phase===4)&&p>=next){
 spawn(phase===3?2:phase===4?4:3,phase===3?213:390)
 next=p+(phase===4?5.9:7.2)
 }
 if(phase===3){
 const a=t-mini.start
 if(a>=0)for(const c of arms)c.hp=min(c.max*.5,c.hp+c.max*h*.015)
 let cycle=max(0,a-.8)%3.2,side=floor(max(0,a-.8)/3.2)%2?1:-1
 mini.cycle=cycle;mini.x=225+side*128*sin(pi*cl(cycle/3.2))*(1-ease((cycle-1.3)/.69))
 mini.y=334+172*(ease((cycle-1.32)/.64)-ease((cycle-2.07)/.9))
 mini.warn=a>.8&&cycle>.25&&cycle<1.93
 if(cycle<.24){mini.stun=false;mini.count=0}
 if(mini.stun)mini.y=334+17*sin(cycle*5)
 if(!mini.stun&&cycle>=1.96&&!mini.hit){hurt(212);mini.hit=true}
 if(cycle<1)mini.hit=false
 }
 if(phase===4){
 const fast=phase===4
 boss.x=225+(fast?56:25)*sin(p*(fast?1.4:.85))
 ram-=h
 if(!charge&&ram<=0){charge=fast?304:268;ram=fast?2.1:2.65}
 if(charge&&ram<=0){hurt(fast?235:143);impact=t;ram=fast?4.9:6;charge=0}
 const lunge=impact&&t-impact<.73?1-ease((t-impact-.08)/.64):charge?ease((.3-ram)/.3):0
 boss.x+=(225-boss.x)*lunge
 boss.y=300-(charge?34:0)*ease((2.1-ram)*2)*(1-lunge)+203*lunge
 }
 for(let a of wave)if(!a.dead&&t>a.start+.8){
 a.y+=h*a.speed*(a.pattern===2&&a.i%2?1.46:1);a.x=a.ox+(a.pattern===1?28*sin((t-a.start-.8)*2.5):0)+(225-a.ox)*cl((a.y-a.oy)/(595-a.oy))*.78
 if(a.y>=540){pop(a);hurt(77)}
 }
 wave=wave.filter(a=>!a.dead)
 shot-=h;let aim=target()
 if(aim){
 g.lamp=Math.atan2(aim.y-528,aim.x-225)
 if(shot<=0){shot=.33;bolts.push({a:aim,x:225,y:517})}
 }
 for(let b of bolts){
 const a=b.a,dx=a.x-b.x,dy=a.y-12-b.y,d=Math.hypot(dx,dy)
 if(!active().includes(a)){b.dead=true;continue}
 if(d<15){b.dead=true;damage(a,38*bridge.power,false)}
 else{b.dx=dx/d*14;b.dy=dy/d*14;b.x+=b.dx;b.y+=b.dy}
 }
 bolts=bolts.filter(b=>!b.dead);fx=fx.filter(f=>t-f.t<.63)
 }}
function done(){return deadAt&&t-deadAt>2.7}
function demo(){
 if(!phase&&p<4.3||phase===3&&p<4.5||phase===1&&visit===1)return
 if(deadAt||Math.round(t*30)%26!==0)return
 if(!phase&&lead&&!parried){tap(225+(clawIndex?129:-129),410);return}
 let a=(!charge&&guard())||active().find(a=>a.type!=='crab')||target()
 if(a&&(g.taps>=2.7||charge||phase===3&&mini.warn&&!mini.stun||arm&&t-arm.start>2.8))tap(a.x,a.y)
}
function surface(s){
 const age=t-s.start
 if(age<0)return
 const e=s.e
 if(e&&e.dead){if(s.death==null)s.death=t;burst(sx(e.x),sy(e.y),(t-s.death)/.48,31);return}
 const x=sx(e?e.x:s.x),y=sy(e?e.y:s.y),u=ease((age-.18)/.62),v=cl(age/.39)
 const [id,px,w,oy,rate]=s.type==='crab'?[6,208,s.mini?208:93,.598,10]:s.type==='jelly'?[8,224,92,.58,8]:[9,128,104,.606,7]
 const dir=Math.round(Math.atan2(618-y,225-x)*8/pi)&15,fr=floor(age*rate+s.i*1.5)%8
 let base=y+3+sin(t*4+s.i)*1.6
 let top=base-w*oy+w*.45*(1-u)
 const r=w*.26
 glow(x,base,r*1.68,r*.7,0x020e24,.95*v)
 for(let j=0;j<3;j++){
 let p=frac(age*1.36+j/3)
 oval(x,base,r*(.55+p*1.22),r*(.16+.39*p),j===0?ice:teal,v*(1-p)*(.35+.6*(1-u)),1.5)
 }
 for(let i=0;i<10&&age<1.2;i++){
 let p=frac(i*.61+age*1.65)
 oval(x+r*.97*cos(i*2.4),base+4-22*p,1.1+p*1.7,1+p*1.5,ice,(1-p)*v*cl(1.2-age),1)
 }
 const waterline=base+w*.054
 if(age<1.2)burst(x,base,(age-.31)/.77,r*1.36)
 if(e){
 const hd=Math.atan2(y-618,x-225)
 for(let j=0;j<2;j++)line(x+cos(hd+(.5-j))*9,y+sin(hd+(.5-j))*9,x+cos(hd+(.58-j*1.16))*30,y+sin(hd+(.58-j*1.16))*30,1.5,ice,.35)
 }
 img(id,x-w/2,top,w,w,.28*v,fr*px,dir*px,px,px,waterline+12)
 img(id,x-w/2,top,w,w,.98*u,fr*px,dir*px,px,px,waterline)
 oval(x,waterline,r*.93,r*.22,ice,.74*v,1.7,.1,pi-.1)
 for(let i=0;i<10;i++)oval(x+cos(i*.34)*r,waterline+sin(i*.34)*r*.23,1.7+sin(t*6+i),1,white,.73*v)
 if(!s.mini&&e&&e.hp<e.max){rect(x-14,y-w*.42,28,3,navy);rect(x-14,y-w*.42,28*cl(e.hp/e.max),3,red)}
}
function crack(X,Y,level){
 const lines=[[[-66,-40],[-58,-31],[-65,-24],[-48,-17],[-54,-10]],[[42,-59],[29,-48],[33,-34],[17,-28],[24,-14],[18,-6]],[[65,-26],[56,-17],[65,-10],[59,0]],[[-27,-55],[-13,-44],[-21,-34],[-8,-24],[-12,-10]],[[-65,-24],[-80,-26],[-86,-18]],[[33,-34],[49,-36],[53,-41]]]
 for(let k=0;k<lines.length;k++){
 const path=lines[k]
 for(let i=1;i<path.length;i++){
 if(level<.065+k*.135+i*.032)continue
 let [x,y]=path[i-1],[u,v]=path[i]
 line(X+x,Y+y,X+u,Y+v,3.7,0x310c1b,.96)
 line(X+x,Y+y-1,X+u,Y+v-1,1.35,0xffba70,.72+.21*sin(t*8))
 }}
}
function scene(){
 if(t<0){intro();return}
 const q=phase===3?2.1-waitCall+p:20
 const tremor=calm?0:4.7*ease((q-.62)/.28)*(1-ease((q-1.76)/.76))+2.8*ease((q-3.46)/.12)*(1-ease((q-3.6)/.4))
 dx=tremor*(.69*sin(q*72)+.31*sin(q*117));dy=tremor*.67*sin(87*q)
 rect(-8,-8,466,816,navy)
 ocean()
 if(q<4.3){
 rect(-8,0,466,700,navy,.35*ease(q*2)*(1-ease(q-3.25)))
 for(let j=0;j<3;j++){
 let z=(q-.73-j*.39)/1.4
 if(z>0&&z<1){oval(boss.x,boss.y+16,62+330*z,20+139*z,ice,(1-z)*.76,3.7-2*z);oval(boss.x,boss.y+16,52+311*z,15+130*z,teal,(1-z)*.6,1.8)}
 }
 if(q>1.94)burst(boss.x,boss.y+15,(q-1.94)/1.07,139)
 if(q>2.32){
 const v=cl((q-2.32)/1.2)
 glow(225,334,110,53,0x010921,.95)
 for(let j=0;j<4;j++){
 const a=frac(v*1.3+j/4)
 oval(225,334,42+104*a,14+34*a,teal,(1-a)*.83,2,q*5+j,q*5+j+4.2)}
 for(let j=0;j<32;j++){const a=frac(q*1.5+j*.61);oval(225+cos(2.4*j)*61,334+sin(j)*16-36*a,1+3*a,1+3*a,ice,.75*(1-a),1)}
 for(let r of [-1,1])glow(225+17*r,331,10,5,red,ease((q-2.9)/.36)*(1-ease((q-3.51)/.26)))
 }
 }
 const angry=phase===4,dying=deadAt&&!stop,dt=deadAt?t-deadAt:0
 const X=phase===3?boss.x:phase===0?225:boss.x,Y=boss.y
 let u=phase===1?(roundTwo?0:1-ease(p/1.15)):phase===0?ease(p/1.4):phase===3?1-ease((q-1.95)/.97):ease(p/1.21)
 if(dying)u*=1-ease((dt-.38)/1.04)
 function trail(x,y,c){
 for(let i=0;i<6;i++){let m=frac(t*1.3+i/6);oval(x+(225-x)*m,y+(552-y)*m,12,5,c,.86,2,0,pi)}
 oval(225,563,49,16,c,.74,2)
 }
 function meter(a,y,w){
 rect(a.x-w/2-2,y-2,w+4,10,navy);rect(a.x-w/2,y,w,6,0x493042);rect(a.x-w/2,y,w*cl(a.hp/a.max),6,gold)
 }
 if(u>0){
 let base=Y-19*ease((q-.4)/.48)*(1-ease((q-1.78)/.32))+sin(t*3)*2+(1-u)*144
 if(angry){glow(X,Y-35,230,148,0xff3412,.62*u)
 for(let i=0;i<30;i++){let z=frac(i*.621+t*.62);oval(X+sin(i*2.4)*142,Y-25-99*z,2,2,gold,u*(1-z))}}
 if(charge)trail(X,Y+20,red)
 glow(X,Y,200,85,0x000b20,u)
 foam(X,Y+6,165,.75*u,t,-1)
 function spr(row,f,clip){
 for(let j of [1,0])img(2,X-208,base-246,417,417,u*(j?.24:1),384*f,row*384,384,384,clip+18*j)
 }
 spr(0,dying?dt<.38?10:11:phase===3?(q<.62?8:q<1.96?floor(q*8)%8:9):floor(t*(angry?10:6))%8,Y+20)
 if(phase===2||phase===3||phase===1&&!roundTwo&&p<1.2||!phase&&p<1.4){
 for(let i=1;i<=2;i++)spr(i,floor((t+min(q,2))*6)%4,Y+70)
 }
 if(u>.94&&phase>0){crack(X,base,1-boss.hp/boss.max)
 if(angry||q<2.1)for(let r of [-1,1])glow(X+48*r,base-22,20,15,red,.89)}
 foam(X,Y+20,153,.76*u,t,1)
 if(phase!==3&&!roundTwo&&p<1.6)burst(X,Y,p/1.6,150)
 if(dying)burst(X,Y,dt/1.24,165,gold)
 if(q>.3&&q<3)for(let r of [-1,1])glow(X+48*r,base-22,23,15,red,.86*u)
 if(t-boss.lit<.14&&q>4)glow(X,Y,92,50,gold,.55)
 }
 glow(225,650,190,80,navy,1);foam(225,644,128,.8,t)
 img(4,79,548,292,171,1,0,0,311,182)
 if(t-flash<.46)glow(225,580,171,131,red,.92)
 for(const a of wave){if(a.guard&&t>a.start){glow(a.x,a.y,49,42,gold,.78);oval(a.x,a.y,32,10,gold,.96,2);txt('◆',a.y-40,17,gold,1,a.x)}surface({...a,e:a})}
 if(phase===3&&t>=mini.start){
 let a=mini,x=a.x,y=a.y
 glow(x,y-20,99,70,red,.79)
 if(a.warn&&!a.stun)trail(x,y,red)
 let rise=ease((t-a.start)/.67),f=floor(t*8)%8
 if(a.warn||a.cycle>=1.93)f=8+min(7,floor(a.cycle*2.65))
 if(a.stun||t-a.lit<.18)f=16+floor(t*15)%4
 const dir=Math.round(Math.atan2(580-y,225-x)*4/pi)&7
 foam(x,y,70,.85,t,-1)
 const foot=[[150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 147, 140, 150, 150, 150], [150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 137, 150, 150, 150, 150, 150, 150, 135, 148, 149, 149], [150, 150, 150, 150, 150, 150, 150, 150, 149, 143, 140, 138, 137, 150, 150, 149, 149, 138, 142, 150, 149, 144, 150, 150, 141, 142, 143, 143], [150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 148, 150, 150, 149, 149, 149], [150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 125, 150, 150, 150, 150, 150], [150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 131, 150, 150, 150, 150, 150], [150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 149, 150, 150, 150, 150, 150, 150, 150, 143, 150, 150, 150, 150, 150, 150], [150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 146, 150, 150, 150]]
 img(7,x-116,y-foot[dir][f]+(1-rise)*120,232,232,rise,f*192,dir*192,192,192,y+13)
 foam(x,y+5,69,.86,t,1)
 burst(x,y,(t-a.start)/.9,82)
 meter(a,y-99,132)
 txt(a.stun?'FRENADO':a.warn?'¡TOCA ×'+(2-a.count)+'!':'OBSIDIANA',y-109,14,a.stun?teal:gold,1,x)
 if(a.stun)foam(x,y-65,41,.96,t*3)
 }
 img(5,201,494,48,137,1,0,0,78,223)
 if(!phase&&p>=1.4){
 for(let j=0;j<2;j++){
 const side=j?1:-1,on=j===clawIndex,v=on?reachOut:0
 const fr=v>.01?min(7,4+floor(v*3.9)):floor(t*6)%4
 const x=X+side*129
 if(on&&lead&&!parried){glow(x,Y+40,88,61,red,.87);oval(x,Y+45,60,38,gold,.85,2);txt('¡TOCA!',Y-65,16,gold,1,x);trail(x,Y+75,red)}
 emit('P',X+side*79,Y-22,216,432,2,1,384*fr+j*192,(j+1)*384,192,384,side*(v*.98+(on&&lead&&!parried?-.1:0)))
 if(on&&parried)txt('¡FRENADA!',Y+117,14,teal,1,x)
 if(v>.93)burst(225,548,(moveTime-3.48)/.64,53,gold)
 }}
 if(arm){
 const a=arm,x=a.bx,y=a.by,z=t-a.start
 const up=ease((z-.25)/.6)*(1-ease((z-4.1)/.6)),warn=z>2.45&&!a.strike
 const h=a.len*up
 glow(x,y,61,21,navy,.88);foam(x,y,47,.94,t,-1)
 if(warn){oval(225,565,37,16,red,.84,3);glow(225,560,46,64,red,.6)}
 if(h>1)emit('A',x,y,161,h,2,up,384*7+(a.side?243:0),384*(2+a.side)-min(103,h*.86),141,min(103,h*.86),a.angle+(a.side?-1:1)*.19)
 burst(x,y,(z-.24)/.82,58);foam(x,y,46,.84,t,1);if(a.slam)burst(x,y,(t-a.slam)/.65,52)
 meter({x,hp:a.hp,max:a.max},y-143,84)
 if(warn)txt('¡TOCA!',y-153,15,gold,1,x)
 if(a.cancel)txt('¡FRENADA!',y-153,13,teal,1,x)
 if(a.slam){burst(225,565,(t-a.slam)/.55,63,gold);txt('−'+Math.round(103/1650*100)+' %',521-32*(t-a.slam),18,red,1,225,cl(1-(t-a.slam)*1.7))}
 if(t-a.lit<.16)glow(a.x,a.y,44,45,gold,.82)
 }
 for(let i=-12;i<=12;i++){const a=g.lamp+i*.014;line(225,517,225+390*cos(a),517+390*sin(a),6,gold,.032)}
 for(let b of bolts){
 glow(b.x,b.y,22,22,gold,.7)
 line(b.x,b.y,b.x-b.dx*2,b.y-b.dy*2,10,gold,.2)
 line(b.x,b.y,b.x-b.dx*2,b.y-b.dy*2,4,gold)
 }
 for(let f of fx){if(q<2.1&&q>.15)continue;let m=cl((t-f.t)/.3)
 if(f.splash)burst(f.x,f.y,(t-f.t)/.63,f.splash)
 else{glow(f.x,f.y,48,39,f.tap?ice:gold,.85*(1-m));oval(f.x,f.y,9+30*m,9+30*m,f.tap?ice:gold,1-m,2)}}
 glow(225,517,58,56,gold,.65);oval(225,517,6,6,white)
 dx=dy=0
 rect(0,0,450,106,navy,.97)
 let elapsed=floor(deadAt||t);txt(floor(elapsed/60)+':'+String(elapsed%60).padStart(2,'0'),25,14,ice,1,393)
 txt('A R R E C I F E   R O J O     /     '+['I',roundTwo?'IV':'II','III','III','V'][phase],24,12,gold)
 txt(['REY CANGREJO','BAJO LA MAREA','REY CANGREJO',q<3.5?'REY CANGREJO':'OBSIDIANA','FURIA DEL REY'][phase],59,27,white,2)
 bar(77,361,boss.hp/boss.max,angry?red:0xff935d)
 rect(224,76,2,10,white);rect(314,76,2,10,white)
 txt(Math.round(100*boss.hp/boss.max)+' %',99,11,ice)
 if(phase===1||phase===2||phase===3){
 for(let i=0;i<2;i++){
 const x=25+i*209,a=arms[i],f=a.hp/a.max
 rect(x-4,111,198,35,navy,.92)
 txt((i?'DERECHA':'IZQUIERDA')+'   '+Math.round(100*f)+' %',127,12,phase===3?teal:gold,1,x+95)
 rect(x,134,190,6,0x374156);rect(x,134,190*f,6,phase===3?teal:gold)
 rect(x+190*(phase===3?.5:!roundTwo?.1:.5),132,2,10,white)
 }}
 if(charge)bar(124,194,1-charge/(angry?304:268),teal)
 rect(0,692,450,108,navy,.98)
 for(let i=0;i<5;i++)oval(181+i*22,671,7,7,i+1<=g.taps?ice:0x324066)
 let title='El Rey se sumerge',msg='Vigila el agua junto a la torre',c=gold
 if(!phase){title=lead&&!parried?'¡Golpe de tenaza!':'El Rey del Arrecife';msg=lead&&!parried?'Toca la tenaza marcada para frenarla':'Ataca al Rey hasta el 75 %'}
 if(phase===1){title=roundTwo?'Rompe las tenazas':p<1.2?'El Rey se sumerge':'Debilita ambas al 10 %';msg=arm?.cancel?'¡Golpe detenido!':'Toca la tenaza al ver el aviso de golpe'}
 if(phase===2){title='El Rey vuelve a la superficie';msg='Sus tenazas están heridas'}
 if(angry){
 title=angry?'¡El Rey vuelve furioso!':'¡Caparazón expuesto!'
 msg=angry?'Guardia dorado · Rómpelo y recupera 1 carga':'Reserva cargas para la embestida'
 if(angry&&p>2)title=guard()?'Guardia del Rey':'¡Ataca al Rey!'
 if(angry&&!guard())msg='Reserva cargas para frenar al Rey'
 if(charge){title='¡Embestida!   '+ram.toFixed(1)+' s';msg='Toca al Rey hasta llenar la barra';c=0xff9274}
 else if(t-block<1.9){title='¡Embestida detenida!';msg='Ahora recibe más daño';c=teal}
 }
 if(phase===3){title=q<2?'El llamado del Rey':q<3.5?'Algo se acerca…':mini.stun?'¡Carga frenada!':arms[0].hp>=arms[0].max*.5?'Tenazas al límite':'El Rey regenera sus tenazas';msg=q<3.5?'Vigila el remolino':mini.warn?'Dos toques durante el aviso frenan su carga':'Derrota a Obsidiana para detener la curación'}
 if(deadAt){title=stop?'Faro caído':'¡Rey derrotado!';msg=auto?'ARRECIFE ROJO':''}
 txt(title,730,22,c,2);txt(msg,759,15,white,0)
 bar(779,235,g.hp/1650,teal)
 if(dying&&dt>1.14){
 const a=ease((dt-1.14)/.58)
 rect(0,0,450,692,navy,.9*a)
 img(0,-46,-20,542,813,.49*a,0,0,512,768,692)
 img(3,26,24,398,597,a)
 rect(0,554,450,138,navy,.91*a)
 txt('VICTORIA',627,42,gold,2,225,a)
 txt('Tirano del Arrecife',660,19,ice,1,225,a)
 }
}


roar=()=>bridge.sound(1)
calm=!!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
reset();g.hp=bridge.hp*1650
return {
 advance(dt){step(dt);scene();return !!deadAt&&!stop},
 touch(x,y){tap(x,y)}
}
}
