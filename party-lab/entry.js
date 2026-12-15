import {showcase,names} from './pets.js'
export function choose(room,submit){
 const host=document.createElement('div'),root=host.attachShadow({mode:'open'})
 document.body.append(host)
 const colors=['#ffba22','#f75192','#2cd5c4','#9473ff']
 let kind=0,idx=0,cleanup
 root.innerHTML=`<style>
 :host{position:fixed;inset:0;z-index:999999;display:grid;place-items:center;background:radial-gradient(circle at 21% 38%,#fff9cb 1%,transparent 29%),linear-gradient(150deg,#74edff,#77bcff 58%,#bd9afb);color:#302566;font:bold clamp(15px,2.45vmin,24px)/1.3 system-ui,"PingFang HK",sans-serif;text-align:center;overflow:auto;touch-action:pan-y}
 *{box-sizing:border-box}form{width:min(92vw,960px);background:#fffaf3;border:5px solid #fff;border-radius:2em;box-shadow:0 .45em #513aa8,0 1.1em 2em #45319844;display:grid;grid-template-columns:46% 54%;padding:.75em;align-items:center}
 section{background:radial-gradient(ellipse at center,#fffcba,#ffcd53);border-radius:1.45em;position:relative;overflow:hidden;height:100%;min-height:46vh;display:grid;grid-template-rows:auto 1fr auto;padding:1em 0}
 canvas{width:100%;height:100%;min-height:0;position:absolute;inset:0;touch-action:none}aside{position:relative}h1{font-size:1.6em;margin:0 0 .6em;letter-spacing:.02em}b{font-weight:950;letter-spacing:.13em}article{padding:1em 1.6em;text-align:left}
 input,button{font:inherit;color:inherit;border:0;outline-offset:3px}
 input{width:100%;font-size:max(16px,1em);background:white;padding:.68em .84em;border:2px solid #b5bfdf;border-radius:.9em;user-select:text;-webkit-user-select:text;touch-action:auto;margin:.35em 0 .8em}
 button{background:#e6ebfa;box-shadow:0 .17em #bbbee6;border-radius:1em;padding:.58em .42em;cursor:pointer;touch-action:manipulation}
 button:active{transform:translateY(2px)}
 .pets{display:grid;grid-template-columns:1fr 1fr;gap:.55em;margin:.4em 0 1em}
 .pets [aria-pressed=true]{background:#6548ce;color:#fff;box-shadow:0 .17em #352694}
 .palette{display:flex;gap:.82em;align-items:center;margin:.65em 0 1.1em}
 .palette button{width:2em;height:2em;box-shadow:0 .15em #29215844;border:3px solid white}
 .palette [aria-pressed=true]{outline:3px solid #302566}
 .go{background:#e72375;color:#fff;font-size:1.15em;box-shadow:0 .22em #981151;width:100%}
 small{font-size:.76em;font-weight:700}
 @media(max-aspect-ratio:4/5){form{grid-template-columns:1fr;width:min(95vw,500px);margin:.6em 0}section{height:34vh;min-height:175px;padding:.5em 0}article{padding:.8em}h1{display:none}.palette{margin:.6em 0 .8em}}
 @media(max-height:500px){section{min-height:245px}article{padding:.45em 1em}h1{display:none}input,.pets,.palette{margin:.3em 0 .65em}button{padding:.33em}}
 </style><form><section><b></b><aside><canvas></canvas></aside><small>左右拖動，轉一轉角色</small></section>
 <article><h1>選你的參賽拍檔</h1><label>遊戲暱稱（請勿用真名）<input required maxlength="12" placeholder="輸入暱稱" autocomplete="off" enterkeyhint="done"></label>
 <div class="pets">${names.map(n=>'<button type="button">'+n+'</button>').join('')}</div>
 <div class="palette">配色 ${colors.map((c,i)=>'<button type="button" style="background:'+c+'" aria-label="'+['金黃','桃紅','湖綠','紫色'][i]+'"></button>').join('')}</div>
 <button class="go">加入熱身區　➜</button></article></form>`
 const q=s=>root.querySelector(s),pets=[...root.querySelectorAll('.pets button')],paint=[...root.querySelectorAll('.palette button')]
 q('b').textContent='房間 '+room
 function update(){
 pets.forEach((b,i)=>b.setAttribute('aria-pressed',i===kind))
 paint.forEach((b,i)=>b.setAttribute('aria-pressed',i===idx))
 cleanup?.();cleanup=showcase(q('canvas'),[{kind,color:colors[idx]}])
 }
 pets.forEach((b,i)=>b.onclick=()=>{kind=i;update()})
 paint.forEach((b,i)=>b.onclick=()=>{idx=i;update()})
 q('form').onsubmit=e=>{e.preventDefault();const name=q('input').value.trim();if(!name){q('input').value='';q('input').reportValidity();return}cleanup?.();host.remove();submit({name,kind,color:colors[idx]})}
 update()
 return ()=>{cleanup?.();host.remove()}
}
