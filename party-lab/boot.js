import {modes} from './modes.js'
import {getQuestions} from './quiz.js'
import {unlock} from './voice.js'
const qp=new URL(location.href).searchParams,$=s=>document.getElementById(s)
async function solo(name){
 const {player}=await import('./game.js'),profile={kind:0,color:'#ff9428',name:'星仔',id:'solo'}
 const api=player(profile)
 await api.load(name,getQuestions(+qp.get('grade')===4?4:6),[profile])
 if(!qp.has('demo')){$('bar').hidden=false;$('help').textContent=modes[name].hint+'　·　WASD 移動　空白跳　Shift 飛撲';$('play').onclick=()=>{unlock();api.start()}}
}
if(modes[qp.get('solo')])solo(qp.get('solo'))
else {
 $('loading').hidden=true
 if(qp.has('teacher'))import('./session.js').then(s=>s.teach())
 else if(/^\d{6}$/.test(qp.get('room')||''))import('./session.js').then(s=>s.enter(qp.get('room')))
 else import('./home.js')
}
