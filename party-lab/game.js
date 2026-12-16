import * as T from './three.module.js'
import {spawn,step,clamp,contact} from './core.js'
import {makePet} from './pets.js'
import {unlock,preload,speak,stopVoice} from './voice.js'
import {modes} from './modes.js?v=8'
const $=s=>document.getElementById(s),{PI,sin,cos,min,max,hypot,abs}=Math,params=new URL(location.href).searchParams
const fields=['x','y','z','vx','vy','vz','heading','air','fly','hurt','n','first','score','progress','done']
export function player(profile){
const canvas=$('game'),renderer=new T.WebGLRenderer({canvas,antialias:!params.has('fast'),alpha:false}),camera=new T.PerspectiveCamera(56,1,.09,310)
let w=0,h=0
function resize(){
 if(w===innerWidth&&h===innerHeight)return
 w=innerWidth;h=innerHeight;renderer.setPixelRatio(min(devicePixelRatio,1.4,Math.sqrt(1300000/w/h)));renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()
}
let locked=true;let scene,level,me,ps=[],mode,version=0,time=0,run=null,paused=true,stamp=0,acc=0,info='',warm=false,finished=false,raf,ttl=0,pan=0,tilt=0,yaw=0,sy=0,keys={},joy=[0,0],jump=false,dive=false,pointer,drag,demo=params.get('demo')==='1'&&params.has('solo')
let shade=document.createElement('canvas');shade.width=shade.height=96;let ctx=shade.getContext('2d'),d=ctx.createRadialGradient(48,48,0,48,48,48);d.addColorStop(0,'#221032bc');d.addColorStop(1,'#23124f00');ctx.fillStyle=d;ctx.fillRect(0,0,96,96);let texture=new T.CanvasTexture(shade)
function add(v,i,count){
 let p=spawn(level,i,count),pet=makePet(v.kind,v.color),shadow=new T.Mesh(new T.PlaneGeometry(1.9,1.7),new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false}))
 shadow.rotation.x=-PI/2;scene.add(pet,shadow);p.pet=pet;p.shadow=shadow;p.pid=v.id;ps.push(p)
 if(v.id===profile.id)me=p
 else{let cv=document.createElement('canvas');cv.width=256;cv.height=64;let c=cv.getContext('2d');c.fillStyle='#28194bc0';c.fillRect(0,0,256,64);c.font='bold 38px system-ui';c.fillStyle='white';c.textAlign='center';c.fillText(v.name,128,42,244);let tag=p.tag=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(cv)}));tag.scale.set(2.1,.52,1);scene.add(tag)}
}
function free(){
 if(!scene)return
 if(scene.background?.isTexture)scene.background.dispose()
 for(let p of ps)scene.remove(p.pet)
 const resources=new Set()
 scene.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry)resources.add(o.geometry);if(o.material)for(let m of [].concat(o.material)){resources.add(m);if(m.map&&m.map!==texture)resources.add(m.map)}})
 resources.forEach(o=>o.dispose())
}
function notify(s,l=1.25){$('tip').textContent=s;ttl=time+l}
function clear(){keys={};joy=[0,0];jump=dive=false;drag=null;pan=tilt=0;$('knob').style.transform=''}
addEventListener('pointerdown',unlock,{once:true})
onblur=clear
onkeydown=e=>{keys[e.code]=true;if(e.repeat)return;if(e.code==='Space'){e.preventDefault();jump=true}if(!locked&&e.code.startsWith('Shift'))dive=true;if(e.code==='KeyC')pan=tilt=0}
onkeyup=e=>keys[e.code]=false
$('jump').onpointerdown=()=>jump=true;$('dive').onpointerdown=()=>dive=true
function move(e){if(e.pointerId!==pointer)return;let b=$('stick').getBoundingClientRect(),x=e.clientX-b.x-b.width/2,y=b.y+b.height/2-e.clientY,r=max(b.width*.32,hypot(x,y));joy=[x/r,y/r];$('knob').style.transform='translate('+joy[0]*b.width*.28+'px,'+-joy[1]*b.width*.28+'px)'}
$('stick').onpointerdown=e=>{pointer=e.pointerId;$('stick').setPointerCapture(pointer);move(e)}
$('stick').onpointermove=move
$('stick').onlostpointercapture=()=>{pointer=null;joy=[0,0];$('knob').style.transform=''}
canvas.onpointerdown=e=>{unlock();if(locked)return;drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{if(drag){pan-=(e.clientX-drag[0])*.006;tilt=clamp(tilt+(e.clientY-drag[1])*.003,-.18,.68);drag=[e.clientX,e.clientY]}}
canvas.onlostpointercapture=()=>drag=null
function cameraUI(){
 $('angle').textContent=locked?'鏡頭已鎖':'鎖回鏡頭'
 $('angle').hidden=!!modes[mode]?.sub&&modes[mode].count===8&&mode!=='memory'
 $('stick').hidden=mode==='beat'
 $('stick').style.display=mode==='beat'?'none':'grid'
 $('dive').hidden=locked
 $('jump').hidden=locked&&['rain','goal','paint','hunt','memory'].includes(mode)
}
$('angle').onclick=()=>{locked=!locked;pan=tilt=0;drag=null;cameraUI()}
$('reset').onclick=()=>{if(confirm('返回遊戲大堂？'))location.href=location.pathname}
$('fs').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>{})}
function input(){let x=joy[0]+!!(keys.KeyD||keys.ArrowRight)-!!(keys.KeyA||keys.ArrowLeft),z=joy[1]+!!(keys.KeyW||keys.ArrowUp)-!!(keys.KeyS||keys.ArrowDown)
 let m={x:x*cos(yaw)+z*sin(yaw),z:z*cos(yaw)-x*sin(yaw),jump:jump&&!$('jump').hidden,dive};jump=dive=false;return m}
function advance(dt,auto){
 if(me.done||paused||time<0)return
 step(level,me,auto?level.pilot(me,time):input(),time,dt)
 for(let p of ps)if(p!==me&&p.target){
 for(let axis of ['x','y','z'])p[axis]+=(p.target[axis]-p[axis])*min(1,dt*15)
 if(!level.noContact&&performance.now()-p.seen<1000)contact(me,p,dt)
 }
 if(me.done||time>=modes[mode].limit){
 if(warm){Object.assign(me,spawn(level,0,1));time=0;return}
 finished=true;paused=true;draw(dt);$('pad').hidden=true
 $('result').textContent=(me.done?'完成！':'時間到')+'　'+Math.round(me.score)+' 分　'+time.toFixed(1)+' 秒'
 if(params.has('solo')){$('bar').hidden=false;$('play').textContent='再來一場';$('play').onclick=()=>location.reload();$('help').textContent='按右上角返回大堂'}
 }
}
function draw(dt){
 resize()
 let t=max(time,0)
 level.update(me,t,dt)
 for(let p of ps){
 let {x,y,z,pet,shadow}=p,gy=level.ground(x,z,t,p)
 pet.position.set(x,y,-z);pet.rotation.y=p.heading
 pet.userData.animate(t,{speed:hypot(p.vx,p.vz),air:p.air,dive:p.fly>0,fall:p.hurt>0,win:!!p.done})
 shadow.visible=gy>-50&&gy<=y+.1;shadow.position.set(x,gy+.05,-z);shadow.material.opacity=1/(1+.25*max(0,y-gy))
 }
 let {x,y,z}=me,cam=level.camera?.(me,t)||{},pitch=clamp((cam.pitch??.39)+tilt,.08,1.38),dist=cam.distance||8.5
 yaw=pan+(locked?0:cam.yaw||0)
 sy+=(y-sy)*min(1,dt*8)
 let base=cam.targetY??(sy*.73+y*.27)
 camera.position.set(x-dist*cos(pitch)*sin(yaw),base+1.24+dist*sin(pitch),-z+dist*cos(pitch)*cos(yaw))
 camera.lookAt(x+sin(yaw)*2,base+1.5,-z-cos(yaw)*2)
 if(cam.fixed){
 camera.position.set(0,19,15);camera.lookAt(0,0,0)
 }else if(mode==='hunt'&&locked){
 camera.position.set(x*.82,21+base*.45,-z*.82+13);camera.lookAt(x*.82,0,-z*.82)
 }
 for(let p of ps)if(p!==me){let u=p.x-x,v=p.z-z;p.pet.visible=cam.fixed||!(u*sin(yaw)+v*cos(yaw)<-.6&&abs(u*cos(yaw)-v*sin(yaw))<1.2&&p.y>=y-.7)
 if((cam.fixed||locked)&&hypot(u,v)<1.7)p.pet.visible=false
 p.tag.visible=p.pet.visible;p.tag.position.set(p.x,p.y+2.13,-p.z)}
 $('topleft').textContent=info||(warm?'自由熱身':Math.ceil(max(0,modes[mode].limit-t))+' 秒　'+Math.round(me.score)+' 分')
 const pack=$('pack')
 pack.hidden=mode!=='hunt'||time<0||!!me.done
 if(!pack.hidden){
 let {word,index,n}=level.bag(me),key=word+index+n
 if(pack.dataset.key!==key){pack.animate?.([{transform:"translateX(-50%) scale(1.12)"},{transform:"translateX(-50%)"}],{duration:280})
 pack.dataset.key=key
 pack.innerHTML='<span>已送 '+n+'/4</span>'+[...word].map((a,i)=>'<b class="'+(i<index?'got':i===index?'next':'')+'">'+(i<index?'✓':'')+a+'</b>').join('')
 }
 }
 $('guide').textContent=time<0?modes[mode].title+'　'+modes[mode].hint:level.hud(me,t)
 if(mode==="hunt"&&time>=0&&!me.done&&locked)$('guide').textContent+="　"+level.bearing(me)
 if(time<0)$('tip').textContent='即將開始　'+Math.ceil(-time)
 else if(time>=ttl)$('tip').textContent=''
 $('dive').style.opacity=me.cool>0?.5:1
 renderer.render(scene,camera)
}
function loop(now){
 let dt=min(.14,(now-stamp)/1000);stamp=now
 if(run&&!paused){let target=run();if(abs(target-time)>.32)time=target-dt;dt=clamp(target-time,0,.3)}
 if(!paused){acc+=dt;while(acc>=1/90&&!paused){time+=1/90;advance(1/90,false);acc-=1/90}}
 if(!finished)draw(dt)
 raf=requestAnimationFrame(loop)
}
async function load(name,qs,players,isWarm=false){
 let token=++version;cancelAnimationFrame(raf);stopVoice();clear();$('loading').hidden=false;$('hud').hidden=true
 let mod=await modes[name].load()
 if(token!==version)return false
 free();ps=[];mode=name;warm=isWarm;scene=new T.Scene();time=acc=ttl=0;paused=true;run=null;finished=false
 locked=true;cameraUI();level=mod.create({scene,mode,qs,speak:isWarm?()=>{}:speak,notify})
 players.forEach((v,i)=>add(v,i,players.length));sy=me.y
 if(name!=='race'&&!demo&&!warm)preload(qs.map(q=>q.options[q.answer]))
 $('hud').hidden=false;$('loading').hidden=true;$('result').textContent='';$('tip').textContent='';$('bar').hidden=true;$('pad').hidden=true
 draw(.1);renderer.compile(scene,camera);stamp=performance.now()
 if(!demo)raf=requestAnimationFrame(loop)
 else window.demo=t=>{paused=false;while(time+1/180<t&&!finished){time+=1/90;advance(1/90,true)}draw(1/12);return {done:me.done,score:me.score,n:me.n,time,x:me.x,z:me.z}}
 return true
}
return {load,start(fn){clear();$('bar').hidden=true;$('pad').hidden=false;run=fn;time=fn?fn():0;paused=false},stop(){paused=true;stopVoice();cancelAnimationFrame(raf);$('hud').hidden=true},info:s=>info=s,
read(){if(!me)return null;return Object.fromEntries(fields.map(f=>[f,typeof me[f]==='number'?Math.round(me[f]*100)/100:me[f]]))},
move(id,v){let p=ps.find(p=>p.pid===id);if(!p||p===me||!v||fields.some(f=>f!=='air'&&!Number.isFinite(v[f])))return;p.target=v;p.seen=performance.now();for(let f of fields.slice(3))p[f]=v[f]},
save(){return Object.fromEntries(Object.entries(me).filter(([k,v])=>typeof v==="number"||typeof v==="boolean"))},restore(v){if(v)for(let k of Object.keys(v))if(k!=="i"&&(typeof me[k]==="number"||typeof me[k]==="boolean"))me[k]=v[k]}}
}
