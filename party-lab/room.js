export async function channel(secret,cb,status){
const enc=new TextEncoder(),hash=async x=>new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(x)))
const key=await crypto.subtle.importKey('raw',await hash(secret),{name:'AES-GCM'},false,['encrypt','decrypt'])
let topic='cloud3d/'+Array.from((await hash('route'+secret)).slice(0,15),x=>x.toString(16).padStart(2,'0')).join('')
let str=x=>[x.length>>8,x.length&255,...enc.encode(x)],sock,ok=false
function write(type,a){if(sock.readyState!==1)return;let l=a.length,h=[type];do{let n=l%128;l=Math.floor(l/128);h.push(n+(l?128:0))}while(l);sock.send(new Uint8Array([...h,...a]))}
let exitRoom=false,local,seq=0,source=crypto.randomUUID(),seen=new Set()
function receive(packet){
 if(exitRoom||!packet||packet.source===source||typeof packet.id!=='string'||seen.has(packet.id))return
 seen.add(packet.id)
 if(seen.size>8192)seen.delete(seen.values().next().value)
 cb(packet.value)
}
try{local=new BroadcastChannel(topic);local.onmessage=e=>receive(e.data)}catch{}
async function send(value){
 if(exitRoom)return
 let obj={id:source+'-'+(++seq),source,value}
 local?.postMessage(obj)
 if(!ok||sock.bufferedAmount>65536)return
let iv=crypto.getRandomValues(new Uint8Array(12)),data=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,enc.encode(JSON.stringify(obj)))
write(48,[...str(topic),...iv,...new Uint8Array(data)])}
let lastInbound=0;function dial(){
if(exitRoom)return;status('連接中…')
let w;try{w=sock=new WebSocket('wss://public.cloud.shiftr.io','mqtt')}catch{status('網絡受限，僅同機連線');setTimeout(dial,5000);return}w.binaryType='arraybuffer'
let limit=setTimeout(()=>{if(!ok)w.close()},22000)
w.onopen=()=>write(16,[...str('MQTT'),4,194,0,40,...str('r'+crypto.randomUUID().slice(0,18)),...str('public'),...str('public')])
w.onclose=()=>{clearTimeout(limit);ok=false;if(exitRoom)return;status('訊號中斷，重新連接中…');setTimeout(dial,2200)}
w.onmessage=async e=>{if(w!==sock||exitRoom)return;lastInbound=Date.now();let a=new Uint8Array(e.data)
if(a[0]===32){if(a[3])return w.close();write(130,[0,1,...str(topic),0]);return}
if(a[0]===144){if(a[4]===128)return w.close();ok=true;clearTimeout(limit);status('');return}
if(a[0]!==48)return
let i=1;while(a[i++]&128){}i+=2+a[i]*256+a[i+1]
try{let data=await crypto.subtle.decrypt({name:'AES-GCM',iv:a.slice(i,i+12)},key,a.slice(i+12));let msg=JSON.parse(new TextDecoder().decode(data));receive(msg)}catch{}
}}
dial();const keep=setInterval(()=>{
 if(exitRoom){clearInterval(keep);sock.close();return}
 if(!ok)return
 if(Date.now()-lastInbound>30000){sock.close();return}
 write(192,[])
},10000)
send.close=()=>{exitRoom=true;clearInterval(keep);local?.close();sock?.close()}
return send
}
