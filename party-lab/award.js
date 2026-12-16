import * as T from './three.module.js'
import {makePet} from './pets.js'
import {modes} from './modes.js?v=101'

// Geometry stays shared with the game. Scores are crisp native text at every DPR.
export async function award(m,id){
 const final=m.phase==='end', players=m.players, count=players.length
 const host=document.createElement('div'),root=host.attachShadow({mode:'open'})
 root.innerHTML=`<style>
 :host{position:fixed;inset:0;z-index:101;display:grid;grid-template-rows:auto 1fr auto;gap:1.7vmin;padding:2.2vmin 3vw;color:white;overflow:hidden;font:800 clamp(13px,2.4vmin,28px)/1.15 system-ui,"PingFang HK",sans-serif;text-align:center;background:radial-gradient(ellipse at top,#5435bd 0%,#262061 65%,#171142)}
 *{box-sizing:border-box}
 :host:before{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle,#fff4 1px,transparent 2px) 0 0/24px 24px;mask-image:linear-gradient(#000,transparent)}
 header,footer{position:relative;display:flex;align-items:center;justify-content:space-between;gap:.7em}
 header{border-bottom:1px solid #c9ccff66;padding-bottom:1.3vmin}
 h2{font-size:1.63em;letter-spacing:.05em;margin:0;text-shadow:0 .08em #190f45}
 h2:before{content:'✦ ';color:#ffdb56}
 header b{color:#fff3a8}header span{font-size:.8em;background:#28165c;border-radius:1em;padding:.5em .85em}
 main{min-height:0;display:grid;place-content:center;gap:1.45vmin;position:relative}
 article{position:relative;min-width:0;min-height:0;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;border-radius:1em;background:radial-gradient(ellipse at center bottom,#bdc6ff,#8576d8 60%,#5745a3);box-shadow:inset 0 0 0 2px #ffffff55,0 .22em #170d49;overflow:hidden}
 article.me{outline:.21em solid #5affef;outline-offset:.06em}
 article:first-child{background:repeating-conic-gradient(from 5deg at 50% 55%,#ffd262 0deg 10deg,#ffbb47 10deg 20deg)}
 article:nth-child(2){background:radial-gradient(ellipse at bottom,#fff,#7ba7ec)}
 article:nth-child(3){background:radial-gradient(ellipse at bottom,#ffd1b2,#df7083)}
 article.out{background:linear-gradient(#48416c,#8e8cad)}
 .rank,.flag{position:absolute;z-index:2;top:.42em;border-radius:.62em;font-weight:950}
 .rank{left:.42em;padding:.19em .45em;background:#30165d;color:white}
 .flag{right:.44em;background:#6bffea;color:#132357;padding:.32em .58em;font-size:.75em}
 .flag:empty{display:none}
 .stage{flex:1;width:100%;position:relative;min-height:0}
 .stage:after{content:'';position:absolute;bottom:-4%;left:20%;width:60%;height:19%;background:radial-gradient(ellipse,#4d287e77,transparent 68%),#faf9ff;border-radius:50%;box-shadow:0 .29em #8171bf,0 .45em #40268a}
 .label{position:relative;z-index:2;width:100%;padding:.35em .2em;background:#221652;display:flex;align-items:center;justify-content:space-around;gap:.2em}
 .label b{overflow:hidden;white-space:nowrap;text-overflow:ellipsis;min-width:0}
 .label strong{flex:none;color:#ffe673;font-variant-numeric:tabular-nums}
 .me .label{background:#0e4456}
 .detail{z-index:2;width:100%;font-size:.77em;color:#ecebff;background:#33246b;padding:.25em 0}
 canvas{position:absolute;inset:0;pointer-events:none;width:100%;height:100%;z-index:1}
 footer{font-size:.86em}footer b{background:#ffee75;color:#361958;padding:.53em 1em;border-radius:2em}
 footer span{flex:1;text-align:left}
 footer:after{content:"";position:absolute;top:-.8vmin;left:0;right:0;height:.42vmin;background:#6bffea;border-radius:1em;transform-origin:left;animation:timer 6.5s linear forwards}
 footer.end:after{display:none}
 @keyframes timer{to{transform:scaleX(0)}}
 @media(max-height:480px){header,footer{font-size:11px} .detail{display:none} .label{padding:.15em}.rank{top:.18em;left:.2em}}
 </style>
 <header><h2></h2><b></b><span></span></header>
 <main></main>
 <footer><span></span><b></b></footer>`
 const get=s=>root.querySelector(s),grid=get('main'),mine=players.findIndex(p=>p.id===id)
 get('h2').textContent=final?'星嶼頒獎禮':'回合成績'
 get('header b').textContent=final?'冠軍　'+(players[0]?.name||''):m.label||'全員排名'
 get('header span').textContent=count+' 人 · 累積分數'
 get('footer').classList.toggle('end',final)
 get('footer b').textContent=final?'等待老師再開一局':'下一站　'+(modes[m.next]?.title||'準備中')
 const self=players[mine]
 get('footer span').textContent=self?'我排第 '+(mine+1)+' 名　'+self.total+' 分　成功 '+self.passed+'/'+self.attempts+(self.out?'　練習組':''):''
 const cells=players.map((p,i)=>{
  let el=document.createElement('article')
  el.innerHTML='<span class="rank"></span><span class="flag"></span><div class="stage"></div><div class="label"><b></b><strong></strong></div><div class="detail"></div>'
  el.classList.toggle('me',i===mine);el.classList.toggle('out',!!p.out)
  el.querySelector('.rank').textContent=(i===0?'★ ':'')+(i+1)
  el.querySelector('.flag').textContent=i===mine?'我':p.out?'練習':''
  el.querySelector('b').textContent=p.name
  el.querySelector('strong').textContent=p.total+' 分'
  el.querySelector('.detail').textContent='本輪 +'+(p.score||0)+ (m.mode==='goal'?'　入球 ':'　答對 ')+(p.first||0)+'/'+(p.n||0)
  grid.append(el)
  return el.querySelector('.stage')
 })
 const canvas=document.createElement('canvas');grid.append(canvas);document.body.append(host)
 let renderer,raf,last=-100,dead=false
 const scene=new T.Scene(),cam=new T.OrthographicCamera(0,1,1,0,.1,5000)
 const sun=new T.DirectionalLight(0xfff0dc,2.35),rim=new T.DirectionalLight(0x93efff,1.7)
 sun.position.set(3,6,4);rim.position.set(-4,3,-4)
 scene.add(sun,rim,new T.HemisphereLight(0xffffff,0xffdaeb,1.93))
 const pets=players.map(p=>{const o=makePet(p.kind,p.color);scene.add(o);return o})
 function layout(){
  const {width:w,height:h,left,top}=grid.getBoundingClientRect()
  if(w<1||h<1)return
  const cols=Math.min(count,Math.max(1,Math.round(Math.sqrt(count*w/(h*1.1))))),rows=Math.ceil(count/cols)
  const gap=parseFloat(getComputedStyle(grid).columnGap),cw=Math.min((w-gap*(cols-1))/cols,h*1.12),ch=Math.min((h-gap*(rows-1))/rows,cw*1.35)
  grid.style.gridTemplateColumns='repeat('+cols+','+cw+'px)'
  grid.style.gridTemplateRows='repeat('+rows+','+ch+'px)'
  grid.style.fontSize=Math.max(10,Math.min(cw*.088,ch*.12,innerHeight*.032))+'px'
  // Centre a partial last row without changing rank order.
  cells.forEach((e,i)=>e.parentElement.style.transform='translateX('+(i>=(rows-1)*cols?(cols*rows-count)*(cw+gap)/2:0)+'px)')
  cam.right=w;cam.top=h;cam.position.z=2000;cam.updateProjectionMatrix()
  renderer?.setSize(w,h,false)
  cells.forEach((e,i)=>{
   const r=e.getBoundingClientRect(),pet=pets[i]
   pet.position.set(r.left-left+r.width/2,h-r.bottom+top+r.height*.06,0)
   pet.scale.setScalar(Math.min(r.width*.40,r.height*.41))
  })
 }
 layout()
 try{
  renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5,Math.sqrt(1200000/(innerWidth*innerHeight))))
  layout()
  function animate(ms){
   if(dead)return
   raf=requestAnimationFrame(animate)
   if(ms-last<(count>12?55:32))return
   last=ms
   pets.forEach((pet,i)=>{
    let t=ms*.001+i*.44
    pet.rotation.y=.21*Math.sin(t*2);pet.rotation.x=.1
    pet.userData.animate(t,{win:i<3||i===mine})
   })
   renderer.render(scene,cam)
  }
  raf=requestAnimationFrame(animate)
 }catch(e){console.warn('3D 頒獎台未能載入',e)}
 window.addEventListener('resize',layout)
 return ()=>{dead=true;cancelAnimationFrame(raf);window.removeEventListener('resize',layout);renderer?.dispose();renderer?.forceContextLoss();host.remove()}
}
