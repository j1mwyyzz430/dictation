import {theatre} from './arenaArt.js?v=10'
const {hypot,sin,cos,PI,min,max,floor}=Math
const lanes=[-6,0,6],colors=[0x1ebaba,0xe93d81,0x8357db]
const crown=(x,z)=>lanes.findIndex(a=>hypot(x-a,z-2.35)<2.85)
const cycle=t=>min(7,floor(t/8))
function map(scene){
 const {add,sphere,disk,rim,cone,plaque,pad,bake,tick,lemon,snow}=theatre(scene,false)
 const signs=lanes.map((x,i)=>{
 pad(x,2.35,2.85,colors[i])
 add(disk,x,-2,-1.1,0x48274a,1.28,3.6,2.5)
 add(disk,x,-.1,-1.1,0xeb8353,1.28,.2,2.5)
 for(let j=0;j<4;j++)add(sphere,x,.03,-2.45+j*.83,snow,.18,.04)
 add(disk,x,-1,5.6,0x31225a,.185,6)
 return plaque(x,2.2,5.6)
 })
 add(disk,0,-1.32,-4.4,0x822f56,9.2,2,2.48)
 add(disk,0,-.17,-4.4,0xffc27a,9.2,.34,2.48)
 for(let i=0;i<28;i++)add(sphere,9.17*sin(i*PI/14),-.6,-4.4+2.41*cos(i*PI/14),lemon,.24,.24)
 for(let x of lanes){
 for(let j=0;j<2;j++)for(let d of [-1,1]){
 add(sphere,x+d*.43,.06,-5+j*.85,0xe75c26,.32,.05,.38)
 add(sphere,x,.06,-4.66+j*.85,0xe75c26,.32,.05,.32)
 }
 }
 const wave=add(rim,0,.1,2.35,lemon,2,3,2,true)
 const pulse=lanes.map(x=>add(rim,x,.09,2.35,lemon,2,3,2,true))
 bake()
 return (q,t,u)=>{
 tick(t);wave.visible=u>=6.75;wave.position.x=lanes[q.answer]
 wave.scale.setScalar(2.54+.2*sin(t*11))
 signs.forEach((s,i)=>{
 s(q.options[i],u>=6.75?(i===q.answer?'#85ff9a':'#ffac98'):'#fff9e3')
 pulse[i].scale.setScalar(2.45-(u%1)*1.7)
 pulse[i].visible=u<6.75
 })
 }
}
export function create({scene,qs,speak=()=>{},notify=()=>{}}){
 const draw=scene&&map(scene)
 const ground=(x,z)=>crown(x,z)>=0||hypot(x/9.2,(z+4.4)/2.48)<1||lanes.some(a=>hypot((x-a)/1.28,(z+1.1)/2.5)<1)?0:-1000
 function reset(p){
 Object.assign(p,{x:p.sx,z:-4.4,y:.2,vx:0,vy:0,vz:0,air:true,fly:0,hurt:0,guard:.8})
 }
 function spawn(p,i,count){p.sx=(i%6-(min(count,6)-1)/2)*1.65;p.turn=-1;p.falls=0;reset(p)}
 function step(p,t,h){
 let k=cycle(t),u=t-8*k,q=qs[k]
 if(p.turn!==k){p.turn=k;p.hold=0;p.seat=false;reset(p);speak(q.options[q.answer])}
 if(p.y< -3){reset(p);p.falls++;notify('回到起點，快搶王座！',.8)}
 p.seat=crown(p.x,p.z)===q.answer&&p.y>=-.05&&p.y<.32
 if(p.n<=k){
 if(p.seat)p.hold+=h
 if(u>=6.75){
 p.n=k+1
 if(p.seat)p.first++
 p.score+=(p.seat?75:0)+min(50,floor(p.hold*16))
 notify((p.seat?'守住了！ ':'正字是 ')+q.options[q.answer],1.1)
 }}
 p.progress=min(1,t/64);if(t>=64)p.done=t
 }
 function hud(p,t){let k=cycle(t),u=t-8*k;return (k+1)+'/8　'+(u>=6.75?'王座揭曉　'+qs[k].options[qs[k].answer]:(p.seat?'守住！':'站上正字台，飛撲推人')+'　'+Math.ceil(6.75-u)+' 秒')}
 function pilot(p,t){
 const dx=lanes[qs[cycle(t)].answer]-p.x
 return {x:max(-1,min(1,dx)),z:Math.abs(dx)>.35?0:max(-1,min(1,2.35-p.z))}
 }
 return {spawn,ground,step,hud,pilot,camera:()=>({fixed:true}),update(p,t){const k=cycle(t);draw?.(qs[k],t,t-k*8)}}
}
