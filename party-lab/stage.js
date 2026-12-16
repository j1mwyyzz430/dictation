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
 let c=cv.getContext('2d'),map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace
 let o=new T.Sprite(new T.SpriteMaterial({map,depthTest:false,depthWrite:false}));s.add(o);o.renderOrder=10;if(mode==='paint'){o.material.depthTest=true;o.material.depthWrite=false;}o.position.set(x,y,-z);o.scale.set(w,h,1)
 let prev
 return (word,Y=y,Z=z,X=x)=>{
 o.position.set(X,Y,-Z);o.visible=!!word
 if(prev===word||!word)return
 prev=word;c.clearRect(0,0,512,208);c.fillStyle=bg;c.beginPath();c.roundRect(6,7,500,194,40);c.fill();c.strokeStyle='#403577';c.lineWidth=10;c.stroke()
 c.font='bold 142px sans-serif';c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.fillText(word,256,110,460);map.needsUpdate=true
 }
 }
 const lane=i=>(i-1)*6
 part(0,-1.1,0,20,1.65,16,trim);part(0,-.24,0,19.8,.48,15.8,floor)
 for(let side of [-1,1]){
 part(9.75*side,.12,0,.42,.65,16,white)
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
 let boards=[0,1,2].map(i=>sign(lane(i),2.4,6.3,5.45,1.95))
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
 const ball=part(0,1,0,.93,.93,.93,white,'ball'),shadow=part(0,.1,0,.94,.03,.94,0x14735b,'ball')
 for(let i=0;i<6;i++)part(.85*cos(i*PI/3),.85*sin(i*PI/3),0,.29,.29,.29,navy,'ball',ball)
 animate=(q,p)=>{boards.forEach((b,i)=>b(q.options[i]));ball.position.set(p.bx,1,-p.bz);shadow.position.set(p.bx,.1,-p.bz);ball.rotation.set(p.bz,0,-p.bx)}
 }
 if(mode==='river'){
 for(let z of [-6,6])part(0,.01,z,19,.12,3,0xc58447)
 for(let i=0;i<20;i++)part(8*sin(i*32),.045,(i%5)*1.7-3.4,1,.04,.14,0x81edfa)
 let boats=[0,1,2].map(j=>{
 let o=new T.Group;s.add(o);o.position.z=3-3*j
 part(0,.65,0,3.6,1,1.6,j===1?gold:red,'box',o)
 for(let a of [-1,0,1])part(a,1.22,0,.42,.4,.45,white,'ball',o)
 part(j===1?-1.62:1.62,1.42,0,.54,.62,.54,gold,'ball',o)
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
 let board=sign(x,.75,z,4.8,1.66)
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
 let train=part(0,.38,7,19,.58,.56,red),board=sign(0,3.1,3,6.5,2.36)
 let dots=Array.from({length:9},(_,i)=>part((i-4)*1.85,.15,-4,.52,.09,.52,gold,'ball'))
 animate=(q,p,u)=>{train.position.z=u*3-13.5;board(q.shown);dots.forEach((o,i)=>o.visible=i>=Math.floor(u*2))}
 }
 const ring=part(0,.22,-5,1.7,.15,0,gold,'ring')
 return (q,p,...args)=>{ring.visible=!!p.returning;animate(q,p,...args)}
}
