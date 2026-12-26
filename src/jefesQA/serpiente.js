import a0 from "./serpiente/0.webp"
import a1 from "./serpiente/1.webp"
import a2 from "./serpiente/2.webp"
import a3 from "./serpiente/3.webp"
import a4 from "./serpiente/4.webp"
import a5 from "./serpiente/5.webp"
import a6 from "./serpiente/6.webp"
import a7 from "./serpiente/7.webp"
import a8 from "./serpiente/8.webp"
import a9 from "./serpiente/9.webp"
import a10 from "./serpiente/10.webp"
export async function create(canvas,bridge){
const images=await Promise.all([a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,a10].map(async src=>{const el=new Image();el.src=src;await el.decode();return el}))

const ctx=canvas.getContext('2d')
ctx.scale(1.6,1.6)
const colors=new Map()
function color(c){if(!colors.has(c))colors.set(c,'#'+c.toString(16).padStart(6,'0'));return colors.get(c)}
function paint(op,x,y,w,h,c,a,l,s,e,sy,clip){
 ctx.globalAlpha=a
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
const emit=(op,x,y,w,h,c,a,...args)=>{if(a>0&&w!==undefined)paint(op,x,y,w,h,c,cl(a),...args)}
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
 rect(0,0,W,H,0x041735);glow(218,414,410,515,0x1c5979,.91)
 for(let j=0;j<36;j++){
 const y=105+j*17+3*sin(t*2+j)
 for(let k=0;k<6;k++){
 const x=500*frac(k*.167+sin(j*44)*.55+t*.018)-45
 let z=(.5+.5*sin(j+k*3+t*2))
 oval(x,y,18+31*z,5+4*z,0x47c4d4,.045+.17*z,1+z,3.1+z,5.2+z)
 oval(x+4,y+5,26+20*z,6,0x020f2e,.26,3,.3,2.6)
 }}
 for(let j=1;j<95;j++){let x=510*frac(j*.618+t*.12)-35,y=820*frac(j*.14+t*.093);oval(x,y,1+j%3*.46,1+j%3*.46,white,.61)}
}
function intro(){
 img(0,-42,-2,536,804);rect(0,0,W,H,navy,.34)
 glow(222,375,340,325,0x321342,.65);let f=floor((t+10000)*6)%12;foam(247,512,160,.95,t,-1);img(2,-113,22,700,700,1,(f%7)*320,floor(f/7)*320,320,320,512);foam(247,512,160,.95,t,1)
 for(let j=0;j<45;j++)oval(450*frac(j*.618),706-550*frac(j*.375+t*.15),1.8,1.8,gold,.7*abs(sin(t*2+j)))
 rect(0,0,450,97,navy,.8);txt('F A R O   E N   L A   T O R M E N T A',43,13,gold);txt('MAR HELADO    /    JEFE  03',72,12,ice)
 rect(0,598,450,202,navy,.93);txt('SERPIENTE DE HIELO',664,32,white,2);txt('Guardiana del Hielo Eterno',700,21,gold,2)
 rect(45,711,360,37,0x13615f);txt('JUGAR COMBATE COMPLETO',735,14,white)
 rect(45,754,360,37,0x402958);txt('PROBAR DESDE AGUJA POLAR',778,14,gold)
}
let lash=null
function swing(r,dir,time){
 if(lash)return
 lash={r,dir,time,x:225+dir*123.6,y:451,start:t}
 sound()
}
function repel(){
 if(!lash||lash.hit||lash.cancel)return
 lash.cancel=t;lash.progress=cl(1-(lash.time-t)/1.85)
}
function tailTick(){
 if(!lash)return
 const a=lash
 if(a.cancel){if(t-a.cancel>.45)lash=null;return}
 if(a.r?.dead){repel();return}
 if(t>=a.time-1e-8&&!a.hit){
 a.hit=t
 if(a.r){a.r.timer=6.7;a.r.smash=t;freeze(117)}
 else {hurt(252);roar();alert=null;until=p+4.65}
 }
 if(a.hit&&t-a.hit>.65)lash=null
}
let t0,phase,p,boss,mini,g,shot,lag,deadAt,stop,started=false,bolts,fx,frozen,hurtAt,rings,cut,alert,kind,until,turn,block,bite,iceAt,side,floes,events,freezeAt,activeTime,fail,roar=()=>{},sound=()=>{}
function enemy(type,hp,x,y,r){return {type,hp,max:hp,x,y,r,start:t,lit:-10}}
function enter(n){
 lash=null;phase=n;p=turn=0;alert=null;floes=[];block=bite=-20;until=4.1;events.push([n,t,g.hp])
 if(n===1){rings=[];cut=0;addPair()}
 if(n===2){boss.hp=boss.max*.7;boss.x=225}
 if(n===3){boss.hp=boss.max*.5;mini=enemy('sword',4650,115,315,95);sound();side=-1;until=3.6}
 if(n===4){boss.x=225;boss.y=285}
}
function addPair(){rings=[-1,1].map((s,i)=>({...enemy('ring',1240,225+124*s,409,68),timer:3.7+2.5*((i+cut/2)%2),s}))}
function reset(){
 t=lag=shot=deadAt=frozen=0;started=true;stop=false;g={hp:1480,taps:5,lamp:-1.57};hurtAt=iceAt=freezeAt=-20;bolts=[];fx=[];events=[]
 boss=enemy('head',22200,225,283,115);mini=null;enter(1)
}
function hurt(d){if(deadAt)return;g.hp=bridge.damage(d/1480)*1480;hurtAt=t;if(!g.hp){stop=true;deadAt=t}}
function freeze(d){frozen=4.5;freezeAt=t;hurt(d);roar()}
function targets(){
 if(phase===1)return rings.filter(a=>!a.dead&&t-a.start>1.12).sort((a,b)=>a.timer-b.timer)
 if(phase===3)return p>2.95?[mini]:[]
 return p>(phase===4?2.1:.3)?[boss]:[]
}
function target(){return targets()[0]}
function hitUnit(a,d,touch,tailTouch=false){
 if(!a||a.dead||deadAt)return
 fx.push({x:a.x,y:a.y-21,t,tap:touch});a.lit=t
 if(a.type==='ring'){
 if(touch&&a.timer<1.85){if(lash?.r===a)repel();a.timer=6.7;d*=1.8;a.spared=t}
 boss.hp-=min(d,a.hp)*boss.max*.3/4960
 }
 if(a===mini)d*=t-block<2.5?2.1:.53
 if(a===boss){
 if(t-block<2.25)d*=1.66
 if(tailTouch&&alert==='bite'){if(!--fail){repel();alert=null;block=t;until=p+5.6;sound()}}
 }
 a.hp=max(0,a.hp-d)
 if(phase===2&&boss.hp<=boss.max*.5){enter(3);return}
 if(a.hp<=0){
 a.dead=true;fx.push({x:a.x,y:a.y,t,splash:a.r});sound()
 if(a.type==='ring'){cut++;if(cut===4)enter(2);else if(rings.every(r=>r.dead))addPair()}
 else if(a===mini)enter(4)
 else {deadAt=t;roar()}
 }}
function tap(x,y){
 if(deadAt||g.taps<1)return
 if(lash&&!lash.hit&&!lash.cancel&&Math.hypot((x-lash.x)*1.18,(y-385)*.69)<95){
 g.taps--;hitUnit(lash.r||boss,90,true,true);return
 }
 if(frozen>0&&Math.hypot(x-225,y-558)<63){g.taps--;frozen=0;roar();fx.push({x:225,y:553,t,splash:52});return}
 let floe=floes.find(e=>!e.gone&&Math.hypot(x-e.x,y-e.y)<53)
 if(floe){
 g.taps--;floe.gone=true;roar();fx.push({x:floe.x,y:floe.y,t,splash:51})
 if(floe.good){block=t;alert=null;floes=[];until=p+(phase===3?4.35:5.1)}
 return
 }
 let a=targets().find(e=>Math.hypot(x-e.x,y-e.y+25)<e.r)
 if(a){g.taps--;hitUnit(a,90,true)}
}
function warn(){
 turn++;side=phase===3?side:turn%2?1:-1
 alert=phase===3?'dash':phase===2||turn%2?'breath':'bite'
 activeTime=t;fail=2
 const goal=phase===3?(side<0?0:2):[1,2,0,2,1,0][(turn-1)%6]
 if(alert!=='bite')floes=[0,1,2].map((v)=>({x:225+(v-1)*113,y:431,good:v===goal}))
 until=p+(phase===4?2.05:2.6)
 if(alert==='bite')swing(null,turn%4===2?-1:1,t+2.05)
}
function step(dt){
 lag+=dt
 while(lag>=1/60-1e-9){
 const h=1/60;lag-=h;t+=h;if(deadAt)continue
 p+=h;g.taps=min(5,g.taps+h/1.13);frozen=max(0,frozen-h)
 if(phase===1){
 for(const r of rings)if(!r.dead){
 r.timer-=h;r.x=225+r.s*(115+23*sin(t*1.6+r.s));r.y=407+17*cos(t*1.7+r.s)
 if(r.timer<1.85&&lash?.r!==r){
 if(lash)r.timer=1.86
 else swing(r,r.s,t+r.timer)
 }
 }}
 else if(p>=until&&alert!=='bite'){
 if(alert){
 if(alert==='breath'){freeze(143);iceAt=t}
 else{hurt(phase===3?200:252);bite=t;sound()}
 alert=null;floes=[];until=p+(phase===3?3.2:4.65)
 }else warn()
 }
 tailTick()
 if(phase===3){
 if(!alert&&p>3&&t-block>1&&t-bite>1)side=turn%2?1:-1
 let m=t-block<1?1-ease((t-block-.29)/.7):0
 let dive=t-bite<1?1-ease((t-bite-.12)/.85):alert?ease((.4-until+p)/.4):0
 mini.x+=(225+side*(110+16*m-110*dive)-mini.x)*.087
 mini.y=305+206*dive+46*m+13*sin(t*3)
 }else{
 const lunge=0
 boss.y=283+224*lunge-(alert==='bite'?35*(1-lunge):0)
 boss.x=225+(phase===4?68:27)*sin(t*1.18)*(1-lunge)
 }
 shot-=h*(frozen?.45:1);let a=target()
 if(a){g.lamp=Math.atan2(a.y-537,a.x-225);if(shot<=0){shot=.36;bolts.push({x:225,y:517,a})}}
 for(let b of bolts){
 let a=b.a;if(!targets().includes(a)){b.dead=true;continue}
 let x=a.x-b.x,y=a.y-24-b.y,d=Math.hypot(x,y)
 if(d<16){b.dead=true;hitUnit(a,38*bridge.power,false)}else{b.dx=15*x/d;b.dy=15*y/d;b.x+=b.dx;b.y+=b.dy}
 }
 bolts=bolts.filter(b=>!b.dead);fx=fx.filter(f=>t-f.t<.63)
 }}
function done(){return deadAt&&t-deadAt>3.6}
function demo(pace=25){
 if(!pace||deadAt||Math.round(t*30)%pace!==0||t<4.15)return
 const f=floes.find(a=>a.good)
 if(f&&(turn!==1||phase===4)&&t-activeTime>.7){tap(f.x,f.y);return}
 if(frozen&&g.taps>=2){tap(225,551);return}
 if(alert==='bite'&&lash){tap(lash.x,385);return}
 let a=target();if(a&&(g.taps>2.6||alert==='bite'||a.timer<1.7||t-block<1.75))tap(a.x,a.y)
}
function trail(x,y,X,Y,c){
 for(let i=0;i<11;i++){
 let k=frac(i/11+t*.88),a=x+(X-x)*k,b=y+(Y-y)*k
 oval(a,b,7,3,c,.86,1.5,0,pi)
 }}
function shard(x,y,w,h,c){
 for(let i=-1;i<=1;i++){
 let a=x+i*w*.56,b=y-h*(i===0?1:.58)
 line(a,b,x+i*w*.3,y,w*.44,c)
 line(a,b,x+i*w*.3-w*.13,y-4,3,white,.92)
 line(a+w*.17,b+7,x+i*w*.3+w*.12,y-1,4,0x519fe1,.9)
 }
 oval(x,y,w,6,ice,.75,2)
}
function scene(){
 if(t<0){intro();return}
 ocean()
 const dying=deadAt&&!stop,dt=t-deadAt,x=boss.x,y=boss.y
 let u=phase===1?ease(p/1.9):phase===3?1-ease((p-.47)/1.37):phase===4?ease((p-.9)/1.37):1
 if(dying)u*=1-ease(dt/1.52)
 if(u>0){
 glow(x,y+33,153,48,navy,.92*u);foam(x,y+32,118,.97*u,t,-1)
 const f=dying?23+min(4,floor(dt*5)):alert==="breath"?12+floor(t*6)%6:alert==="bite"?18+floor(t*5)%5:floor(t*6)%12
 const water=y+max(0,283-y)*.72+38+3*sin(t*3)
 img(2,x-169,y-213+max(0,283-y)*.72+211*(1-u),350,350,u,(f%7)*320,floor(f/7)*320,320,320,water)
 foam(x+16,water-3,50,u,t,1)
 if(p<2.3&&phase!==2)burst(x,y+36,(p-.57)/1.5,118)

 if(t-iceAt<.84){
 let m=t-iceAt
 for(let i=0;i<65;i++){let v=frac(i*.617+m*2)
 oval(x+27+(198-x)*v+v*31*sin(i*3),y-73+(614-y)*v,4+v*5,9,i%2?ice:white,.82*(1-m))}
 }
 if(dying)burst(x,y+30,dt/1.2,159)
 }
 if(phase===1)for(let r of rings)if(!r.dead){
 let a=ease((t-r.start-.26)/.95),w=r.timer<1.85,X=r.x,Y=r.y
 if(lash?.r===r){a*=1-ease((t-lash.start)/.32)*(lash.cancel?1-ease((t-lash.cancel)/.45):lash.hit?1-ease((t-lash.hit)/.65):1);if(a<.45)continue}
 foam(X,Y,89,.87,t,-1)
 img(3,X-104,Y-155+93*(1-a),208,208,a,floor(t*5+r.s+1)%8*192,0,192,192,Y+5)
 foam(X,Y+5,78,.9,t,1)
 rect(X-35,Y-83,70,6,navy);rect(X-35,Y-83,70*r.hp/r.max,6,w?gold:teal)

 if(t-r.spared<.95)txt('FRENADO',Y-92,13,teal,1,X)
 if(t-r.smash<.68)burst(X,Y,(t-r.smash)/.68,91)
 }
 if(phase===3&&p>1.62||phase===4&&p<1.3){
 let dead=phase===4,a=dead?1-ease(p/1.3):ease((p-1.62)/1.12),X=mini.x,Y=mini.y
 let f=dead?min(11,floor(11*p)):floor(t*10)%12,row=dead?3:t-block<.61?2:alert?1:0
 const flip=X>225
 glow(X,Y,109,36,navy,.89*a);foam(X,Y,95,a,t,-1)
 img(flip?7:6,X-145,Y-184+(1-a)*103,290,290,a,(flip?11-f:f)*224,row*224,224,224,Y+9)
 foam(X,Y+6,85,a,t,1)
 if(!dead)burst(X,Y,(p-1.77)/1.15,93)
 if(!dead&&t-block<.72)burst(X+side*(-70),Y+9,(t-block)/.72,64,teal)
 if(!dead&&t-block<2.5)txt('VULNERABLE',Y-101,14,gold,1,X)
 }
 if(alert&&alert!=='bite'){
 let a=phase===3?mini:boss
 let f=floes.find(v=>v.good)
 trail(a.x,a.y,f.x,f.y-24,ice);trail(f.x,f.y,225,542,ice)
 for(let b of floes)if(!b.gone){
 glow(b.x,b.y,68,63,b.good?gold:teal,.5)
 oval(b.x,b.y,50,16,b.good?gold:ice,.7,2)
 shard(b.x,b.y,41,44,b.good?gold:ice)
 if(b.good){
 line(b.x,b.y-48,b.x-7,b.y-30,4,navy);line(b.x-7,b.y-30,b.x+5,b.y-21,4,navy);line(b.x+5,b.y-21,b.x,b.y,4,navy)
 txt('ROMPE',b.y-64,14,gold,1,b.x)
 }
 }}
 glow(225,650,190,80,navy,1);foam(225,644,128,.8,t)
 img(4,79,548,292,171,1,0,0,311,182)
 img(5,201,494,48,137,1,0,0,78,223)
 if(lash){
 const a=lash,dt=t-a.start,flip=a.dir>0
 let q=cl(1-(a.time-t)/1.85),fade=ease(dt/.37)
 if(a.cancel){fade*=1-ease((t-a.cancel)/.45);q=a.progress*(1-ease((t-a.cancel)/.45))}
 if(a.hit)fade*=1-ease((t-a.hit-.27)/.38)
 const i=a.hit?30+min(10,floor((t-a.hit)*16)):min(29,floor(q*30))
 let X=a.x,Y=a.y,col=flip?6-i%7:i%7
 glow(X,Y,89,32,navy,.9);foam(X,Y,65,.95,t,-1)
 if(!a.hit&&!a.cancel){trail(X,Y,225,550,gold);oval(225,552,35,17,red,.85,2.6)}
 img(flip?10:9,X-(flip?251:109),Y-225+105*(1-fade),360,360,fade,col*288,Math.floor(i/7)*288,288,288,a.hit||q>.67?700:Y+12)
 foam(X,Y,63,.94,t,1);burst(X,Y,dt/.77,60)
 if(!a.hit&&!a.cancel){
 oval(X,390,65,83,gold,.7,2,-pi/2,-pi/2+TAU*max(.02,1-q))
 txt(a.r?'¡TOCA!':'× '+fail,274,15,gold,1,X)
 if(a.r){rect(X-37,284,74,7,navy);rect(X-37,284,74*a.r.hp/a.r.max,7,teal)}
 }
 if(a.hit)burst(225,550,(t-a.hit)/.54,103,white)
 if(a.cancel)txt('¡FRENADA!',307,14,teal,1,X)
 }
 if(t-hurtAt<.5)burst(225,563,(t-hurtAt)/.55,86,red)
 if(frozen>0&&t-hurtAt>.22){
 glow(225,567,122,120,ice,.83);shard(225,612,52,81,ice)
 txt('DESCONGELA',489,13,gold)
 }
 for(let i=-12;i<=12;i++){const a=g.lamp+i*.014;line(225,517,225+390*cos(a),517+390*sin(a),6,gold,.032)}
 for(let b of bolts){
 glow(b.x,b.y,22,22,gold,.7)
 line(b.x,b.y,b.x-b.dx*2,b.y-b.dy*2,10,gold,.2)
 line(b.x,b.y,b.x-b.dx*2,b.y-b.dy*2,4,gold)
 }
 for(let f of fx){let m=cl((t-f.t)/.3)
 if(f.splash)burst(f.x,f.y,(t-f.t)/.63,f.splash)
 else{glow(f.x,f.y,48,39,f.tap?ice:gold,.85*(1-m));oval(f.x,f.y,9+30*m,9+30*m,f.tap?ice:gold,1-m,2)}}
 glow(225,517,58,56,gold,.65);oval(225,517,6,6,white)
 rect(0,0,450,105,navy,.97)
 txt('M A R   H E L A D O     /     '+['','I','II','III','IV'][phase],24,12,gold)
 txt(phase===3&&p>1.8?'AGUJA POLAR':'SERPIENTE DE HIELO',60,26,white,2)
 let enemyBar=phase===3&&p>1.8?mini:boss
 bar(77,360,enemyBar.hp/enemyBar.max,enemyBar===mini?teal:0xfc9975)
 txt(Math.ceil(enemyBar.hp/ enemyBar.max*100)+' %',99,11,ice)
 txt(floor(t/60)+':'+String(floor(t)%60).padStart(2,'0'),24,13,white,1,401)
 rect(0,692,450,108,navy)
 for(let i=0;i<5;i++)oval(181+i*22,671,7,7,i+1<=g.taps?ice:0x324066)
 let title=['','Anillos de hielo   '+cut+' / 4','El aliento de la guardiana',p<2?'La llamada del hielo':'Aguja Polar','Furia glacial'][phase]
 let msg=phase===1?'Toca la cola cuando salga del agua':phase===3?'Usa el hielo para desviar su carga':'Reserva dos cargas para defenderte'
 if(phase===1&&lash&&!lash.hit&&!lash.cancel)title="¡Coletazo!"
 if(frozen>0){title='Faro congelado · '+frozen.toFixed(1)+' s';msg='Toca el faro para recuperar su velocidad'}
 if(t-block<2.25){title=phase===3?'¡Carga desviada!':'¡Ataque detenido!';msg='Aprovecha y toca al enemigo'}
 if(alert){title=alert==='bite'?'¡Coletazo!':alert==='dash'?'¡Carga de Aguja Polar!':'¡Aliento helado!';msg=alert==='bite'?(fail===2?'Toca la cola dos veces':'Una vez más'):'Rompe el témpano agrietado de su trayectoria';bar(102,202,(until-p)/(phase===4?2.05:2.6),gold)}
 if(deadAt){title=stop?'Faro caído':'¡El mar se deshiela!';msg=auto?'MAR HELADO':''}
 if(dying&&dt>1.38){let a=ease((dt-1.38)/.7);rect(0,0,450,666,navy,.92*a);img(8,62,16,390,585,a,0,0,512,768,441);foam(269,441,138,a,t,1);txt('VICTORIA',628,40,gold,2,225,a)}
 txt(title,730,21,alert?gold:ice,2);txt(msg,759,15,white,0);bar(779,235,g.hp/1480,teal)
}


roar=()=>bridge.sound(1)
sound=()=>bridge.sound(3)
reset();g.hp=bridge.hp*1480
return {
 advance(dt){step(dt);scene();return !!deadAt&&!stop},
 touch(x,y){tap(x,y)}
}
}
