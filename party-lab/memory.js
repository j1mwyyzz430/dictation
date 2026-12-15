import * as T from './three.module.js'
const {cos,sin,PI,min,max,abs,hypot}=Math,TAU=PI*2
function garden(scene){
 const sky=document.createElement('canvas');sky.width=16;sky.height=512
 const ctx=sky.getContext('2d'),gradient=ctx.createLinearGradient(0,0,0,512)
 ;['#12134e','#492977','#e187ae','#534997','#151455'].forEach((c,i)=>gradient.addColorStop(i/4,c))
 ctx.fillStyle=gradient;ctx.fillRect(0,0,16,512)
 const bg=new T.CanvasTexture(sky);bg.colorSpace=T.SRGBColorSpace;scene.background=bg;scene.fog=new T.FogExp2(0x7857a5,.022)
 const sun=new T.DirectionalLight(0xffedbc,2.1);sun.position.set(8,12,5);scene.add(sun,new T.HemisphereLight(0xd7eaff,0xff99cd,1.75))
 const m=new T.Object3D(),batches=new Map(),ball=new T.SphereGeometry(1,12,8),pole=new T.CylinderGeometry(1,1,1,16),roof=new T.CylinderGeometry(.29,1,1,6),cube=new T.BoxGeometry(),glow=new T.SphereGeometry(1,12,8)
 function piece(g,c,x,y,z,w,h=w,d=w,a=0,b=0,r=0){
  m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.set(a,b,r,'YXZ');m.updateMatrix()
  if(!batches.has(g))batches.set(g,[])
  batches.get(g).push([m.matrix.clone(),new T.Color(c)])
 }
 const ink=0x2d2060,red=0xf34058,gold=0xffaf37,yellow=0xfff5ac
 piece(pole,0x166194,0,-2.95,0,62,.4,62)
 // Lantern pavilions on six-sided plinths
 function pavilion(x,z,n){
 piece(pole,ink,x,-1.84,z,4.1,2);piece(pole,gold,x,-.86,z,4,.24)
 for(let j=0;j<n;j++){
 let y=j*3.85,w=4.6-j*.36
 piece(pole,ink,x,y,z,w*.68,1.5)
 piece(pole,red,x,y+.8,z,w*.66,.4)
 for(let i=0;i<6;i++){
 let a=i*PI/3,u=sin(a),v=cos(a)
 piece(pole,red,x+u*w*.61,y+1.66,z+v*w*.61,.23,2.7)
 piece(glow,0xffaa44,x+u*w*.55,y+1.64,z+v*w*.55,.33,.88,.33)
 piece(glow,yellow,x+u*w*.96,y+2.86,z+v*w*.96,.14)
 }
 piece(roof,gold,x,y+2.74,z,w,.24,w)
 piece(roof,ink,x,y+3.42,z,w,1.29,w)
 }
 piece(pole,gold,x,n*3.85+.88,z,.11,2.1);piece(glow,yellow,x,n*3.85+1.8,z,.35)
 }
 pavilion(-13,-16,3);pavilion(13,-16,2)
 // Moon gate
 const arch=new T.TorusGeometry(5.8,.42,8,56)
 piece(arch,gold,0,2,-21,1,1,1)
 piece(glow,0xfff6c1,0,2,-21.68,5.68,5.68,.35)
 for(let i=0;i<32;i++){
 let a=i*TAU/32,x=sin(a),z=cos(a),r=33+sin(i*34)*4
 piece(ball,i%2?0x513d89:0x424285,r*x,-7,r*z,6,13+cos(i*77)*6,7)
 if(i%4!==0&&!(z<0&&abs(x)<.25)){
 let z0=z*21,x0=x*21,y=sin(29*i)*1.7
 piece(pole,0x642865,x0,-1,z0,.4,6)
 for(let j=0;j<7;j++)piece(ball,[0xff8bcb,0xb24ace,0xff669d][(j+i)%3],x0+cos(j)*1.7,y+2+cos(j*17)*.8,z0+sin(j)*1.8,2.3,1.45,2)
 }
 }
 for(let i=0;i<50;i++){
 let a=i*2.4,r=11+sin(i*15)*3.5,x=sin(a)*r,z=cos(a)*r
 piece(ball,0x159e99,x,-2.61,z,1.35,.16,1)
 if(i%3===0){
 for(let j=0;j<8;j++){
 let u=j*PI/4
 piece(ball,j%2?0xff60a0:0xffadd8,x+.52*sin(u),-2.24,z+.52*cos(u),.31,.65,.28,.87,u)
 }
 piece(glow,0xffda5a,x,-2.08,z,.42)
 }
 }
 for(let s of [-1,1])for(let i=0;i<7;i++){
 let x=s*(10.5+2*cos(i)),z=-11+3.6*i,y=1.3+.93*sin(i*.72)
 piece(pole,ink,x,(y-2.6)*.5,z,.119,y+2.6)
 piece(glow,i%2?0xff8058:0xffd067,x,y,z,.57,.75,.57)
 for(let u of [-1,1])piece(pole,gold,x,y+u*.64,z,.37,.2)
 }
 for(let i=0;i<100;i++){
 let a=i*13,r=10+6*sin(i*7)**2
 piece(cube,0x66bddd,sin(a)*r,-2.72,cos(a)*r,.5+cos(i)*.47,.04,.065)
 }
 // Petal motif
 const petal=new T.SphereGeometry(1,8,5)
 for(let x of [-4.9,0,4.9])for(let j=0;j<7;j++){
 let a=(j-3)*.44
 piece(petal,0xffdc87,x+sin(a)*1.25,-2.66,4.6+cos(a)*.92,.125,.028,.35,0,a)
 }
 for(let [geometry,rows] of batches){
 const mesh=new T.InstancedMesh(geometry,geometry===glow?new T.MeshBasicMaterial():new T.MeshStandardMaterial({roughness:.57}),rows.length)
 rows.forEach(([mat,c],i)=>{mesh.setMatrixAt(i,mat);mesh.setColorAt(i,c)})
 scene.add(mesh)
 }
 const sparks=new T.InstancedMesh(new T.OctahedronGeometry(.06),new T.MeshBasicMaterial({color:yellow}),84);sparks.frustumCulled=false;scene.add(sparks)
 return t=>{for(let i=0;i<84;i++){
 let x=10*sin(i*12.1+t*.09),z=10*cos(i*37+t*.11)
 m.position.set(x,1+sin(i+t*.55)*2,z);m.rotation.set(0,t,.25);m.scale.setScalar(.58+sin(t*1.8+i)*.5);m.updateMatrix();sparks.setMatrixAt(i,m.matrix)
 }sparks.instanceMatrix.needsUpdate=true}
}
import {RoundedBoxGeometry} from './RoundedBoxGeometry.js'
const colors=[0x179ea1,0xb74786,0x6854ba],light=[0x74f7dc,0xffafdc,0xcab6ff]
const target=(turn,index)=>turn.words[index]
function pads(scene){
 const drawGarden=garden(scene)
 const shape=new RoundedBoxGeometry(4.84,.74,8.6,2,.27),face=new RoundedBoxGeometry(4.62,.18,8.39,2,.09),trim=new RoundedBoxGeometry(4.87,.15,8.61,2,.06)
 const badge=new T.PlaneGeometry(4.6,2.3),circle=new T.RingGeometry(1.39,1.46,40)
 const disk=new T.CylinderGeometry(1.42,1.47,.07,36)
 const columns=colors.map((c,i)=>{
 let root=new T.Group;root.position.x=(i-1)*4.9;scene.add(root)
 function mesh(geometry,material,y,z=0){
 let obj=new T.Mesh(geometry,material);root.add(obj);obj.position.set(0,y,z);return obj
 }
 mesh(shape,new T.MeshStandardMaterial({color:c}),-.48)
 let border=mesh(trim,new T.MeshBasicMaterial({color:0xffdc74}),-.31)
 mesh(face,new T.MeshStandardMaterial({color:light[i],roughness:.4}),-.09)
 mesh(disk,new T.MeshStandardMaterial({color:c}),.002,.2)
 mesh(circle,new T.MeshBasicMaterial({color:0xffed9b}),.05,.2).rotation.x=-PI/2
 let canvas=document.createElement('canvas');canvas.width=512;canvas.height=256
 let texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace
 const board=mesh(badge,new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false}),1.52,-3.65)
 board.rotation.x=-.2
 let last=''
 function paint(word){
 if(word===last)return
 last=word
 const ctx=canvas.getContext('2d');ctx.clearRect(0,0,512,256)
 ctx.fillStyle='#ffdd7b';ctx.beginPath();ctx.roundRect(2,13,508,229,43);ctx.fill()
 ctx.fillStyle=word==='？'?'#332766':'#fff6dd';ctx.beginPath();ctx.roundRect(12,23,488,209,36);ctx.fill()
 ctx.font='900 '+min(156,444/word.length)+'px system-ui,"PingFang HK",sans-serif'
 ctx.fillStyle=word==='？'?'#fff2ac':'#2d1d54';ctx.textAlign='center';ctx.textBaseline='middle'
 let a=ctx.measureText(word);ctx.fillText(word,256,128+(a.actualBoundingBoxAscent-a.actualBoundingBoxDescent)/2,458)
 texture.needsUpdate=true
 }
 return (turn,u,t)=>{
 let ok=turn.slot===i,drop=u>=8&&u<9.8&&!ok
 root.position.y=drop?-3.25*min(1,(u-8)*3,(9.8-u)*3):0
 root.visible=root.position.y>-2.86
 let flash=u>=6.5&&u<8&&sin(t*20)>0
 border.material.color.setHex(flash?0xff3258:u>=8&&ok?0x43ff69:0xffdd83)
 board.position.y=1.52+.08*sin(t*2+i)
 paint(u<turn.hide||u>=8?target(turn,i):'？')
 }
 })
 return (turn,u,t)=>{drawGarden(t);columns.forEach(f=>f(turn,u,t))}
}
function build(qs){
 let words=qs.map(q=>q.options[q.answer])
 return words.slice(0,8).map((word,k)=>{
 let all=words.filter(v=>v.length===word.length&&v!==word)
 let slot=(qs[k].answer+qs[(k+3)%qs.length].answer+k)%3
 let list=[all[k%all.length],all[(k+1)%all.length]];list.splice(slot,0,word)
 return {slot,word,words:list,hide:3.5-k*.18}
 })
}
function lane(x){return x<-2.45?0:x>2.45?2:1}
const cycle=t=>min(7,Math.floor(max(0,t)/10))
export function create({scene,qs,speak=()=>{},notify=()=>{}}){
 let turns=build(qs),draw=scene?pads(scene):null
 function ground(x,z,t){
 let k=cycle(t),u=t-10*k
 if(abs(x)>7.33||abs(z)>4.29||(u>=8&&u<9.8&&lane(x)!==turns[k].slot))return -1000
 return 0
 }
 function spawn(p,i,count){
 p.x=(i%6-(min(count,6)-1)/2)*1.8;p.z=-1.2+Math.floor(i/6)*.93;p.y=0
 p.asked=-1;p.mark=-1;p.falls=0;p.streak=0;p.first=p.n=p.score=p.progress=0
 }
 function step(p,t,dt){
 let k=cycle(t),turn=turns[k],u=t-10*k
 if(u>=turn.hide&&p.asked!==k){p.asked=k;speak(turn.word)}
 if(k>=3&&u>4&&u<7.7&&abs(p.x)<7.2&&!p.air)p.x+=wind(k)*dt
 if(u>=8&&p.mark!==k){
 p.mark=k;p.n=k+1
 let hit=abs(p.x)<=7.33&&abs(p.z)<4.29&&p.y>-.25&&lane(p.x)===turn.slot
 if(hit){p.first++;p.streak++;notify('✓ '+turn.word+'　連中 '+p.streak,1.25)}
 else{p.streak=0;notify('安全蓮台 · '+turn.word,1.3)}
 p.score=max(0,125*p.first-5*p.falls)
 }
 if(p.y<-3.2){
 let safe=u>=8&&u<9.8?turn.slot:1
 Object.assign(p,{x:(safe-1)*4.9+(p.i%3-1)*.84,z:-1.3+Math.floor(p.i/3)%5*.65,y:.68,air:true,vx:0,vy:0,vz:0,fly:0,hurt:0,guard:1})
 p.falls++;p.score=max(0,125*p.first-5*p.falls)
 }
 p.progress=min(1,t/80)
 if(t>=80)p.done=t
 }
 function hud(p,t){
 let k=cycle(t),u=t-10*k,q=turns[k],g=k>=3?(wind(k)>0?'風 →　':'← 風　'):''
 return (k+1)+'/8　'+(u<q.hide?'記住三個詞的位置':u<8?g+(u<6?'聽音站好':q.word)+'　'+Math.ceil(8-u):'正字 · '+q.word)
 }
 function pilot(p,t){
 let k=cycle(t),q=turns[k],u=t-10*k
 let x=u<q.hide+.35?0:(q.slot-1)*4.9
 return {x:abs(x-p.x)<.27?0:Math.sign(x-p.x),z:abs(p.z+1.45)<.28?0:Math.sign(-1.45-p.z),jump:false,dive:false}
 }
 return {spawn,step,ground,hud,pilot,update(p,t){let k=cycle(t);draw?.(turns[k],t-10*k,t)},camera(p){return {distance:16.8+abs(p.x)*.6,pitch:.46,yaw:-p.x*.095}}}
}
function wind(k){return (k%2?1:-1)*(1.1+.26*(k-3))}
