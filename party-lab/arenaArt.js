import * as T from './three.module.js'
const {sin,cos,PI}=Math
export function theatre(scene,ice){
 const sky=ice?0x87dfff:0x662a60
 scene.background=new T.Color(sky)
 scene.fog=new T.Fog(sky,30,55)
 const sun=new T.DirectionalLight(0xffefd2,2.2)
 sun.position.set(-6,14,5)
 scene.add(sun,new T.HemisphereLight(0xf4ffff,ice?0x435999:0xe64533,1.9))
 const sphere=new T.SphereGeometry(1,14,9),disk=new T.CylinderGeometry(1,.96,1,40),rim=new T.TorusGeometry(1,.045,6,40).rotateX(PI/2),cone=new T.ConeGeometry(1,1,7)
 const batches=new Map(),dummy=new T.Object3D(),materials=new Map()
 function add(g,x,y,z,c,w,h,d=w,live=false){
 dummy.position.set(x,y,-z);dummy.scale.set(w,h,d);dummy.updateMatrix()
 if(live){
 const o=new T.Mesh(g,new T.MeshStandardMaterial({color:c}))
 o.position.copy(dummy.position);o.scale.copy(dummy.scale);scene.add(o);return o
 }
 if(!batches.has(g))batches.set(g,[])
 batches.get(g).push([dummy.matrix.clone(),new T.Color(c)])
 }
 function bake(){
 for(let [g,arr] of batches){
 const o=new T.InstancedMesh(g,new T.MeshStandardMaterial({roughness:.61}),arr.length)
 arr.forEach(([m,c],i)=>{o.setMatrixAt(i,m);o.setColorAt(i,c)})
 scene.add(o)
 }
 }
 const snow=0xf6fffa,lemon=0xffcc36
 add(disk,0,-4.6,0,ice?0x386bc6:0xff5f27,65,1)
 for(let i=0;i<42;i++){
 let a=i*2.4,r=13+i%8*2,x=r*cos(a),z=r*sin(a)
 let h=3+3*(1+sin(i*7))
 if(i%4===1)continue
 add(cone,x,-4,z,ice?0x5076b3:0x482944,4,h)
 add(cone,x,-4+h*.32,z,ice?snow:0xdf4125,1.6,h*.4)
 if(!ice){
 add(disk,x,-4+h*.32,z,0xffb426,1.52,.24)
 for(let k=0;k<4;k++)add(sphere,x+.4*sin(i+k),-4+h*.32+k*.65,z+.45*k,0xff912c,.22,.35)
 }
 if(i%2===0){
 add(sphere,x+3,-3.9,z,ice?0x89ecff:0xffbf32,1,.35,1.9)
 if(ice){
 for(let j=0;j<3;j++)add(cone,x+2,-2+j*1.16,z,j===2?snow:0x177c83,1.7-j*.34,2.8)
 }}
 }
 const lights=Array.from({length:14},(_,i)=>add(sphere,0,0,0,ice?snow:lemon,.14,.14,.14,true))
 function tick(t){
 lights.forEach((o,i)=>{
 let a=i*4.4+t*.1,r=11+i%3
 o.position.set(r*sin(a),ice?6-(t+i*.7)%9:(t+i*.7)%7-4,r*cos(a))
 })
 }
 function plaque(x,y,z,w=5.4){
 const c=document.createElement('canvas');c.width=768;c.height=264
 const ctx=c.getContext('2d'),map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 const obj=new T.Sprite(new T.SpriteMaterial({map,depthWrite:false}))
 scene.add(obj);obj.position.set(x,y,-z);obj.scale.set(w,w*.344,1)
 let before=''
 return (text,bg='#fff9e3')=>{
 if(before===text+bg)return
 before=text+bg;ctx.clearRect(0,0,768,264)
 ctx.beginPath();ctx.roundRect(9,9,750,246,64)
 ctx.fillStyle=bg;ctx.fill();ctx.lineWidth=16;ctx.strokeStyle='#27244b';ctx.stroke()
 ctx.fillStyle='#141a45';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 175px sans-serif';ctx.fillText(text,384,139,693)
 map.needsUpdate=true
 }
 }
 function pad(x,z,r,paint){
 add(disk,x,-2.6,z,0x34275e,r*.82,4)
 add(disk,x,-.83,z,paint,r,1)
 add(disk,x,-.43,z,snow,r,.26)
 add(disk,x,-.15,z,paint,r,.30)
 add(rim,x,.03,z,lemon,r*.91,1.6)
 for(let i=0;i<14;i++)add(sphere,x+r*.98*sin(i*PI/7),-.72,z+r*.98*cos(i*PI/7),snow,.13,.13)
 }
 return {add,sphere,disk,rim,cone,plaque,pad,bake,tick,lemon,snow}
}
