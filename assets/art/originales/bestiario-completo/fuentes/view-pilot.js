import * as T from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
const $=i=>document.getElementById(i),canvas=$('stage'),renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
renderer.setPixelRatio(Math.min(2,devicePixelRatio))
const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,30),ctrl=new OrbitControls(cam,canvas)
ctrl.enablePan=false;ctrl.minZoom=.45;ctrl.maxZoom=4
scene.add(new T.HemisphereLight(0xfff8ec,0x819ecb,1.85))
for(const [x,y,z,col,power] of [[-3,5,4,0xffedce,2.4],[2,3,-4,0x79edff,3]]){let l=new T.DirectionalLight(col,power);l.position.set(x,y,z);scene.add(l)}
let m,active,idx,playing=true,last=0,span=1,selected='Swim',id=0
const gltf=new GLTFLoader(),cache=[],labels={Idle:'Reposo',Attack_Original:'Ataque original',Swim:'Nado',Attack:'Ataque',Hit:'Impacto',Death:'Derrota'}
function size(){const w=canvas.clientWidth,h=canvas.clientHeight;renderer.setSize(w,h,false);const unit=span/Math.min(w,h)/2;Object.assign(cam,{left:-w*unit,right:w*unit,top:h*unit,bottom:-h*unit});cam.updateProjectionMatrix()}
addEventListener('resize',size)
function view(up){ctrl.target.set(0,[.22,.16,.26,.24,.16,.1,.31,.15,.18,.23,.07,.14,.28,.2,.23,.29,.19,.26,.35,.3,.16][idx],0);cam.position.set(up?0:-2.6,up?4:1.7,up?2.35:3);cam.zoom=1;cam.updateProjectionMatrix();ctrl.update()}
function buttons(parent,names,fun,chosen){$(parent).replaceChildren();for(const [key,name] of Object.entries(names)){const el=document.createElement('button');el.textContent=name;el.setAttribute('aria-pressed',key==chosen);el.onclick=()=>fun(key);$(parent).append(el)}}
function choose(c){
 selected=c;m.stopAllAction();active=m.clipAction(cache[idx].animations.find(a=>a.name==c));active.reset().play();m.update(0)
 buttons('clips',Object.fromEntries(Object.entries(labels).filter(([k])=>cache[idx].animations.some(a=>a.name===k))),choose,c)
 $('msg').textContent=active.getClip().duration.toFixed(2)+' s · Arrastra para girar y usa dos dedos para acercar. Las acciones se repiten solo en este visor.'
}
async function load(i){
 const token=++id
 $('msg').textContent='Preparando el modelo…'
 if(!cache[i])cache[i]=await gltf.parseAsync(Uint8Array.from(atob(models[i]),c=>c.charCodeAt(0)).buffer,'')
 if(id!==token)return
 if(m){m.stopAllAction();scene.remove(cache[idx].scene)}
 idx=i;const asset=cache[i];scene.add(asset.scene);m=new T.AnimationMixer(asset.scene);span=[1.42,1.37,1.25,1.15,1.42,1.55,1.95,1.42,1.35,.92,.95,1.64,1.39,2.14,1.4,1.43,1.36,1.45,1.15,1.12,1.65][i]
 $('animals').value=String(i);labels.Attack=i===9?'Curación':'Ataque'
 size();view(false);choose(asset.animations.some(a=>a.name==selected)?selected:'Attack')
}
function play(p){playing=p;$('pause').textContent=p?'Pausar':'Reproducir'}
$('pause').onclick=()=>play(!playing);$('slider').oninput=()=>{if(!active)return;play(false);active.time=active.getClip().duration*Math.min(.99999,$('slider').value/1000);m.update(0)}
$('top').onclick=()=>view(true);$('reset').onclick=()=>view(false)
function loop(t){requestAnimationFrame(loop);if(m){if(playing)m.update(Math.min(.05,(t-last)/1000)*Number($('speed').value));$('slider').value=1000*active.time/active.getClip().duration;renderer.render(scene,cam)}last=t}
const lista=['Tiburón','Cangrejo','Medusa','Dragón de algas','Sardina','Anguila','Pez globo','Tortuga','Ermitaño','Caballito de mar','Estrella','Langosta','Pez león','Narval','Foca','Pez ígneo','Tortuga volcánica','Rape','Medusa fantasma','Marinero','Raya']
lista.forEach((txt,k)=>$('animals').add(new Option(String(k+1).padStart(2,'0')+'   ·   '+txt,k)))
$('animals').onchange=e=>load(Number(e.target.value)).catch(e=>$('msg').textContent=e.message)
load(10).catch(e=>$('msg').textContent=e.message);requestAnimationFrame(loop)
