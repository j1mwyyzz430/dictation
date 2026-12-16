export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
export function spawn(game,i=0,count=1){
 const p={i,x:0,y:0,z:0,vx:0,vy:0,vz:0,heading:Math.PI,air:false,hurt:0,guard:0,fly:0,cool:0,n:0,first:0,score:0,progress:0,done:0,glide:1,mult:1,boost:0,coyote:.08,buffer:0}
 game.spawn(p,i,count);return p
}
export function step(game,p,m,t,h=1/90){
 if(p.done)return
 const prev={x:p.x,y:p.y,z:p.z,air:p.air}
 for(const k of ['guard','hurt','fly','cool','boost','buffer','coyote'])if(p[k]>0)p[k]=Math.max(0,p[k]-h)
 if(!p.air)p.coyote=.08
 if(m.jump)p.buffer=.1
 if(!p.hurt){
 const r=Math.hypot(m.x,m.z)
 if(r>.06&&!p.fly)p.heading=Math.atan2(m.x,-m.z)
 if(p.buffer>0&&p.coyote>0){p.vy=10;p.air=true;p.buffer=p.coyote=0}
 if(m.dive&&!p.cool){p.fly=.38;p.cool=1.15;p.vy=Math.max(3.5,p.vy);p.air=true;p.coyote=0}
 const s=8.5*(p.boost?p.mult:1)/Math.max(1,r),k=Math.min(1,h*(p.fly?40:p.air?7:16)*p.glide)
 p.vx+=((p.fly?Math.sin(p.heading)*15:m.x*s)-p.vx)*k
 p.vz+=((p.fly?-Math.cos(p.heading)*15:m.z*s)-p.vz)*k
 }
 p.x+=h*p.vx;p.z+=h*p.vz;p.vy-=25*h;p.y+=p.vy*h
 const y=game.ground(p.x,p.z,t,p)
 if(p.vy<=0&&prev.y>=y-(prev.air?.09:.46)&&p.y<=y+(prev.air?0:.21)){
 p.air=false;p.y=y;p.vy=0
 }else p.air=true
 game.step(p,t,h,prev,m)
}
export function contact(p,b,dt){
 if(p.done||b.done||Math.abs(p.y-b.y)>1.18)return
 let x=p.x-b.x,z=p.z-b.z,d=Math.hypot(x,z)
 if(d>1.44)return
 if(d<.001){x=p.i>b.i?1:-1;z=0;d=1}
 x/=d;z/=d
 const speed=b.vx*x+b.vz*z,closing=speed-p.vx*x-p.vz*z
 if(d<1.13){
 const shove=Math.min(.085,dt*((1.13-d)*13+Math.max(0,speed)*.36))
 p.x+=x*shove;p.z+=z*shove
 }
 if(!p.guard&&speed>3&&closing>2&&(b.fly||d<1.08&&speed>6)){
 const force=b.fly?11:5
 p.guard=1.15;p.hurt=b.fly?.25:.13;p.fly=0;p.vx=x*force;p.vz=z*force;p.vy=b.fly?5:2;p.air=true
 }
}
