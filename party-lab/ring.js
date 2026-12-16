import {theatre} from './arenaArt.js?v=10'
const {min,max,cos,sin,hypot,floor,PI}=Math
const lane=i=>(i-1)*5.85
const cycle=t=>min(7,floor(t/8))
const target=t=>[4.85*sin(t*.73),-2.44+2*sin(t*1.46)]
const ground=(x,z)=>hypot(x/10,z/8)<=1?0:-1000
function map(scene){
 const {add,sphere,disk,rim,cone,plaque,pad,bake,tick,lemon,snow}=theatre(scene,true)
 add(disk,0,-1.4,0,0x284587,10,2.1,8)
 add(disk,0,-.22,0,0x76dff0,10,.44,8)
 add(rim,0,.04,0,snow,9.38,.85,7.5)
 for(let i=0;i<40;i++){
 const a=PI*i/20
 add(sphere,10*cos(a),-.6,8*sin(a),i%2?lemon:0xff62aa,.45,.38)
 }
 for(let j=0;j<68;j++){
 let [x,z]=target(j*2*PI/(68*.73))
 add(sphere,x,.01,z,0xffffff,.09,.028)
 }
 const rings=[],signs=[]
 for(let i=0;i<3;i++){
 const x=lane(i)
 add(disk,x,.02,3.45,[0x954ae3,0xff4087,0x008dba][i],1.91,.04)
 rings.push(add(rim,x,.08,3.45,lemon,1.91,2,1.91,true))
 signs.push(plaque(x,2.6,5.16,5.35))
 }
 const beads=[]
 for(let j=0;j<5;j++)beads.push(add(cone,0,1,0,lemon,.52,1.16,.52,true))
 const gold=add(sphere,0,1,0,lemon,.68,.68,.49,true)
 const halo=add(rim,0,.09,0,lemon,2,3,2,true)
 const meter=add(rim,0,.16,0,0x11ff86,1,2,1,true)
 bake()
 return (q,p,t)=>{
 tick(t)
 const [x,z]=target(t),y=1.3+.18*sin(t*4)
 signs.forEach((s,i)=>{s(q.options[i],p.charged&&i===q.answer?'#aaffae':'#fff9e3');rings[i].visible=!p.charged||i===q.answer})
 gold.position.set(x,y,-z)
 beads.forEach((o,j)=>{let a=j*2*PI/5+t;o.rotation.z=-a;o.position.set(x+.66*sin(a),y+.66*cos(a),-z)})
 halo.position.set(x,.09,-z);meter.position.set(x,.16,-z);meter.visible=p.owns
 meter.scale.setScalar(.6+1.3*(t%1))
 }
}
export function create({scene,qs,speak=()=>{},notify=()=>{}}){
 let group=[],draw=scene&&map(scene)
 function reset(p){Object.assign(p,{x:p.sx,z:.1,y:.18,vx:0,vy:0,vz:0,air:true,fly:0,guard:.8,hurt:0})}
 function spawn(p,i,count){p.turn=-1;p.sx=(i%6-(min(count,6)-1)/2)*1.85;p.falls=0;reset(p)}
 function step(p,t,h){
 const k=cycle(t),u=t-k*8,q=qs[k]
 if(p.turn!==k){
 reset(p)
 Object.assign(p,{turn:k,charged:false,miss:false,owns:false,bank:p.score,held:0,lock:0})
 speak(q.options[q.answer])
 }
 if(p.y<-3){reset(p);p.falls++;notify(p.charged?'充能保留，快追星！':'再試一次！',.75)}
 p.glide=p.charged?.52:.85
 if(!p.charged&&u<7.8&&t>=p.lock&&p.y>=-.1&&p.y<1){
 for(let i=0;i<3;i++){
 if(hypot(p.x-lane(i),p.z-3.45)>1.91)continue
 if(i===q.answer){p.n=k+1;p.charged=true;if(!p.miss)p.first++;notify('充能成功！追金星！',1)}
 else{p.miss=true;p.hurt=.27;p.vz=-9;p.vy=4;p.air=true;p.lock=t+.8;notify('試試「'+q.options[q.answer]+'」',.85)}
 }}
 if(u>=7.8)p.n=k+1
 if(p.charged){
 const [x,z]=target(t),d=hypot(p.x-x,p.z-z)
 p.owns=d<=2&&p.y>=-.1&&!group.some(b=>b!==p&&b.n===k+1&&b.y>=-.1&&(hypot(b.x-x,b.z-z)<d-.001||Math.abs(hypot(b.x-x,b.z-z)-d)<=.001&&b.i<p.i))
 if(p.owns)p.held+=h
 p.score=p.bank+(p.miss?25:50)+min(75,floor(p.held*18))
 }
 p.progress=min(1,t/64);if(t>=64)p.done=t
 }
 function hud(p,t){let k=cycle(t);return (k+1)+'/8　'+(!p.charged?'踩正字圈充能':p.owns?'★ 佔星中　+'+min(75,floor(p.held*18)):'追金星！最接近星心才得分')+'　'+max(0,Math.ceil(8-(t-k*8)))+' 秒'}
 function pilot(p,t){let [x,z]=p.charged?target(t+.12):[lane(qs[cycle(t)].answer),3.45];return {x:max(-1,min(1,x-p.x)),z:max(-1,min(1,z-p.z))}}
 return {spawn,ground,step,hud,pilot,peers(ps){group=ps},camera:()=>({fixed:true}),update(p,t){draw?.(qs[cycle(t)],p,t)}}
}
