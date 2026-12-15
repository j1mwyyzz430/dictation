import {modes} from './modes.js'
import {channel} from './room.js'
import {getQuestions} from './quiz.js'
const now=()=>Date.now(),root=location.href.split(/[?#]/)[0]
const valid=m=>m&&typeof m.id==='string'&&m.id.length<=48&&typeof m.name==='string'&&m.name.trim()&&Number.isInteger(m.kind)&&m.kind>=0&&m.kind<4&&/^#[a-f0-9]{6}$/i.test(m.color)
const blank=()=>({ready:false,done:0,n:0,first:0,score:0,progress:0})
const rank=(a,b)=>b.total-a.total||b.score-a.score||b.progress-a.progress||(a.done||999)-(b.done||999)
const randomize=a=>{for(let i=a.length-1;i;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
export async function teach(){
 const {host}=await import('./host.js')
 let code=String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000),epoch=crypto.randomUUID(),people=new Map,send=()=>{},status='連接中…',phase='warm',order=0,round=0,index=0,start=0,since=0,mode='hunt',plan=[],deck=[],grade=6,format='',ban=new Set()
 const eligible=()=>[...people.values()].filter(p=>!p.out)
 function prep(){
 phase='ready';start=0;round++;mode=plan[index];since=now();deck=getQuestions(grade)
 let i=0;for(let p of people.values()){Object.assign(p,blank());p.slot=p.out?-1:i++}
 }
 const update=host(code,root+'?room='+code,{
 start(g,name,f){
 if(phase!=='warm'&&phase!=='end')return
 for(let [k,p] of people)if(now()-p.at>12000)people.delete(k)
 if(!people.size)return alert('等待學生加入')
 for(let p of people.values())Object.assign(p,{out:false,total:0,passed:0,attempts:0})
 grade=g;format=f;index=0
 plan=f==='single'?[name]:f==='random'?randomize(Object.keys(modes)):f==='cup'&&people.size<=4?[name,...randomize(Object.keys(modes).filter(x=>x!==name)).slice(0,1)]:[name,...Object.keys(modes).filter(x=>x!==name)]
 prep();tick()},
 warm(){phase='warm';round++;plan=[];for(let p of people.values())Object.assign(p,blank(),{out:false,total:0,passed:0,attempts:0});tick()},
 remove(id){ban.add(id);people.delete(id);tick()},
 end(){phase='closed';tick();setTimeout(tick,150);setTimeout(()=>location.href=root,650)}
 })
 function results(){
 const a=eligible()
 for(let p of a){p.total+=p.score;p.passed+=p.first;p.attempts+=p.n}
 if(format==='cup'&&index+1<plan.length){
 a.sort(rank);const keep=Math.max(2,Math.ceil(a.length*(index+2===plan.length?.5:.7)))
 for(let p of a.slice(keep))p.out=true
 }
 since=now();phase=index+1<plan.length?'between':'end'
 }
 function tick(){
 const t=now(),a=eligible()
 if(phase==='ready'&&((a.every(p=>p.ready)&&t-since>900)||t-since>20000)){
 if(a.some(p=>p.ready)){phase='run';start=t+4800}else{phase='warm';round++}}
 if(phase==='run'&&(t>start+modes[mode].limit*1000+500||a.every(p=>p.done)))results()
 if(phase==='between'&&t-since>6500){index++;prep()}
 const players=[...people.values()].map(({seq,at,...p})=>({...p,online:t-at<12000})).sort((a,b)=>Number(a.out)-Number(b.out)||rank({...a,total:a.total+(['ready','run'].includes(phase)?a.score:0)},{...b,total:b.total+(['ready','run'].includes(phase)?b.score:0)}))
 let label=phase==='warm'?'自由熱身':(index+1)+'/'+plan.length+' · '+modes[mode].title
 update({phase,status,players,label})
 send({type:'host',epoch,order:++order,t,round,mode,phase,start,deck,players,ban:[...ban],label,next:plan[index+1]})
 }
 send=await channel('isles1-'+code,m=>{
 if(m?.type!=='student'||!valid(m)||ban.has(m.id))return
 let p=people.get(m.id)
 if(!p){if(phase!=='warm'||people.size>=30)return
 p={id:m.id,name:m.name.slice(0,12),color:m.color,kind:m.kind,out:false,total:0,passed:0,attempts:0,...blank()};people.set(m.id,p)}
 if(p.seq>=m.seq)return
 p.at=now();p.seq=m.seq
 if(m.round!==round||m.epoch!==epoch||p.out)return
 p.ready=true
 let v=m.pos
 if(phase==='run'&&now()>=start&&!p.done&&v&&Number.isFinite(v.score)){
 p.n=Math.max(0,Math.min(8,v.n|0));p.first=Math.min(p.n,Math.max(0,v.first|0))
 p.score=Math.max(0,Math.min(1000,v.score|0));p.progress=Math.min(1,Math.max(0,+v.progress||0))
 if(v.done>0&&p.progress>=.999&&p.n==={race:7,memory:8,hunt:4}[mode])p.done=Math.min((now()-start)/1000,v.done)
 }
 },s=>status=s)
 setInterval(tick,650);tick()
}
export async function enter(code){
 const {choose}=await import('./entry.js'),{unlock}=await import('./voice.js')
 const key='star-v1-'+code,previous=JSON.parse(sessionStorage.getItem(key)||'null')
 if(valid(previous))return join(previous)
 choose(code,v=>{unlock();join({...v,id:crypto.randomUUID()})})
 async function join(profile){
 sessionStorage.setItem(key,JSON.stringify(profile))
 document.querySelector('#loading').hidden=false
 const api=(await import('./game.js')).player(profile)
 let id=profile.id,epoch='',order=0,phase='',round=-1,offset=0,seq=0,lastHost=0,status='',send=()=>{},pending=0,ready=-1,peers=new Map,overlay,revision=0
 function pulse(){send({...profile,type:'student',epoch,round:ready,seq:seq=Math.max(seq+1,now()*10),pos:phase==='run'&&ready===round?api.read():null})}
 async function warm(){
 const ok=await api.load('hunt',getQuestions(4),[profile],true)
 if(ok)api.start()
 }
 warm()
 async function accept(m){
 if(m?.type==='student'&&m.id!==id&&phase==='run'&&m.epoch===epoch&&m.round===round&&m.pos&&peers.has(m.id)){
 if(peers.get(m.id)<m.seq){peers.set(m.id,m.seq);api.move(m.id,m.pos)}return}
 if(m?.type!=='host'||!Array.isArray(m.players)||epoch&&m.epoch!==epoch||m.order<=order)return
 order=m.order;let nowT=now(),delta=m.t-nowT
 offset=lastHost?Math.max(delta,offset-3):delta;lastHost=nowT
 if(m.phase==='closed'||m.ban.includes(id)){sessionStorage.removeItem(key);location.href=root;return}
 const mine=m.players.find(p=>p.id===id)
 if(!mine){api.info(m.players.length>=30?'房間已滿':m.phase==='warm'?'正在入房…':'等下一場 · 自由熱身');return}
 epoch=m.epoch
 let next=mine.out&&!['between','end','warm'].includes(m.phase)?'practice':m.phase
 if(round===m.round&&phase===next){
 if(phase==='warm')api.info('熱身 · '+code+' · 已加入 '+m.players.length+' 人')
 if(phase==='run'&&ready===round)api.info('')
 return
 }
 let rev=++revision
 overlay?.();overlay=null
 phase=next;round=m.round
 if(phase==='warm'||phase==='practice'){
 api.info(phase==='warm'?'熱身 · '+code+' · 等待老師':'自由練習 · 等候決賽成績')
 await warm();return
 }
 if(phase==='between'||phase==='end'){
 api.stop();overlay=await award(m,id)
 if(revision!==rev)overlay?.()
 return
 }
 if(ready!==round){
 let roster=m.players.filter(v=>!v.out).sort((a,b)=>a.slot-b.slot)
 peers=new Map(roster.map(p=>[p.id,0]));let ok=await api.load(m.mode,m.deck,roster)
 if(!ok||rev!==revision)return
 if(phase==='run'){
 try{let back=JSON.parse(sessionStorage.getItem(key+'-save'));if(back?.stamp===epoch+round)api.restore(back.pos)}catch{}
 }
 ready=round;pulse()
 }
 if(phase==='run'){
 api.info('');api.start(()=>(now()+offset-m.start)/1000)
 }else api.info('就緒 · '+m.label)
 }
 send=await channel('isles1-'+code,m=>{accept(m).catch(e=>{console.error(e);phase='';api.info('重新載入中')})},s=>status=s)
 pulse();setInterval(()=>{if(phase==='run'&&ready===round)pulse()},120)
 setInterval(()=>{if(phase!=='run'||ready!==round)pulse()
 else try{sessionStorage.setItem(key+'-save',JSON.stringify({stamp:epoch+round,pos:api.save()}))}catch{}
 if(now()-lastHost>9500)api.info((status||'正在等候老師')+' · '+code)
 else if(phase==='run'&&epoch)api.info('')
 },800)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)pulse()})
 }
}
async function award(m,id){
 const {showcase}=await import('./pets.js')
 const el=document.createElement('div');el.className='results'
 el.innerHTML='<h2></h2><canvas style="position:relative;width:100%;height:43vh"></canvas><div class="score"></div><p></p>'
 el.querySelector('h2').textContent=m.phase==='end'?'星嶼頒獎禮':'下一站 · '+modes[m.next].title
 el.querySelector('p').textContent=m.phase==='end'?'等待老師再開一局':'下一輪自動開始'
 document.body.append(el)
 const clean=showcase(el.querySelector('canvas'),m.players.slice(0,3),true)
 m.players.forEach((p,i)=>{let row=document.createElement('div');row.textContent=(i+1)+'　'+p.name+'　'+p.total+' 分　首次答對 '+p.passed+'/'+p.attempts+(p.out?' · 練習組':'');row.style='padding:.3em;touch-action:pan-y;'+(p.id===id?'color:#fff07a':'');el.querySelector('.score').append(row)})
 return ()=>{clean();el.remove()}
}
