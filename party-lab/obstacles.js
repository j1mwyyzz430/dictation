// World units, seconds. The same trajectory functions drive render and contact.
export function impulse(p,vx,vz,vy=5,hurt=.37,guard=1.55){
 if(p.guard>0)return
 Object.assign(p,{vx,vz,vy,air:true,guard,hurt,fly:0})
}
export function lift(p,speed,forwardSeconds=0){
 p.air=true;p.vy=speed;p.coyote=0
 if(forwardSeconds)p.lock=forwardSeconds
}
export function carry(p,path,id,t,dt){
 p.x+=path(id,t)-path(id,t-dt)
}
export function conveyor(p,dt,offset,width=2,forward=3,reverse=-1.8){
 p.z+=dt*(Math.abs(offset)<width?forward:reverse)
}
export function pendulum(p,b,dx,y,t,a,length=7.65,height=9,radius=2.05){
 const dy=height-length*Math.cos(a)
 if(Math.hypot(dx-length*Math.sin(a),p.z-b,Math.max(0,dy-y-1.45))<radius)
 impulse(p,13*Math.cos(t*1.8+b),-5)
}
