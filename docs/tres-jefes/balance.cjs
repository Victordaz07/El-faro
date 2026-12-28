const fs=require('fs'),document={getElementById:()=>({getContext:()=>({scale(){}})})}
let src=fs.readFileSync(process.argv[2],'utf8').split('<script>')[1].split('const sources=')[0]
eval(src+`
let seed
function rnd(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
function run(n,miss,wait,rate,reserve){
 seed=103+n*971;reset();let act=0,seen=0,hit=0,stage=0;const old=hurt;hurt=(d)=>{hit++;old(d)}
 for(let i=0;i<18000&&!deadAt;i++){
 step(1/60)
 for(let r of rocks)if(!r.noted){r.noted=1;seen++;r.when=rnd()<miss?Infinity:t+wait*(.68+.64*rnd())}
 if(t>=act){
 let a=rocks.find(r=>r.when<=t)
 if(!a)a=clones.find(c=>charging(c)&&c.next-t<1.65-wait)
 if(!a&&g.taps>=reserve)a=target()
 if(a){tap(a.x,a.y);act=t+rate*(.7+.6*rnd())}
 }
 }
 hurt=old
 return [!stop&&!!deadAt,t,g.hp,seen,hit,boss.fury!==undefined?7:phase===4&&summoned?6:phase]
}
for(let [miss,wait,rate] of [[0,.25,.23],[.05,.38,.31],[.1,.48,.36],[.15,.52,.41],[.2,.6,.48]]){
 let count=+process.argv[3],A=Array.from({length:count},(_,n)=>run(n,miss,wait,rate,2.5))
 console.log(miss,[0,1,2,3,4].map(i=>+(A.reduce((s,x)=>s+Number(x[i]),0)/count).toFixed(3)),A.reduce((s,x)=>(s[x[5]]=(s[x[5]]||0)+1,s),{}))
}
`)
