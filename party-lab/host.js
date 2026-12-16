import {modes} from './modes.js?v=8'
import qr from './qr.js'
export function host(code,link,actions){
document.querySelector('#cloudHost')?.remove()
const el=document.createElement('div')
el.id='cloudHost'
document.body.append(el)
const root=el.attachShadow({mode:'open'})
root.innerHTML=`<style>
:host{position:fixed;inset:0;z-index:600;background:radial-gradient(ellipse at top left,#6265df,transparent 63%),#261754;color:#fff;overflow:auto;font:750 clamp(14px,2.45vmin,26px)/1.3 system-ui,sans-serif;touch-action:pan-y}
*{box-sizing:border-box;touch-action:pan-y}
header,footer,.row,.caption{display:flex;align-items:center;justify-content:space-between;gap:.5em}
header{margin-bottom:2vmin;font-size:1.2em}main{padding:3vmin;max-width:1550px;margin:auto}
section{display:grid;grid-template-columns:39% 1fr;gap:2vmin}
article,aside{background:#fff;color:#231d56;border-radius:1.35em;padding:2.6vmin;box-shadow:0 6px #190d4766}aside{background:#f1f6ff;display:flex;flex-direction:column;gap:.8em;text-align:left;min-width:0}
button,select{border:0;border-radius:.85em;background:#e3deff;color:#3e2793;font:inherit;padding:.72em .85em;cursor:pointer;touch-action:manipulation;max-width:100%}
select{appearance:none;-webkit-appearance:none;height:2.8em;line-height:normal;padding:0 .4em;background:white;width:100%;display:block;margin-top:.3em;border:2px solid #d3cef8}
button:disabled,select:disabled{opacity:.55;cursor:default}
svg{width:min(100%,45vh);height:auto;display:block;margin:auto}
strong{display:block;font-size:clamp(2em,7vmin,4em);letter-spacing:.08em;color:#5827c3;line-height:1.1}
.pick{position:relative;display:block;background:white;border:2px solid #d3cef8;border-radius:.7em;margin-top:.36em;min-height:2.7em;padding:.57em .36em;white-space:nowrap;text-align:center}.pick select{position:absolute;inset:0;opacity:0;height:100%;margin:0}.pick:focus-within{outline:3px solid #5884de}#copy{width:100%}#start{background:#ffdc43;color:#301c63;flex:1;box-shadow:0 4px #f4a112}
#end{color:white;background:#fff2;padding:.45em .8em;font-size:.7em}
#status{color:#ffe46b;font-size:.78em}
#list{background:white;border-radius:.75em;overflow:auto;height:31vh;flex:1 0 24vh}
.line{padding:.54em .75em;display:grid;grid-template-columns:2em 1fr auto auto auto;align-items:center;gap:.4em;border-bottom:1px solid #efeffa;font-size:.87em}
.line b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
em{font-style:normal;color:#00765f}small{color:#695f87}label{min-width:0;flex:1;font-size:.88em}
#phase{background:#5530ab;border-radius:2em;padding:.35em .8em;color:white;font-size:.85em}
#empty{padding:2em;text-align:center;color:#736b8c}
input{width:100%;font:inherit;user-select:text;-webkit-user-select:text}
@media(max-width:740px){section{grid-template-columns:1fr}svg{width:28vh}.row{flex-wrap:wrap}header{font-size:.93em}}
</style>
<main><header>☁ 星嶼中文派對 · 教師台<span id=status></span><button id=end>結束房間</button></header>
<section><article>掃碼加入 · 房間號碼<strong id=code></strong><div id=qr></div><button id=copy>複製加入連結</button><input hidden readonly></article>
<aside><div class=row><label>首關<select id=map>${Object.entries(modes).map(([id,m])=>'<option value="'+id+'">'+m.title+'</option>').join('')}</select></label><label>題庫<select id=grade><option value=6>六年級</option><option value=4>四年級</option></select></label><label>賽制<select id=format><option value=all>積分三關</option><option value=full>全部八關</option><option value=single>指定單關</option><option value=random>隨機三關</option><option value=cup>晉級賽</option></select></label></div>
<div class=caption><b id=count></b><span id=phase></span></div>
<small>名次 · 暱稱　／　首次正確數 ÷ 題數　／　狀態</small><div id=list></div><small id=stats></small><footer><button id=warm>返回熱身</button><button id=start>開始比賽</button></footer></aside></section></main>`
const q=id=>root.getElementById(id)
for(let select of root.querySelectorAll('select')){
let span=document.createElement('span'),title=document.createElement('span');span.className='pick';select.before(span);span.append(title,select);select.onchange=()=>title.textContent=select.selectedOptions[0].textContent;select.onchange()
}
q('code').textContent=code
const image=qr(0,'M');image.addData(link);image.make()
q('qr').innerHTML=image.createSvgTag({cellSize:6,scalable:true})
q('copy').onclick=async()=>{try{await navigator.clipboard.writeText(link);q('copy').textContent='已複製 ✓';setTimeout(()=>q('copy').textContent='複製加入連結',1800)}catch{let i=root.querySelector('input');i.hidden=false;i.value=link;i.select()}}
q('end').onclick=()=>{if(confirm('結束房間並中斷所有學生的連線？')){el.remove();actions.end()}}
q('start').onclick=()=>{q('start').disabled=true;actions.start(+q('grade').value,q('map').value,q('format').value)}
q('warm').onclick=()=>actions.warm()
let previous='',ids=[]
q('list').onclick=e=>{const i=e.target.dataset.remove;if(i!=null&&ids[i]&&confirm('移除此玩家？'))actions.remove(ids[i])}
function update({status='',phase='warm',players=[],label=""}={}){
const active=phase==='between'||phase==='ready'||phase==='run',online=players.filter(p=>p.online).length
q('phase').textContent=label+' '+({between:'換場',warm:'',ready:'準備中',run:'比賽中',end:'賽事結束'})[phase]
q('status').textContent=status||'● 已連線'
q('count').textContent='已加入 '+players.length+' 人 · 在線 '+online
q('start').disabled=active||!online
q('start').textContent=phase==='end'?'再玩一場':active?'比賽進行中':'開始比賽'
q('warm').disabled=phase==='warm'
root.querySelectorAll('select').forEach(s=>s.disabled=active)
ids=players.map(p=>p.id);let html='',first=0,total=0
players.forEach(({name,online,ready,done,first:f=0,n=0,out,total:pts,passed,attempts,score},i)=>{
const safe=String(name).replaceAll('&','&amp;').replaceAll('<','&lt;')
if(['between','end'].includes(phase)){f=passed;n=attempts}else{pts+=score;f+=passed;n+=attempts}
first+=f;total+=n
html+='<div class=line><small>'+(i+1)+'</small><b>'+safe+' · '+pts+'分</b><small>'+(n?f+' / '+n+' · '+Math.round(100*f/n)+'%':'—')+'</small><em>'+(!online?'離線':out?'練習組':done?Number(done).toFixed(1)+' 秒':phase==='warm'?'熱身中':phase==='end'?'未完成':phase==='run'?'競賽中':ready?'已就緒':'載入中')+'</em>'+(phase==='warm'?'<button style="padding:.18em .45em" data-remove="'+i+'">移除</button>':'')+'</div>'
})
if(previous!==html||!html){q('list').innerHTML=html||'<div id=empty>等待學生掃碼加入</div>';previous=html}
q('stats').textContent=total?'全班首次正確率 '+Math.round(100*first/total)+'%　共 '+total+' 題':'學生可先熱身，老師可調整題庫和賽制。'
}
update();return update
}
