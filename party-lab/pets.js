import * as T from './three.module.js'
export const names=['星帽貓','芽芽兔','風行狐','極光企鵝']
const cache=new Map, mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.52})
const ink='#251637',cream='#fff6df',gold='#ffc637',rose='#ff7791',navy='#352755'
const sphere=new T.SphereGeometry(1,24,16),small=new T.SphereGeometry(1,12,8),cone=new T.ConeGeometry(1,2,10)
function piece(key,build){
 let geo=cache.get(key)
 if(!geo){
 let pos=[],norm=[],cols=[],idx=[]
 function add(c,x,y,z,a,b=a,d=a,rz=0,rx=0,shape=null){
 let src=shape||(a>.21?sphere:small)
 const m=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,0,rz)),new T.Vector3(a,b,d))
 const nm=new T.Matrix3().getNormalMatrix(m),v=new T.Vector3(),col=new T.Color(c)
 const n=pos.length/3
 for(let i=0;i<src.attributes.position.count;i++){
 v.fromBufferAttribute(src.attributes.position,i).applyMatrix4(m);pos.push(v.x,v.y,v.z)
 v.fromBufferAttribute(src.attributes.normal,i).applyNormalMatrix(nm);norm.push(v.x,v.y,v.z)
 cols.push(col.r,col.g,col.b)
 }
 for(let i of src.index.array)idx.push(i+n)
 }
 build(add);geo=new T.BufferGeometry()
 for(let [name,arr] of [['position',pos],['normal',norm],['color',cols]])geo.setAttribute(name,new T.Float32BufferAttribute(arr,3))
 geo.setIndex(idx);geo.computeBoundingSphere()
 if(cache.size>160)cache.clear()
 cache.set(key,geo)
 }
 const o=new T.Mesh(geo,mat);o.castShadow=true;return o
}
function star(add,x,y,z,r){
 add(gold,x,y,z,r*.58,r*.58,.03)
 for(let i=0;i<5;i++){let t=i*Math.PI*.4;add(gold,x-Math.sin(t)*r*.59,y+Math.cos(t)*r*.59,z,r*.29,r*.48,.025,t)}
}
export function makePet(kind=0,color='#fe8c22'){
 const k=Number(kind)||0,c=color||'#fa8d31',key=k+':'+c
 let root=new T.Group,body=new T.Group,arms=[],feet=[]
 root.add(body);body.position.y=.72
 let fur=['#ffac4f','#fff2e7','#f66c32','#292657'][k],trim=[navy,'#16b477','#ab234f','#18bcc8'][k]
 let torso=piece(key+'coat',add=>{
 add(c,0,-.14,0,.375,.405,.315)
 add(cream,0,-.15,.207,.259,.31,.126)
 add(trim,0,.075,0,.418,.112,.36)
 add(trim,.105,-.042,.297,.075,.18,.054,.48)
 add(gold,0,.05,.358,.071)
 // Daypack with contrasting piping and a five point badge
 add(trim,0,-.139,-.249,.29,.305,.159)
 add(c,0,-.132,-.284,.255,.268,.148)
 add(cream,0,-.13,-.418,.146,.146,.02)
 star(add,0,-.128,-.437,.11)
 for(let s of [-1,1])add(trim,s*.309,-.091,-.087,.06,.212,.192)
 if(k===1)add(cream,0,-.391,-.274,.126)
 if(k===2){add(fur,.32,-.305,-.385,.135,.29,.145,-.76,-.28);add(cream,.46,-.156,-.444,.134,.15,.144,-.76)}
 if(!k)add(fur,-.319,-.333,-.303,.105,.218,.1,.88)
 });body.add(torso)
 const head=piece(key+'head',add=>{
 add(fur,0,0,0,.529,.45,.447)
 add(cream,0,-.088,.254,.478,.325,.231)
 for(let s of [-1,1]){
 if(k===0||k===2){
 add(fur,s*.337,.373,0,.203,k===2?.28:.234,.174,-s*.28,0,cone)
 add('#ff9977',s*.353,.404,.059,.128,.157,.119,-s*.28,0,cone)
 }
 if(k===1){
 add(fur,s*.185,.423,-.04,.121,.293,.114,-s*.169,-.2)
 add(rose,s*.185,.439,.02,.074,.221,.073,-s*.169,-.2)
 }
 if(k===2)add(cream,s*.377,-.121,.187,.161,.104,.149,s*.37)
 if(k===3){add(c,s*.469,.005,.017,.116,.19,.19);add(gold,s*.535,.009,.018,.06,.117,.123)}
 add(ink,s*.202,-.054,.459,.049,.075,.031)
 add('#ffffff',s*.19,-.024,.486,.016)
 add(rose,s*.286,-.156,.423,.064,.033,.022)
 if(k!==3)add(ink,s*.028,-.183,.474,.035,.013,.012,s*.28)
 }
 if(k===3){add(gold,0,-.137,.478,.101,.054,.082);add(c,0,.34,-.06,.413,.169,.352);add(cream,0,.482,-.072,.087);add(trim,0,.292,.056,.47,.081,.353)}
 else if(k!==1)add(ink,0,-.115,.49,.042,.03,.024)
 if(k===0){add(c,0,.343,0,.36,.19,.388);add(c,0,.306,.282,.334,.043,.251);star(add,0,.429,.351,.091)}
 if(k===1){add('#159f5b',-.084,.531,.061,.145,.062,.067,-.61);add('#9cdb3e',.09,.537,.041,.166,.078,.076,.604)}
 if(k===2){
 add(trim,0,.193,0,.498,.092,.433)
 for(let s of [-1,1]){add(gold,s*.178,.229,.367,.168,.131,.069);add('#305478',s*.178,.232,.392,.138,.101,.067);add('#87e2ff',s*.178-.035,.258,.454,.059,.027,.012,.35)}
 }
 });head.position.y=.473;body.add(head)
 for(let s of [-1,1]){
 let arm=piece(key+'arm',add=>{add(c,0,-.113,0,.122,.191,.128);add(trim,0,-.214,0,.121,.07,.126);add(fur,0,-.287,0,.117,.121,.12)})
 arm.position.set(s*.353,-.016,0);arms.push(arm);body.add(arm)
 let foot=piece(key+'foot',add=>{add(trim,0,-.13,0,.113,.156,.116);add(c,0,-.242,.048,.149,.121,.201);add(cream,0,-.29,.055,.154,.075,.208)})
 foot.position.set(s*.18,-.354,0);feet.push(foot);body.add(foot)
 }
 let scale=1.65/[1.805,1.90,1.85,1.765][k];root.scale.setScalar(scale)
 let last=0,phase=0,lean=0
 root.userData.animate=(t,{speed=0,air=false,dive=false,fall=false,win=false}={})=>{
 let dt=Math.max(0,Math.min(.1,t-last));last=t
 let v=Math.min(1,Math.abs(speed)/6)
 phase+=dt*(6+v*9)
 let wave=Math.sin(phase),step=wave*v,hop=Math.abs(Math.sin(t*4.5))
 lean+=((fall?2.4:dive?1.41:v*.15)-lean)*Math.min(1,dt*19)
 body.rotation.x=lean;body.rotation.z=fall?Math.sin(t*12):win?.13*Math.sin(t*4.5):step*.041
 body.position.y=.72+(win?hop*.33:air?0:Math.abs(step)*.09)
 head.position.y=.473+.016*Math.sin(t*3)
 head.rotation.y=step*.086;head.rotation.x=-lean*.18
 for(let i=0;i<2;i++){
 let s=i*2-1,arm=arms[i]
 arm.rotation.x=dive?-2.96:air?-.4:s*step*.99
 arm.rotation.z=s*(win?2.25+.31*Math.sin(t*9):dive?.25:air?1.49:.29+.07*Math.sin(t*3))
 feet[i].rotation.x=air?s*.61-.12:-s*step*.92
 }
 }
 root.userData.animate(0,{})
 return root
}
export function showcase(canvas,players,podium=false){
 const r=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 r.setPixelRatio(Math.min(1.6,devicePixelRatio))
 let scene=new T.Scene,cam=new T.OrthographicCamera(-2,2,2,-2,.1,30)
 const sun=new T.DirectionalLight(0xfff2d9,2.15),rim=new T.DirectionalLight(0xc5faff,2)
 sun.position.set(4,6,5);rim.position.set(-3,3,-4)
 scene.add(sun,rim,new T.HemisphereLight(0xfffaff,0xffe1ee,1.98))
 let pets=[],trash=[],spin=.26,drag=null,prev=0,id
 function cylinder(rad,depth,col,x,y){
 const geo=new T.CylinderGeometry(rad,rad,depth,40),m=new T.MeshStandardMaterial({color:col}),o=new T.Mesh(geo,m)
 o.position.set(x,y,0);scene.add(o);trash.push(geo,m)
 }
 players.slice(0,podium?3:1).forEach(({kind,color,name},i)=>{
 let x=podium?[0,-1.65,1.65][i]:0,h=podium?[1.02,.68,.48][i]:0
 let pet=makePet(kind,color)
 pet.position.set(x,h,0);pets.push(pet);scene.add(pet)
 cylinder(.79,h+.12,0x44349a,x,h/2-.06)
 cylinder(.806,.106,podium?[0xffc940,0xabbdeb,0xfb9961][i]:0x68ece1,x,h-.05)
 cylinder(.742,.038,0xfff9f1,x,h+.007)
 cylinder(.463,.008,0xe2d9df,x,h+.031)
 if(podium){
 const lab=document.createElement('canvas');lab.width=512;lab.height=128
 const ctx=lab.getContext('2d');ctx.fillStyle='#382472';ctx.beginPath();ctx.roundRect?ctx.roundRect(0,0,512,128,64):ctx.rect(0,0,512,128);ctx.fill()
 ctx.font='900 73px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#ffffff';ctx.fillText((i+1)+' · '+(name||names[kind]),256,62,460)
 const tex=new T.CanvasTexture(lab);tex.colorSpace=T.SRGBColorSpace
 const m=new T.SpriteMaterial({map:tex,depthTest:false}),sprite=new T.Sprite(m);sprite.position.set(x,h-.24,.87);sprite.scale.set(1.54,.385,1);scene.add(sprite);trash.push(tex,m)
 }
 })
 function down(e){drag=e.clientX;canvas.setPointerCapture(e.pointerId)}
 function move(e){if(drag!=null){spin+=(e.clientX-drag)*.023;drag=e.clientX}}
 function up(){drag=null}
 if(!podium){canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);canvas.addEventListener('lostpointercapture',up)}
 let w=0,h=0
 function frame(ms){
 id=requestAnimationFrame(frame)
 if(ms-prev<30||!canvas.clientWidth||!canvas.clientHeight)return
 let time=ms*.001
 if(w!==canvas.clientWidth||h!==canvas.clientHeight){
 w=canvas.clientWidth;h=canvas.clientHeight;r.setSize(w,h,false)
 let ratio=w/h,y=podium?1.41:.82,b=Math.max(podium?1.86:1.16,(podium?2.58:.88)/ratio)
 cam.top=b;cam.bottom=-b;cam.right=b*ratio;cam.left=-b*ratio
 cam.position.set(0,y+1.95,10);cam.lookAt(0,y,0);cam.updateProjectionMatrix()
 }
 if(drag===null)spin+=Math.min(ms-prev,60)*.00054
 prev=ms
 pets.forEach((p,i)=>{p.rotation.y=podium?.24*Math.sin(3*time+i):spin;p.userData.animate(time+i*.21,{win:podium})})
 r.render(scene,cam)
 }
 id=requestAnimationFrame(frame)
 return ()=>{cancelAnimationFrame(id);canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointermove',move);canvas.removeEventListener('lostpointercapture',up);trash.forEach(o=>o.dispose());r.dispose()}
}
