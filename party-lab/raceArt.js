import * as T from './three.module.js'
import {RoundedBoxGeometry} from './RoundedBoxGeometry.js'
import {zones,center,level,index,gates,hurdles,swings,bridges,trampolines,shuttle,angle,orb} from './racePlan.js'
const {sin,cos,PI,abs}=Math
const white=0xfffaf3,navy=0x372265,pink=0xf92e73,yellow=0xffd423,mint=0x11e5a5
export function build(scene,qs){
 let geo=new Map(),batch=new Map(),o=new T.Object3D(),sectors=[],animated=[]
 const mat=new T.MeshStandardMaterial({roughness:.68}),ball=new T.SphereGeometry(1,14,10),cyl=new T.CylinderGeometry(1,1,1,16),unit=new T.BoxGeometry()
 function group(x,y,z,parent){let obj=new T.Group();obj.position.set(x,y,-z);parent.add(obj);return obj}
 function draw(p,g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
 if(!batch.has(p))batch.set(p,new Map())
 let a=batch.get(p);if(!a.has(g))a.set(g,[])
 o.scale.set(w,h,d);o.rotation.set(rx,ry,rz);o.position.set(x,y,-z);o.updateMatrix();a.get(g).push([o.matrix.clone(),new T.Color(c)])
 }
 function box(p,c,x,y,z,w,h,d,r=0,rx=0,ry=0,rz=0){
 if(!r)return draw(p,unit,c,x,y,z,w,h,d,rx,ry,rz)
 let key=[w,h,d,r].join();if(!geo.has(key))geo.set(key,new RoundedBoxGeometry(w,h,d,1,r))
 draw(p,geo.get(key),c,x,y,z,1,1,1,rx,ry,rz)
 }
 function label(p,text,x,y,z,w,h,color='#251655'){
 let c=document.createElement('canvas');c.width=512;c.height=216;let q=c.getContext('2d')
 q.font='bold '+Math.min(179,484/text.length)+'px "PingFang HK","Noto Sans CJK HK",sans-serif';q.textAlign='center';q.fillStyle=color
 let m=q.measureText(text);q.fillText(text,256,108+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2,490)
 let map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;map.minFilter=T.LinearMipmapLinearFilter
 let a=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}));a.position.set(x,y,-z);p.add(a)
 }
 for(let k=0;k<7;k++){
 let root=group(0,0,0,scene),base=k*112,[name,hint,col,side]=zones[k];sectors.push(root)
 for(let z=k?base:-10;z<base+(k===6?120:112);z+=2){
 let a=z+1,x=center(a),y=level(a),slope=Math.atan((level(z+2)-level(z))/2)
 if(bridges.some(b=>abs(b-a)<6)||trampolines.some(b=>a>b+3&&a<b+11))continue
 let split=k===3&&a>348&&a<410
 for(let dx of split?[-5.5,5.5]:[0]){
 let W=split?7:18,X=x+dx
 // Shear each strip to both centreline samples so each seam meets its neighbour.
 function ribbon(c,offset,H,w,h){
 let dz=(center(z+2)-center(z))/2,dy=(level(z+2)-level(z))/2
 let g=batch.get(root)
 if(!g)batch.set(root,g=new Map())
 if(!g.has(unit))g.set(unit,[])
 g.get(unit).push([new T.Matrix4().set(w,0,-2*dz,(center(z)+center(z+2))/2+dx+offset,0,h,-2*dy,(level(z)+level(z+2))/2+H,0,0,2,-a,0,0,0,1),new T.Color(c)])
 }
 ribbon(side,0,-.91,W,1.48)
 let bright=(a+101)%4===0
 ribbon(bright?col:new T.Color(col).multiplyScalar(.945).getHex(),0,-.11,W,.22)
 for(let s of [-1,1]){
 ribbon(bright?white:yellow,s*(W/2-.36),.025,.68,.065)
 ribbon(side,s*(W/2-.8),.014,.19,.028)
 ribbon(white,s*(W/2-1.2),.012,.07,.024)
 if(bright)ribbon(white,s*(W/2-1.5),.018,.19,.033)
 if(!split&&a%8===3&&k!==2&&abs(a-gates[k])>6)
 box(root,white,X+s*2.95,y+.024,a,.115,.03,1.2,0,slope,Math.atan((center(z)-center(z+2))/2))
 if((a+7)%8===0){box(root,side,X+s*(W/2-.05),y+.22,a,.52,1.55,.62,.17);draw(root,ball,white,X+s*(W/2-.05),y+1.12,a,.32,.32,.32)}
 }
 if((k===2&&a>232&&a<298)||dx>0){
 let lane=dx?0:4.2*sin(a*.11);box(root,0x078c80,X+lane,y+.04,a,3.8,.05,2.1,0,slope)
 if(bright)for(let s of [-1,1])box(root,mint,X+lane+s*.56,y+.095,a,1.54,.07,.48,0,slope,-s*.48)
 }
 }
 if(trampolines.some(b=>a>b-1&&a<b+3)){
 box(root,yellow,x,y+.08,a,16,.12,2.06,0,slope)
 for(let n=-6;n<=6;n+=3)for(let s of [-1,1])box(root,navy,x+n+s*.48,y+.18,a,1.2,.08,.28,0,slope,-s*.5)
 }
 if(a%16===7&&a<780){
 for(let s of [-1,1]){
 const X=x+s*10.45
 draw(root,cyl,navy,X,y+1.4,a,.09,5,.09)
 draw(root,ball,yellow,X,y+4.05,a,.22,.22,.22)
 for(let j=0;j<4;j++)box(root,j===1?white:side,X+s*(j+.5)*.42,y+3.32,a+.1*sin(j),.46,1.1-j*.13,.13,0,0,0,s*.11)
 draw(root,cyl,white,X,y+.28,a,.33,1.28,.33)
 draw(root,cyl,side,X,y+.58,a,.35,.28,.35)
 }
 }
 if((a+7)%16===0){
 for(let s of [-1,1]){
 let X=x+s*(25+4*cos(a)),Y=y-6+5*sin(a*s)
 for(let j=-2;j<=2;j++)draw(root,ball,white,X+j*3,Y+cos(j)*2,a,4,4,5)
 draw(root,cyl,side,X,Y-11,a,4,19,4)
 draw(root,ball,col,X,Y+1,a,4.5,4,4.5)
 if(k%2){
 draw(root,cyl,navy,X,Y+6,a,.28,9,.28)
 for(let j=0;j<3;j++)draw(root,cyl,j===1?white:yellow,X,Y+8+j*.68,a,2-j*.27,.54,2-j*.27)
 draw(root,ball,pink,X,Y+11,a,.85,.85,.85)
 }else{
 draw(root,ball,side,X,Y+11,a,3.4,4.2,3.4)
 draw(root,cyl,yellow,X,Y+11,a,3.44,.44,3.44)
 for(let d of [-1,1]){
 draw(root,ball,navy,X+d*.92,Y+12.15,a-3,.23,.43,.22)
 draw(root,ball,pink,X+d*1.54,Y+11.74,a-2.99,.43,.21,.2)
 draw(root,cyl,navy,X+d*.88,Y+7.5,a,.085,1.85,.085)
 }
 box(root,yellow,X,Y+6.88,a,2.26,.3,2.24)
 draw(root,cyl,white,X,Y+10,a,3.45,.42,3.45)
 box(root,pink,X,Y+6.3,a,2,1.5,2,.32)
 }
 }
 }
 }
 let z=gates[k],x=center(z),y=level(z)
 for(let i=0;i<3;i++){
 let X=x+(i-1)*6,c=[0x7039de,pink,0x068bcf][i]
 box(root,c,X,y+4.65,z,5.98,2.86,.76,.31);box(root,white,X,y+4.65,z-.37,5.6,2.44,.16,.08)
 label(root,qs[k].options[i],X,y+4.65,z-.5,5.48,2.42)
 box(root,navy,X,y+4.54,z+.13,5.99,2.99,.81,.33)
 for(let j=-2;j<=2;j++)draw(root,ball,yellow,X+j*.97,y+6.15,z-.15,.15,.15,.15)
 for(let d of [-1,1]){
 box(root,navy,X+d*2.79,y+.42,z,.57,.76,1.06,.18)
 box(root,yellow,X+d*2.79,y+.78,z,.6,.16,1.1)
 for(let u=0;u<2;u++)box(root,white,X+d*.62,y+.117,z-2.4-u*1.2,1.62,.055,.31,0,0,-d*.47)
 }
 for(let s of [-1,1]){box(root,c,X+s*2.8,y+1.65,z,.37,3.4,.8,.16);box(root,white,X+s*2.8,y+1.65,z-.4,.18,1.3,.05)}
 box(root,c,X,y+.05,z,5.65,.09,1.7)
 }
 let S=base+6
 for(let s of [-1,1]){
 let X=center(S)+s*10,Y=level(S)
 draw(root,cyl,navy,X,Y+1.8,S,.18,6,.18)
 box(root,side,X,Y+4,S,3.3,2.6,.4,.2);label(root,'0'+(k+1),X,Y+4,S-.22,3,2.6,'white')
 }
 }
 for(let z of hurdles){
 let p=sectors[index(z)],x=center(z),y=level(z)
 box(p,pink,x,y+.41,z,18,.81,.72,.18)
 box(p,navy,x,y+.017,z,17.9,.035,1.05)
 for(let d of [-1,1]){
 draw(p,ball,yellow,x+d*8.52,y+.57,z,.55,.55,.55)
 draw(p,ball,pink,x+d*8.52,y+.57,z-.43,.3,.3,.24)
 }
 for(let i=-8;i<=8;i+=2)box(p,white,x+i,y+.42,z,.74,.84,.74,.17)
 }
 for(let z of swings){
 let p=sectors[index(z)],x=center(z),y=level(z)
 box(p,navy,x,y+9,z,20,.55,.65,.21)
 for(let s of [-1,1])box(p,pink,x+s*9.6,y+4,z,.68,10,.68,.24)
 let a=group(x,y+9,z,p)
 draw(a,cyl,navy,0,-3.9,0,.12,7.8,.12);draw(a,ball,pink,0,-7.65,0,1.65,1.65,1.65);draw(a,cyl,yellow,0,-7.65,0,1.67,.55,1.67)
 animated.push(t=>a.rotation.z=angle(z,t))
 }
 for(let z of bridges){
 let p=group(0,0,z,sectors[4]);box(p,navy,0,-.8,0,9,1.4,12,.45);box(p,yellow,0,-.16,0,9,.32,12,.14)
 for(let s of [-1,1])box(p,pink,s*3.8,.02,0,.4,.06,11)
 animated.push(t=>p.position.x=shuttle(z,t))
 }
 for(let i=0;i<4;i++){
 let p=group(0,0,0,sectors[5]);draw(p,ball,0x3d4ed7,0,0,0,1.9,1.9,1.9)
 draw(p,cyl,yellow,0,0,0,1.92,.65,1.92)
 animated.push(t=>{let {x,z}=orb(i,t);p.position.set(x,level(z)+1.9,-z);p.rotation.x=t*5})
 }
 let p=sectors[6]
 for(let i=-9;i<9;i++)for(let j=0;j<2;j++)box(p,(i+j)%2?white:navy,i+.5,.06,784-j,1,.09,1)
 box(p,pink,0,5,784,18,3,1,.38);label(p,'★ 終點 ★',0,5,783.45,11,4,'white')
 for(let s of [-1,1])box(p,navy,s*8.75,2,784,.55,5,.8,.24)
 for(let [parent,shapes] of batch)for(let [g,items] of shapes){
 let a=new T.InstancedMesh(g,mat,items.length)
 items.forEach(([m,c],i)=>{a.setMatrixAt(i,m);a.setColorAt(i,c)});parent.add(a)
 }
 let sky=document.createElement('canvas');sky.width=4;sky.height=512
 let ctx=sky.getContext('2d'),g=ctx.createLinearGradient(0,0,0,512)
 g.addColorStop(0,'#46a5ff');g.addColorStop(.35,'#acebff');g.addColorStop(.82,'#ffe6ef');g.addColorStop(1,'#ffcaa2');ctx.fillStyle=g;ctx.fillRect(0,0,4,512)
 scene.background=new T.CanvasTexture(sky);scene.background.colorSpace=T.SRGBColorSpace
 scene.fog=new T.Fog(0xb7efff,27,94)
 scene.add(new T.HemisphereLight(0xfffcff,0xb3b7ff,1.86))
 let sun=new T.DirectionalLight(0xfff4d9,2.1);sun.position.set(-8,15,6);scene.add(sun)
 return (p,t)=>{sectors.forEach((a,i)=>a.visible=abs(i*112+56-p.z)<168);animated.forEach(f=>f(t))}
}
