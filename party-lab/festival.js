import * as T from './three.module.js'
import {RoundedBoxGeometry} from './RoundedBoxGeometry.js'
import {stage} from './stage.js?v=10'
const {sin,cos,abs,hypot,min,max,floor}=Math
const lane=i=>(i-1)*6
const steer=(x,z)=>({x:abs(x)<.18?0:max(-1,min(1,x)),z:abs(z)<.18?0:max(-1,min(1,z))})
export function create({shared=false,scene,qs,mode,speak=()=>{},notify=()=>{}}){
 let ball
 const art=scene&&stage(scene,mode)
 const rounds=8,period={rain:7,goal:11,paint:10,beat:6,river:11}[mode]
 const index=t=>min(rounds-1,floor(t/period))
 const rows=qs.slice(0,rounds).map((q,k)=>{
 let word=q.options[q.answer],pos=k%word.length,tiles=[]
 for(let i=0;i<3;i++)tiles.push((q.answer+i*2+k)%3)
 let good=(k%2===qs[Math.floor(k/2)*2].answer%2)
 const bank=['綽掉卓','待侍持','趾指址','若苦惹','慢漫幔','肅蕭嘯','假暇瑕','其期棋','得德特','趣取趨','故固顧','改收攻','限很恨','溝購構','規觀現','瀏流劉','題提堤','視示祝','資姿咨','障章彰','究窮灸','擴礦廣']
 let group=bank.find(g=>word.includes(g[0]))
 pos=word.indexOf(group[0])
 let chars=[...group];chars.unshift(...chars.splice(3-q.answer));return {...q,chars,word,pos,tiles,good,shown:q.options[good?q.answer:(q.answer+1)%3]}
 })
 const startZ={river:-6,goal:-5,paint:-6,rain:-2,beat:0}[mode]
 function reset(p,k){
 Object.assign(p,{returning:false,turn:k,mask:0,miss:false,bx:0,bz:-1,sx:0,sz:0,lock:0})
 if(mode==='river'||mode==='goal'||mode==='paint')Object.assign(p,{x:shared?p.slotX:(p.i%5-2)*.6,z:startZ,vx:0,vz:0,y:0,vy:0,air:false,hurt:0,fly:0})
 }
 function spawn(p,i,count){p.slotX=(i%6-(min(6,count)-1)/2)*2;p.x=(i%6-(min(6,count)-1)/2)*1.65;p.z=startZ;p.returning=false;p.turn=-1;p.mask=0;p.bx=0;p.bz=-1;p.sx=p.sz=0;p.lock=0;p.miss=false}
 const drop=(i,u,k)=>lane(i)+1.8*sin(u*1.2+k)
 const traffic=(j,t)=>((t*(3.3+j*.55)+j*9)%24-12)*(j%2?1:-1)
 const tile=(i,j)=>[lane(i),4-4*j]
 function step(p,t,h,prev,m){
 let k=index(t),u=t-k*period,q=rows[k]
 if(p.turn!==k){reset(p,k);speak(q.word)}
 if(shared){
 p.x=max(-9,min(9,p.x));p.z=max(-7,min(6,p.z))
 if(ball&&ball.k===k){p.bx+=(ball.x-p.bx)*min(1,h*23);p.bz+=(ball.z-p.bz)*min(1,h*23);p.score=ball.scores[p.i]||0;p.first=ball.goals[p.i]||0}
 p.n=k;p.progress=t/88;if(t>=88){p.done=88;p.n=8}return
 }
 p.x=max(-9,min(9,p.x));p.z=max(-7,min(7,p.z))
 const done=hit=>{
 p.n=k+1
 p.returning=hit&&(mode==='goal'||mode==='river')
 if(hit){if(!p.miss)p.first++;p.score+=p.miss?70:p.returning?100:125}
 notify((hit?'✓  ':'再看一次　')+q.word,1.45)
 }
 if(mode==='rain'){p.z=-2;p.vz=0}
 if(mode==='beat'){p.z=0;p.vz=0}
 if(p.n<=k){
 if(mode==='rain'&&u>=5){
 let i=q.options.findIndex((w,i)=>abs(drop(i,5,k)-p.x)<2.4)
 done(i===q.answer)
 }else if(mode==='beat'&&u>=4.5){
 done(q.good?!p.air:p.y>.5)
 }else if(mode==='goal'){
 let dx=p.bx-p.x,dz=p.bz-p.z,d=hypot(dx,dz)
 if(d<1.72&&p.y<1.6&&d>.001){
 const speed=max(4,min(11,1.3*(p.vx*dx+p.vz*dz)/d))
 p.sx=dx/d*speed;p.sz=dz/d*speed
 }
 p.bx+=p.sx*h;p.bz+=p.sz*h;p.sx*=1-h*.85;p.sz*=1-h*.85
 if(abs(p.bx)>8.7){p.bx=Math.sign(p.bx)*8.7;p.sx*=-.65}
 if(p.bz< -5){p.bz=-5;p.sz=abs(p.sz)}
 if(p.bz>5.65)done(abs(p.bx-lane(q.answer))<=3)
 }else if(mode==='paint'){
 for(let j=0;j<3;j++)for(let i=0;i<3;i++){
 let [x,z]=tile(i,j),bit=1<<(j*3+i)
 if(!(p.mask&bit)&&p.y<.5&&hypot(p.x-x,p.z-z)<1.08){
 p.mask|=bit
 if(q.tiles[j]!==i){p.miss=true;notify('錯字！找「'+q.word+'」',.85)}
 else notify('✓ 印上了！',.6)
 }}
 if(q.tiles.every((a,j)=>p.mask&(1<<(3*j+a))))done(true)
 }else if(mode==='river'){
 for(let j=0;j<3;j++)if(t>p.lock&&abs(p.z-(j-1)*3)<1.02&&abs(p.x-traffic(j,t))<2.05&&p.y<1.25){
 p.vz=-10;p.vy=4;p.hurt=.32;p.air=true;p.lock=t+1;notify('避開小船！',.6)
 }
 if(p.z>5.5)done(abs(p.x-lane(q.answer))<=3)
 }
 if(u>=period-.8&&p.n<=k)done(false)
 }
 if(p.returning&&hypot(p.x,p.z+5)<1.85){p.returning=false;p.score+=25;notify('回到金圈　+25 分')}
 p.progress=min(1,t/(period*8))
 if(t>=period*8){p.done=t;p.progress=1}
 }
 function hud(p,t){
 let k=index(t),q=rows[k],u=t-k*period
 let lead=(k+1)+'/8　'
 if(p.returning)return lead+"答對了！跑回下方金圈 +25　"+Math.ceil(period-u)
 if(p.n>k)return lead+'正字　'+q.word+'　·　準備下一題'
 if(mode==='rain')return lead+'左右移動接正字　'+Math.ceil(5-u)
 if(mode==='beat')return lead+'正字站穩，錯字跳起　'+(u>=3.9?'現在！':Math.ceil(4.5-u))
 if(mode==='paint')return lead+'踩亮三個「'+q.word+'」　'+q.tiles.filter((i,j)=>p.mask&(1<<(3*j+i))).length+'/3　'+Math.ceil(9.2-u)+' 秒'
 if(shared)return lead+(ball?.msg||'一起搶球')+' · 射正字門 '+Math.ceil(11-u)+'秒'
 if(mode==='goal')return lead+'從球後推入正字球門　'+Math.ceil(10.2-u)+' 秒'
 return lead+'避開小船，跑向「'+q.word.slice(0,q.pos)+'（ ）'+q.word.slice(q.pos+1)+'」缺的字　'+Math.ceil(10.2-u)+' 秒'
 }
 function pilot(p,t){
 let k=index(t),u=t-k*period,q=rows[k],x=lane(q.answer)
 if(p.returning)return steer(-p.x,-5-p.z)
 if(mode==='beat')return {x:0,z:0,jump:!q.good&&u>4.08&&u<4.25}
 if(mode==='rain')return steer(drop(q.answer,5,k)-p.x,0)
 if(mode==='river')return {...steer(x-p.x,abs(x-p.x)>1?0:1),jump:!p.air}
 if(mode==='goal'){
 let a=Math.atan2(x-p.bx,6-p.bz),s=u<.65?2.5:1
 return steer(p.bx-s*sin(a)-p.x,p.bz-s*cos(a)-p.z)
 }
 for(let j=2;j>=0;j--){let i=q.tiles[j];if(!(p.mask&1<<(3*j+i))){let [a,b]=tile(i,j);let via=b-2;return steer(a-p.x,(abs(p.x-a)>.65?via:b)-p.z)}}
 return {x:0,z:0}
 }
 return {receive(v){if(!ball||v.seq>ball.seq)ball=v},spawn,step,ground:()=>0,hud,pilot,camera:()=>({fixed:true}),update(p,t){let k=index(t);art?.(rows[k],p,t-k*period,t,k,drop,traffic)}}
}
