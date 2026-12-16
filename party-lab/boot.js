import {modes} from './modes.js?v=101'
import {getQuestions} from './quiz.js'
import {unlock} from './voice.js'
const qp=new URL(location.href).searchParams,$=s=>document.getElementById(s)
async function solo(name){
 const {player}=await import('./game.js?v=101'),profile={kind:0,color:'#ff9428',name:'星仔',id:'solo'}
 const api=player(profile)
 await api.load(name,getQuestions(+qp.get('grade')===4?4:6),[profile])
 if(!qp.has('demo')){$('bar').hidden=false;$('help').textContent=modes[name].hint+(name==='beat'?'　·　按跳躍或空白鍵':'　·　左搖桿或 WASD 移動');$('play').onclick=()=>{unlock();api.start()}}
}
if(modes[qp.get('solo')])solo(qp.get('solo'))
else {
 $('loading').hidden=true
 if(qp.has('teacher'))import('./session.js?v=101').then(s=>s.teach())
 else if(/^\d{6}$/.test(qp.get('room')||''))import('./session.js?v=101').then(s=>s.enter(qp.get('room')))
 else import('./home.js?v=101')
}
