import {zones,center,level,index,gates,hurdles,swings,bridges,trampolines,shuttle,angle,orb,finish} from './racePlan.js'
import {build} from './raceArt.js'
const {abs,hypot,cos,sin,min,max}=Math
export function create({scene,qs,notify=()=>{}}){
 function spawn(p,i,count){Object.assign(p,{x:((i%6)-(min(count,6)-1)/2)*2,z:-Math.floor(i/6)*1.8,y:0,errors:0,cp:0,lock:0})}
 function ground(x,z,t){
 if(z< -10||z>792||abs(x-center(z))>9||z>348&&z<410&&abs(x)<2)return -1000
 for(let b of bridges)if(abs(z-b)<6&&abs(x-shuttle(b,t))>4.5)return -1000
 for(let b of trampolines)if(z>b+3&&z<b+11)return -1000
 return level(z)
 }
 function step(p,t,h,prev,m){
 let z=p.z,x=p.x-center(z),y=p.y-level(z)
 if(y< -4||z< -10){
 let a=p.cp
 Object.assign(p,{x:center(a)+(a===392?-5:0),y:level(a),z:a,air:false,vx:0,vy:0,vz:0,hurt:0,guard:1.3,fly:0,lock:0,boost:0})
 notify('回到旗站');return
 }
 if(y<-.45)return
 for(let a of [24,56,144,171,239,272,342,392,453,478,498,526,559,597,632,676,700,732]){
 if(z>=a&&z<a+1&&p.n>=gates.filter(g=>g<a).length&&!p.air)p.cp=max(p.cp,a)
 }
 let g=gates[p.n]
 if(z>=g-.56){
 let q=qs[p.n],word=q.options[q.answer]
 if(abs(x-(q.answer-1)*6)<2.68){
 if(!p.errors)p.first++
 p.n++;p.errors=0;p.cp=g+2;notify('✓ '+word)
 }else{
 p.z=g-.65;p.vz=-11;p.vx=0;p.vy=4;p.hurt=.47;p.fly=0;p.air=true;p.errors++;notify('試試「'+word+'」',2)
 }}
 function hit(vx,vz){
 if(p.guard>0)return
 Object.assign(p,{vx,vz,vy:5,air:true,guard:1.55,hurt:.37,fly:0})
 }
 for(let b of hurdles)if(abs(z-b)<.68&&y<.84&&prev.z<b&&p.guard<=0)hit(0,-7)
 for(let b of swings)if(abs(z-b)<2.2){
 let a=angle(b,t),dy=9-7.65*cos(a)
 if(hypot(p.x-center(b)-7.65*sin(a),z-b,max(0,dy-y-1.45))<2.05)hit(13*cos(t*1.8+b),-5)
 }
 if(z>568&&z<628)for(let i=0;i<4;i++){let a=orb(i,t);if(hypot(a.x-p.x,a.z-z)<2.2&&y<3.5)hit(a.x<p.x?8:-8,-9)}
 if(!p.air){
 if(z>232&&z<298||z>348&&z<410&&p.x>2){let lane=z>348?5.5:4.2*sin(z*.11);p.z+=h*(abs(x-lane)<2?3:-1.8)}
 for(let b of bridges)if(abs(z-b)<6)p.x+=shuttle(b,t)-shuttle(b,t-h)
 if(trampolines.some(b=>z>b-1&&z<b+3)){p.vy=16;p.air=true;p.lock=1.22}
 }
 if(p.lock>0){p.lock-=h;p.z+=max(0,11-p.vz)*h}
 if(z>=finish&&p.n===7){p.done=t;p.heading=0}
 p.progress=min(1,max(0,p.z/finish))
 p.score=Math.round(p.progress*440+p.first*60+(p.done?max(0,140*(210-t)/130):0));p.score=min(1000,p.score)
 }
 function pilot(p,t){
 let z=p.z,d=gates[p.n]-z,target=center(z+2.8)
 if(d<18)target+=(qs[p.n].answer-1)*6
 else if(z>226&&z<296)target+=4.2*sin((z+2)*.11)
 else if(z>334&&z<411)target+=p.i%2?5.5:-5.5
 else for(let b of bridges)if(z>=b-14&&z<=b+6){target=shuttle(b,t+(z<b-6?.28:0));break}
 let x=max(-1,min(1,(target-p.x)*.57))
 let jump=hurdles.some(b=>b-z>2.35&&b-z<2.95)
 return {x,z:abs(target-p.x)>2.1&&d<3?.04:1,jump,dive:false}
 }
 return {spawn,ground,step,pilot,update:scene?build(scene,qs):()=>{},hud(p){let [title,hint]=zones[index(p.z)];return title+' · '+(gates[p.n]-p.z<16?'穿過正字門':p.z>766?'衝線！':hint)}}
}
