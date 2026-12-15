// Same recordings and playback rate as trails.html. Initialise in a user gesture.
import {getQuestions} from './quiz.js'
const grades=new Map()
for(const grade of [4,6])for(const {options,answer} of getQuestions(grade))grades.set(options[answer],grade)
let ctx,active,serial=0
const cache=new Map()
export function unlock(){
 try{
  ctx??=new (window.AudioContext||window.webkitAudioContext)()
  if(ctx.state!=='running')ctx.resume().catch(()=>{})
  const silent=ctx.createBufferSource()
  silent.buffer=ctx.createBuffer(1,1,ctx.sampleRate)
  silent.connect(ctx.destination);silent.start()
  return true
 }catch{return false}
}
export function stopVoice(){
 serial++
 if(active){try{active.stop()}catch{}active.disconnect();active=null}
}
async function load(word){
 if(cache.has(word))return cache.get(word)
 const grade=grades.get(word)
 if(!grade||!ctx)throw new Error('no clip')
 const task=(grade===4?import('./grade4.js'):import('./grade6.js')).then(bank=>{
  const src=atob(bank.default[word])
  return ctx.decodeAudioData(Uint8Array.from(src,ch=>ch.charCodeAt(0)).buffer)
 })
 cache.set(word,task)
 try{return await task}catch(e){cache.delete(word);throw e}
}
export async function preload(words){
 for(const word of new Set(words)){
  try{await load(word)}catch{}
  await new Promise(resolve=>setTimeout(resolve,60))
 }
}
export async function speak(word){
 stopVoice()
 const request=serial
 if(!ctx&&!unlock())return false
 try{
  if(ctx.state!=='running')await ctx.resume()
  const clip=await load(word)
  if(serial!==request)return false
  const source=ctx.createBufferSource();source.buffer=clip;source.playbackRate.value=.92
  source.connect(ctx.destination);active=source
  source.onended=()=>{if(active===source)active=null;source.disconnect()}
  source.start()
  return true
 }catch{return false}
}
