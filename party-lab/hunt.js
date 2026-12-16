import {lift} from './obstacles.js'
import * as T from './three.module.js'
import {RoundedBoxGeometry} from './RoundedBoxGeometry.js'
const {cos,sin,PI,hypot,abs,min,max}=Math
const white=0xfff3d8,ink=0x293367,red=0xef474b,gold=0xffc337,teal=0x169fae
function port(scene){
 const batches=new Map,m=new T.Object3D,block=new T.BoxGeometry,dome=new T.SphereGeometry(1,12,8),pillar=new T.CylinderGeometry(1,1,1,20),spire=new T.CylinderGeometry(.12,1,1,8),soft=new RoundedBoxGeometry(1,1,1,1,.12)
 function put(geo,col,x,y,z,w,h,d,r=0,v=0,u=0){
  m.position.set(x,y,-z);m.scale.set(w,h,d);m.rotation.set(u,v,r);m.updateMatrix()
  if(!batches.has(geo))batches.set(geo,[])
  batches.get(geo).push([m.matrix.clone(),new T.Color(col)])
 }
 function box(...a){put(block,...a)}
 function disk(c,x,y,z,r,h){put(pillar,c,x,y,z,r,h,r)}
 function town(x,z,y,i){
  const c=[0xffac55,0xffdf94,0xf47465,0x69c2bf,0xfff1cb][i%5]
  box(c,x,y-12,z,4.8,24,4.8)
  box(white,x,y,z,5.3,.46,5.3)
  const roof=i%3?red:0x3876ae
  put(spire,roof,x,y+1.45,z,3.95,2.65,3.95,0,PI/8)
  box(white,x+1.4,y+1.44,z,.7,2.3,.7);box(roof,x+1.4,y+2.65,z,.9,.3,.9)
  const sx=Math.sign(x),sz=Math.sign(z)
  for(let j=0;j<3;j++)for(let a of [-1,1]){
   let h=y-1.65-3*j,col=(i+j)%3?ink:gold
   box(col,x+1.1*a,h,z-2.42*sz,1,1.6,.14)
   box(white,x+1.1*a,h-.8,z-2.46*sz,1.5,.22,.4)
   box(col,x-2.42*sx,h,z+1.1*a,.14,1.6,1)
   box(white,x-2.46*sx,h-.8,z+1.1*a,.4,.22,1.5)
  }
  if(i%2===0){disk(ink,x+2.8,y-5,z,.23,12);put(dome,0x238578,x+2.8,y+1,z,1.2,3.4,1.2)}
 }
 for(let i=0;i<52;i++){
  let a=i*2*PI/52,r=50+3*cos(i*7)
  town(r*sin(a),r*cos(a),3+4*sin(i*1.75),i)
  put(dome,i%2?0x7bcac3:0x649ecd,76*cos(a),-27,76*sin(a),15,41+7*sin(6*a),15)
  for(let j=-1;j<=1;j++)put(dome,white,61*cos(a)+4*j,18+4*sin(i)-abs(j),61*sin(a),4,3,4)
 }
 for(let a of [-1,1])for(let b of [-1,1]){
  let x=a*30,z=b*30
  disk(white,x,0,z,3.2,32)
  for(let j=0;j<3;j++)disk(red,x,3+5*j,z,3.25,2.45)
  disk(ink,x,16,z,4,.7);disk(gold,x,18,z,2.5,3.5)
  for(let j=0;j<8;j++)disk(ink,x+2.5*sin(j*PI/4),18,z+2.5*cos(j*PI/4),.19,3.5)
  put(spire,red,x,21,z,4,3,4);disk(ink,x,23,z,.15,3);box(red,x+1,24,z,2,.95,.13)
 }
 function bake(){
  let mat=new T.MeshStandardMaterial({roughness:.66})
  for(let [g,data] of batches){let inst=new T.InstancedMesh(g,mat,data.length)
  data.forEach(([matrix,color],i)=>{inst.setMatrixAt(i,matrix);inst.setColorAt(i,color)})
  scene.add(inst)}
 }
 return {put,box,disk,bake,soft,dome}
}
const ports=Array.from({length:6},(_,i)=>({x:18*sin(i*PI/3),z:18*cos(i*PI/3),h:[2.5,4.5,1,3,4.5,1][i],c:[0xf99544,0x2098b4,0x876ae6,0x4bc89a,0xdf4f96,0xe55c53][i]}))
const dist=(p,q)=>hypot(p.x-q.x,p.z-q.z)
const box={x:0,z:0}
const sub=(x,z)=>{for(let q of ports){let r=hypot(x-q.x,z-q.z);if(r<9)return q.h*min(1,(9-r)/5)}return 0}
const ground=(x,z)=>hypot(x,z)<=28?sub(x,z):-1000
function geometry(scene){
 const sky=document.createElement('canvas');sky.width=4;sky.height=256
 const ctx=sky.getContext('2d'),g=ctx.createLinearGradient(0,0,0,256)
 g.addColorStop(0,'#2387cf');g.addColorStop(.34,'#ffce92');g.addColorStop(1,'#ffecd8');ctx.fillStyle=g;ctx.fillRect(0,0,4,256)
 const tex=new T.CanvasTexture(sky);tex.colorSpace=T.SRGBColorSpace;scene.background=tex;scene.fog=new T.Fog(0xffdbad,33,108)
 let sun=new T.DirectionalLight(0xfff5eb,2.1);sun.position.set(-13,19,6)
 scene.add(sun,new T.HemisphereLight(0xfff1dc,0x94bde8,1.74))
 const {box:tile,disk,bake,put,soft,dome}=port(scene)
 disk(0x2196bc,0,-8,0,90,1)
 for(let j=0;j<140;j++){let a=j*2.4,r=31+j%16;tile(0x8ce0e7,r*cos(a),-7.45,r*sin(a),1.7,.02,.14)}
 const ring=new T.TorusGeometry(1,.018,5,64)
 function hoop(c,x,y,z,r){put(ring,c,x,y,z,r,r,r,0,0,PI/2)}
 for(let i=0;i<64;i++){let a=PI*i/32
 put(soft,i%2?red:white,27.79*sin(a),-.3,27.79*cos(a),2.76,.66,.69,0,-a)
 if(i%4===0){disk(ink,28*sin(a),.8,28*cos(a),.18,2);put(dome,gold,28*sin(a),1.85,28*cos(a),.38,.38,.38)}
 }
 // Postal route marks surround the collection ring.
 for(let j=0;j<120;j++){
 let a=j*PI/60
 tile(j%2?red:ink,27*sin(a),.018,27*cos(a),.8,.032,.38,0,-a+.31)
 }
 const drum=new T.CylinderGeometry(1,1,1,72)
 put(drum,ink,0,-3,0,28,5.8,28)
 put(drum,0xffdfa1,0,-.16,0,27.9,.32,27.9)
 put(drum,teal,0,-1,0,28.05,.6,28.05)
 for(let i=0;i<6;i++){
 const {x,z,h,c}=ports[i],a=i*PI/3
 put(new T.CylinderGeometry(4,9,h,40),c,x,h/2,z,1,1,1)
 // Inset station top and twenty stamp perforations.
 disk(ink,x,h+.004,z,3.75,.025)
 disk(c,x,h+.025,z,3.55,.03)
 for(let n=0;n<20;n++){
 let b=n*PI/10
 disk(white,x+3.23*sin(b),h+.046,z+3.23*cos(b),.1,.028)
 }
 for(let j of [-1,1]){
 let b=a+j*.32,X=26.66*sin(b),Z=26.66*cos(b)
 disk(ink,X,1.7,Z,.1,4.4)
 disk(c,X,.36,Z,.44,.8)
 disk(white,X,.76,Z,.43,.19)
 put(dome,gold,X,4.05,Z,.26,.26,.26)
 put(soft,c,X+cos(b)*.72,3.13,Z-sin(b)*.72,1.55,1.28,.16,0,-b)
 tile(white,X+cos(b)*.72,3.13,Z-sin(b)*.72,1.58,.23,.2,0,-b)
 }
 hoop(white,x,h+.01,z,3.92)
 for(let j=0;j<5;j++)hoop(j%2?gold:white,x,h*(j+.1)/5,z,8.85-j)
 for(let j=5;j<9;j++)put(soft,c,j*sin(a),.025,j*cos(a),.44,.04,.7,0,-a)
 disk(ink,x,h+.037,z,2.12,.08);disk(white,x,h+.09,z,1.9,.04)
 }
 // Air-mail landing seal, contrasting edge and six directional stamp arrows
 disk(ink,0,.014,0,3.88,.065)
 disk(white,0,.046,0,3.69,.028)
 for(let i=0;i<36;i++){
 let a=i*PI/18;tile(i%2?teal:red,3.53*sin(a),.078,3.53*cos(a),.35,.03,.35,0,-a+.34)
 }
 disk(red,0,.04,0,3.3,.09);hoop(white,0,.1,0,3)
 tile(white,0,.11,0,3.6,.02,2.3)
 for(let s of [-1,1])put(soft,red,s*.85,.14,.43,2,.02,.19,0,s*-.55)
 // Four jet vents cut diagonally across the long routes
 for(let i=0;i<6;i++){
 let a=(i+.5)*PI/3,x=10*sin(a),z=10*cos(a)
 disk(ink,x,.026,z,1.7,.05)
 disk(gold,x,.058,z,1.59,.044)
 disk(teal,x,.065,z,1.5,.12);hoop(white,x,.15,z,1.45)
 for(let j=0;j<6;j++){let b=j*PI/3;put(soft,white,x+.69*sin(b),.16,z+.69*cos(b),.47,.07,.86,0,-b+.45)}
 }
 bake()
 function sign(x,y,z,wide){
 const c=document.createElement('canvas');c.width=c.height=384
 let map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 let s=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false}))
 s.position.set(x,y,-z);s.scale.set(wide,wide,1);scene.add(s)
 let prev=null
 return (label,active,player)=>{
 const key=label+active
 const separation=hypot(player.x-x,player.z-z)
 s.visible=separation>3.7
 s.position.y=y-1.9*max(0,min(1,(11-separation)/4))
 if(key===prev)return;prev=key
 let q=c.getContext('2d');q.setTransform(1.5,0,0,1.5,0,0);q.clearRect(0,0,256,256)
 const office=label==='郵局'
 for(let [r,color]of [[124,'#271c50'],[116,office?'#ff3154':active?'#ffc612':'#fffaf0'],[100,office?'#c71942':active?'#ffffbb':'#e2faff']]){
 q.fillStyle=color;q.beginPath();q.arc(128,128,r,0,7);q.fill()}
 for(let j=0;j<12;j++){let a=j*PI/6;q.fillStyle=office?'#ffdd7e':'#674384';q.beginPath();q.arc(128+108*sin(a),128+108*cos(a),3.3,0,7);q.fill()}
 q.fillStyle=office?'#ffffff':'#151347';q.font='bold '+(label.length>1?86:151)+'px "PingFang HK","Noto Sans CJK HK",sans-serif';q.textAlign='center';q.textBaseline='alphabetic'
 const m=q.measureText(label);q.fillText(label,128,128+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2,194)
 map.needsUpdate=true
 }
 }
 const stamps=ports.map(q=>sign(q.x,q.h+3,q.z,4.6)),office=sign(0,3,0,4.6)
 let pointer=new T.Group;scene.add(pointer)
 const head=new T.Mesh(new T.ConeGeometry(.75,1.54,4),new T.MeshStandardMaterial({color:0xff2574}))
 head.rotation.x=-Math.PI/2;pointer.add(head)
 const tail=new T.Mesh(new RoundedBoxGeometry(.53,.4,1.12,1,.12),new T.MeshStandardMaterial({color:0x3931d6}))
 tail.position.z=.74;pointer.add(tail)
 const air=new T.InstancedMesh(new T.TorusGeometry(1,.04,4,18),new T.MeshBasicMaterial({color:0xfffbd7,transparent:true,opacity:.7}),18)
 air.frustumCulled=false;scene.add(air);const obj=new T.Object3D()
 return (p,t,list,goal)=>{
 stamps.forEach((draw,i)=>draw(list[i],ports[i]===goal,p))
 office('郵局',goal===box,p)
 let a=Math.atan2(goal.x-p.x,goal.z-p.z);pointer.visible=dist(goal,p)>4.9
 pointer.position.set(p.x+sin(a)*2.1,p.y+2.15+.1*sin(t*5),-p.z-cos(a)*2.1);pointer.rotation.y=-a
 for(let j=0;j<18;j++){
 let u=(j/3+t*.73)%1,b=(Math.floor(j/3)+.5)*PI/3
 obj.position.set(10*sin(b),u*3,-10*cos(b));obj.scale.setScalar(1.4-u);obj.rotation.x=PI/2;obj.updateMatrix();air.setMatrixAt(j,obj.matrix)}
 air.instanceMatrix.needsUpdate=true
 }
}
function letters(q,k){
 const word=q.options[q.answer],list=Array(6).fill(''),set=[...new Set(word)],slots=[0,3,1,4,2,5].map(n=>(n+k*2+q.answer)%6)
 set.forEach((ch,i)=>list[slots[i]]=ch)
 const extras=[...new Set(q.options.join('')+'形字相近易混淆')].filter(ch=>!set.includes(ch))
 for(let i=0;i<6;i++)if(!list[i])list[i]=extras.shift()
 return {list,word}
}
export function create({scene,qs,speak=()=>{},notify=()=>{}}){
 const paint=scene?geometry(scene):null,deck=qs.slice(0,4).map(letters),len=deck.length
 function spawn(p,i,count){let a=i*PI*2/count
 Object.assign(p,{x:sin(a)*5,z:-cos(a)*5,y:0,index:0,mistake:false,lock:-1,jet:0,repeat:0})}
 const task=p=>deck[min(p.n,len-1)]
 function target(p){
 let {word,list}=task(p)
 return ports[list.indexOf(word[p.index])]||box
 }
 function step(p,t,dt){
 if(p.y<-4){Object.assign(p,{x:0,y:1,z:-5,vx:0,vy:0,vz:0,air:true,fly:0,lock:-1});notify('信件還在！繼續送信');return}
 let {word,list}=task(p)
 if(t>=p.repeat&&p.index===0){speak(word);p.repeat=t+12}
 if(t>=p.jet&&!p.air){
 for(let i=0;i<6;i++){
 const a=(i+.5)*PI/3
 if(hypot(p.x-10*sin(a),p.z-10*cos(a))<1.52){
 lift(p,15);p.jet=t+1.7;p.boost=.94;p.mult=1.6;break}
 }}
 if(p.index===word.length){
 if(hypot(p.x,p.z)<=3.16&&p.y<2.8){
 p.n++;if(!p.mistake)p.first++
 p.index=0;p.mistake=false;p.lock=-1;p.repeat=0
 if(p.n===len){p.done=t;notify('全部送達！')}else notify('✓ 已送達「'+word+'」　'+p.n+'/4',2)
 }
 }else{
 if(p.lock>=0&&dist(p,ports[p.lock])>3.36)p.lock=-1
 for(let i=0;i<6;i++){
 let q=ports[i]
 if(dist(p,q)>2.32||p.y>q.h+3.5||p.lock===i)continue
 p.lock=i
 if(list[i]===word[p.index]){
 p.index++;p.boost=.66;p.mult=1.44;notify(p.index===word.length?'返回中央紅色郵局！':'已取得「'+list[i]+'」')
 if(word[p.index]===list[i]){p.index++;notify('重疊字！一次收兩枚')}
 }else{
 p.mistake=true;p.hurt=.22;p.vy=5;p.air=true;p.vx=-q.x*.38;p.vz=-q.z*.38;notify('要找「'+word[p.index]+'」')
 }
 }
 }
 p.progress=(p.n+p.index/(word.length+1))/len
 p.score=Math.round(p.progress*650+p.first*250/len+(p.done?max(0,100-t*.6):0))
 }
 function hud(p,t){
 const {word}=task(p)
 if(p.done)return '郵件全數送達'
 if(p.index===word.length)return '已集齊「'+word+'」！回紅色郵局送信'
 return (p.index?'已拿到「'+word.slice(0,p.index)+'」　':'跟箭頭走　')+'下一個字「'+word[p.index]+'」'
 }
 function pilot(p,t){let q=target(p),x=q.x-p.x,z=q.z-p.z,d=max(1,hypot(x,z))
 return {x:x/d,z:z/d,jump:false,dive:d>11&&!p.cool&&!p.air}}
 return {bearing(p){let q=target(p);return ['↑','↗','→','↘','↓','↙','←','↖'][(8+Math.round(Math.atan2(q.x-p.x,q.z-p.z)*4/PI))%8]},bag:p=>({word:task(p).word,index:p.index,n:p.n}),spawn,ground,step,pilot,hud,camera:()=>({yaw:0,pitch:.55,distance:17}),update(p,t){if(paint)paint(p,t,task(p).list,target(p))}}
}
