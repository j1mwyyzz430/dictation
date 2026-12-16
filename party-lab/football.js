// The teacher owns the only match ball. Contacts are resolved in 16 ms steps.
export function referee(deck,players){
 const bodies=new Map()
 let scorers=new Map(),k=-1,x,z,vx,vz,last,lock,goal,msg='',seq=0,clock=0
 function reset(i){if(k!==i)scorers.clear();k=i;x=0;z=-1;vx=vz=lock=goal=0;last=null;msg='爭球！'}
 function update(t){
 const i=Math.min(7,Math.floor(t/11))
 if(i!==k){reset(i);clock=i*11}
 let dt=Math.min(.25,t-clock);clock=t
 while(dt>0){
 const h=Math.min(.016,dt);dt-=h
 if(goal){goal-=h;if(goal<=0)reset(i);continue}
 lock-=h
 let best,force=-Infinity
 for(const [p,b] of bodies){
 let age=t-b.time
 if(age>.6||b.y>1.2||!players.includes(p)||p===last&&lock>0)continue
 const dx=x-b.x-b.vx*Math.min(.09,age),dz=z-b.z-b.vz*Math.min(.09,age),r=Math.hypot(dx,dz)||.001
 if(r>1.36)continue
 const nx=dx/r,nz=dz/r,s=(b.vx-vx)*nx+(b.vz-vz)*nz
 if(s<-.2)continue
 let power=s+Number(b.fly>0)*6-r
 if(power>force){force=power;best={p,nx,nz,b}}
 }
 if(best){
 const {p,nx,nz,b}=best
 let speed=b.fly?19:Math.min(15,6+Math.hypot(b.vx,b.vz))
 vx=nx*speed*.75+b.vx*.25;vz=nz*speed*.75+b.vz*.25
 msg=(last&&last!==p?'攔截 · ':'觸球 · ')+p.name;last=p;lock=.22
 }
 x+=vx*h;z+=vz*h;vx*=1-h*.68;vz*=1-h*.68
 if(Math.abs(x)>8.7){x=Math.sign(x)*8.7;vx*=-.74}
 if(z< -6.6){z=-6.6;vz=Math.abs(vz)*.8}
 if(z>5.65&&last){
 last.n++
 if(Math.abs(x-6*(deck[k].answer-1))<=3){
 const goals=scorers.get(last)||0,points=[85,40][goals]||0
 scorers.set(last,goals+1);last.score+=points;last.first++;msg=last.name+' 入球 '+(points?'+'+points:'本題已滿分');goal=1.4;z=5.7;vx=vz=0
 }else{z=5.6;vz=-Math.max(6,Math.abs(vz)*.85);msg='錯門！再搶球'}
 }
 }
 for(let p of players){p.progress=Math.min(1,t/88);if(t>=88)p.done=88}
 return {x,z,k,msg,seq:++seq,goals:players.map(p=>p.first),scores:players.map(p=>p.score)}
 }
 return {update,move(p,b,time){if([b.x,b.z,b.y,b.vx,b.vz].every(v=>Number.isFinite(v)&&Math.abs(v)<35))bodies.set(p,{...b,time})}}
}
