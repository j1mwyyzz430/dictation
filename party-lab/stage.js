import * as T from './three.module.js'
import {RoundedBoxGeometry} from './RoundedBoxGeometry.js'
const {sin,cos,PI,abs,min,max}=Math
export function stage(s,mode){
 const [sky,floor,trim]={
 rain:[0xffb9df,0x8f68de,0xff5699],goal:[0x86ddff,0x18996e,0x16598c],river:[0xffcb82,0x1ebdda,0xad3129],paint:[0x332855,0x624480,0xe18039],beat:[0x372880,0x35459f,0x00dbc9]}[mode]
 const white=0xfff9df,gold=0xffc12e,red=0xec3564,navy=0x292250
 s.background=new T.Color(sky)
 const sun=new T.DirectionalLight(0xfff7ee,2.15);sun.position.set(-8,16,7);s.add(sun,new T.HemisphereLight(0xfffaff,0xf3c7ef,1.8))
 let mats=new Map(),geo=new Map()
 function part(x,y,z,w,h,d,c,kind='box',parent=s){
 let id=[w,h,d,kind].join()
 if(!geo.has(id))geo.set(id,kind==='box'?new RoundedBoxGeometry(w,h,d,1,min(.32,w/3,h/3,d/3)):kind==='ring'?new T.TorusGeometry(w,h,7,28):new T.SphereGeometry(1,16,12))
 if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.52}))
 let o=new T.Mesh(geo.get(id),mats.get(c));parent.add(o);o.position.set(x,y,-z)
 if(kind==='ball')o.scale.set(w,h,d)
 if(kind==='ring')o.rotation.x=PI/2
 return o
 }
 function sign(x,y,z,w,h,bg='#fffbee',color='#271d59'){
 let cv=document.createElement('canvas');cv.width=512;cv.height=208
 let c=cv.getContext('2d'),map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=false;map.minFilter=T.LinearFilter
 let o=new T.Sprite(new T.SpriteMaterial({map,depthTest:false,depthWrite:false}));s.add(o);o.renderOrder=10;if(mode==='paint'){o.material.depthTest=true;o.material.depthWrite=false;}o.position.set(x,y,-z);o.scale.set(w,h,1)
 let prev
 return (word,Y=y,Z=z,X=x)=>{
 o.position.set(X,Y,-Z);o.visible=!!word
 if(prev===word||!word)return
 prev=word;c.clearRect(0,0,512,208);c.fillStyle=bg;c.beginPath();c.roundRect(6,7,500,194,40);c.fill();c.strokeStyle='#403577';c.lineWidth=10;c.stroke()
 c.font='900 146px "PingFang HK","Noto Sans CJK HK","Noto Sans CJK TC",sans-serif' ;c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.fillText(word,256,110,460);map.needsUpdate=true
 }
 }
 const lane=i=>(i-1)*6
 part(0,-1.1,0,20,1.65,16,trim);part(0,-.24,0,19.8,.48,15.8,floor)
 // Static scenery is grouped into three instance buffers per parent.
 function studio(parent=s){
  const batches=new Map(),obj=new T.Object3D(),tint=new T.Color()
  function shape(id,x,y,z,w,h,d,color,rz=0,rx=0,ry=0){
   if(!batches.has(id))batches.set(id,[])
   obj.position.set(x,y,-z);obj.rotation.set(rx,ry,rz);obj.scale.set(w,h,d);obj.updateMatrix()
   batches.get(id).push([obj.matrix.clone(),color])
  }
  function finish(){
   for(const [id,items] of batches){
    const geometry=id===0?new RoundedBoxGeometry(1,1,1,1,.12):id===1?new T.SphereGeometry(.5,10,7):new T.CylinderGeometry(.5,.5,1,14)
    const batch=new T.InstancedMesh(geometry,new T.MeshStandardMaterial({roughness:.54}),items.length)
    items.forEach(([mat,c],i)=>{batch.setMatrixAt(i,mat);batch.setColorAt(i,tint.setHex(c))})
    parent.add(batch)
   }
  }
  return {box:(...a)=>shape(0,...a),egg:(...a)=>shape(1,...a),pipe:(...a)=>shape(2,...a),finish}
 }
 const {box,egg,pipe,finish}=studio()
 const berry=0xfa6198,lemon=0xffdf56,aqua=0x28ead5,blue=0x3659c4,ink=0x231635
 const colors=[berry,lemon,aqua,blue,white],night=['beat','paint'].includes(mode)
 const bg=document.createElement('canvas');bg.width=16;bg.height=256
 let pen=bg.getContext('2d'),grad=pen.createLinearGradient(0,0,0,256)
 grad.addColorStop(0,({beat:'#17093e',river:'#f46969',rain:'#af77ff',goal:'#4dbdfd',paint:'#171443'})[mode])
 grad.addColorStop(.66,'#'+sky.toString(16));grad.addColorStop(1,night?'#be599a':'#fff5db')
 pen.fillStyle=grad;pen.fillRect(0,0,16,256)
 s.background=new T.CanvasTexture(bg);s.background.colorSpace=T.SRGBColorSpace
 const backdrop=night?0x584198:mode==='river'?0x0db6b9:mode==='goal'?0x32aecc:0xeba1db
 box(0,-3.5,0,72,.3,72,backdrop)
 // One radial falloff texture for drop shadows and ambient shading.
 const cc=document.createElement('canvas');cc.width=cc.height=96
 const p2=cc.getContext('2d'),fade=p2.createRadialGradient(48,48,7,48,48,48)
 fade.addColorStop(0,'#fff');fade.addColorStop(.56,'#ffffffc0');fade.addColorStop(1,'#ffffff00')
 p2.fillStyle=fade;p2.fillRect(0,0,96,96)
 const shadeMap=new T.CanvasTexture(cc)
 function shade(x,y,z,w,d,strength){
  const o=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:shadeMap,color:0x180d48,transparent:true,opacity:strength,depthWrite:false}))
  o.rotation.x=-PI/2;o.position.set(x,y,-z);s.add(o);return o
 }
 shade(0,-3.13,0,40,28,.42)
 if(mode==='river'||mode==='paint'||mode==='rain'){
  for(let side of [-1,1])shade(11*side,.145,0,4,24,.24)
 }
 for(let i=0;i<120;i++){
  let X=23*cos(i*91),Z=19*sin(i*37),r=.15+.12*cos(i)
  if(abs(X)<10&&abs(Z)<9)continue
  egg(X,-3.26,Z,night?r:r*9,.06,r,night?gold:0x99f7fa)
 }
 if(mode==='goal'){
  // Club stands with pinnipeds, raised front rails, bunting and lamps.
  for(let side of [-1,1]){
   for(let k=0;k<3;k++){
    box(side*(11.1+1.72*k),k*.85-1.4,0,1.9,3,24,[blue,0x2873d4,0x50a0ee][k])
    box(side*(10.3+1.72*k),k*.85+.15,0,.2,.22,24,white)
    for(let i=-7;i<=7;i++)seal(side*(11.1+1.72*k),k*.85+.24,i*1.52,14+i+3*k)
   }
   for(let k of [9,-8]){
    const x=side*11
    pipe(x,2,k,.38,6,.38,navy);box(x,5,k,3,1.8,.55,navy)
    for(let a of [-.88,0,.88])for(let b of [-.38,.38])egg(x+a,5+b,k-.31,.69,.64,.22,white)
   }
  }
  for(let k=0;k<3;k++){
   box(0,k*.9-1.2,9+1.6*k,22,3,1.7,blue)
   for(let i=-6;i<=6;i++)seal(i*1.54,k*.9+.35,9+1.6*k,8+k+i)
  }
  for(let j=-1;j<=1;j++){
   for(let a=-5;a<=5;a++)box(j*6+a*.51,1.25,7.65,.034,2.47,.038,white)
   for(let a=1;a<7;a++)box(j*6,a*.38,7.65,5.43,.036,.04,white)
  }
  for(let side of [-1,1]){
   box(0,.065,side*7.3,18.6,.03,.12,white)
   box(side*9.24,.065,0,.12,.03,14.67,white)
   box(side*6,.065,5.42,5.75,.03,.11,white)
   for(let i=0;i<12;i++)box(side*9.61,.65,i*1.26-6.93,.54,.51,1.26,i%2?blue:lemon)
  }
 }
 function seal(x,y,z,n){
  const c=n%4?0x4960a3:0x9bcafd
  egg(x,y+.5,z,1.16,1.18,1.15,c)
  egg(x,y+.51,z-.46,.78,.67,.4,white)
  egg(x,y+.64,z-.65,.21,.16,.14,ink)
  for(let a of [-1,1]){
   egg(x+a*.28,y+.77,z-.46,.13,.18,.12,ink)
   egg(x+a*.55,y+.49,z,.29,.75,.31,c,a*.68)
  }
  egg(x,y+1.04,z,.83,.29,.84,colors[n%5])
 }
 if(mode==='rain'){
  for(let i=-5;i<=5;i++){
   const x=i*2.9,h=2.5+1.25*sin(i*2)
   pipe(x,h/2,10,.26,h,.26,white)
   pipe(x,h,10,2.54,.48,2.54,colors[(i+5)%5],0,PI/2)
   for(let j=0;j<24;j++){
    let a=j*.49,r=.044*j
    egg(x+r*cos(a),h+r*sin(a),9.72,.26,.26,.15,white)
   }
   egg(x,.34,9.5,3,1.6,2,white)
  }
  for(let side of [-1,1])for(let i=0;i<8;i++){
   pipe(side*10.38,.7,2*i-7,1,1.45,1,berry)
   egg(side*10.38,1.4,2*i-7,1,.6,1,white)
  }
  for(let i=0;i<64;i++)box(8.5*cos(5*i),.05,7*sin(3*i),.39,.05,.11,colors[i%5],0,0,i)
 }
 if(mode==='paint'||mode==='river'){
  for(let j=-6;j<=6;j++){
   let x=j*3,h=2.6+sin(j*7)
   box(x,h/2-1,11,.52,h+2,.52,0x63314d)
   for(let i=-3;i<=3;i++)egg(x+sin(i*2)*1.17,h+.83*cos(i),11+.6*cos(i*2),2.8,2.3,2.4,[0xe164a2,0xff9bbb,0xffbdca][abs(i)%3])
  }
  for(let side of [-1,1]){
   box(side*10.65,-1,0,1.68,2,21,0x824456)
   for(let j=-4;j<=4;j++){
    let x=side*10.5,z=j*2.12
    pipe(x,.65,z,.51,1.7,.51,0xbb2840);pipe(x,1.5,z,.55,.26,.55,gold)
    egg(x,1.78,z,.54,.45,.54,gold)
    for(let v of [.6,1.16])box(x,v,z,.22,.22,2.24,0xe54343)
    egg(x+side*2,0,z,3.6,2.7,3.6,j%2?0x329572:0x48c06a)
   }
  }
  for(let z of [8,-8]){
   box(0,.14,z,19.75,.36,.24,0xd12243)
   for(let j=-8;j<=8;j++)box(j,.32,z,.24,.16,.21,gold)
  }
  if(mode==='river')for(let j=-9;j<=9;j++)for(let z of [-6,6])box(j,.08,z,.96,.07,2.96,j%2?0xdd9155:0xe6a36a)
  else for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
   box(i*6,.01,j*4,5.8,.078,3.77,0xe5aa37)
   for(let a of [-1,1])for(let b of [-1,1])egg(i*6+a*2.49,.13,j*4+b*1.44,.24,.09,.24,gold)
  }
 }
 if(mode==='beat'){
  for(let j=-10;j<=10;j++){
   let h=4+3.4*sin(j*23)
   box(j*1.62,h/2-1,12,1.53,h+2,3,0x35216a)
   for(let i=0;i<h;i++)for(let side of [-.37,.37])box(j*1.62+side,i,10.45,.46,.46,.08,colors[(i+j+10)%5])
  }
  for(let side of [-1,1])for(let i=-4;i<=4;i++){
   let x=side*11.4,z=i*2.45
   box(x,1,z,2.29,2.9,2.35,ink)
   pipe(x,2.51,z,1.98,.24,1.98,i%2?berry:aqua)
   pipe(x,2.65,z,1.61,.18,1.61,navy)
   egg(x,2.76,z,1.09,.42,1.09,ink)
  }
  for(let i=-8;i<=8;i++)for(let z of [7,-7])box(i,.11,z,.82,.12,.45,colors[(i+8)%5])
 }
 finish()

 for(let side of [-1,1]){
 part(9.75*side,.12,0,.42,.65,16,white)
 if(mode==="goal"||mode==="beat")continue
 for(let j=-3;j<=3;j++){
 let x=side*(12+cos(j)),z=j*4
 if(mode==='rain'){
 for(let b=-1;b<=1;b++)part(x+b*1.7,1.5-abs(b),z,2,1.8,2,white,'ball')
 }else if(mode==='paint'||mode==='river'){
 part(x,1,z,.24,6,.24,navy);part(x,3,z,.82,1,.82,j%2?red:gold,'ball');part(x,4,z,.9,.28,.9,navy)
 }else{
 part(x,0,z,3,3+2*cos(j),3,trim)
 part(x,2+cos(j),z,2.4,.35,2.4,j%2?gold:white)
 }
 }}
 let boards=[0,1,2].map(i=>sign(lane(i),2.4,6.3,5.76,2.34))
 let animate=()=>{}
 if(mode==='goal'||mode==='river'){
 for(let i=0;i<3;i++){
 let x=lane(i)
 for(let a of [-2.85,2.85])part(x+a,1.3,6.6,.32,2.8,.46,white)
 part(x,2.78,6.6,5.96,.38,.46,red)
 part(x,.04,6.45,5.5,.08,1.7,[gold,red,trim][i])
 }
 }
 if(mode==='goal'){
 for(let j=-3;j<=3;j++)part(0,.01,j*2,19,.025,1,j%2?0x34b982:0x2eaf79)
 part(0,.06,0,3,.07,0,white,'ring');part(0,.04,0,19,.05,.12,white)
 const ball=part(0,1,0,.93,.93,.93,white,'ball'),shadow=shade(0,.11,0,2.9,2.55,.77)
 const patches=new T.InstancedMesh(new T.CylinderGeometry(.315,.315,.066,5),mats.get(navy)||new T.MeshStandardMaterial({color:navy}),12)
 const tmp=new T.Object3D()
 for(let i=0;i<12;i++){
  let y=(i+.5)/6-1,d=Math.sqrt(1-y*y)
  tmp.position.set(d*cos(i*2.4),y,d*sin(i*2.4))
  tmp.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),tmp.position)
  tmp.position.multiplyScalar(.98);tmp.updateMatrix();patches.setMatrixAt(i,tmp.matrix)
 }
 ball.add(patches)

 animate=(q,p)=>{boards.forEach((b,i)=>b(q.options[i]));ball.position.set(p.bx,1,-p.bz);shadow.position.set(p.bx+.13,.105,-p.bz+.04);ball.rotation.set(p.bz,0,-p.bx)}
 }
 if(mode==='river'){
 for(let z of [-6,6])part(0,.01,z,19,.12,3,0xc58447)
 for(let i=0;i<20;i++)part(8*sin(i*32),.045,(i%5)*1.7-3.4,1,.04,.14,0x81edfa)
 let boats=[0,1,2].map(j=>{
 let o=new T.Group;s.add(o);o.position.z=3-3*j
 part(0,.65,0,3.6,1,1.6,j===1?gold:red,'box',o)
 for(let a of [-1,0,1])part(a,1.22,0,.42,.4,.45,white,'ball',o)
 part(j===1?-1.62:1.62,1.42,0,.54,.62,.54,gold,'ball',o)
 let f=j===1?-1:1,kit=studio(o)
 for(let k of [-1,1]){
 kit.box(0,.78,k*.82,3.36,.24,.09,gold)
 kit.egg(f*1.89,1.54,k*.38,.24,.3,.3,white)
 kit.egg(f*1.98,1.55,k*.49,.16,.18,.16,ink)
 kit.egg(f*1.41,1.96,k*.24,.18,.78,.2,gold,f*.5)
 for(let a of [-1,0,1])kit.box(a,.74,k*1.01,.18,1.66,.18,navy,.2,k*.83)
 }
 kit.egg(f*2.08,1.36,0,.74,.44,.94,red)
 kit.egg(0,.05,0,4.2,.04,2.06,0x058baf);kit.finish()
 return o})
 animate=(q,p,u,t,k,d,f)=>{boards.forEach((b,i)=>b(q.chars[i]));boats.forEach((b,j)=>{b.position.x=f(j,t);b.position.y=.11*sin(t*4+j)})}
 }
 if(mode==='rain'){
 let sweets=boards.map((_,i)=>{
 part(lane(i),.01,0,5.88,.05,15,[0xc28aff,0x889afa,0xc28aff][i])
 let o=new T.Group;s.add(o);part(0,0,0,1.6,1.25,1.25,[red,0x00c5cb,gold][i],'ball',o)
 for(let a of [-2,2])part(a,0,0,.73,.74,.8,white,'box',o).rotation.z=.7
 return o})
 part(0,.08,-2,19,.08,.22,white)
 let rings=boards.map(()=>part(0,.12,-2,1.9,.1,0,gold,'ring'))
 animate=(q,p,u,t,k,drop)=>sweets.forEach((o,i)=>{
 let x=drop(i,min(5,u),k),y=max(.8,4.9-u*.82),z=3-min(5,u)*1
 o.position.set(x,y,-z);o.visible=rings[i].visible=u<5.1;rings[i].position.x=x
 boards[i](u<5.1?q.options[i]:'',y+1.9,z,x)
 })
 }
 if(mode==='paint'){
 let cards=Array.from({length:9},(_,id)=>{
 let x=lane(id%3),z=4-4*Math.floor(id/3)
 let tile=part(x,.025,z,5.62,.12,3.6,0x9263bb)
 let board=sign(x,.75,z,5.42,2.10)
 return {tile,board}})
 part(0,-3,0,1,1,1,0x1acd95);part(0,-3,0,1,1,1,red)
 const sparks=Array.from({length:24},(_,i)=>part(0,0,0,.15,.32,.15,[gold,white,0x00f3fa,red][i%4]))
 let last=-1,stamp=0,cx=0,cz=0
 animate=(q,p,u,t)=>{
 if(p.mask&&last!==p.mask&&!p.hurt){stamp=t;cx=p.x;cz=p.z}
 last=p.mask
 sparks.forEach((o,i)=>{
 let a=i*2.4,r=(t-stamp)*4
 o.visible=stamp>0&&r<3
 if(o.visible){o.position.set(cx+cos(a)*r,1+r*(3-r)+sin(i),-cz+sin(a)*r);o.rotation.z=a+r}
 })
 cards.forEach(({tile,board},i)=>{
 let a=(i%3-q.tiles[Math.floor(i/3)]+3)%3,b=p.mask&(1<<i)
 tile.material=mats.get(!b?0x9263bb:a?red:0x1acd95)
 board(b?(a?'×':'✓'):q.options[(q.answer+a)%3])
 })}
 }
 if(mode==='beat'){
 for(let a of [-7,-4,4,7])part(a,.04,0,.18,.1,15,white)
 for(let i=-7;i<=7;i++)part(0,.025,i,18,.08,.19,trim)
 part(0,.1,0,19,.08,.4,gold)
 let train=part(0,.38,7,19,.58,.56,red),board=sign(0,3.1,3,6.5,2.64)
 let dots=Array.from({length:9},(_,i)=>part((i-4)*1.85,.15,-4,.52,.09,.52,gold,'ball'))
 animate=(q,p,u)=>{train.position.z=u*3-13.5;board(q.shown);dots.forEach((o,i)=>o.visible=i>=Math.floor(u*2))}
 }
 const ring=part(0,.22,-5,1.7,.15,0,gold,'ring')
 return (q,p,...args)=>{ring.visible=!!p.returning;animate(q,p,...args)}
}
